import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { dialog, ipcMain, shell, type BrowserWindow } from 'electron'
import type {
  AppSettings,
  DocMetaUpdate,
  DocumentRecord,
  DocumentSource,
  DocumentType,
  ImportCandidate,
  ImportCommitItem,
  IpcResult,
  MoveResult,
  RoutingRule,
  UndoMoveToken,
  VaultSnapshot,
} from '../../shared/types'
import { learnFromMove, routeDocument } from './folder-router'
import { buildStandardFileName, parsePdfFile } from './pdf-parser'
import type { VaultStore } from './store'
import {
  buildFolderTree,
  computeFileSha256,
  copyOrMoveFileIntoVault,
  createVaultFolder,
  deleteVaultFile,
  deleteVaultFolder,
  flattenFolderPaths,
  moveVaultFile,
  normalizeRelativePath,
  renameVaultFile,
  renameVaultFolder,
  resolveSafePath,
} from './vault'

const VALID_DOC_TYPES = new Set<DocumentType>([
  'Ordenado',
  'Subsídio de Férias',
  'Subsídio de Natal',
  'Outro',
])

const VALID_SOURCES = new Set<DocumentSource>(['batch', 'drag-drop'])

function ok<T>(data: T): IpcResult<T> {
  return { ok: true, data }
}

function fail<T>(error: unknown, fallback = 'Ocorreu um erro inesperado.'): IpcResult<T> {
  if (error instanceof Error && error.message.trim().length > 0) {
    return { ok: false, error: error.message }
  }
  return { ok: false, error: fallback }
}

