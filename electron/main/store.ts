import fs from 'node:fs/promises'
import path from 'node:path'
import type {
  AppSettings,
  DocumentRecord,
  LearnedRoutingRule,
  RoutingRule,
} from '../../shared/types'
import { assertRealPathInsideRoot, isPathInsideRoot, resolveSafePath } from './vault'

export interface RulesFileData {
  rules: RoutingRule[]
  learnedRules: LearnedRoutingRule[]
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  importMode: 'move',
  maxFileSizeMb: 25,
}

export function createDefaultRules(): RoutingRule[] {
  const now = new Date().toISOString()
  return [
    {
      id: 'default-subsidio-ferias',
      name: 'Holiday Allowance',
      pattern: 'subs[ií]dio\\s+de\\s+f[eé]rias|holiday\\s+allowance',
      matchField: 'both',
      targetFolderTemplate: '{year}',
      docType: 'Subsídio de Férias',
      enabled: true,
      createdAt: now,
    },
    {
      id: 'default-subsidio-natal',
      name: 'Christmas Allowance',
      pattern: 'subs[ií]dio\\s+de\\s+natal|christmas\\s+allowance',
      matchField: 'both',
      targetFolderTemplate: '{year}',
      docType: 'Subsídio de Natal',
      enabled: true,
      createdAt: now,
    },
    {
      id: 'default-recibo-vencimento',
      name: 'Payslip / Salary',
      pattern: 'recibo\\s+de\\s+(vencimento|ordenado)|folha\\s+de\\s+ordenado|vencimento\\s+base|\\bpayslip\\b',
      matchField: 'both',
      targetFolderTemplate: '{year}',
      docType: 'Ordenado',
      enabled: true,
      createdAt: now,
    },
  ]
}

