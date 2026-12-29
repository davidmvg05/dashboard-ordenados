import fs from 'node:fs/promises'
import path from 'node:path'
import type {
  AppSettings,
  DocumentRecord,
  LearnedRoutingRule,
  RoutingRule,
} from '../../shared/types'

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
      name: 'Subsídio de Férias',
      pattern: 'subs[ií]dio\\s+de\\s+f[eé]rias',
      matchField: 'both',
      targetFolderTemplate: '{year}',
      docType: 'Subsídio de Férias',
      enabled: true,
      createdAt: now,
    },
    {
      id: 'default-subsidio-natal',
      name: 'Subsídio de Natal',
      pattern: 'subs[ií]dio\\s+de\\s+natal',
      matchField: 'both',
      targetFolderTemplate: '{year}',
      docType: 'Subsídio de Natal',
      enabled: true,
      createdAt: now,
    },
    {
      id: 'default-recibo-vencimento',
      name: 'Recibo de Vencimento / Ordenado',
      pattern: 'recibo\\s+de\\s+(vencimento|ordenado)|folha\\s+de\\s+ordenado|vencimento\\s+base',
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

export class VaultStore {
  readonly vaultRoot: string
  readonly filesRoot: string
  readonly metaRoot: string
  readonly indexPath: string
  readonly rulesPath: string
  readonly settingsPath: string

  private indexCache: DocumentRecord[] | null = null
  private rulesCache: RulesFileData | null = null
  private settingsCache: AppSettings | null = null

  constructor(vaultRoot: string) {
    this.vaultRoot = path.resolve(vaultRoot)
    this.filesRoot = path.join(this.vaultRoot, 'files')
    this.metaRoot = path.join(this.vaultRoot, 'meta')
    this.indexPath = path.join(this.metaRoot, 'index.json')
    this.rulesPath = path.join(this.metaRoot, 'rules.json')
    this.settingsPath = path.join(this.metaRoot, 'settings.json')
  }

  async init(): Promise<void> {
    await fs.mkdir(this.filesRoot, { recursive: true })
    await fs.mkdir(this.metaRoot, { recursive: true })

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
