import crypto from 'node:crypto'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import type { DocumentRecord, FolderNode } from '../../shared/types'

export const MONTH_NAMES_EN: readonly string[] = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const WINDOWS_RESERVED_NAMES = new Set([
  'CON',
  'PRN',
  'AUX',
  'NUL',
  'COM1',
  'COM2',
  'COM3',
  'COM4',
  'COM5',
  'COM6',
  'COM7',
  'COM8',
  'COM9',
  'LPT1',
  'LPT2',
  'LPT3',
  'LPT4',
  'LPT5',
  'LPT6',
  'LPT7',
  'LPT8',
  'LPT9',
])

export function getMonthNameEn(month: number): string {
  const index = Math.max(1, Math.min(12, Math.trunc(month))) - 1
  return MONTH_NAMES_EN[index] ?? 'January'
}

export function formatMonthFolder(month: number): string {
  const m = Math.max(1, Math.min(12, Math.trunc(month)))
  return `${String(m).padStart(2, '0')}-${getMonthNameEn(m)}`
}

export function normalizeRelativePath(input: string, allowEmpty = false): string {
  if (typeof input !== 'string') {
    throw new Error('Caminho inválido.')
  }
  if (input.includes('\0')) {
    throw new Error('Caminho inválido: caracteres não permitidos.')
  }

  const trimmed = input.trim()
  if (!trimmed) {
    if (allowEmpty) return ''
    throw new Error('Caminho não pode estar vazio.')
  }

  if (/^[a-zA-Z]:/.test(trimmed)) {
    throw new Error('Caminho inválido: caminhos absolutos com unidade não são permitidos.')
  }
  if (trimmed.startsWith('/') || trimmed.startsWith('\\')) {
    throw new Error('Caminho inválido: caminhos absolutos não são permitidos.')
  }

  const normalizedSlashes = trimmed.replace(/\\/g, '/')
  const segments = normalizedSlashes
    .split('/')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s !== '.')

  for (const seg of segments) {
    if (seg === '..') {
      throw new Error('Caminho inválido: navegação para fora do cofre não é permitida.')
    }
    if (/[<>:"|?*\x00-\x1f]/.test(seg)) {
      throw new Error('Caminho inválido: contém caracteres não permitidos.')
    }
    const base = (seg.split('.')[0] ?? '').toUpperCase()
    if (WINDOWS_RESERVED_NAMES.has(base)) {
      throw new Error('Caminho inválido: nome reservado pelo sistema operativo.')
    }
  }

  if (segments.length === 0) {
    if (allowEmpty) return ''
    throw new Error('Caminho não pode estar vazio.')
  }

  return segments.join('/')
}

export function isPathInsideRoot(rootDir: string, candidatePath: string): boolean {
  const root = path.resolve(rootDir)
  const resolved = path.resolve(candidatePath)
  const rootWithSep = root.endsWith(path.sep) ? root : root + path.sep

  if (process.platform === 'win32') {
    return resolved.toLowerCase().startsWith(rootWithSep.toLowerCase())
  }
  return resolved.startsWith(rootWithSep)
}

export function resolveSafePath(rootDir: string, relativePath: string): string {
  const normalized = normalizeRelativePath(relativePath, false)
  const root = path.resolve(rootDir)
  const resolved = path.resolve(root, normalized)

  if (!isPathInsideRoot(root, resolved)) {
    throw new Error('Caminho inválido: fora do cofre local.')
  }
  return resolved
}

export function resolveSafeFolderPath(rootDir: string, relativeFolderPath: string): string {
  const normalized = normalizeRelativePath(relativeFolderPath, true)
  const root = path.resolve(rootDir)
  if (!normalized) return root

  const resolved = path.resolve(root, normalized)
  if (!isPathInsideRoot(root, resolved)) {
    throw new Error('Caminho de pasta inválido: fora do cofre local.')
  }
  return resolved
}

export function sanitizeFileName(rawName: string): string {
  const base = path.basename(rawName.trim())
  const cleaned = base
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const withoutExt = cleaned.toLowerCase().endsWith('.pdf')
    ? cleaned.slice(0, -4).trim()
    : cleaned

  let stem = withoutExt.replace(/[. ]+$/g, '')
  if (!stem) stem = 'document'
  if (WINDOWS_RESERVED_NAMES.has(stem.toUpperCase())) {
    stem = `${stem}_doc`
  }

  return `${stem}.pdf`
}

