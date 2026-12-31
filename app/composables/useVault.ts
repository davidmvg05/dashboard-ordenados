import type {
  AppBootstrapConfig,
  AppSettings,
  ChangeVaultResult,
  DocMetaUpdate,
  DocumentRecord,
  DocumentSource,
  FeedbackPayload,
  FeedbackSubmitResult,
  FolderNode,
  ImportCandidate,
  ImportCommitItem,
  IpcResult,
  LearnedRoutingRule,
  MoveResult,
  OnboardingPayload,
  RoutingRule,
  UndoMoveToken,
  UpdateStatus,
  VaultSnapshot
} from '#shared/types'

export interface ImportProgressRow {
  filePath: string
  fileName: string
  status: 'pending' | 'reading' | 'importing' | 'done' | 'duplicate' | 'error'
  percent: number
  resultLabel?: string
  errorMessage?: string
}

export type VaultDialogState =
  | { type: 'create-folder'; parentPath?: string }
  | { type: 'rename-folder'; folder: FolderNode }
  | { type: 'delete-folder'; folder: FolderNode }
  | { type: 'rename-doc'; doc: DocumentRecord }
  | { type: 'move-doc'; doc: DocumentRecord }
  | { type: 'edit-meta'; doc: DocumentRecord }
  | { type: 'delete-doc'; doc: DocumentRecord }

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  importMode: 'move',
  maxFileSizeMb: 25
}

export function getFilePathFromDrop(file: File): string | null {
  if (import.meta.client && window.api?.import?.getPathForFile) {
    try {
      const resolved = window.api.import.getPathForFile(file)
      if (typeof resolved === 'string' && resolved.length > 0) return resolved
    } catch {
      // Fallback below
    }
  }
  const withPath = file as File & { path?: unknown }
  return typeof withPath.path === 'string' && withPath.path.length > 0 ? withPath.path : null
}

function flattenFolderNodes(nodes: FolderNode[]): FolderNode[] {
  const result: FolderNode[] = []
  for (const node of nodes) {
    result.push(node)
    if (node.children?.length) {
      result.push(...flattenFolderNodes(node.children))
    }
  }
  return result
}

