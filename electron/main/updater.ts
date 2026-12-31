import type { BrowserWindow } from 'electron'
import type { AppLanguage, UpdateStatus } from '../../shared/types'

/**
 * Repository (`owner/repo`) for GitHub Releases update checks.
 */
export const UPDATE_GITHUB_REPO = 'davidmvg05/dashboard-ordenados'

const NO_UPDATE_DIALOG_COPY: Readonly<Record<AppLanguage, { title: string; message: string }>> = {
  pt: {
    title: 'Verificação de Atualizações',
    message: 'Não existem atualizações disponíveis.',
  },
  en: {
    title: 'Check for Updates',
    message: 'No updates available.',
  },
  fr: {
    title: 'Vérification des mises à jour',
    message: 'Aucune mise à jour disponible.',
  },
  es: {
    title: 'Comprobar actualizaciones',
    message: 'No hay actualizaciones disponibles.',
  },
  de: {
    title: 'Nach Updates suchen',
    message: 'Keine Updates verfügbar.',
  },
}

const ELECTRON_MODULE_ID = 'electron'

function getElectron(): typeof import('electron') {
  // Resolved at runtime so unit tests bundled by esbuild without --external:electron
  // can import pure helpers (compareSemver / isNewerVersion) safely.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require(ELECTRON_MODULE_ID) as typeof import('electron')
}

let lastStatus: UpdateStatus | null = null

interface ParsedSemver {
  major: number
  minor: number
  patch: number
  prerelease: string[]
}

function parseSemver(raw: string): ParsedSemver {
  const cleaned = raw.trim().replace(/^[vV]/, '').split('+')[0] ?? ''
  const [corePart = '0.0.0', ...preParts] = cleaned.split('-')
  const [majRaw = '0', minRaw = '0', patRaw = '0'] = corePart.split('.')

  const toNum = (s: string): number => {
    const n = Number.parseInt(s, 10)
    return Number.isFinite(n) && n >= 0 ? n : 0
  }

  const prereleaseStr = preParts.join('-').trim()
  return {
    major: toNum(majRaw),
    minor: toNum(minRaw),
    patch: toNum(patRaw),
    prerelease: prereleaseStr ? prereleaseStr.split('.') : [],
  }
}

export function compareSemver(a: string, b: string): number {
  const pa = parseSemver(a)
  const pb = parseSemver(b)

  if (pa.major !== pb.major) return pa.major < pb.major ? -1 : 1
  if (pa.minor !== pb.minor) return pa.minor < pb.minor ? -1 : 1
  if (pa.patch !== pb.patch) return pa.patch < pb.patch ? -1 : 1

  const aPre = pa.prerelease
  const bPre = pb.prerelease
  if (aPre.length === 0 && bPre.length === 0) return 0
  if (aPre.length === 0) return 1
  if (bPre.length === 0) return -1

  const len = Math.max(aPre.length, bPre.length)
  for (let i = 0; i < len; i += 1) {
    const ai = aPre[i]
    const bi = bPre[i]
    if (ai === undefined) return -1
    if (bi === undefined) return 1
    if (ai === bi) continue

    const aNum = /^\d+$/.test(ai) ? Number.parseInt(ai, 10) : null
    const bNum = /^\d+$/.test(bi) ? Number.parseInt(bi, 10) : null

    if (aNum !== null && bNum !== null) {
      return aNum < bNum ? -1 : 1
    }
    if (aNum !== null) return -1
    if (bNum !== null) return 1
    return ai < bi ? -1 : 1
  }

  return 0
}

export function isNewerVersion(current: string, latest: string): boolean {
  return compareSemver(latest, current) > 0
}

const ALLOWED_EXTERNAL_HOSTS: ReadonlySet<string> = new Set([
  'github.com',
  'api.github.com',
  'davidmvg05.github.io',
])
const GITHUB_RELEASE_HOSTS: ReadonlySet<string> = new Set(['github.com'])
const GITHUB_REPO_RE = /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/

export function isAllowedExternalHttpsUrl(
  url: unknown,
  allowedHosts: ReadonlySet<string> = ALLOWED_EXTERNAL_HOSTS,
): url is string {
  if (typeof url !== 'string') return false
  try {
    const parsed = new URL(url)
    return (
      parsed.protocol === 'https:' &&
      parsed.username === '' &&
      parsed.password === '' &&
      allowedHosts.has(parsed.hostname.toLowerCase())
    )
  } catch {
    return false
  }
}

function isValidGithubReleaseUrl(url: unknown): url is string {
  if (!isAllowedExternalHttpsUrl(url, GITHUB_RELEASE_HOSTS)) return false
  try {
    return new URL(url).pathname.length > 1
  } catch {
    return false
  }
}