export function sanitizeFolderName(rawName: string): string {
  const cleaned = rawName
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[. ]+$/g, '')
    .trim()

  if (!cleaned || cleaned === '.' || cleaned === '..') {
    throw new Error('Nome de pasta inválido.')
  }
  if (WINDOWS_RESERVED_NAMES.has(cleaned.toUpperCase())) {
    throw new Error('Nome de pasta reservado pelo sistema operativo.')
  }
  return cleaned
}

export function computeFileSha256(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256')
    const stream = fs.createReadStream(filePath)
    stream.on('data', (chunk) => hash.update(chunk))
    stream.on('end', () => resolve(hash.digest('hex')))
    stream.on('error', reject)
  })
}

async function pathExists(target: string): Promise<boolean> {
  try {
    await fsp.access(target)
    return true
  } catch {
    return false
  }
}

export async function ensureUniqueFilePath(
  filesRoot: string,
  folderPath: string,
  desiredFileName: string,
): Promise<{ relativePath: string; fileName: string; absolutePath: string }> {
  const safeFolder = normalizeRelativePath(folderPath, false)
  const safeName = sanitizeFileName(desiredFileName)
  const stem = safeName.slice(0, -4)

  let candidateName = safeName
  let counter = 1

  while (true) {
    const rel = `${safeFolder}/${candidateName}`
    const abs = resolveSafePath(filesRoot, rel)
    if (!(await pathExists(abs))) {
      return { relativePath: rel, fileName: candidateName, absolutePath: abs }
    }
    candidateName = `${stem} (${counter}).pdf`
    counter += 1
  }
}

export async function copyOrMoveFileIntoVault(
  filesRoot: string,
  sourcePath: string,
  targetFolder: string,
  desiredFileName: string,
  deleteSource = false,
): Promise<{ relativePath: string; folderPath: string; fileName: string; sizeBytes: number }> {
  const safeFolder = normalizeRelativePath(targetFolder, false)
  const target = await ensureUniqueFilePath(filesRoot, safeFolder, desiredFileName)

  await fsp.mkdir(path.dirname(target.absolutePath), { recursive: true })
  if (deleteSource) {
    try {
      await fsp.rename(sourcePath, target.absolutePath)
    } catch (err) {
      const code = (err as NodeJS.ErrnoException | undefined)?.code
      if (code !== 'EXDEV' && code !== 'EPERM') {
        throw err
      }
      await fsp.copyFile(sourcePath, target.absolutePath)
      try {
        await fsp.unlink(sourcePath)
      } catch {
        // Ignore error when removing source file after successful copy
      }
    }
  } else {
    await fsp.copyFile(sourcePath, target.absolutePath)
  }
  const stat = await fsp.stat(target.absolutePath)

  return {
    relativePath: target.relativePath,
    folderPath: safeFolder,
    fileName: target.fileName,
    sizeBytes: stat.size,
  }
}

export async function createVaultFolder(filesRoot: string, folderPath: string): Promise<string> {
  const safeFolder = normalizeRelativePath(folderPath, false)
  const abs = resolveSafePath(filesRoot, safeFolder)
  await fsp.mkdir(abs, { recursive: true })
  return safeFolder
}

export async function renameVaultFolder(
  filesRoot: string,
  oldFolderPath: string,
  newName: string,
): Promise<{ oldPath: string; newPath: string }> {
  const safeOld = normalizeRelativePath(oldFolderPath, false)
  const safeNewName = sanitizeFolderName(newName)
  const parent = path.posix.dirname(safeOld)
  const safeNew = parent === '.' ? safeNewName : `${parent}/${safeNewName}`

  const absOld = resolveSafePath(filesRoot, safeOld)
  const absNew = resolveSafePath(filesRoot, safeNew)

  if (safeOld === safeNew) {
    return { oldPath: safeOld, newPath: safeNew }
  }
  if (!(await pathExists(absOld))) {
    throw new Error('A pasta selecionada não existe.')
  }
  if (await pathExists(absNew)) {
    throw new Error('Já existe uma pasta com esse nome.')
  }

  await fsp.rename(absOld, absNew)
  return { oldPath: safeOld, newPath: safeNew }
}