export function useVault() {
  const toast = useToast()
  const { setTheme } = useTheme()
  const { t, setLanguage } = useI18n()
  const openSearch = useState<boolean>('vault:openSearch', () => false)

  const snapshot = useState<VaultSnapshot | null>('vault:snapshot', () => null)
  const bootstrap = useState<AppBootstrapConfig | null>('vault:bootstrap', () => null)
  const appVersion = useState<string>('vault:appVersion', () => '0.1.1')
  const updateStatus = useState<UpdateStatus>('vault:updateStatus', () => ({
    state: 'idle',
    currentVersion: '0.1.1'
  }))
  const onboardingOpen = useState<boolean>('vault:onboardingOpen', () => false)
  const loading = useState<boolean>('vault:loading', () => false)
  const error = useState<string | null>('vault:error', () => null)
  const selectedDocId = useState<string | null>('vault:selectedDocId', () => null)
  const importModalOpen = useState<boolean>('vault:importModalOpen', () => false)
  const importCandidates = useState<ImportCandidate[]>('vault:importCandidates', () => [])
  const importProgress = useState<ImportProgressRow[]>('vault:importProgress', () => [])
  const activeDialog = useState<VaultDialogState | null>('vault:activeDialog', () => null)
  const contactModalOpen = useState<boolean>('vault:contactModalOpen', () => false)
  const initialized = useState<boolean>('vault:initialized', () => false)

  const isDesktop = computed<boolean>(() => import.meta.client && Boolean(window.api))
  const documents = computed<DocumentRecord[]>(() => snapshot.value?.documents ?? [])
  const folders = computed<FolderNode[]>(() => snapshot.value?.folders ?? [])
  const rules = computed<RoutingRule[]>(() =>
    isDesktop.value ? (snapshot.value?.rules ?? []) : []
  )
  const learnedRules = computed<LearnedRoutingRule[]>(() => snapshot.value?.learnedRules ?? [])
  const settings = computed<AppSettings>(() => snapshot.value?.settings ?? DEFAULT_SETTINGS)
  const vaultRoot = computed<string>(
    () => bootstrap.value?.vaultRoot || snapshot.value?.vaultRoot || ''
  )
  const flatFolders = computed<FolderNode[]>(() => flattenFolderNodes(folders.value))
  const selectedDoc = computed<DocumentRecord | null>(
    () => documents.value.find((doc) => doc.id === selectedDocId.value) ?? null
  )

  function reportError(message: string): void {
    error.value = message
    toast.add({
      title: t('common.errorTitle'),
      description: message,
      icon: 'i-lucide-alert-circle'
    })
  }

  function applySnapshot(next: VaultSnapshot): void {
    snapshot.value = next
    if (selectedDocId.value && !next.documents.some((d) => d.id === selectedDocId.value)) {
      selectedDocId.value = null
    }
  }

  function replaceDocInSnapshot(updated: DocumentRecord): void {
    if (!snapshot.value) return
    const idx = snapshot.value.documents.findIndex((d) => d.id === updated.id)
    if (idx < 0) return
    const nextDocs = [...snapshot.value.documents]
    nextDocs[idx] = updated
    snapshot.value = { ...snapshot.value, documents: nextDocs }
  }

  async function refresh(): Promise<VaultSnapshot | null> {
    if (!import.meta.client || !window.api) return null
    loading.value = true
    error.value = null
    try {
      const res = await window.api.vault.list()
      if (!res.ok) {
        reportError(res.error)
        return null
      }
      applySnapshot(res.data)
      return res.data
    } catch {
      reportError(t('toasts.vaultLoadError'))
      return null
    } finally {
      loading.value = false
    }
  }

  async function init(): Promise<void> {
    if (!import.meta.client || initialized.value) return
    initialized.value = true

    if (!window.api) {
      return
    }

    const [bootstrapRes, versionRes, loaded] = await Promise.all([
      window.api.app?.getBootstrap ? window.api.app.getBootstrap() : Promise.resolve(null),
      window.api.app?.getVersion ? window.api.app.getVersion() : Promise.resolve(null),
      refresh()
    ])

    if (typeof versionRes === 'string' && versionRes.trim()) {
      appVersion.value = versionRes.trim()
      updateStatus.value = {
        ...updateStatus.value,
        currentVersion: versionRes.trim()
      }
    }

    if (bootstrapRes && bootstrapRes.ok) {
      bootstrap.value = bootstrapRes.data
      setLanguage(bootstrapRes.data.language, false)
      if (!bootstrapRes.data.onboardingCompleted) {
        onboardingOpen.value = true
      }
    }

    if (loaded?.settings?.theme) {
      setTheme(loaded.settings.theme, false)
    }
  }

  async function completeOnboarding(payload: OnboardingPayload): Promise<boolean> {
    if (!import.meta.client || !window.api?.app?.completeOnboarding) {
      setLanguage(payload.language, false)
      setTheme(payload.theme, false)
      onboardingOpen.value = false
      return true
    }

    loading.value = true
    error.value = null
    try {
      const res = await window.api.app.completeOnboarding(payload)
      if (!res.ok) {
        reportError(res.error)
        return false
      }
      bootstrap.value = res.data.bootstrap
      applySnapshot(res.data.snapshot)
      setLanguage(res.data.bootstrap.language, false)
      setTheme(res.data.snapshot.settings.theme, false)
      onboardingOpen.value = false
      return true
    } catch {
      reportError(t('dialogs.genericError'))
      return false
    } finally {
      loading.value = false
    }
  }

  async function pickVaultFolder(): Promise<string | null> {
    if (!import.meta.client || !window.api?.app?.pickVaultFolder) {
      toast.add({
        title: t('common.desktopOnly'),
        description: t('common.desktopOnlyDesc'),
        icon: 'i-lucide-info'
      })
      return null
    }
    try {
      const res = await window.api.app.pickVaultFolder()
      if (!res.ok) {
        reportError(res.error)
        return null
      }
      return res.data
    } catch {
      reportError(t('toasts.vaultPickError'))
      return null
    }
  }

  async function changeVaultFolder(targetPath: string): Promise<ChangeVaultResult | null> {
    if (!import.meta.client || !window.api?.app?.changeVaultFolder) return null
    loading.value = true
    error.value = null
    try {
      const res = await window.api.app.changeVaultFolder(targetPath)
      if (!res.ok) {
        reportError(res.error)
        return null
      }
      bootstrap.value = res.data.bootstrap
      applySnapshot(res.data.snapshot)
      toast.add({
        title: t('profile.folderChangedTitle'),
        description: res.data.migratedCount > 0
          ? t('profile.folderChangedMigrated', {
              count: res.data.migratedCount,
              path: res.data.bootstrap.vaultRoot
            })
          : t('profile.folderChangedDesc', { path: res.data.bootstrap.vaultRoot }),
        icon: 'i-lucide-check'
      })
      return res.data
    } catch {
      reportError(t('toasts.vaultChangeError'))
      return null
    } finally {
      loading.value = false
    }
  }

  async function checkForUpdates(showNoUpdateDialog = true): Promise<UpdateStatus | null> {
    if (!import.meta.client || !window.api?.updates?.check) return null
    updateStatus.value = {
      ...updateStatus.value,
      state: 'checking',
      currentVersion: appVersion.value
    }
    try {
      const res = await window.api.updates.check(showNoUpdateDialog)
      if (!res.ok) {
        updateStatus.value = {
          state: 'error',
          currentVersion: appVersion.value,
          message: res.error
        }
        toast.add({
          title: t('toasts.updateErrorTitle'),
          description: res.error,
          icon: 'i-lucide-alert-circle'
        })
        return updateStatus.value
      }
      updateStatus.value = res.data
      if (res.data.state === 'available' && res.data.availableVersion) {
        toast.add({
          title: t('toasts.updateAvailableTitle'),
          description: t('toasts.updateAvailableDesc', { version: res.data.availableVersion }),
          icon: 'i-lucide-download'
        })
      }
      return res.data
    } catch {
      updateStatus.value = {
        state: 'error',
        currentVersion: appVersion.value
      }
      toast.add({
        title: t('toasts.updateErrorTitle'),
        icon: 'i-lucide-alert-circle'
      })
      return updateStatus.value
    }
  }

  async function installUpdate(): Promise<void> {
    if (!import.meta.client || !window.api?.updates?.install) return
    try {
      const res = await window.api.updates.install()
      if (!res.ok) {
        reportError(res.error)
      }
    } catch {
      reportError(t('toasts.updateInstallError'))
    }
  }

  async function analyzePaths(
    filePaths: string[],
    source: DocumentSource = 'batch'
  ): Promise<ImportCandidate[]> {
    if (!import.meta.client || !window.api || filePaths.length === 0) return []
    loading.value = true
    error.value = null
    importCandidates.value = []
    importProgress.value = filePaths.map((fp) => ({
      filePath: fp,
      fileName: fp.split(/[\\/]/).pop() || fp,
      status: 'pending',
      percent: 10
    }))
    importModalOpen.value = true

    const collected: ImportCandidate[] = []
    const pendingCommits: Array<{ rowIndex: number; candidate: ImportCandidate; item: ImportCommitItem }> = []
    try {
      for (let i = 0; i < filePaths.length; i += 1) {
        const currentPath = filePaths[i]!
        const row = importProgress.value[i]
        if (row) {
          row.status = 'reading'
          row.percent = 35
        }
        const res = await window.api.import.analyzeBatch([currentPath], source)
        if (!res.ok) {
          if (row) {
            row.status = 'error'
            row.percent = 100
            row.errorMessage = res.error
          }
          continue
        }
        const candidate = res.data[0]
        if (!candidate) {
          if (row) {
            row.status = 'error'
            row.percent = 100
            row.errorMessage = t('importModal.readError')
          }
          continue
        }
        collected.push(candidate)
        if (candidate.error) {
          if (row) {
            row.status = 'error'
            row.percent = 100
            row.errorMessage = candidate.error
          }
          continue
        }
        if (candidate.isDuplicate) {
          if (row) {
            row.status = 'duplicate'
            row.percent = 100
            row.errorMessage = t('importModal.duplicateDesc')
          }
          continue
        }

        if (row) {
          row.status = 'importing'
          row.percent = 75
        }

        pendingCommits.push({
          rowIndex: i,
          candidate,
          item: {
            sourcePath: candidate.sourcePath,
            fileName: candidate.fileName,
            year: candidate.year,
            month: candidate.month,
            docType: candidate.docType,
            targetFolder: candidate.suggestedFolder,
            grossAmount: candidate.grossAmount,
            netAmount: candidate.netAmount,
            entity: candidate.entity,
            deleteSource: true
          }
        })
      }

      if (pendingCommits.length > 0) {
        const commitRes = await window.api.import.commit(
          pendingCommits.map((entry) => entry.item),
          source
        )
        if (!commitRes.ok) {
          for (const entry of pendingCommits) {
            const row = importProgress.value[entry.rowIndex]
            if (row) {
              row.status = 'error'
              row.percent = 100
              row.errorMessage = commitRes.error
            }
          }
        } else {
          applySnapshot(commitRes.data)
          for (const entry of pendingCommits) {
            const row = importProgress.value[entry.rowIndex]
            if (row) {
              row.status = 'done'
              row.percent = 100
              row.resultLabel = `${entry.candidate.suggestedFolder} / ${entry.candidate.fileName}`
            }
          }
        }
      }

      importCandidates.value = [...collected]
      return collected
    } catch {
      const batchError = t('importModal.importBatchError')
      for (const row of importProgress.value) {
        if (row.status === 'importing') {
          row.status = 'error'
          row.percent = 100
          row.errorMessage = batchError
        }
      }
      reportError(batchError)
      return collected
    } finally {
      loading.value = false
    }
  }

  async function selectFilesAndAnalyze(): Promise<ImportCandidate[]> {
    if (!import.meta.client || !window.api) {
      toast.add({
        title: t('common.desktopOnly'),
        description: t('common.desktopOnlyDesc'),
        icon: 'i-lucide-info'
      })
      return []
    }
    const picked = await window.api.import.selectFiles()
    if (!picked.ok) {
      reportError(picked.error)
      return []
    }
    if (!picked.data.length) return []
    return analyzePaths(picked.data, 'batch')
  }

  async function commitImport(
    items: ImportCommitItem[],
    source: DocumentSource = 'batch'
  ): Promise<boolean> {
    if (!import.meta.client || !window.api || items.length === 0) return false
    loading.value = true
    error.value = null
    try {
      const res = await window.api.import.commit(items, source)
      if (!res.ok) {
        reportError(res.error)
        return false
      }
      applySnapshot(res.data)
      importModalOpen.value = false
      importCandidates.value = []
      toast.add({
        title: items.length === 1
          ? t('importModal.importedOne')
          : t('importModal.importedMany', { count: items.length }),
        description: t('importModal.importedDesc'),
        icon: 'i-lucide-check'
      })
      return true
    } catch {
      reportError(t('toasts.importCommitError'))
      return false
    } finally {
      loading.value = false
    }
  }

  async function openVaultFolder(): Promise<void> {
    if (!import.meta.client || !window.api) return
    const res = await window.api.vault.openVaultFolder()
    if (!res.ok) reportError(res.error)
  }

  async function createFolder(folderPath: string): Promise<boolean> {
    if (!import.meta.client || !window.api) return false
    const res = await window.api.vault.createFolder(folderPath)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    if (snapshot.value) {
      snapshot.value = { ...snapshot.value, folders: res.data }
    }
    toast.add({
      title: t('toasts.folderCreated'),
      description: folderPath,
      icon: 'i-lucide-folder-plus'
    })
    return true
  }

  async function renameFolder(oldPath: string, newName: string): Promise<boolean> {
    if (!import.meta.client || !window.api) return false
    const res = await window.api.vault.renameFolder(oldPath, newName)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    applySnapshot(res.data)
    toast.add({
      title: t('toasts.folderRenamed'),
      description: newName,
      icon: 'i-lucide-check'
    })
    return true
  }

  async function restoreDeleted(undoId: string): Promise<boolean> {
    if (!import.meta.client || !window.api?.vault?.restoreDeleted) return false
    const res = await window.api.vault.restoreDeleted(undoId)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    applySnapshot(res.data)
    toast.add({
      title: t('toasts.restored'),
      icon: 'i-lucide-undo-2'
    })
    return true
  }

  async function deleteFolder(folderPath: string): Promise<boolean> {
    if (!import.meta.client || !window.api) return false
    const res = await window.api.vault.deleteFolder(folderPath)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    applySnapshot(res.data.snapshot)
    const { undoId } = res.data
    toast.add({
      title: t('toasts.folderDeleted'),
      description: folderPath,
      icon: 'i-lucide-trash-2',
      orientation: 'horizontal',
      close: false,
      duration: 8000,
      actions: [
        {
          icon: 'i-lucide-undo-2',
          color: 'neutral',
          variant: 'ghost',
          size: 'sm',
          onClick: () => {
            void restoreDeleted(undoId)
          }
        }
      ]
    })
    return true
  }

  async function renameDoc(docId: string, newFileName: string): Promise<DocumentRecord | null> {
    if (!import.meta.client || !window.api) return null
    const res = await window.api.doc.rename(docId, newFileName)
    if (!res.ok) {
      reportError(res.error)
      return null
    }
    replaceDocInSnapshot(res.data)
    toast.add({
      title: t('toasts.fileRenamed'),
      description: res.data.fileName,
      icon: 'i-lucide-check'
    })
    return res.data
  }

  async function undoMove(token: UndoMoveToken): Promise<boolean> {
    if (!import.meta.client || !window.api) return false
    const res = await window.api.doc.undoMove(token)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    applySnapshot(res.data)
    toast.add({
      title: t('toasts.moveUndone'),
      description: t('toasts.moveUndoneDesc'),
      icon: 'i-lucide-undo-2'
    })
    return true
  }

  async function moveDoc(
    docId: string,
    targetFolder: string,
    learnRule = true
  ): Promise<MoveResult | null> {
    if (!import.meta.client || !window.api) return null
    const res = await window.api.doc.move(docId, targetFolder, learnRule)
    if (!res.ok) {
      reportError(res.error)
      return null
    }
    await refresh()
    const { learnedRule, undoToken } = res.data
    if (learnedRule) {
      toast.add({
        title: t('toasts.learnedRuleTitle'),
        description: t('toasts.learnedRuleDesc', { folder: targetFolder }),
        icon: 'i-lucide-sparkles',
        actions: [
          {
            label: t('toasts.undo'),
            onClick: () => {
              void undoMove(undoToken)
            }
          }
        ]
      })
    } else {
      toast.add({
        title: t('toasts.fileMoved'),
        description: t('toasts.fileMovedDesc', { folder: targetFolder }),
        icon: 'i-lucide-folder-input',
        actions: [
          {
            label: t('toasts.undo'),
            onClick: () => {
              void undoMove(undoToken)
            }
          }
        ]
      })
    }
    return res.data
  }

  async function updateDocMeta(
    docId: string,
    patch: DocMetaUpdate
  ): Promise<DocumentRecord | null> {
    if (!import.meta.client || !window.api) return null
    const res = await window.api.doc.updateMeta(docId, patch)
    if (!res.ok) {
      reportError(res.error)
      return null
    }
    replaceDocInSnapshot(res.data)
    toast.add({
      title: t('toasts.metaUpdated'),
      description: res.data.fileName,
      icon: 'i-lucide-check'
    })
    return res.data
  }

  async function deleteDoc(docId: string): Promise<boolean> {
    if (!import.meta.client || !window.api) return false
    const res = await window.api.doc.delete(docId)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    const { undoId } = res.data
    if (selectedDocId.value === docId) {
      selectedDocId.value = null
    }
    await refresh()
    toast.add({
      title: t('toasts.fileDeleted'),
      description: t('toasts.fileDeletedDesc'),
      icon: 'i-lucide-trash-2',
      orientation: 'horizontal',
      close: false,
      duration: 8000,
      actions: [
        {
          icon: 'i-lucide-undo-2',
          color: 'neutral',
          variant: 'ghost',
          size: 'sm',
          onClick: () => {
            void restoreDeleted(undoId)
          }
        }
      ]
    })
    return true
  }

  async function previewUrl(docId: string): Promise<string | null> {
    if (!import.meta.client || !window.api) return null
    const res = await window.api.doc.previewUrl(docId)
    if (!res.ok) {
      reportError(res.error)
      return null
    }
    return res.data
  }

  async function openExternal(docId: string): Promise<void> {
    if (!import.meta.client || !window.api) return
    const res = await window.api.vault.openExternal(docId)
    if (!res.ok) reportError(res.error)
  }

  async function revealInFolder(docId: string): Promise<void> {
    if (!import.meta.client || !window.api) return
    const res = await window.api.vault.revealInFolder(docId)
    if (!res.ok) reportError(res.error)
  }

  async function upsertRule(
    rule: Omit<RoutingRule, 'createdAt'> & { createdAt?: string }
  ): Promise<boolean> {
    if (!import.meta.client || !window.api) return false
    const res = await window.api.rules.upsert(rule)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    if (snapshot.value) {
      snapshot.value = { ...snapshot.value, rules: res.data }
    }
    toast.add({
      title: t('toasts.ruleSaved'),
      description: rule.name,
      icon: 'i-lucide-check'
    })
    return true
  }

  async function deleteRule(id: string): Promise<boolean> {
    if (!import.meta.client || !window.api) return false
    const res = await window.api.rules.delete(id)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    if (snapshot.value) {
      snapshot.value = { ...snapshot.value, rules: res.data }
    }
    toast.add({
      title: t('toasts.ruleDeleted'),
      icon: 'i-lucide-trash-2'
    })
    return true
  }

  async function deleteLearnedRule(id: string): Promise<boolean> {
    if (!import.meta.client || !window.api) return false
    const res = await window.api.rules.deleteLearned(id)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    if (snapshot.value) {
      snapshot.value = { ...snapshot.value, learnedRules: res.data }
    }
    toast.add({
      title: t('toasts.learnedRuleDeleted'),
      icon: 'i-lucide-trash-2'
    })
    return true
  }

  async function updateSettings(patch: Partial<AppSettings>): Promise<boolean> {
    if (!import.meta.client || !window.api) return false
    const res = await window.api.settings.update(patch)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    if (snapshot.value) {
      snapshot.value = { ...snapshot.value, settings: res.data }
    }
    if (patch.theme) {
      setTheme(patch.theme, false)
    }
    toast.add({
      title: t('toasts.settingsSaved'),
      icon: 'i-lucide-check'
    })
    return true
  }

  function openDialog(dialog: VaultDialogState): void {
    activeDialog.value = dialog
  }

  function closeDialog(): void {
    activeDialog.value = null
  }

  async function submitFeedback(
    payload: FeedbackPayload
  ): Promise<IpcResult<FeedbackSubmitResult>> {
    if (!import.meta.client || !window.api?.feedback?.submit) {
      return { ok: false, error: 'NETWORK' }
    }
    return await window.api.feedback.submit(payload)
  }

  return {
    snapshot,
    bootstrap,
    appVersion,
    updateStatus,
    onboardingOpen,
    vaultRoot,
    documents,
    folders,
    rules,
    learnedRules,
    settings,
    loading,
    error,
    selectedDocId,
    selectedDoc,
    importModalOpen,
    importCandidates,
    importProgress,
    isDesktop,
    flatFolders,
    openSearch,
    activeDialog,
    contactModalOpen,
    refresh,
    init,
    completeOnboarding,
    pickVaultFolder,
    changeVaultFolder,
    checkForUpdates,
    installUpdate,
    selectFilesAndAnalyze,
    analyzePaths,
    commitImport,
    openVaultFolder,
    createFolder,
    renameFolder,
    deleteFolder,
    restoreDeleted,
    renameDoc,
    moveDoc,
    undoMove,
    updateDocMeta,
    deleteDoc,
    previewUrl,
    openExternal,
    revealInFolder,
    upsertRule,
    deleteRule,
    deleteLearnedRule,
    updateSettings,
    openDialog,
    closeDialog,
    submitFeedback
  }
}