export function resolveExpectedAssetName(
  platform: NodeJS.Platform,
  arch: string,
  env: NodeJS.ProcessEnv = process.env,
): string | null {
  if (platform === 'win32') {
    if (arch === 'x64') return 'ORDENADOS-Setup-x64.exe'
    if (arch === 'arm64') return 'ORDENADOS-Setup-arm64.exe'
    return null
  }

  if (platform === 'linux' && arch === 'x64' && Boolean(env.APPIMAGE)) {
    return 'ORDENADOS-linux-x86_64.AppImage'
  }

  return null
}

export function selectReleaseAsset(
  assets: unknown,
  platform: NodeJS.Platform,
  arch: string,
  env: NodeJS.ProcessEnv = process.env,
): { assetName?: string; assetUrl?: string; canAutoUpdate: boolean } {
  const expectedName = resolveExpectedAssetName(platform, arch, env)
  if (!expectedName || !Array.isArray(assets)) {
    return { canAutoUpdate: false }
  }

  for (const item of assets) {
    if (typeof item !== 'object' || item === null) continue
    const record = item as { name?: unknown; browser_download_url?: unknown }
    if (record.name === expectedName && isValidGithubReleaseUrl(record.browser_download_url)) {
      return {
        assetName: expectedName,
        assetUrl: record.browser_download_url,
        canAutoUpdate: true,
      }
    }
  }

  return { canAutoUpdate: false }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export interface CheckForUpdatesOptions {
  currentVersion: string
  language: AppLanguage
  win: BrowserWindow | null
  showNoUpdateDialog?: boolean
}

export async function checkForUpdates(
  options: CheckForUpdatesOptions,
): Promise<UpdateStatus> {
  const { currentVersion, language, win, showNoUpdateDialog } = options
  lastStatus = { state: 'checking', currentVersion }

  const repo = UPDATE_GITHUB_REPO.trim()
  if (!repo) {
    await sleep(400)
    lastStatus = { state: 'not-available', currentVersion }
  } else if (!GITHUB_REPO_RE.test(repo)) {
    lastStatus = {
      state: 'error',
      currentVersion,
      message: 'Repositório de atualizações inválido.',
    }
  } else {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)

    try {
      const endpoint = `https://api.github.com/repos/${repo}/releases/latest`
      const response = await fetch(endpoint, {
        headers: {
          'User-Agent': 'ORDENADOS-Desktop',
          Accept: 'application/vnd.github+json',
        },
        signal: controller.signal,
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data = (await response.json()) as {
        tag_name?: unknown
        html_url?: unknown
        assets?: unknown
      }

      const tagName = typeof data.tag_name === 'string' ? data.tag_name.trim() : ''
      const releaseUrl = isValidGithubReleaseUrl(data.html_url) ? data.html_url : undefined

      if (tagName && isNewerVersion(currentVersion, tagName)) {
        const selectedAsset = selectReleaseAsset(
          data.assets,
          process.platform,
          process.arch,
          process.env,
        )
        lastStatus = {
          state: 'available',
          currentVersion,
          availableVersion: tagName.replace(/^[vV]/, ''),
          releaseUrl,
          assetName: selectedAsset.assetName,
          assetUrl: selectedAsset.assetUrl,
          canAutoUpdate: selectedAsset.canAutoUpdate,
        }
      } else {
        lastStatus = {
          state: 'not-available',
          currentVersion,
        }
      }
    } catch (err) {
      lastStatus = {
        state: 'error',
        currentVersion,
        message: err instanceof Error ? err.message : 'Falha ao verificar atualizações.',
      }
    } finally {
      clearTimeout(timer)
    }
  }

  if (lastStatus.state === 'not-available' && showNoUpdateDialog) {
    const copy = NO_UPDATE_DIALOG_COPY[language] ?? NO_UPDATE_DIALOG_COPY.pt
    const { dialog } = getElectron()
    const dialogOptions: Electron.MessageBoxOptions = {
      type: 'info',
      title: copy.title,
      message: copy.message,
      buttons: ['OK'],
    }
    if (win) {
      await dialog.showMessageBox(win, dialogOptions)
    } else {
      await dialog.showMessageBox(dialogOptions)
    }
  }

  return lastStatus
}

export async function installUpdate(): Promise<void> {
  const targetUrl =
    lastStatus?.canAutoUpdate && isValidGithubReleaseUrl(lastStatus.assetUrl)
      ? lastStatus.assetUrl
      : lastStatus?.releaseUrl

  if (!isValidGithubReleaseUrl(targetUrl)) {
    throw new Error('Não existe nenhum link de atualização válido disponível.')
  }
  const { shell } = getElectron()
  await shell.openExternal(targetUrl)
}

export function getUpdateStatus(currentVersion: string): UpdateStatus {
  return lastStatus ?? { state: 'idle', currentVersion }
}
