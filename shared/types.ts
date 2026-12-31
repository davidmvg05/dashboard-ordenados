export type DocumentType =
  | 'Ordenado'
  | 'Subsídio de Férias'
  | 'Subsídio de Natal'
  | 'Outro'

export type DocumentSource = 'batch' | 'drag-drop'

export interface DocumentRecord {
  id: string
  fileName: string
  relativePath: string
  folderPath: string
  year: number
  month: number
  docType: DocumentType
  grossAmount?: number
  netAmount?: number
  entity?: string
  notes?: string
  sizeBytes: number
  sha256: string
  importedAt: string
  source: DocumentSource
  matchedRuleId?: string
  suggestedByLearnedRule?: boolean
}

export interface FolderNode {
  name: string
  path: string
  kind: 'year' | 'month' | 'custom'
  year?: number
  month?: number
  children?: FolderNode[]
  count: number
}

export interface RoutingRule {
  id: string
  name: string
  pattern: string
  matchField: 'filename' | 'content' | 'both'
  targetFolderTemplate: string
  docType?: DocumentType
  enabled: boolean
  createdAt: string
}

export interface LearnedRoutingRule {
  id: string
  signature: string
  targetFolderTemplate: string
  matchTokens: string[]
  docType?: DocumentType
  confidence: number
  hits: number
  updatedAt: string
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system'
  importMode: 'move'
  maxFileSizeMb: number
}

export interface ImportCandidate {
  tempId: string
  sourcePath: string
  fileName: string
  year: number
  month: number
  docType: DocumentType
  grossAmount?: number
  netAmount?: number
  entity?: string
  suggestedFolder: string
  suggestedFolderReason: 'learned' | 'manual' | 'date' | 'new-folder'
  matchedRuleId?: string
  createNewFolder?: boolean
  isDuplicate: boolean
  duplicateOfId?: string
  duplicateOfName?: string
  sha256: string
  signature: string
  matchTokens: string[]
  error?: string
}

export interface ImportCommitItem {
  sourcePath: string
  fileName: string
  year: number
  month: number
  docType: DocumentType
  grossAmount?: number
  netAmount?: number
  entity?: string
  notes?: string
  targetFolder: string
  deleteSource?: boolean
}

export interface UndoMoveToken {
  docId: string
  previousRelativePath: string
  previousFolderPath: string
  previousRuleId?: string
  createdLearnedRuleId?: string
  previousLearnedRuleSnapshot?: LearnedRoutingRule
}

export interface MoveResult {
  document: DocumentRecord
  learnedRule?: LearnedRoutingRule
  undoToken: UndoMoveToken
}

export interface VaultSnapshot {
  documents: DocumentRecord[]
  folders: FolderNode[]
  rules: RoutingRule[]
  learnedRules: LearnedRoutingRule[]
  settings: AppSettings
  vaultRoot: string
}

export type IpcResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string }

export interface DocMetaUpdate {
  year?: number
  month?: number
  docType?: DocumentType
  grossAmount?: number | null
  netAmount?: number | null
  entity?: string | null
  notes?: string | null
}

export interface RulesListResult {
  rules: RoutingRule[]
  learnedRules: LearnedRoutingRule[]
}

export interface FeedbackPayload {
  email: string
  message: string
}

export interface FeedbackSubmitResult {
  sentAt: string
}

export type FeedbackErrorCode =
  | 'INVALID_EMAIL'
  | 'EMPTY_MESSAGE'
  | 'MESSAGE_TOO_LONG'
  | 'COOLDOWN'
  | 'TIMEOUT'
  | 'NETWORK'
  | 'SERVER'

export type AppLanguage = 'de' | 'en' | 'es' | 'fr' | 'pt'

export interface AppBootstrapConfig {
  vaultRoot: string
  defaultVaultRoot: string
  language: AppLanguage
  onboardingCompleted: boolean
}

export type UpdateState =
  | 'idle'
  | 'checking'
  | 'available'
  | 'not-available'
  | 'error'

