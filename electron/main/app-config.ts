import fs from 'node:fs/promises'
import path from 'node:path'
import type { AppBootstrapConfig, AppLanguage } from '../../shared/types'

export const VALID_LANGUAGES: readonly AppLanguage[] = ['de', 'en', 'es', 'fr', 'pt']

const VALID_LANGUAGE_SET = new Set<string>(VALID_LANGUAGES)

interface PersistedAppConfig {
  vaultRoot: string
  language: AppLanguage
  onboardingCompleted: boolean
}

export function isValidLanguage(value: unknown): value is AppLanguage {
  return typeof value === 'string' && VALID_LANGUAGE_SET.has(value)
}

export function isAllowedIpcSenderUrl(
  url: unknown,
  devUrl: string | undefined = process.env.NUXT_DEV_URL,
): boolean {
  if (typeof url !== 'string' || !url) return false
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'app:' && (parsed.hostname === 'app' || parsed.hostname === '-')) {
      return true
    }
    if (devUrl) {
      return parsed.origin === new URL(devUrl).origin
    }
    return false
  } catch {
    return false
  }
}

export function getDefaultVaultRoot(userDataPath: string): string {
  return path.join(path.resolve(userDataPath), 'vault')
}

export function validateVaultRootPath(vaultRoot: unknown): string {
  if (typeof vaultRoot !== 'string') {
    throw new Error('Caminho do cofre inválido.')
  }
  if (vaultRoot.includes('\0')) {
    throw new Error('Caminho do cofre contém caracteres não permitidos.')
  }
  const trimmed = vaultRoot.trim()
  if (!trimmed) {
    throw new Error('Caminho do cofre não pode estar vazio.')
  }
  if (!path.isAbsolute(trimmed)) {
    throw new Error('Caminho do cofre tem de ser absoluto.')
  }
  return path.resolve(trimmed)
}

function getConfigPath(userDataPath: string): string {
  return path.join(path.resolve(userDataPath), 'app-config.json')
}

async function atomicWriteJson(filePath: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true })
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`
  const payload = JSON.stringify(data, null, 2)
  await fs.writeFile(tmpPath, payload, 'utf-8')
  await fs.rename(tmpPath, filePath)
}

export async function readAppConfig(userDataPath: string): Promise<AppBootstrapConfig> {
  const defaultVaultRoot = getDefaultVaultRoot(userDataPath)
  const fallback: AppBootstrapConfig = {
    vaultRoot: defaultVaultRoot,
    defaultVaultRoot,
    language: 'en',
    onboardingCompleted: false,
  }

  try {
    const raw = await fs.readFile(getConfigPath(userDataPath), 'utf-8')
    const parsed = JSON.parse(raw) as Partial<PersistedAppConfig> | null
    if (!parsed || typeof parsed !== 'object') {
      return fallback
    }

    let vaultRoot = defaultVaultRoot
    if (typeof parsed.vaultRoot === 'string') {
      try {
        vaultRoot = validateVaultRootPath(parsed.vaultRoot)
      } catch {
        vaultRoot = defaultVaultRoot
      }
    }

    const language: AppLanguage = isValidLanguage(parsed.language) ? parsed.language : 'en'
    const onboardingCompleted =
      typeof parsed.onboardingCompleted === 'boolean' ? parsed.onboardingCompleted : false

    return {
      vaultRoot,
      defaultVaultRoot,
      language,
      onboardingCompleted,
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | undefined)?.code
    if (code !== 'ENOENT') {
      console.warn('[app-config] Falha ao ler app-config.json; a usar valores por defeito.')
    }
    return fallback
  }
}

export async function writeAppConfig(
  userDataPath: string,
  patch: Partial<Pick<AppBootstrapConfig, 'vaultRoot' | 'language' | 'onboardingCompleted'>>,
): Promise<AppBootstrapConfig> {
  const current = await readAppConfig(userDataPath)

  let nextVaultRoot = current.vaultRoot
  if (patch.vaultRoot !== undefined) {
    nextVaultRoot = validateVaultRootPath(patch.vaultRoot)
  }

  let nextLanguage: AppLanguage = current.language
  if (patch.language !== undefined) {
    if (!isValidLanguage(patch.language)) {
      throw new Error('Idioma inválido.')
    }
    nextLanguage = patch.language
  }

  let nextOnboarding = current.onboardingCompleted
  if (patch.onboardingCompleted !== undefined) {
    if (typeof patch.onboardingCompleted !== 'boolean') {
      throw new Error('Estado de configuração inicial inválido.')
    }
    nextOnboarding = patch.onboardingCompleted
  }

  const persisted: PersistedAppConfig = {
    vaultRoot: nextVaultRoot,
    language: nextLanguage,
    onboardingCompleted: nextOnboarding,
  }

  await atomicWriteJson(getConfigPath(userDataPath), persisted)

  return {
    ...persisted,
    defaultVaultRoot: current.defaultVaultRoot,
  }
}