function assertNonEmptyString(value: unknown, fieldLabel: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${fieldLabel} inválido.`)
  }
  return value.trim()
}

function assertValidYear(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1990 || value > 2100) {
    throw new Error('Ano inválido (esperado entre 1990 e 2100).')
  }
  return value
}

function assertValidMonth(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 12) {
    throw new Error('Mês inválido (esperado entre 1 e 12).')
  }
  return value
}

function assertDocType(value: unknown): DocumentType {
  if (typeof value === 'string' && VALID_DOC_TYPES.has(value as DocumentType)) {
    return value as DocumentType
  }
  throw new Error('Tipo de documento inválido.')
}

async function buildSnapshot(store: VaultStore): Promise<VaultSnapshot> {
  const [documents, rulesData, settings] = await Promise.all([
    store.readIndex(),
    store.readRules(),
    store.readSettings(),
  ])
  const folders = await buildFolderTree(store.filesRoot, documents)
  return {
    documents,
    folders,
    rules: rulesData.rules,
    learnedRules: rulesData.learnedRules,
    settings,
    vaultRoot: store.vaultRoot,
  }
}

export function registerIpcHandlers(
  store: VaultStore,
  getWindow: () => BrowserWindow | null,
): void {
  // ---- Vault & Folders ----
  ipcMain.handle('vault:list', async (): Promise<IpcResult<VaultSnapshot>> => {
    try {
      return ok(await buildSnapshot(store))
    } catch (err) {
      return fail(err, 'Não foi possível carregar o cofre.')
    }
  })

  ipcMain.handle('vault:createFolder', async (_event, folderPath: unknown) => {
    try {
      const safePath = assertNonEmptyString(folderPath, 'Caminho da pasta')
      await createVaultFolder(store.filesRoot, safePath)
      const documents = await store.readIndex()
      return ok(await buildFolderTree(store.filesRoot, documents))
    } catch (err) {
      return fail(err, 'Não foi possível criar a pasta.')
    }
  })

  ipcMain.handle('vault:renameFolder', async (_event, oldPath: unknown, newName: unknown) => {
    try {
      const safeOld = assertNonEmptyString(oldPath, 'Pasta de origem')
      const safeNewName = assertNonEmptyString(newName, 'Novo nome da pasta')
      const { oldPath: normalizedOld, newPath: normalizedNew } = await renameVaultFolder(
        store.filesRoot,
        safeOld,
        safeNewName,
      )

      const documents = await store.readIndex()
      const prefix = `${normalizedOld}/`
      const updated = documents.map((doc) => {
        if (doc.folderPath === normalizedOld) {
          return {
            ...doc,
            folderPath: normalizedNew,
            relativePath: `${normalizedNew}/${doc.fileName}`,
          }
        }
        if (doc.folderPath.startsWith(prefix)) {
          const suffix = doc.folderPath.slice(normalizedOld.length)
          const nextFolder = `${normalizedNew}${suffix}`
          return {
            ...doc,
            folderPath: nextFolder,
            relativePath: `${nextFolder}/${doc.fileName}`,
          }
        }
        return doc
      })

      await store.writeIndex(updated)
      return ok(await buildSnapshot(store))
    } catch (err) {
      return fail(err, 'Não foi possível renomear a pasta.')
    }
  })

  ipcMain.handle('vault:deleteFolder', async (_event, folderPath: unknown) => {
    try {
      const safePath = normalizeRelativePath(
        assertNonEmptyString(folderPath, 'Caminho da pasta'),
        false,
      )
      await deleteVaultFolder(store.filesRoot, safePath)

      const documents = await store.readIndex()
      const prefix = `${safePath}/`
      const remaining = documents.filter(
        (doc) => doc.folderPath !== safePath && !doc.folderPath.startsWith(prefix),
      )
      await store.writeIndex(remaining)
      return ok(await buildSnapshot(store))
    } catch (err) {
      return fail(err, 'Não foi possível eliminar a pasta.')
    }
  })

  ipcMain.handle('vault:openExternal', async (_event, docId: unknown): Promise<IpcResult<void>> => {
    try {
      const id = assertNonEmptyString(docId, 'ID do documento')
      const doc = await store.findDocumentById(id)
      if (!doc) throw new Error('Documento não encontrado.')
      const absPath = resolveSafePath(store.filesRoot, doc.relativePath)
      const errorMsg = await shell.openPath(absPath)
      if (errorMsg) throw new Error(`Não foi possível abrir o ficheiro: ${errorMsg}`)
      return ok(undefined)
    } catch (err) {
      return fail(err, 'Não foi possível abrir o ficheiro externamente.')
    }
  })

  ipcMain.handle('vault:revealInFolder', async (_event, docId: unknown): Promise<IpcResult<void>> => {
    try {
      const id = assertNonEmptyString(docId, 'ID do documento')
      const doc = await store.findDocumentById(id)
      if (!doc) throw new Error('Documento não encontrado.')
      const absPath = resolveSafePath(store.filesRoot, doc.relativePath)
      shell.showItemInFolder(absPath)
      return ok(undefined)
    } catch (err) {
      return fail(err, 'Não foi possível mostrar o ficheiro no Explorador.')
    }
  })

  ipcMain.handle('vault:openVaultFolder', async (): Promise<IpcResult<void>> => {
    try {
      const errorMsg = await shell.openPath(store.filesRoot)
      if (errorMsg) throw new Error(`Não foi possível abrir a pasta do cofre: ${errorMsg}`)
      return ok(undefined)
    } catch (err) {
      return fail(err, 'Não foi possível abrir a pasta do cofre.')
    }
  })

  // ---- Documents ----
  ipcMain.handle('doc:previewUrl', async (_event, docId: unknown): Promise<IpcResult<string>> => {
    try {
      const id = assertNonEmptyString(docId, 'ID do documento')
      const doc = await store.findDocumentById(id)
      if (!doc) throw new Error('Documento não encontrado.')
      // Garante que o caminho existe e é válido dentro do cofre
      resolveSafePath(store.filesRoot, doc.relativePath)
      return ok(`app://doc/${encodeURIComponent(doc.id)}`)
    } catch (err) {
      return fail(err, 'Não foi possível obter a pré-visualização do PDF.')
    }
  })

  ipcMain.handle('doc:rename', async (_event, docId: unknown, newFileName: unknown) => {
    try {
      const id = assertNonEmptyString(docId, 'ID do documento')
      const desired = assertNonEmptyString(newFileName, 'Nome do ficheiro')
      const documents = await store.readIndex()
      const idx = documents.findIndex((d) => d.id === id)
      if (idx < 0) throw new Error('Documento não encontrado.')
      const current = documents[idx]!

      const renamed = await renameVaultFile(store.filesRoot, current.relativePath, desired)
      const updatedDoc: DocumentRecord = {
        ...current,
        fileName: renamed.fileName,
        relativePath: renamed.relativePath,
      }
      documents[idx] = updatedDoc
      await store.writeIndex(documents)
      return ok(updatedDoc)
    } catch (err) {
      return fail(err, 'Não foi possível renomear o documento.')
    }
  })

  ipcMain.handle(
    'doc:move',
    async (_event, docId: unknown, targetFolder: unknown, learnRule?: unknown) => {
      try {
        const id = assertNonEmptyString(docId, 'ID do documento')
        const rawTarget = assertNonEmptyString(targetFolder, 'Pasta destino')
        const shouldLearn = learnRule !== false

        const documents = await store.readIndex()
        const idx = documents.findIndex((d) => d.id === id)
        if (idx < 0) throw new Error('Documento não encontrado.')
        const current = documents[idx]!

        const moved = await moveVaultFile(
          store.filesRoot,
          current.relativePath,
          rawTarget,
          current.fileName,
        )

        const undoToken: UndoMoveToken = {
          docId: current.id,
          previousRelativePath: current.relativePath,
          previousFolderPath: current.folderPath,
          previousRuleId: current.matchedRuleId,
        }

        let learnedRule: MoveResult['learnedRule']
        if (shouldLearn && moved.folderPath !== current.folderPath) {
          const rulesData = await store.readRules()
          const learnedResult = learnFromMove(
            current,
            current.folderPath,
            moved.folderPath,
            rulesData.learnedRules,
          )
          learnedRule = learnedResult.learnedRule
          if (learnedResult.created) {
            undoToken.createdLearnedRuleId = learnedResult.learnedRule.id
          } else {
            undoToken.previousLearnedRuleSnapshot = learnedResult.previousSnapshot
          }
          await store.writeRules({
            rules: rulesData.rules,
            learnedRules: learnedResult.updatedRules,
          })
        }

        const updatedDoc: DocumentRecord = {
          ...current,
          fileName: moved.fileName,
          relativePath: moved.relativePath,
          folderPath: moved.folderPath,
          matchedRuleId: learnedRule?.id ?? current.matchedRuleId,
          suggestedByLearnedRule: Boolean(learnedRule),
        }
        documents[idx] = updatedDoc
        await store.writeIndex(documents)

        const result: MoveResult = {
          document: updatedDoc,
          learnedRule,
          undoToken,
        }
        return ok(result)
      } catch (err) {
        return fail(err, 'Não foi possível mover o documento.')
      }
    },
  )

  ipcMain.handle('doc:undoMove', async (_event, token: unknown) => {
    try {
      if (!token || typeof token !== 'object') {
        throw new Error('Token de anulação inválido.')
      }
      const undo = token as UndoMoveToken
      const docId = assertNonEmptyString(undo.docId, 'ID do documento')
      const prevRel = normalizeRelativePath(
        assertNonEmptyString(undo.previousRelativePath, 'Caminho anterior'),
        false,
      )
      const prevFolder = normalizeRelativePath(
        assertNonEmptyString(undo.previousFolderPath, 'Pasta anterior'),
        false,
      )

      const documents = await store.readIndex()
      const idx = documents.findIndex((d) => d.id === docId)
      if (idx < 0) throw new Error('Documento não encontrado.')
      const current = documents[idx]!

      const prevFileName = path.posix.basename(prevRel)
      const movedBack = await moveVaultFile(
        store.filesRoot,
        current.relativePath,
        prevFolder,
        prevFileName,
      )

      documents[idx] = {
        ...current,
        fileName: movedBack.fileName,
        relativePath: movedBack.relativePath,
        folderPath: movedBack.folderPath,
        matchedRuleId: undo.previousRuleId,
        suggestedByLearnedRule: false,
      }
      await store.writeIndex(documents)

      if (undo.createdLearnedRuleId || undo.previousLearnedRuleSnapshot) {
        const rulesData = await store.readRules()
        let nextLearned = rulesData.learnedRules
        if (undo.createdLearnedRuleId) {
          nextLearned = nextLearned.filter((r) => r.id !== undo.createdLearnedRuleId)
        } else if (undo.previousLearnedRuleSnapshot) {
          const snap = undo.previousLearnedRuleSnapshot
          const existingIdx = nextLearned.findIndex((r) => r.id === snap.id)
          if (existingIdx >= 0) {
            nextLearned = [...nextLearned]
            nextLearned[existingIdx] = snap
          }
        }
        await store.writeRules({
          rules: rulesData.rules,
          learnedRules: nextLearned,
        })
      }

      return ok(await buildSnapshot(store))
    } catch (err) {
      return fail(err, 'Não foi possível anular a movimentação.')
    }
  })

  ipcMain.handle('doc:updateMeta', async (_event, docId: unknown, patch: unknown) => {
    try {
      const id = assertNonEmptyString(docId, 'ID do documento')
      if (!patch || typeof patch !== 'object') {
        throw new Error('Dados de atualização inválidos.')
      }
      const meta = patch as DocMetaUpdate
      const documents = await store.readIndex()
      const idx = documents.findIndex((d) => d.id === id)
      if (idx < 0) throw new Error('Documento não encontrado.')
      const current = documents[idx]!

      const updatedDoc: DocumentRecord = { ...current }
      if (meta.year !== undefined) updatedDoc.year = assertValidYear(meta.year)
      if (meta.month !== undefined) updatedDoc.month = assertValidMonth(meta.month)
      if (meta.docType !== undefined) updatedDoc.docType = assertDocType(meta.docType)
      if (meta.grossAmount !== undefined) {
        if (meta.grossAmount === null) {
          delete updatedDoc.grossAmount
        } else if (typeof meta.grossAmount === 'number' && Number.isFinite(meta.grossAmount) && meta.grossAmount >= 0) {
          updatedDoc.grossAmount = Math.round(meta.grossAmount * 100) / 100
        } else {
          throw new Error('Valor bruto inválido.')
        }
      }
      if (meta.netAmount !== undefined) {
        if (meta.netAmount === null) {
          delete updatedDoc.netAmount
        } else if (typeof meta.netAmount === 'number' && Number.isFinite(meta.netAmount) && meta.netAmount >= 0) {
          updatedDoc.netAmount = Math.round(meta.netAmount * 100) / 100
        } else {
          throw new Error('Valor líquido inválido.')
        }
      }
      if (meta.entity !== undefined) {
        if (meta.entity === null || meta.entity.trim() === '') {
          delete updatedDoc.entity
        } else {
          updatedDoc.entity = meta.entity.trim().slice(0, 120)
        }
      }
      if (meta.notes !== undefined) {
        if (meta.notes === null || meta.notes.trim() === '') {
          delete updatedDoc.notes
        } else {
          updatedDoc.notes = meta.notes.trim().slice(0, 1000)
        }
      }

      documents[idx] = updatedDoc
      await store.writeIndex(documents)
      return ok(updatedDoc)
    } catch (err) {
      return fail(err, 'Não foi possível atualizar os metadados.')
    }
  })

  ipcMain.handle('doc:delete', async (_event, docId: unknown): Promise<IpcResult<void>> => {
    try {
      const id = assertNonEmptyString(docId, 'ID do documento')
      const documents = await store.readIndex()
      const idx = documents.findIndex((d) => d.id === id)
      if (idx < 0) throw new Error('Documento não encontrado.')
      const doc = documents[idx]!

      await deleteVaultFile(store.filesRoot, doc.relativePath)
      documents.splice(idx, 1)
      await store.writeIndex(documents)
      return ok(undefined)
    } catch (err) {
      return fail(err, 'Não foi possível eliminar o documento.')
    }
  })

  // ---- Import ----
  ipcMain.handle('import:selectFiles', async (): Promise<IpcResult<string[]>> => {
    try {
      const win = getWindow()
      const options: Electron.OpenDialogOptions = {
        title: 'Selecionar folhas de ordenado (PDF)',
        properties: ['openFile', 'multiSelections'],
        filters: [{ name: 'Documentos PDF', extensions: ['pdf'] }],
      }
      const res = win
        ? await dialog.showOpenDialog(win, options)
        : await dialog.showOpenDialog(options)
      if (res.canceled) return ok([])
      return ok(res.filePaths)
    } catch (err) {
      return fail(err, 'Não foi possível abrir o seletor de ficheiros.')
    }
  })

  ipcMain.handle(
    'import:analyzeBatch',
    async (_event, filePaths: unknown, _source?: unknown): Promise<IpcResult<ImportCandidate[]>> => {
      try {
        if (!Array.isArray(filePaths)) {
          throw new Error('Lista de ficheiros inválida.')
        }
        const [documents, rulesData, settings] = await Promise.all([
          store.readIndex(),
          store.readRules(),
          store.readSettings(),
        ])
        const maxBytes = settings.maxFileSizeMb * 1024 * 1024
        const folders = await buildFolderTree(store.filesRoot, documents)
        const existingPaths = flattenFolderPaths(folders)
        const hashToDoc = new Map(documents.map((d) => [d.sha256, d]))

        const candidates: ImportCandidate[] = []
        for (const rawPath of filePaths) {
          if (typeof rawPath !== 'string' || !rawPath.trim()) continue
          const resolved = path.resolve(rawPath)
          const fileName = path.basename(resolved)

          if (!fileName.toLowerCase().endsWith('.pdf')) {
            candidates.push({
              tempId: `cand-${crypto.randomUUID()}`,
              sourcePath: resolved,
              fileName,
              year: new Date().getFullYear(),
              month: new Date().getMonth() + 1,
              docType: 'Outro',
              suggestedFolder: '',
              suggestedFolderReason: 'date',
              isDuplicate: false,
              sha256: '',
              signature: '',
              matchTokens: [],
              error: 'Apenas ficheiros PDF são suportados.',
            })
            continue
          }

          try {
            const stat = await fs.stat(resolved)
            if (!stat.isFile()) {
              throw new Error('O caminho selecionado não é um ficheiro válido.')
            }
            if (stat.size === 0 || stat.size > maxBytes) {
              throw new Error(`Tamanho de ficheiro inválido (máximo ${settings.maxFileSizeMb} MB).`)
            }
            const [parsed, sha256] = await Promise.all([
              parsePdfFile(resolved),
              computeFileSha256(resolved),
            ])
            const decision = routeDocument(
              {
                fileName,
                year: parsed.year,
                month: parsed.month,
                docType: parsed.docType,
                signature: parsed.signature,
                matchTokens: parsed.matchTokens,
                rawText: parsed.rawText,
              },
              rulesData.rules,
              rulesData.learnedRules,
              existingPaths,
            )
            const suggestedFileName = buildStandardFileName(parsed.year, parsed.month)
            const duplicate = hashToDoc.get(sha256)
            candidates.push({
              tempId: `cand-${crypto.randomUUID()}`,
              sourcePath: resolved,
              fileName: suggestedFileName,
              year: parsed.year,
              month: parsed.month,
              docType: parsed.docType,
              grossAmount: parsed.grossAmount,
              netAmount: parsed.netAmount,
              entity: parsed.entity,
              suggestedFolder: decision.suggestedFolder,
              suggestedFolderReason: decision.reason,
              matchedRuleId: decision.matchedRuleId,
              createNewFolder: decision.createNewFolder,
              isDuplicate: Boolean(duplicate),
              duplicateOfId: duplicate?.id,
              duplicateOfName: duplicate?.fileName,
              sha256,
              signature: parsed.signature,
              matchTokens: parsed.matchTokens,
              error: parsed.parseWarning,
            })
          } catch (err) {
            candidates.push({
              tempId: `cand-${crypto.randomUUID()}`,
              sourcePath: resolved,
              fileName,
              year: new Date().getFullYear(),
              month: new Date().getMonth() + 1,
              docType: 'Outro',
              suggestedFolder: '',
              suggestedFolderReason: 'date',
              isDuplicate: false,
              sha256: '',
              signature: '',
              matchTokens: [],
              error: err instanceof Error ? err.message : 'Erro ao analisar o ficheiro.',
            })
          }
        }

        return ok(candidates)
      } catch (err) {
        return fail(err, 'Não foi possível analisar os ficheiros selecionados.')
      }
    },
  )

  ipcMain.handle(
    'import:commit',
    async (_event, items: unknown, source?: unknown): Promise<IpcResult<VaultSnapshot>> => {
      try {
        if (!Array.isArray(items) || items.length === 0) {
          throw new Error('Nenhum ficheiro para importar.')
        }
        const safeSource: DocumentSource =
          typeof source === 'string' && VALID_SOURCES.has(source as DocumentSource)
            ? (source as DocumentSource)
            : 'batch'

        const [documents, settings] = await Promise.all([
          store.readIndex(),
          store.readSettings(),
        ])
        const maxBytes = settings.maxFileSizeMb * 1024 * 1024

        const now = new Date().toISOString()
        for (const rawItem of items) {
          if (!rawItem || typeof rawItem !== 'object') continue
          const item = rawItem as ImportCommitItem
          const sourcePath = path.resolve(assertNonEmptyString(item.sourcePath, 'Ficheiro de origem'))
          if (!sourcePath.toLowerCase().endsWith('.pdf')) {
            throw new Error('Apenas ficheiros PDF podem ser importados.')
          }
          const sourceStat = await fs.stat(sourcePath)
          if (!sourceStat.isFile() || sourceStat.size === 0 || sourceStat.size > maxBytes) {
            throw new Error(`Ficheiro inválido ou superior a ${settings.maxFileSizeMb} MB.`)
          }
          const fileName = assertNonEmptyString(item.fileName, 'Nome do ficheiro')
          const targetFolder = normalizeRelativePath(
            assertNonEmptyString(item.targetFolder, 'Pasta destino'),
            false,
          )
          const year = assertValidYear(item.year)
          const month = assertValidMonth(item.month)
          const docType = assertDocType(item.docType)
          const deleteSource = true

          const sha256 = await computeFileSha256(sourcePath)
          const stored = await copyOrMoveFileIntoVault(
            store.filesRoot,
            sourcePath,
            targetFolder,
            fileName,
            deleteSource,
          )

          const doc: DocumentRecord = {
            id: `doc-${crypto.randomUUID()}`,
            fileName: stored.fileName,
            relativePath: stored.relativePath,
            folderPath: stored.folderPath,
            year,
            month,
            docType,
            grossAmount:
              typeof item.grossAmount === 'number' && Number.isFinite(item.grossAmount) && item.grossAmount >= 0
                ? Math.round(item.grossAmount * 100) / 100
                : undefined,
            netAmount:
              typeof item.netAmount === 'number' && Number.isFinite(item.netAmount) && item.netAmount >= 0
                ? Math.round(item.netAmount * 100) / 100
                : undefined,
            entity: typeof item.entity === 'string' && item.entity.trim() ? item.entity.trim() : undefined,
            notes: typeof item.notes === 'string' && item.notes.trim() ? item.notes.trim() : undefined,
            sizeBytes: stored.sizeBytes,
            sha256,
            importedAt: now,
            source: safeSource,
          }

          documents.unshift(doc)
        }

        await store.writeIndex(documents)
        return ok(await buildSnapshot(store))
      } catch (err) {
        return fail(err, 'Não foi possível concluir a importação.')
      }
    },
  )

  // ---- Rules ----
  ipcMain.handle('rules:list', async () => {
    try {
      return ok(await store.readRules())
    } catch (err) {
      return fail(err, 'Não foi possível carregar as regras.')
    }
  })

  ipcMain.handle('rules:upsert', async (_event, rawRule: unknown) => {
    try {
      if (!rawRule || typeof rawRule !== 'object') {
        throw new Error('Regra inválida.')
      }
      const input = rawRule as Omit<RoutingRule, 'createdAt'> & { createdAt?: string }
      const name = assertNonEmptyString(input.name, 'Nome da regra')
      const pattern = assertNonEmptyString(input.pattern, 'Padrão da regra')
      const targetFolderTemplate = normalizeRelativePath(
        assertNonEmptyString(input.targetFolderTemplate, 'Pasta destino'),
        false,
      )
      const matchField =
        input.matchField === 'filename' || input.matchField === 'content' || input.matchField === 'both'
          ? input.matchField
          : 'both'
      const docType = input.docType ? assertDocType(input.docType) : undefined

      const rulesData = await store.readRules()
      const ruleId =
        typeof input.id === 'string' && input.id.trim().length > 0
          ? input.id.trim()
          : `rule-${crypto.randomUUID()}`

      const normalizedRule: RoutingRule = {
        id: ruleId,
        name,
        pattern,
        matchField,
        targetFolderTemplate,
        docType,
        enabled: Boolean(input.enabled),
        createdAt: input.createdAt ?? new Date().toISOString(),
      }

      const nextRules = [...rulesData.rules]
      const existingIdx = nextRules.findIndex((r) => r.id === ruleId)
      if (existingIdx >= 0) {
        nextRules[existingIdx] = normalizedRule
      } else {
        nextRules.push(normalizedRule)
      }

      await store.writeRules({
        rules: nextRules,
        learnedRules: rulesData.learnedRules,
      })
      return ok(nextRules)
    } catch (err) {
      return fail(err, 'Não foi possível guardar a regra.')
    }
  })

  ipcMain.handle('rules:delete', async (_event, id: unknown) => {
    try {
      const ruleId = assertNonEmptyString(id, 'ID da regra')
      const rulesData = await store.readRules()
      const nextRules = rulesData.rules.filter((r) => r.id !== ruleId)
      await store.writeRules({
        rules: nextRules,
        learnedRules: rulesData.learnedRules,
      })
      return ok(nextRules)
    } catch (err) {
      return fail(err, 'Não foi possível eliminar a regra.')
    }
  })

  ipcMain.handle('rules:deleteLearned', async (_event, id: unknown) => {
    try {
      const ruleId = assertNonEmptyString(id, 'ID da regra aprendida')
      const rulesData = await store.readRules()
      const nextLearned = rulesData.learnedRules.filter((r) => r.id !== ruleId)
      await store.writeRules({
        rules: rulesData.rules,
        learnedRules: nextLearned,
      })
      return ok(nextLearned)
    } catch (err) {
      return fail(err, 'Não foi possível eliminar a regra aprendida.')
    }
  })

  // ---- Settings ----
  ipcMain.handle('settings:get', async () => {
    try {
      return ok(await store.readSettings())
    } catch (err) {
      return fail(err, 'Não foi possível ler as definições.')
    }
  })

  ipcMain.handle('settings:update', async (_event, patch: unknown) => {
    try {
      if (!patch || typeof patch !== 'object') {
        throw new Error('Definições inválidas.')
      }
      const current = await store.readSettings()
      const input = patch as Partial<AppSettings>

      const next: AppSettings = {
        theme:
          input.theme === 'light' || input.theme === 'dark' || input.theme === 'system'
            ? input.theme
            : current.theme,
        importMode: 'move',
        maxFileSizeMb:
          typeof input.maxFileSizeMb === 'number' &&
          Number.isFinite(input.maxFileSizeMb) &&
          input.maxFileSizeMb >= 1
            ? Math.min(200, Math.round(input.maxFileSizeMb))
            : current.maxFileSizeMb,
      }

      await store.writeSettings(next)
      return ok(next)
    } catch (err) {
      return fail(err, 'Não foi possível guardar as definições.')
    }
  })

  // ---- Window ----
  ipcMain.handle('window:setTitleBarTheme', async (_event, isDark: unknown): Promise<void> => {
    if (typeof isDark !== 'boolean') return
    const win = getWindow()
    if (win && process.platform === 'win32' && typeof win.setTitleBarOverlay === 'function') {
      win.setTitleBarOverlay({
        color: isDark ? '#141414' : '#F5F5F5',
        symbolColor: isDark ? '#FAFAFA' : '#0A0A0A',
        height: 36,
      })
    }
  })
}