export interface UpdateStatus {
  state: UpdateState
  currentVersion: string
  availableVersion?: string
  releaseUrl?: string
  assetName?: string
  assetUrl?: string
  canAutoUpdate?: boolean
  message?: string
}

export interface OnboardingPayload {
  language: AppLanguage
  theme: 'light' | 'dark'
  vaultRoot?: string
}

export interface ChangeVaultResult {
  bootstrap: AppBootstrapConfig
  snapshot: VaultSnapshot
  migratedCount: number
}

export interface DeleteFolderResult {
  snapshot: VaultSnapshot
  undoId: string
}

export interface DeleteDocResult {
  undoId: string
}

export interface DesktopApi {
  app: {
    getVersion: () => Promise<string>
    getBootstrap: () => Promise<IpcResult<AppBootstrapConfig>>
    completeOnboarding: (payload: OnboardingPayload) => Promise<IpcResult<{ bootstrap: AppBootstrapConfig; snapshot: VaultSnapshot }>>
    setLanguage: (language: AppLanguage) => Promise<IpcResult<AppBootstrapConfig>>
    pickVaultFolder: () => Promise<IpcResult<string | null>>
    changeVaultFolder: (targetPath: string) => Promise<IpcResult<ChangeVaultResult>>
  }
  updates: {
    check: (showNoUpdateDialog?: boolean) => Promise<IpcResult<UpdateStatus>>
    install: () => Promise<IpcResult<void>>
    getStatus: () => Promise<IpcResult<UpdateStatus>>
  }
  vault: {
    list: () => Promise<IpcResult<VaultSnapshot>>
    createFolder: (folderPath: string) => Promise<IpcResult<FolderNode[]>>
    renameFolder: (oldPath: string, newName: string) => Promise<IpcResult<VaultSnapshot>>
    deleteFolder: (folderPath: string) => Promise<IpcResult<DeleteFolderResult>>
    restoreDeleted: (undoId: string) => Promise<IpcResult<VaultSnapshot>>
    openExternal: (docId: string) => Promise<IpcResult<void>>
    revealInFolder: (docId: string) => Promise<IpcResult<void>>
    openVaultFolder: () => Promise<IpcResult<void>>
  }
  doc: {
    previewUrl: (docId: string) => Promise<IpcResult<string>>
    rename: (docId: string, newFileName: string) => Promise<IpcResult<DocumentRecord>>
    move: (docId: string, targetFolder: string, learnRule?: boolean) => Promise<IpcResult<MoveResult>>
    undoMove: (token: UndoMoveToken) => Promise<IpcResult<VaultSnapshot>>
    updateMeta: (docId: string, patch: DocMetaUpdate) => Promise<IpcResult<DocumentRecord>>
    delete: (docId: string) => Promise<IpcResult<DeleteDocResult>>
  }
  import: {
    selectFiles: () => Promise<IpcResult<string[]>>
    analyzeBatch: (filePaths: string[], source?: DocumentSource) => Promise<IpcResult<ImportCandidate[]>>
    commit: (items: ImportCommitItem[], source?: DocumentSource) => Promise<IpcResult<VaultSnapshot>>
    getPathForFile: (file: File) => string
  }
  rules: {
    list: () => Promise<IpcResult<RulesListResult>>
    upsert: (rule: Omit<RoutingRule, 'createdAt'> & { createdAt?: string }) => Promise<IpcResult<RoutingRule[]>>
    delete: (id: string) => Promise<IpcResult<RoutingRule[]>>
    deleteLearned: (id: string) => Promise<IpcResult<LearnedRoutingRule[]>>
  }
  settings: {
    get: () => Promise<IpcResult<AppSettings>>
    update: (patch: Partial<AppSettings>) => Promise<IpcResult<AppSettings>>
  }
  window: {
    setTitleBarTheme: (isDark: boolean) => Promise<void>
  }
  feedback: {
    submit: (payload: FeedbackPayload) => Promise<IpcResult<FeedbackSubmitResult>>
  }
}

declare global {
  interface Window {
    api?: DesktopApi
  }
}