export async function assertRealPathInsideRoot(
  rootDir: string,
  targetPath: string,
): Promise<string> {
  const realRoot = await fsp.realpath(rootDir)
  const realTarget = await fsp.realpath(targetPath)
  if (!isPathInsideRoot(realRoot, realTarget) && realTarget !== realRoot) {
    throw new Error('Caminho inválido: ligação simbólica fora do cofre local.')
  }
  return realTarget
}

export async function assertValidPdfMagicBytes(filePath: string): Promise<void> {
  const handle = await fsp.open(filePath, 'r')
  try {
    const buffer = Buffer.alloc(5)
    const { bytesRead } = await handle.read(buffer, 0, 5, 0)
    if (bytesRead !== 5 || buffer.toString('ascii') !== '%PDF-') {
      throw new Error('Ficheiro PDF inválido (assinatura %PDF- em falta).')
    }
  } finally {
    await handle.close()
  }
}

export async function deleteVaultFolder(filesRoot: string, folderPath: string): Promise<void> {
  const safeFolder = normalizeRelativePath(folderPath, false)
  const abs = resolveSafePath(filesRoot, safeFolder)
  let stat: fs.Stats
  try {
    stat = await fsp.lstat(abs)
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | undefined)?.code
    if (code === 'ENOENT') return
    throw err
  }
  if (stat.isSymbolicLink()) {
    await fsp.unlink(abs)
    return
  }
  await assertRealPathInsideRoot(filesRoot, abs)
  await fsp.rm(abs, { recursive: true, force: false })
}

export async function renameVaultFile(
  filesRoot: string,
  currentRelativePath: string,
  newFileName: string,
): Promise<{ relativePath: string; fileName: string }> {
  const safeCurrent = normalizeRelativePath(currentRelativePath, false)
  const folderPath = path.posix.dirname(safeCurrent)
  const absCurrent = resolveSafePath(filesRoot, safeCurrent)
  if (!(await pathExists(absCurrent))) {
    throw new Error('O ficheiro não existe no cofre.')
  }

  const sanitized = sanitizeFileName(newFileName)
  const targetRel = `${folderPath}/${sanitized}`
  if (targetRel.toLowerCase() === safeCurrent.toLowerCase()) {
    const absTarget = resolveSafePath(filesRoot, targetRel)
    if (targetRel !== safeCurrent) {
      await fsp.rename(absCurrent, absTarget)
    }
    return { relativePath: targetRel, fileName: sanitized }
  }

  const unique = await ensureUniqueFilePath(filesRoot, folderPath, sanitized)
  await fsp.rename(absCurrent, unique.absolutePath)
  return { relativePath: unique.relativePath, fileName: unique.fileName }
}

export async function moveVaultFile(
  filesRoot: string,
  currentRelativePath: string,
  targetFolder: string,
  preferredFileName?: string,
): Promise<{ relativePath: string; folderPath: string; fileName: string }> {
  const safeCurrent = normalizeRelativePath(currentRelativePath, false)
  const safeTargetFolder = normalizeRelativePath(targetFolder, false)
  const absCurrent = resolveSafePath(filesRoot, safeCurrent)

  if (!(await pathExists(absCurrent))) {
    throw new Error('O ficheiro a mover não existe no cofre.')
  }

  const desiredName = preferredFileName ?? path.posix.basename(safeCurrent)
  const currentFolder = path.posix.dirname(safeCurrent)
  if (currentFolder === safeTargetFolder) {
    return {
      relativePath: safeCurrent,
      folderPath: safeTargetFolder,
      fileName: path.posix.basename(safeCurrent),
    }
  }

  const unique = await ensureUniqueFilePath(filesRoot, safeTargetFolder, desiredName)
  await fsp.mkdir(path.dirname(unique.absolutePath), { recursive: true })
  await fsp.rename(absCurrent, unique.absolutePath)

  return {
    relativePath: unique.relativePath,
    folderPath: safeTargetFolder,
    fileName: unique.fileName,
  }
}

export async function deleteVaultFile(filesRoot: string, relativePath: string): Promise<void> {
  const abs = resolveSafePath(filesRoot, relativePath)
  try {
    await fsp.unlink(abs)
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | undefined)?.code
    if (code !== 'ENOENT') throw err
  }
}