async function atomicWriteJson(filePath: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true })
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`
  const payload = JSON.stringify(data, null, 2)
  await fs.writeFile(tmpPath, payload, 'utf-8')
  await fs.rename(tmpPath, filePath)
}

async function readJsonOrDefault<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(raw) as T
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | undefined)?.code
    if (code === 'ENOENT') {
      return fallback
    }
    console.warn(`[store] Falha ao ler ${path.basename(filePath)}; a usar valores por defeito.`)
    return fallback
  }
}

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await fs.access(targetPath)
    return true
  } catch {
    return false
  }
}

async function readIndexIfValid(indexPath: string): Promise<DocumentRecord[] | null> {
  try {
    const raw = await fs.readFile(indexPath, 'utf-8')
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as DocumentRecord[]) : null
  } catch {
    return null
  }
}

function areSamePath(a: string, b: string): boolean {
  const ra = path.resolve(a)
  const rb = path.resolve(b)
  return process.platform === 'win32' ? ra.toLowerCase() === rb.toLowerCase() : ra === rb
}

export async function migrateVaultDirectory(
  oldRoot: string,
  newRoot: string,
): Promise<{ migratedCount: number }> {
  const src = path.resolve(oldRoot)
  const dst = path.resolve(newRoot)

  if (areSamePath(src, dst)) {
    throw new Error('A pasta de destino é igual à pasta atual do cofre.')
  }
  if (isPathInsideRoot(src, dst)) {
    throw new Error('A pasta de destino não pode estar dentro da pasta atual do cofre.')
  }
  if (isPathInsideRoot(dst, src)) {
    throw new Error('A pasta atual do cofre não pode estar dentro da pasta de destino.')
  }

  await fs.mkdir(dst, { recursive: true })
  const probePath = path.join(dst, `.write-probe-${process.pid}-${Date.now()}`)
  try {
    await fs.writeFile(probePath, 'ok', 'utf-8')
  } finally {
    await fs.rm(probePath, { force: true }).catch(() => undefined)
  }

  const srcFiles = path.join(src, 'files')
  const srcMeta = path.join(src, 'meta')
  const dstFiles = path.join(dst, 'files')
  const dstMeta = path.join(dst, 'meta')

  const srcIndex = await readIndexIfValid(path.join(srcMeta, 'index.json'))
  const dstIndex = await readIndexIfValid(path.join(dstMeta, 'index.json'))
  const srcHasFilesDir = await pathExists(srcFiles)
  const srcHasMetaDir = await pathExists(srcMeta)
  const srcHasDocs = Array.isArray(srcIndex) && srcIndex.length > 0
  const dstHasValidVaultWithDocs = Array.isArray(dstIndex) && dstIndex.length > 0

  let migratedCount = 0
  if (srcHasDocs || (!dstHasValidVaultWithDocs && (srcHasFilesDir || srcHasMetaDir))) {
    if (srcHasFilesDir) {
      await fs.cp(srcFiles, dstFiles, { recursive: true, force: true })
    } else {
      await fs.mkdir(dstFiles, { recursive: true })
    }

    if (srcHasMetaDir) {
      await fs.cp(srcMeta, dstMeta, { recursive: true, force: true })
    } else {
      await fs.mkdir(dstMeta, { recursive: true })
    }

    migratedCount = srcIndex?.length ?? 0
  }

  const verifiedIndexPath = path.join(dstMeta, 'index.json')
  const verifiedIndex = await readIndexIfValid(verifiedIndexPath)
  if (verifiedIndex === null) {
    throw new Error('Verificação falhou: o índice (meta/index.json) não foi encontrado no destino.')
  }

  for (const doc of verifiedIndex) {
    if (!doc || typeof doc.relativePath !== 'string') {
      throw new Error('Verificação falhou: registo de documento inválido no índice.')
    }
    const targetDocPath = resolveSafePath(dstFiles, doc.relativePath)
    await fs.access(targetDocPath)
    await assertRealPathInsideRoot(dstFiles, targetDocPath)
  }

  // Only delete old vault data after destination verification succeeded.
  await fs.rm(srcFiles, { recursive: true, force: true })
  await fs.rm(srcMeta, { recursive: true, force: true })

  try {
    const remaining = await fs.readdir(src)
    if (remaining.length === 0) {
      await fs.rmdir(src)
    }
  } catch {
    // Ignore if oldRoot already does not exist or cannot be removed.
  }

  return { migratedCount }
}

export class VaultStore {
  vaultRoot!: string
  filesRoot!: string
  metaRoot!: string
  trashRoot!: string
  indexPath!: string
  rulesPath!: string
  settingsPath!: string

  private indexCache: DocumentRecord[] | null = null
  private rulesCache: RulesFileData | null = null
  private settingsCache: AppSettings | null = null

  constructor(vaultRoot: string) {
    this.applyPaths(vaultRoot)
  }

  private applyPaths(vaultRoot: string): void {
    this.vaultRoot = path.resolve(vaultRoot)
    this.filesRoot = path.join(this.vaultRoot, 'files')
    this.metaRoot = path.join(this.vaultRoot, 'meta')
    this.trashRoot = path.join(this.vaultRoot, '.trash')
    this.indexPath = path.join(this.metaRoot, 'index.json')
    this.rulesPath = path.join(this.metaRoot, 'rules.json')
    this.settingsPath = path.join(this.metaRoot, 'settings.json')
  }

  async switchVaultRoot(newVaultRoot: string): Promise<void> {
    this.applyPaths(newVaultRoot)
    this.indexCache = null
    this.rulesCache = null
    this.settingsCache = null
    await this.init()
  }

  async init(): Promise<void> {
    await fs.mkdir(this.filesRoot, { recursive: true })
    await fs.mkdir(this.metaRoot, { recursive: true })
    await fs.rm(this.trashRoot, { recursive: true, force: true }).catch(() => undefined)

    await this.ensureFile(this.indexPath, [])
    await this.ensureFile(this.rulesPath, {
      rules: createDefaultRules(),
      learnedRules: [],
    } satisfies RulesFileData)
    await this.ensureFile(this.settingsPath, DEFAULT_SETTINGS)
  }

  private async ensureFile(filePath: string, defaultData: unknown): Promise<void> {
    try {
      await fs.access(filePath)
    } catch {
      await atomicWriteJson(filePath, defaultData)
    }
  }

  private async ensureIndexCache(): Promise<DocumentRecord[]> {
    if (this.indexCache === null) {
      const data = await readJsonOrDefault<unknown>(this.indexPath, [])
      this.indexCache = Array.isArray(data) ? (data as DocumentRecord[]) : []
    }
    return this.indexCache
  }

  async readIndex(): Promise<DocumentRecord[]> {
    return structuredClone(await this.ensureIndexCache())
  }

  async findDocumentById(id: string): Promise<DocumentRecord | undefined> {
    const index = await this.ensureIndexCache()
    const doc = index.find((d) => d.id === id)
    return doc ? structuredClone(doc) : undefined
  }

  async writeIndex(documents: DocumentRecord[]): Promise<void> {
    const snapshot = structuredClone(documents)
    await atomicWriteJson(this.indexPath, snapshot)
    this.indexCache = snapshot
  }

  async readRules(): Promise<RulesFileData> {
    if (this.rulesCache === null) {
      const fallback: RulesFileData = {
        rules: createDefaultRules(),
        learnedRules: [],
      }
      const data = await readJsonOrDefault<Partial<RulesFileData>>(this.rulesPath, fallback)
      let migrated = false
      const loadedRules = (Array.isArray(data.rules) ? data.rules : fallback.rules).map((rule) => {
        if (
          (rule.id === 'default-subsidio-ferias' && rule.targetFolderTemplate === '{year}/Subsídio de Férias') ||
          (rule.id === 'default-subsidio-natal' && rule.targetFolderTemplate === '{year}/Subsídio de Natal')
        ) {
          migrated = true
          return { ...rule, targetFolderTemplate: '{year}' }
        }
        return rule
      })
      this.rulesCache = {
        rules: loadedRules,
        learnedRules: Array.isArray(data.learnedRules) ? data.learnedRules : [],
      }
      if (migrated) {
        await atomicWriteJson(this.rulesPath, this.rulesCache)
      }
    }
    return structuredClone(this.rulesCache)
  }

  async writeRules(data: RulesFileData): Promise<void> {
    const snapshot = structuredClone(data)
    await atomicWriteJson(this.rulesPath, snapshot)
    this.rulesCache = snapshot
  }

  async readSettings(): Promise<AppSettings> {
    if (this.settingsCache === null) {
      const data = await readJsonOrDefault<Partial<AppSettings>>(this.settingsPath, DEFAULT_SETTINGS)
      const theme =
        data.theme === 'light' || data.theme === 'dark' || data.theme === 'system'
          ? data.theme
          : DEFAULT_SETTINGS.theme
      const maxFileSizeMb =
        typeof data.maxFileSizeMb === 'number' && Number.isFinite(data.maxFileSizeMb) && data.maxFileSizeMb >= 1
          ? Math.min(200, Math.round(data.maxFileSizeMb))
          : DEFAULT_SETTINGS.maxFileSizeMb

      this.settingsCache = { theme, importMode: 'move', maxFileSizeMb }
    }
    return structuredClone(this.settingsCache)
  }

  async writeSettings(settings: AppSettings): Promise<void> {
    const snapshot = structuredClone(settings)
    await atomicWriteJson(this.settingsPath, snapshot)
    this.settingsCache = snapshot
  }
}
