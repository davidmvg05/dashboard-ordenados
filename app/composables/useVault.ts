import type {
  AppSettings,
  DocMetaUpdate,
  DocumentRecord,
  DocumentSource,
  FolderNode,
  ImportCandidate,
  ImportCommitItem,
  LearnedRoutingRule,
  MoveResult,
  RoutingRule,
  UndoMoveToken,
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

const BROWSER_RULES_KEY = 'ordenados-browser-rules'

function loadBrowserRules(): RoutingRule[] {
  if (!import.meta.client) return []
  try {
    const raw = window.localStorage.getItem(BROWSER_RULES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as RoutingRule[]) : []
  } catch {
    return []
  }
}

function saveBrowserRules(list: RoutingRule[]): void {
  if (!import.meta.client) return
  try {
    window.localStorage.setItem(BROWSER_RULES_KEY, JSON.stringify(list))
  } catch {
    // Ignore storage quota errors
  }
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
  const openSearch = useState<boolean>('vault:openSearch', () => false)

  const snapshot = useState<VaultSnapshot | null>('vault:snapshot', () => null)
  const browserRules = useState<RoutingRule[]>('vault:browserRules', () => [])
  const loading = useState<boolean>('vault:loading', () => false)
  const error = useState<string | null>('vault:error', () => null)
  const selectedDocId = useState<string | null>('vault:selectedDocId', () => null)
  const importModalOpen = useState<boolean>('vault:importModalOpen', () => false)
  const importCandidates = useState<ImportCandidate[]>('vault:importCandidates', () => [])
  const importProgress = useState<ImportProgressRow[]>('vault:importProgress', () => [])
  const activeDialog = useState<VaultDialogState | null>('vault:activeDialog', () => null)
  const initialized = useState<boolean>('vault:initialized', () => false)

  const isDesktop = computed<boolean>(() => import.meta.client && Boolean(window.api))
  const documents = computed<DocumentRecord[]>(() => snapshot.value?.documents ?? [])
  const folders = computed<FolderNode[]>(() => snapshot.value?.folders ?? [])
  const rules = computed<RoutingRule[]>(() =>
    isDesktop.value ? (snapshot.value?.rules ?? []) : browserRules.value
  )
  const learnedRules = computed<LearnedRoutingRule[]>(() => snapshot.value?.learnedRules ?? [])
  const settings = computed<AppSettings>(() => snapshot.value?.settings ?? DEFAULT_SETTINGS)
  const flatFolders = computed<FolderNode[]>(() => flattenFolderNodes(folders.value))
  const selectedDoc = computed<DocumentRecord | null>(
    () => documents.value.find((doc) => doc.id === selectedDocId.value) ?? null
  )

  function reportError(message: string): void {
    error.value = message
    toast.add({
      title: 'Ocorreu um erro',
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
      reportError('Não foi possível carregar o cofre de documentos.')
      return null
    } finally {
      loading.value = false
    }
  }

  async function init(): Promise<void> {
    if (!import.meta.client || initialized.value) return
    initialized.value = true

    if (!window.api) {
      browserRules.value = loadBrowserRules()
      return
    }

    const loaded = await refresh()
    if (loaded?.settings?.theme) {
      setTheme(loaded.settings.theme, false)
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
            row.errorMessage = 'Não foi possível ler o ficheiro PDF.'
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
            row.errorMessage = 'Duplicado já existente no cofre.'
          }
          continue
        }

        if (row) {
          row.status = 'importing'
          row.percent = 75
        }

        const commitRes = await window.api.import.commit(
          [
            {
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
          ],
          source
        )

        if (!commitRes.ok) {
          if (row) {
            row.status = 'error'
            row.percent = 100
            row.errorMessage = commitRes.error
          }
          continue
        }

        applySnapshot(commitRes.data)
        if (row) {
          row.status = 'done'
          row.percent = 100
          row.resultLabel = `${candidate.suggestedFolder} / ${candidate.fileName}`
        }
      }
      importCandidates.value = [...collected]
      return collected
    } catch {
      reportError('Não foi possível importar os ficheiros PDF selecionados.')
      return collected
    } finally {
      loading.value = false
    }
  }

  async function selectFilesAndAnalyze(): Promise<ImportCandidate[]> {
    if (!import.meta.client || !window.api) {
      toast.add({
        title: 'Disponível na app desktop',
        description: 'A importação de PDFs requer a aplicação Electron.',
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
        title: items.length === 1 ? 'Folha importada' : `${items.length} folhas importadas`,
        description: 'Os ficheiros foram organizados no cofre local.',
        icon: 'i-lucide-check'
      })
      return true
    } catch {
      reportError('Não foi possível concluir a importação dos PDFs.')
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
      title: 'Pasta criada',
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
      title: 'Pasta renomeada',
      description: newName,
      icon: 'i-lucide-check'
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
    applySnapshot(res.data)
    toast.add({
      title: 'Pasta eliminada',
      description: folderPath,
      icon: 'i-lucide-trash-2'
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
    await refresh()
    toast.add({
      title: 'Ficheiro renomeado',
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
      title: 'Movimento anulado',
      description: 'O ficheiro e a regra foram restaurados.',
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
        title: 'Regra de encaminhamento aprendida',
        description: `PDFs semelhantes serão sugeridos para "${targetFolder}".`,
        icon: 'i-lucide-sparkles',
        actions: [
          {
            label: 'Anular',
            onClick: () => {
              void undoMove(undoToken)
            }
          }
        ]
      })
    } else {
      toast.add({
        title: 'Ficheiro movido',
        description: `Movido para "${targetFolder}".`,
        icon: 'i-lucide-folder-input',
        actions: [
          {
            label: 'Anular',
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
    await refresh()
    toast.add({
      title: 'Metadados atualizados',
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
    if (selectedDocId.value === docId) {
      selectedDocId.value = null
    }
    await refresh()
    toast.add({
      title: 'Folha eliminada',
      description: 'O ficheiro foi removido do cofre local.',
      icon: 'i-lucide-trash-2'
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
    if (!import.meta.client) return false
    if (!window.api) {
      const list = [...browserRules.value]
      const now = new Date().toISOString()
      const fullRule: RoutingRule = {
        ...rule,
        createdAt: rule.createdAt ?? now
      }
      const idx = list.findIndex((r) => r.id === fullRule.id)
      if (idx >= 0) {
        list[idx] = fullRule
      } else {
        list.unshift(fullRule)
      }
      browserRules.value = list
      saveBrowserRules(list)
      toast.add({
        title: 'Regra guardada',
        description: rule.name,
        icon: 'i-lucide-check'
      })
      return true
    }
    const res = await window.api.rules.upsert(rule)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    if (snapshot.value) {
      snapshot.value = { ...snapshot.value, rules: res.data }
    }
    toast.add({
      title: 'Regra guardada',
      description: rule.name,
      icon: 'i-lucide-check'
    })
    return true
  }

  async function deleteRule(id: string): Promise<boolean> {
    if (!import.meta.client) return false
    if (!window.api) {
      const next = browserRules.value.filter((r) => r.id !== id)
      browserRules.value = next
      saveBrowserRules(next)
      toast.add({
        title: 'Regra eliminada',
        icon: 'i-lucide-trash-2'
      })
      return true
    }
    const res = await window.api.rules.delete(id)
    if (!res.ok) {
      reportError(res.error)
      return false
    }
    if (snapshot.value) {
      snapshot.value = { ...snapshot.value, rules: res.data }
    }
    toast.add({
      title: 'Regra eliminada',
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
      title: 'Regra aprendida removida',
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
      title: 'Definições guardadas',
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

  return {
    snapshot,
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
    refresh,
    init,
    selectFilesAndAnalyze,
    analyzePaths,
    commitImport,
    openVaultFolder,
    createFolder,
    renameFolder,
    deleteFolder,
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
    closeDialog
  }
}
