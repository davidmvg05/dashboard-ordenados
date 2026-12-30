import { contextBridge, ipcRenderer, webUtils } from 'electron'
import type {
  AppLanguage,
  AppSettings,
  DesktopApi,
  DocMetaUpdate,
  DocumentSource,
  FeedbackPayload,
  ImportCommitItem,
  OnboardingPayload,
  RoutingRule,
  UndoMoveToken,
} from '../../shared/types'

const api: DesktopApi = {
  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    getBootstrap: () => ipcRenderer.invoke('app:getBootstrap'),
    completeOnboarding: (payload: OnboardingPayload) =>
      ipcRenderer.invoke('app:completeOnboarding', payload),
    setLanguage: (language: AppLanguage) => ipcRenderer.invoke('app:setLanguage', language),
    pickVaultFolder: () => ipcRenderer.invoke('app:pickVaultFolder'),
    changeVaultFolder: (targetPath: string) =>
      ipcRenderer.invoke('app:changeVaultFolder', targetPath),
  },
  updates: {
    check: (showNoUpdateDialog?: boolean) =>
      ipcRenderer.invoke('updates:check', showNoUpdateDialog),
    install: () => ipcRenderer.invoke('updates:install'),
    getStatus: () => ipcRenderer.invoke('updates:getStatus'),
  },
  vault: {
    list: () => ipcRenderer.invoke('vault:list'),
    createFolder: (folderPath: string) => ipcRenderer.invoke('vault:createFolder', folderPath),
    renameFolder: (oldPath: string, newName: string) =>
      ipcRenderer.invoke('vault:renameFolder', oldPath, newName),
    deleteFolder: (folderPath: string) => ipcRenderer.invoke('vault:deleteFolder', folderPath),
    restoreDeleted: (undoId: string) => ipcRenderer.invoke('vault:restoreDeleted', undoId),
    openExternal: (docId: string) => ipcRenderer.invoke('vault:openExternal', docId),
    revealInFolder: (docId: string) => ipcRenderer.invoke('vault:revealInFolder', docId),
    openVaultFolder: () => ipcRenderer.invoke('vault:openVaultFolder'),
  },
  doc: {
    previewUrl: (docId: string) => ipcRenderer.invoke('doc:previewUrl', docId),
    rename: (docId: string, newFileName: string) =>
      ipcRenderer.invoke('doc:rename', docId, newFileName),
    move: (docId: string, targetFolder: string, learnRule?: boolean) =>
      ipcRenderer.invoke('doc:move', docId, targetFolder, learnRule),
    undoMove: (token: UndoMoveToken) => ipcRenderer.invoke('doc:undoMove', token),
    updateMeta: (docId: string, patch: DocMetaUpdate) =>
      ipcRenderer.invoke('doc:updateMeta', docId, patch),
    delete: (docId: string) => ipcRenderer.invoke('doc:delete', docId),
  },
  import: {
    selectFiles: () => ipcRenderer.invoke('import:selectFiles'),
    analyzeBatch: (filePaths: string[], source?: DocumentSource) =>
      ipcRenderer.invoke('import:analyzeBatch', filePaths, source),
    commit: (items: ImportCommitItem[], source?: DocumentSource) =>
      ipcRenderer.invoke('import:commit', items, source),
    getPathForFile: (file: File) => webUtils.getPathForFile(file),
  },
  rules: {
    list: () => ipcRenderer.invoke('rules:list'),
    upsert: (rule: Omit<RoutingRule, 'createdAt'> & { createdAt?: string }) =>
      ipcRenderer.invoke('rules:upsert', rule),
    delete: (id: string) => ipcRenderer.invoke('rules:delete', id),
    deleteLearned: (id: string) => ipcRenderer.invoke('rules:deleteLearned', id),
  },
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    update: (patch: Partial<AppSettings>) => ipcRenderer.invoke('settings:update', patch),
  },
  window: {
    setTitleBarTheme: (isDark: boolean) => ipcRenderer.invoke('window:setTitleBarTheme', isDark),
  },
  feedback: {
    submit: (payload: FeedbackPayload) => ipcRenderer.invoke('feedback:submit', payload),
  },
}

contextBridge.exposeInMainWorld('api', api)