async function scanDirs(root: string, currentRel = ''): Promise<string[]> {
  const result: string[] = []
  const dirPath = currentRel ? resolveSafePath(root, currentRel) : root
  let entries: fs.Dirent[]
  try {
    entries = await fsp.readdir(dirPath, { withFileTypes: true })
  } catch {
    return result
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const rel = currentRel ? `${currentRel}/${entry.name}` : entry.name
    result.push(rel)
    const nested = await scanDirs(root, rel)
    result.push(...nested)
  }
  return result
}

function classifyFolderSegment(
  name: string,
  depth: number,
  parentYear?: number,
): { kind: 'year' | 'month' | 'custom'; year?: number; month?: number } {
  if (depth === 0 && /^(19|20|21)\d{2}$/.test(name)) {
    return { kind: 'year', year: Number(name) }
  }
  const monthMatch = /^(0[1-9]|1[0-2])[-_\s]/i.exec(name)
  if (monthMatch && (depth === 1 || parentYear !== undefined)) {
    return { kind: 'month', year: parentYear, month: Number(monthMatch[1]) }
  }
  return { kind: 'custom', year: parentYear }
}

function sortFolderNodes(nodes: FolderNode[]): void {
  nodes.sort((a, b) => {
    if (a.kind === 'year' && b.kind === 'year') {
      return (b.year ?? 0) - (a.year ?? 0)
    }
    if (a.kind === 'year') return -1
    if (b.kind === 'year') return 1

    if (a.kind === 'month' && b.kind === 'month') {
      return (a.month ?? 0) - (b.month ?? 0)
    }
    if (a.kind === 'month') return -1
    if (b.kind === 'month') return 1

    return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
  })

  for (const node of nodes) {
    if (node.children && node.children.length > 0) {
      sortFolderNodes(node.children)
    }
  }
}

export async function buildFolderTree(
  filesRoot: string,
  documents: DocumentRecord[],
): Promise<FolderNode[]> {
  const folderSet = new Set<string>()
  const directCounts = new Map<string, number>()

  for (const rel of await scanDirs(filesRoot)) {
    try {
      folderSet.add(normalizeRelativePath(rel, false))
    } catch {
      // Ignore folders with invalid names
    }
  }

  for (const doc of documents) {
    try {
      const normalized = normalizeRelativePath(doc.folderPath, false)
      directCounts.set(normalized, (directCounts.get(normalized) ?? 0) + 1)

      const parts = normalized.split('/')
      let acc = ''
      for (const part of parts) {
        acc = acc ? `${acc}/${part}` : part
        folderSet.add(acc)
      }
    } catch {
      // Ignore records with invalid paths
    }
  }

  const nodeMap = new Map<string, FolderNode>()
  const roots: FolderNode[] = []

  const sortedPaths = Array.from(folderSet).sort((a, b) => a.length - b.length)
  for (const relPath of sortedPaths) {
    const parts = relPath.split('/')
    const name = parts[parts.length - 1] ?? relPath
    const parentPath = parts.length > 1 ? parts.slice(0, -1).join('/') : null
    const parentNode = parentPath ? nodeMap.get(parentPath) : undefined
    const meta = classifyFolderSegment(name, parts.length - 1, parentNode?.year)

    const node: FolderNode = {
      name,
      path: relPath,
      kind: meta.kind,
      year: meta.year,
      month: meta.month,
      count: directCounts.get(relPath) ?? 0,
      children: [],
    }

    nodeMap.set(relPath, node)
    if (parentNode) {
      parentNode.children = parentNode.children ?? []
      parentNode.children.push(node)
    } else {
      roots.push(node)
    }
  }

  // Roll up counts into parent nodes (e.g. year folder shows total for the year)
  const rollup = (node: FolderNode): number => {
    let total = node.count
    if (node.children) {
      for (const child of node.children) {
        total += rollup(child)
      }
    }
    node.count = total
    return total
  }
  for (const root of roots) {
    rollup(root)
  }

  sortFolderNodes(roots)
  return roots
}

export function flattenFolderPaths(nodes: FolderNode[]): string[] {
  const result: string[] = []
  const visit = (list: FolderNode[]) => {
    for (const node of list) {
      result.push(node.path)
      if (node.children && node.children.length > 0) {
        visit(node.children)
      }
    }
  }
  visit(nodes)
  return result
}
