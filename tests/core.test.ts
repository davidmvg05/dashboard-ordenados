import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fsp from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { describe, it } from 'node:test'
import {
  FEEDBACK_COOLDOWN_MS,
  FEEDBACK_MAX_EMAIL_LENGTH,
  FEEDBACK_MAX_MESSAGE_LENGTH,
  FEEDBACK_SUBJECT,
  WEB3FORMS_ACCESS_KEY,
  WEB3FORMS_ENDPOINT,
  resetFeedbackCooldown,
  submitFeedback,
  validateFeedbackPayload,
} from '../electron/main/feedback'
import {
  folderToTemplate,
  learnFromMove,
  routeDocument,
} from '../electron/main/folder-router'
import {
  analyzeTextAndFilename,
  buildStandardFileName,
  extractTotalsFromPositionedItems,
  parsePdfFile,
} from '../electron/main/pdf-parser'
import {
  assertValidPdfMagicBytes,
  buildFolderTree,
  computeFileSha256,
  copyOrMoveFileIntoVault,
  isPathInsideRoot,
  resolveSafePath,
} from '../electron/main/vault'
import { VaultStore, createDefaultRules, migrateVaultDirectory } from '../electron/main/store'
import {
  getDefaultVaultRoot,
  isAllowedIpcSenderUrl,
  isValidLanguage,
  readAppConfig,
  writeAppConfig,
} from '../electron/main/app-config'
import {
  compareSemver,
  isAllowedExternalHttpsUrl,
  isNewerVersion,
  resolveExpectedAssetName,
  selectReleaseAsset,
} from '../electron/main/updater'
import type {
  DocumentRecord,
  LearnedRoutingRule,
  RoutingRule,
} from '../shared/types'

async function withTempDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'ordenados-test-'))
  try {
    await fn(dir)
  } finally {
    await fsp.rm(dir, { recursive: true, force: true })
  }
}

describe('vault', () => {
  it('resolveSafePath accepts valid relative paths and normalizes separators', () => {
    const root = path.resolve(os.tmpdir(), 'vault-root-test')
    const resolved = resolveSafePath(root, '2025/03-Março/recibo.pdf')
    assert.equal(resolved, path.resolve(root, '2025', '03-Março', 'recibo.pdf'))

    const fromBackslash = resolveSafePath(root, '2025\\01-Janeiro\\folha.pdf')
    assert.equal(fromBackslash, path.resolve(root, '2025', '01-Janeiro', 'folha.pdf'))
  })

  it('resolveSafePath blocks traversal, absolute paths, drive letters, and null bytes', () => {
    const root = path.resolve(os.tmpdir(), 'vault-root-test')

    assert.throws(() => resolveSafePath(root, '../secret.pdf'))
    assert.throws(() => resolveSafePath(root, '2025/../../secret.pdf'))
    assert.throws(() => resolveSafePath(root, '/etc/passwd'))
    assert.throws(() => resolveSafePath(root, '\\Windows\\System32'))
    assert.throws(() => resolveSafePath(root, 'C:\\Windows\\win.ini'))
    assert.throws(() => resolveSafePath(root, 'D:/docs/recibo.pdf'))
    assert.throws(() => resolveSafePath(root, '2025/recibo\0.pdf'))
    assert.throws(() => resolveSafePath(root, '   '))
  })

  it('isPathInsideRoot accurately checks root containment', () => {
    const root = path.resolve(os.tmpdir(), 'vault-root-boundary')
    const inside = path.join(root, '2025', '01-Janeiro', 'doc.pdf')
    const siblingPrefix = `${root}-other`
    const outside = path.join(siblingPrefix, 'doc.pdf')

    assert.equal(isPathInsideRoot(root, inside), true)
    assert.equal(isPathInsideRoot(root, root), false)
    assert.equal(isPathInsideRoot(root, outside), false)
    assert.equal(isPathInsideRoot(root, path.resolve(root, '..', 'outside.pdf')), false)
  })

  it('computeFileSha256 computes exact SHA-256 digest of a temp file', async () => {
    await withTempDir(async (dir) => {
      const filePath = path.join(dir, 'sample.pdf')
      const content = Buffer.from('%PDF-1.4\nRecibo de vencimento teste\n', 'utf8')
      await fsp.writeFile(filePath, content)

      const expected = crypto.createHash('sha256').update(content).digest('hex')
      const actual = await computeFileSha256(filePath)
      assert.equal(actual, expected)
    })
  })

  it('buildFolderTree builds structure, classifies kinds, sorts PT-PT, and rolls up counts', async () => {
    await withTempDir(async (dir) => {
      await fsp.mkdir(path.join(dir, '2024', '12-December'), { recursive: true })
      await fsp.mkdir(path.join(dir, '2025', '01-January'), { recursive: true })
      await fsp.mkdir(path.join(dir, '2025', '03-March'), { recursive: true })
      await fsp.mkdir(path.join(dir, 'Archive'), { recursive: true })

      const makeDoc = (id: string, folderPath: string, fileName: string): DocumentRecord => ({
        id,
        fileName,
        relativePath: `${folderPath}/${fileName}`,
        folderPath,
        year: 2025,
        month: 1,
        docType: 'Ordenado',
        sizeBytes: 1024,
        sha256: `sha-${id}`,
        importedAt: '2025-01-15T10:00:00.000Z',
        source: 'batch',
      })

      const docs: DocumentRecord[] = [
        makeDoc('1', '2025/01-January', 'recibo-jan.pdf'),
        makeDoc('2', '2025/03-March', 'recibo-mar.pdf'),
        makeDoc('3', '2025/03-March', 'bonus-mar.pdf'),
        makeDoc('4', '2024/12-December', 'recibo-dez.pdf'),
      ]

      const tree = await buildFolderTree(dir, docs)
      assert.equal(tree.length, 3)

      // Years descending first, then custom folders
      assert.equal(tree[0]?.name, '2025')
      assert.equal(tree[0]?.kind, 'year')
      assert.equal(tree[0]?.year, 2025)
      assert.equal(tree[0]?.count, 3)
      assert.equal(tree[0]?.children?.length, 2)
      assert.equal(tree[0]?.children?.[0]?.name, '01-January')
      assert.equal(tree[0]?.children?.[0]?.kind, 'month')
      assert.equal(tree[0]?.children?.[0]?.month, 1)
      assert.equal(tree[0]?.children?.[0]?.count, 1)
      assert.equal(tree[0]?.children?.[1]?.name, '03-March')
      assert.equal(tree[0]?.children?.[1]?.count, 2)

      assert.equal(tree[1]?.name, '2024')
      assert.equal(tree[1]?.kind, 'year')
      assert.equal(tree[1]?.count, 1)

      assert.equal(tree[2]?.name, 'Archive')
      assert.equal(tree[2]?.kind, 'custom')
      assert.equal(tree[2]?.count, 0)
    })
  })

  it('VaultStore.findDocumentById finds a document, isolates mutations via defensive clone, and returns undefined for a missing id', async () => {
    await withTempDir(async (dir) => {
      const store = new VaultStore(dir)
      await store.init()
      const sample: DocumentRecord = {
        id: 'doc-find-1',
        fileName: 'Talão de Vencimento - Fevereiro.pdf',
        relativePath: '2025/Talão de Vencimento - Fevereiro.pdf',
        folderPath: '2025',
        year: 2025,
        month: 2,
        docType: 'Ordenado',
        sizeBytes: 1024,
        sha256: 'def',
        importedAt: '2025-02-28T10:00:00.000Z',
        source: 'batch',
      }
      await store.writeIndex([sample])

      const found = await store.findDocumentById('doc-find-1')
      assert.ok(found)
      assert.equal(found.id, 'doc-find-1')
      assert.equal(found.fileName, 'Talão de Vencimento - Fevereiro.pdf')

      found.fileName = 'MUTATED.pdf'
      const refetch = await store.findDocumentById('doc-find-1')
      assert.ok(refetch)
      assert.equal(refetch.fileName, 'Talão de Vencimento - Fevereiro.pdf')

      const missing = await store.findDocumentById('doc-does-not-exist')
      assert.equal(missing, undefined)
    })
  })

  it('VaultStore isolates cached index mutations via defensive cloning', async () => {
    await withTempDir(async (dir) => {
      const store = new VaultStore(dir)
      await store.init()
      const sample: DocumentRecord = {
        id: 'doc-cache-1',
        fileName: 'Talão de Vencimento - Janeiro.pdf',
        relativePath: '2025/Talão de Vencimento - Janeiro.pdf',
        folderPath: '2025',
        year: 2025,
        month: 1,
        docType: 'Ordenado',
        sizeBytes: 512,
        sha256: 'abc',
        importedAt: '2025-01-31T10:00:00.000Z',
        source: 'batch',
      }
      await store.writeIndex([sample])

      const first = await store.readIndex()
      assert.equal(first.length, 1)
      first[0]!.fileName = 'MUTATED.pdf'
      first.push({ ...sample, id: 'doc-cache-2' })

      const second = await store.readIndex()
      assert.equal(second.length, 1)
      assert.equal(second[0]!.fileName, 'Talão de Vencimento - Janeiro.pdf')
    })
  })

  it('VaultStore.init() removes stale .trash directory', async () => {
    await withTempDir(async (dir) => {
      const store = new VaultStore(dir)
      const staleDir = path.join(store.trashRoot, 'undo-stale-123')
      await fsp.mkdir(staleDir, { recursive: true })
      await fsp.writeFile(path.join(staleDir, 'payload'), Buffer.from('stale', 'utf8'))

      await store.init()
      await assert.rejects(() => fsp.access(store.trashRoot))
    })
  })

  it('copyOrMoveFileIntoVault moves a file when deleteSource is true', async () => {
    await withTempDir(async (dir) => {
      const srcDir = path.join(dir, 'src')
      const filesRoot = path.join(dir, 'vault', 'files')
      await fsp.mkdir(srcDir, { recursive: true })
      const srcFile = path.join(srcDir, 'orig.pdf')
      await fsp.writeFile(srcFile, Buffer.from('%PDF-1.4\nmove test\n', 'utf8'))

      const result = await copyOrMoveFileIntoVault(filesRoot, srcFile, '2025', 'Talão de Vencimento - Janeiro.pdf', true)
      assert.equal(result.folderPath, '2025')
      assert.equal(result.fileName, 'Talão de Vencimento - Janeiro.pdf')
      assert.ok(result.sizeBytes > 0)

      await assert.rejects(() => fsp.access(srcFile))
      const destStat = await fsp.stat(path.join(filesRoot, '2025', 'Talão de Vencimento - Janeiro.pdf'))
      assert.equal(destStat.size, result.sizeBytes)
    })
  })
})

describe('pdf-parser analyzeTextAndFilename', () => {
  const refDate = new Date('2025-05-10T12:00:00.000Z')

  it('extracts numeric year-month, Ordenado type, netAmount, entity, and payslip flag', () => {
    const info = analyzeTextAndFilename(
      'recibo_ordenado_2025-03.pdf',
      'Recibo de Vencimento\nEntidade Empregadora: Farmácia Central\nTotal Líquido a Receber: 1.450,75 €',
      refDate,
    )

    assert.equal(info.year, 2025)
    assert.equal(info.month, 3)
    assert.equal(info.docType, 'Ordenado')
    assert.equal(info.netAmount, 1450.75)
    assert.equal(info.entity, 'Farmácia Central')
    assert.equal(info.isLikelyPayslip, true)
    assert.ok(info.signature.length > 0)
    assert.ok(info.matchTokens.includes('recibo'))
    assert.ok(info.matchTokens.includes('ordenado'))
  })

  it('extracts PT-PT month names and classifies Subsídio de Férias', () => {
    const info = analyzeTextAndFilename(
      'subsidio_ferias_junho_2025.pdf',
      'Processamento salarial - Subsídio de Férias\nLíquido: 1 200,00',
      refDate,
    )

    assert.equal(info.year, 2025)
    assert.equal(info.month, 6)
    assert.equal(info.docType, 'Subsídio de Férias')
    assert.equal(info.netAmount, 1200)
    assert.equal(info.isLikelyPayslip, true)
  })

  it('extracts PT-PT month with diacritics (Março) and classifies Subsídio de Natal', () => {
    const info = analyzeTextAndFilename(
      'Folha_Natal_Novembro_2024.pdf',
      'Subsídio de Natal referente ao ano 2024\nTotal a receber: 980,50',
      refDate,
    )

    assert.equal(info.year, 2024)
    assert.equal(info.month, 11)
    assert.equal(info.docType, 'Subsídio de Natal')
    assert.equal(info.netAmount, 980.5)
    assert.equal(info.isLikelyPayslip, true)
  })

  it('classifies unrelated PDFs as Outro with isLikelyPayslip false and falls back to referenceDate', () => {
    const info = analyzeTextAndFilename(
      'SeguroAuto_Apolice.pdf',
      'Condições gerais da apólice de automóvel e cobertura de danos próprios.',
      refDate,
    )

    assert.equal(info.year, 2025)
    assert.equal(info.month, 5)
    assert.equal(info.docType, 'Outro')
    assert.equal(info.netAmount, undefined)
    assert.equal(info.isLikelyPayslip, false)
    assert.ok(info.matchTokens.includes('seguroauto'))
    assert.ok(info.matchTokens.includes('apolice'))
  })

  it('supports compact YYYYMM and MM-YYYY formats', () => {
    const compact = analyzeTextAndFilename('vencimento_202509.pdf', '', refDate)
    assert.equal(compact.year, 2025)
    assert.equal(compact.month, 9)

    const mmYyyy = analyzeTextAndFilename('ordenado_02-2024.pdf', '', refDate)
    assert.equal(mmYyyy.year, 2024)
    assert.equal(mmYyyy.month, 2)
  })

  it('parses Talão de Vencimento layout with random filename, Relativo a YYYY / Mês, and Bruto/Líquido', () => {
    const info = analyzeTextAndFilename(
      'scan_xpto9876.pdf',
      'Talão de Vencimento\nRelativo a 2026 / Setembro\nTotal Ilíquido   1.650,00\nTotal Líquido    1.210,45',
      refDate,
    )

    assert.equal(info.year, 2026)
    assert.equal(info.month, 9)
    assert.equal(info.docType, 'Ordenado')
    assert.equal(info.grossAmount, 1650)
    assert.equal(info.netAmount, 1210.45)
    assert.equal(info.isLikelyPayslip, true)
    assert.equal(buildStandardFileName(info.year, info.month), 'Payslip - September.pdf')
    assert.equal(buildStandardFileName(2025, 1), 'Payslip - January.pdf')
    assert.equal(buildStandardFileName(2025, 3), 'Payslip - March.pdf')
  })

  it('formats buildStandardFileName across all 5 supported languages', () => {
    assert.equal(buildStandardFileName(2025, 1, 'pt'), 'Talão de Vencimento - Janeiro.pdf')
    assert.equal(buildStandardFileName(2025, 3, 'pt'), 'Talão de Vencimento - Março.pdf')
    assert.equal(buildStandardFileName(2025, 1, 'en'), 'Payslip - January.pdf')
    assert.equal(buildStandardFileName(2025, 9, 'en'), 'Payslip - September.pdf')
    assert.equal(buildStandardFileName(2025, 1, 'es'), 'Nómina - Enero.pdf')
    assert.equal(buildStandardFileName(2025, 12, 'es'), 'Nómina - Diciembre.pdf')
    assert.equal(buildStandardFileName(2025, 1, 'fr'), 'Bulletin de paie - Janvier.pdf')
    assert.equal(buildStandardFileName(2025, 2, 'fr'), 'Bulletin de paie - Février.pdf')
    assert.equal(buildStandardFileName(2025, 1, 'de'), 'Gehaltsabrechnung - Januar.pdf')
    assert.equal(buildStandardFileName(2025, 3, 'de'), 'Gehaltsabrechnung - März.pdf')
  })

  it('extracts row-order 2-column payslip totals (Total Ilíquido / Total Descontos / Total Líquido)', () => {
    const info = analyzeTextAndFilename(
      'talao.pdf',
      'Talão de Vencimento\nRelativo a 2025 / Março\nTotal Ilíquido 1.245,50   Total Descontos 418,11\nTotal Líquido 827,39',
      refDate,
    )
    assert.equal(info.grossAmount, 1245.5)
    assert.equal(info.netAmount, 827.39)
  })

  it('extracts stacked labels-then-values payslip totals via g - d ≈ n invariant', () => {
    const info = analyzeTextAndFilename(
      'talao.pdf',
      'Talão de Vencimento\nRelativo a 2025 / Abril\nTotal Ilíquido\nTotal Descontos\nTotal Líquido\n1.245,50\n418,11\n827,39',
      refDate,
    )
    assert.equal(info.grossAmount, 1245.5)
    assert.equal(info.netAmount, 827.39)
  })

  it('ignores percentage decoys and parses leading-zero thousands format (0.850,00)', () => {
    const withPercent = analyzeTextAndFilename(
      'talao.pdf',
      'Talão de Vencimento\nTaxa IRS 18,11%\nVencimento Base 950,00\nTotal Ilíquido 1.150,00 Total Descontos 310,00\nTotal Líquido 840,00',
      refDate,
    )
    assert.equal(withPercent.grossAmount, 1150)
    assert.equal(withPercent.netAmount, 840)

    const leadingZero = analyzeTextAndFilename(
      'talao.pdf',
      'Talão de Vencimento\nTotal Ilíquido 0.850,00 Total Descontos 150,00\nTotal Líquido 700,00',
      refDate,
    )
    assert.equal(leadingZero.grossAmount, 850)
    assert.equal(leadingZero.netAmount, 700)
  })

  it('extractTotalsFromPositionedItems handles scrambled 2-column bordered-card layout and ignores tiny decoys', () => {
    const items = [
      // Scrambled/reversed PDF stream order with decoys (12,00 and 6,00)
      { str: '6,00', x: 180, y: 420, width: 22 },
      { str: '12,00', x: 120, y: 420, width: 28 },
      { str: '827,39', x: 430, y: 172, width: 35 },
      { str: '418,11', x: 430, y: 202, width: 35 },
      { str: 'Líquido', x: 352, y: 170, width: 35 },
      { str: 'Total', x: 320, y: 170, width: 26 },
      { str: '1.', x: 160, y: 202, width: 8 },
      { str: '245', x: 168, y: 202, width: 18 },
      { str: ',50', x: 186, y: 202, width: 14 },
      { str: 'Total Descontos', x: 320, y: 200, width: 75 },
      { str: 'Total', x: 50, y: 200, width: 26 },
      { str: 'Ilíquido', x: 80, y: 200, width: 38 },
    ]
    const totals = extractTotalsFromPositionedItems(items)
    assert.equal(totals.grossAmount, 1245.5)
    assert.equal(totals.netAmount, 827.39)
  })

  it('does not falsely match tiny numbers (12,00 - 6,00 = 6,00) in g - d ≈ n fallback', () => {
    const info = analyzeTextAndFilename(
      'talao.pdf',
      'Talão de Vencimento\nSubsídio Alimentação 12,00\nDesconto 6,00\nAjuste 6,00\nTotal Ilíquido\nTotal Descontos\nTotal Líquido',
      refDate,
    )
    assert.equal(info.grossAmount, undefined)
    assert.equal(info.netAmount, undefined)
  })

  it('parsePdfFile extracts year, month, grossAmount, netAmount from a minimal synthetic PDF with pdf.min.mjs', async () => {
    await withTempDir(async (dir) => {
      const stream = [
        'BT',
        '/F1 12 Tf',
        '50 750 Td',
        '(Talao de Vencimento) Tj',
        '0 -20 Td',
        '(Relativo a 2025 / Maio) Tj',
        '0 -20 Td',
        '(Total Iliquido 1.500,00) Tj',
        '0 -20 Td',
        '(Total Liquido 1.125,50) Tj',
        'ET',
      ].join('\n')

      const objects = [
        '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
        '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
        '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
        `4 0 obj\n<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream\nendobj\n`,
        '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      ]

      let pdf = '%PDF-1.4\n'
      const offsets: number[] = [0]
      for (const obj of objects) {
        offsets.push(Buffer.byteLength(pdf, 'latin1'))
        pdf += obj
      }
      const xrefOffset = Buffer.byteLength(pdf, 'latin1')
      pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
      for (let i = 1; i <= objects.length; i += 1) {
        pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
      }
      pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`

      const pdfPath = path.join(dir, 'scan_aleatorio.pdf')
      await fsp.writeFile(pdfPath, Buffer.from(pdf, 'latin1'))

      const parsed = await parsePdfFile(pdfPath)
      assert.equal(parsed.parseWarning, undefined)
      assert.equal(parsed.year, 2025)
      assert.equal(parsed.month, 5)
      assert.equal(parsed.grossAmount, 1500)
      assert.equal(parsed.netAmount, 1125.5)
    })
  })
})

describe('folder-router', () => {
  const manualRule: RoutingRule = {
    id: 'manual-ferias',
    name: 'Férias',
    pattern: 'f[eé]rias',
    matchField: 'both',
    targetFolderTemplate: '{year}/Férias',
    docType: 'Subsídio de Férias',
    enabled: true,
    createdAt: '2025-01-01T00:00:00.000Z',
  }

  const learnedRule: LearnedRoutingRule = {
    id: 'learned-ferias',
    signature: 'subsidio-ferias',
    targetFolderTemplate: '{year}/Personalizada-Férias',
    matchTokens: ['subsidio', 'ferias'],
    docType: 'Subsídio de Férias',
    confidence: 0.8,
    hits: 2,
    updatedAt: '2025-02-01T00:00:00.000Z',
  }

  it('prioritizes learned rule over manual rule', () => {
    const decision = routeDocument(
      {
        fileName: 'subsidio_ferias_2025.pdf',
        year: 2025,
        month: 6,
        docType: 'Subsídio de Férias',
        signature: 'subsidio-ferias',
        matchTokens: ['subsidio', 'ferias'],
        rawText: 'Subsídio de Férias',
      },
      [manualRule],
      [learnedRule],
    )

    assert.equal(decision.reason, 'learned')
    assert.equal(decision.matchedRuleId, 'learned-ferias')
    assert.equal(decision.suggestedFolder, '2025/Personalizada-Férias')
  })

  it('uses manual rule when no learned rule matches', () => {
    const decision = routeDocument(
      {
        fileName: 'bonus_ferias_2025.pdf',
        year: 2025,
        month: 7,
        docType: 'Subsídio de Férias',
        signature: 'bonus-ferias',
        matchTokens: ['bonus', 'ferias'],
        rawText: 'Subsídio de Férias',
      },
      [manualRule],
      [],
    )

    assert.equal(decision.reason, 'manual')
    assert.equal(decision.matchedRuleId, 'manual-ferias')
    assert.equal(decision.suggestedFolder, '2025/Férias')
  })

  it('falls back to {year} (no month subfolder) when no rule matches', () => {
    const decision = routeDocument(
      {
        fileName: 'recibo_ordenado_2025_03.pdf',
        year: 2025,
        month: 3,
        docType: 'Ordenado',
        signature: 'recibo-ordenado',
        matchTokens: ['recibo', 'ordenado'],
      },
      [manualRule],
      [],
    )

    assert.equal(decision.reason, 'date')
    assert.equal(decision.suggestedFolder, '2025')
  })

  it('routes Outro documents directly to {year} without creating category subfolders', () => {
    const decision = routeDocument(
      {
        fileName: 'Declaracao_IRS_2025.pdf',
        year: 2025,
        month: 4,
        docType: 'Outro',
        signature: 'declaracao-irs',
        matchTokens: ['declaracao', 'irs'],
      },
      [],
      [],
      ['2025'],
    )

    assert.equal(decision.reason, 'date')
    assert.equal(decision.createNewFolder, undefined)
    assert.equal(decision.suggestedFolder, '2025')
  })

  it('createDefaultRules targets {year} and VaultStore.readRules migrates legacy subfolder rules', async () => {
    const defaults = createDefaultRules()
    assert.ok(defaults.length > 0)
    for (const rule of defaults) {
      assert.equal(rule.targetFolderTemplate, '{year}')
    }

    await withTempDir(async (dir) => {
      const store = new VaultStore(dir)
      await store.init()

      const legacyRules = [
        {
          id: 'default-subsidio-ferias',
          name: 'Subsídio de Férias',
          pattern: 'subs[ií]dio\\s+de\\s+f[eé]rias',
          matchField: 'both',
          targetFolderTemplate: '{year}/Subsídio de Férias',
          docType: 'Subsídio de Férias',
          enabled: true,
          createdAt: '2025-01-01T00:00:00.000Z',
        },
        {
          id: 'default-subsidio-natal',
          name: 'Subsídio de Natal',
          pattern: 'subs[ií]dio\\s+de\\s+natal',
          matchField: 'both',
          targetFolderTemplate: '{year}/Subsídio de Natal',
          docType: 'Subsídio de Natal',
          enabled: true,
          createdAt: '2025-01-01T00:00:00.000Z',
        },
      ]
      await fsp.writeFile(
        store.rulesPath,
        JSON.stringify({ rules: legacyRules, learnedRules: [] }, null, 2),
        'utf-8',
      )

      const loaded = await store.readRules()
      assert.equal(loaded.rules[0]?.targetFolderTemplate, '{year}')
      assert.equal(loaded.rules[1]?.targetFolderTemplate, '{year}')

      const persisted = JSON.parse(await fsp.readFile(store.rulesPath, 'utf-8')) as {
        rules: RoutingRule[]
      }
      assert.equal(persisted.rules[0]?.targetFolderTemplate, '{year}')
      assert.equal(persisted.rules[1]?.targetFolderTemplate, '{year}')
    })
  })

  it('folderToTemplate converts literal year and month folder prefixes into templates', () => {
    assert.equal(folderToTemplate('2025/Prémios', 2025, 3), '{year}/Prémios')
    assert.equal(folderToTemplate('2025/03-March/Extra', 2025, 3), '{year}/{month}-{monthName}/Extra')
    assert.equal(folderToTemplate('Arquivo/Geral', 2025, 3), 'Arquivo/Geral')
  })

  it('learnFromMove creates a new rule, converts literal year prefix, and updates with previousSnapshot for undo', () => {
    const doc = {
      fileName: 'premio_produtividade_2025_03.pdf',
      year: 2025,
      month: 3,
      docType: 'Outro' as const,
      entity: undefined,
    }

    const first = learnFromMove(doc, '2025/03-Março', '2025/Prémios', [])
    assert.equal(first.created, true)
    assert.equal(first.previousSnapshot, undefined)
    assert.equal(first.learnedRule.targetFolderTemplate, '{year}/Prémios')
    assert.equal(first.learnedRule.hits, 1)
    assert.equal(first.learnedRule.confidence, 0.7)
    assert.equal(first.updatedRules.length, 1)

    // Repeat move to same target increases hits and confidence, returning previousSnapshot
    const second = learnFromMove(doc, '2025/03-Março', '2025/Prémios', first.updatedRules)
    assert.equal(second.created, false)
    assert.ok(second.previousSnapshot)
    assert.equal(second.previousSnapshot.targetFolderTemplate, '{year}/Prémios')
    assert.equal(second.previousSnapshot.hits, 1)
    assert.equal(second.previousSnapshot.confidence, 0.7)
    assert.equal(second.learnedRule.hits, 2)
    assert.equal(second.learnedRule.confidence, 0.8)

    // Move to a different folder resets hits/confidence and preserves previousSnapshot
    const third = learnFromMove(doc, '2025/Prémios', '2025/Bónus', second.updatedRules)
    assert.equal(third.created, false)
    assert.ok(third.previousSnapshot)
    assert.equal(third.previousSnapshot.targetFolderTemplate, '{year}/Prémios')
    assert.equal(third.previousSnapshot.hits, 2)
    assert.equal(third.learnedRule.targetFolderTemplate, '{year}/Bónus')
    assert.equal(third.learnedRule.hits, 1)
    assert.equal(third.learnedRule.confidence, 0.7)
  })
})

describe('app-config', () => {
  it('readAppConfig returns defaults when missing and validates persisted values', async () => {
    await withTempDir(async (userData) => {
      const defaults = await readAppConfig(userData)
      assert.equal(defaults.language, 'en')
      assert.equal(defaults.onboardingCompleted, false)
      assert.equal(defaults.defaultVaultRoot, getDefaultVaultRoot(userData))
      assert.equal(defaults.vaultRoot, defaults.defaultVaultRoot)
      assert.equal(isValidLanguage('pt'), true)
      assert.equal(isValidLanguage('xx'), false)

      const customVault = path.join(userData, 'custom-vault')
      const updated = await writeAppConfig(userData, {
        language: 'en',
        onboardingCompleted: true,
        vaultRoot: customVault,
      })
      assert.equal(updated.language, 'en')
      assert.equal(updated.onboardingCompleted, true)
      assert.equal(updated.vaultRoot, path.resolve(customVault))

      const reloaded = await readAppConfig(userData)
      assert.deepEqual(reloaded, updated)

      await assert.rejects(() => writeAppConfig(userData, { vaultRoot: 'relative/path' }))
      await assert.rejects(() => writeAppConfig(userData, { vaultRoot: `${customVault}\0bad` }))
    })
  })
})

describe('migrateVaultDirectory & switchVaultRoot', () => {
  it('moves files and index to new directory, removes old directory, and switches store root', async () => {
    await withTempDir(async (dir) => {
      const oldRoot = path.join(dir, 'old-vault')
      const newRoot = path.join(dir, 'new-vault')

      const store = new VaultStore(oldRoot)
      await store.init()

      const relPath = '2025/Talão de Vencimento - Janeiro.pdf'
      const absPdf = resolveSafePath(store.filesRoot, relPath)
      await fsp.mkdir(path.dirname(absPdf), { recursive: true })
      await fsp.writeFile(absPdf, Buffer.from('%PDF-1.4\nmigration-test\n', 'utf8'))

      const doc: DocumentRecord = {
        id: 'doc-migrate-1',
        fileName: 'Talão de Vencimento - Janeiro.pdf',
        relativePath: relPath,
        folderPath: '2025',
        year: 2025,
        month: 1,
        docType: 'Ordenado',
        sizeBytes: 24,
        sha256: 'hash-migrate',
        importedAt: '2025-01-31T10:00:00.000Z',
        source: 'batch',
      }
      await store.writeIndex([doc])

      const result = await migrateVaultDirectory(oldRoot, newRoot)
      assert.equal(result.migratedCount, 1)

      // Old vault directory should be completely removed after verified migration
      await assert.rejects(() => fsp.access(oldRoot))

      // New vault contains the migrated PDF and index
      const migratedPdf = path.join(newRoot, 'files', '2025', 'Talão de Vencimento - Janeiro.pdf')
      await fsp.access(migratedPdf)

      await store.switchVaultRoot(newRoot)
      assert.equal(store.vaultRoot, path.resolve(newRoot))
      const docs = await store.readIndex()
      assert.equal(docs.length, 1)
      assert.equal(docs[0]?.id, 'doc-migrate-1')
    })
  })

  it('blocks identical and nested vault paths', async () => {
    await withTempDir(async (dir) => {
      const root = path.join(dir, 'vault')
      const nested = path.join(root, 'sub-vault')

      await assert.rejects(() => migrateVaultDirectory(root, root))
      await assert.rejects(() => migrateVaultDirectory(root, nested))
      await assert.rejects(() => migrateVaultDirectory(nested, root))
    })
  })
  it('isAllowedIpcSenderUrl restricts IPC senders to app://app, app://-, or configured devUrl', () => {
    assert.equal(isAllowedIpcSenderUrl('app://app/'), true)
    assert.equal(isAllowedIpcSenderUrl('app://app/profile'), true)
    assert.equal(isAllowedIpcSenderUrl('app://-/index.html'), true)
    assert.equal(isAllowedIpcSenderUrl('http://localhost:3000/', 'http://localhost:3000'), true)

    assert.equal(isAllowedIpcSenderUrl('app://doc/doc-123'), false)
    assert.equal(isAllowedIpcSenderUrl('https://evil.com/'), false)
    assert.equal(isAllowedIpcSenderUrl('file:///C:/Windows/win.ini'), false)
    assert.equal(isAllowedIpcSenderUrl('http://localhost:3000/', undefined), false)
    assert.equal(isAllowedIpcSenderUrl(''), false)
    assert.equal(isAllowedIpcSenderUrl(null), false)
  })

  it('assertValidPdfMagicBytes accepts valid PDFs and rejects spoofed or empty files', async () => {
    await withTempDir(async (dir) => {
      const validPdf = path.join(dir, 'valid.pdf')
      const spoofedPdf = path.join(dir, 'spoofed.pdf')
      const emptyPdf = path.join(dir, 'empty.pdf')

      await fsp.writeFile(validPdf, Buffer.from('%PDF-1.7\ncontent\n', 'ascii'))
      await fsp.writeFile(spoofedPdf, Buffer.from('<html>not a pdf</html>', 'utf8'))
      await fsp.writeFile(emptyPdf, Buffer.alloc(0))

      await assert.doesNotReject(() => assertValidPdfMagicBytes(validPdf))
      await assert.rejects(() => assertValidPdfMagicBytes(spoofedPdf))
      await assert.rejects(() => assertValidPdfMagicBytes(emptyPdf))
    })
  })
})

describe('updater semver', () => {
  it('isAllowedExternalHttpsUrl enforces HTTPS and allowed hostnames without credentials', () => {
    assert.equal(isAllowedExternalHttpsUrl('https://github.com/davidmvg05/dashboard-ordenados'), true)
    assert.equal(isAllowedExternalHttpsUrl('https://api.github.com/repos/davidmvg05/dashboard-ordenados'), true)
    assert.equal(isAllowedExternalHttpsUrl('https://davidmvg05.github.io/dashboard-ordenados'), true)

    assert.equal(isAllowedExternalHttpsUrl('http://github.com/davidmvg05/dashboard-ordenados'), false)
    assert.equal(isAllowedExternalHttpsUrl('file:///C:/Windows/win.ini'), false)
    assert.equal(isAllowedExternalHttpsUrl('javascript:alert(1)'), false)
    assert.equal(isAllowedExternalHttpsUrl('https://github.com.evil.com/x'), false)
    assert.equal(isAllowedExternalHttpsUrl('https://user:pass@github.com/x'), false)
    assert.equal(isAllowedExternalHttpsUrl('https://evil.com/x'), false)
  })

  it('compareSemver and isNewerVersion compare versions accurately', () => {
    assert.equal(compareSemver('0.1.0', '0.1.0'), 0)
    assert.equal(compareSemver('v1.2.3', '1.2.3'), 0)
    assert.equal(isNewerVersion('0.1.0', '0.2.0'), true)
    assert.equal(isNewerVersion('0.1.0', 'v1.0.0'), true)
    assert.equal(isNewerVersion('1.2.0', '1.1.9'), false)
    assert.equal(isNewerVersion('1.0.0', '1.0.0'), false)
    assert.equal(isNewerVersion('1.0.0-beta.1', '1.0.0'), true)
    assert.equal(isNewerVersion('1.0.0', '1.0.0-beta.1'), false)
  })
})

describe('updater asset selection', () => {
  it('resolveExpectedAssetName maps supported platform/arch/env combinations and rejects others', () => {
    assert.equal(resolveExpectedAssetName('win32', 'x64', {}), 'ORDENADOS-Setup-x64.exe')
    assert.equal(resolveExpectedAssetName('win32', 'arm64', {}), 'ORDENADOS-Setup-arm64.exe')
    assert.equal(
      resolveExpectedAssetName('linux', 'x64', { APPIMAGE: '/opt/ORDENADOS.AppImage' }),
      'ORDENADOS-linux-x86_64.AppImage',
    )
    // Linux .deb / .rpm (no APPIMAGE env)
    assert.equal(resolveExpectedAssetName('linux', 'x64', {}), null)
    assert.equal(resolveExpectedAssetName('linux', 'x64', { APPIMAGE: '' }), null)
    // Unsupported platform / arch
    assert.equal(resolveExpectedAssetName('darwin', 'arm64', {}), null)
    assert.equal(resolveExpectedAssetName('win32', 'ia32', {}), null)
  })

  it('selectReleaseAsset selects exact matching asset with valid GitHub HTTPS URL', () => {
    const assets = [
      {
        name: 'ORDENADOS-Setup-arm64.exe',
        browser_download_url:
          'https://github.com/davidmvg05/dashboard-ordenados/releases/download/v1.0.0/ORDENADOS-Setup-arm64.exe',
      },
      {
        name: 'ORDENADOS-Setup-x64.exe',
        browser_download_url:
          'https://github.com/davidmvg05/dashboard-ordenados/releases/download/v1.0.0/ORDENADOS-Setup-x64.exe',
      },
    ]

    assert.deepEqual(selectReleaseAsset(assets, 'win32', 'x64', {}), {
      assetName: 'ORDENADOS-Setup-x64.exe',
      assetUrl:
        'https://github.com/davidmvg05/dashboard-ordenados/releases/download/v1.0.0/ORDENADOS-Setup-x64.exe',
      canAutoUpdate: true,
    })

    assert.deepEqual(
      selectReleaseAsset(
        [
          {
            name: 'ORDENADOS-linux-x86_64.AppImage',
            browser_download_url:
              'https://github.com/davidmvg05/dashboard-ordenados/releases/download/v1.0.0/ORDENADOS-linux-x86_64.AppImage',
          },
        ],
        'linux',
        'x64',
        { APPIMAGE: '/usr/local/bin/ORDENADOS.AppImage' },
      ),
      {
        assetName: 'ORDENADOS-linux-x86_64.AppImage',
        assetUrl:
          'https://github.com/davidmvg05/dashboard-ordenados/releases/download/v1.0.0/ORDENADOS-linux-x86_64.AppImage',
        canAutoUpdate: true,
      },
    )
  })

  it('selectReleaseAsset returns canAutoUpdate: false when asset is missing or platform has no direct asset', () => {
    const assets = [
      {
        name: 'ORDENADOS-Setup-arm64.exe',
        browser_download_url:
          'https://github.com/davidmvg05/dashboard-ordenados/releases/download/v1.0.0/ORDENADOS-Setup-arm64.exe',
      },
    ]

    assert.deepEqual(selectReleaseAsset(assets, 'win32', 'x64', {}), { canAutoUpdate: false })
    assert.deepEqual(selectReleaseAsset(assets, 'linux', 'x64', {}), { canAutoUpdate: false })
    assert.deepEqual(selectReleaseAsset(null, 'win32', 'x64', {}), { canAutoUpdate: false })
  })

  it('selectReleaseAsset rejects non-github.com, HTTP, and credentialed URLs', () => {
    const badUrls = [
      'https://evil.com/ORDENADOS-Setup-x64.exe',
      'https://github.com.evil.com/ORDENADOS-Setup-x64.exe',
      'http://github.com/davidmvg05/dashboard-ordenados/releases/download/v1.0.0/ORDENADOS-Setup-x64.exe',
      'https://user:pass@github.com/davidmvg05/dashboard-ordenados/releases/download/v1.0.0/ORDENADOS-Setup-x64.exe',
      'https://github.com/',
    ]

    for (const url of badUrls) {
      assert.deepEqual(
        selectReleaseAsset(
          [{ name: 'ORDENADOS-Setup-x64.exe', browser_download_url: url }],
          'win32',
          'x64',
          {},
        ),
        { canAutoUpdate: false },
      )
    }
  })
})

describe('feedback', () => {
  it('rejects invalid emails (empty, malformed, >254 chars, double dots, CRLF)', () => {
    const tooLong = `${'a'.repeat(FEEDBACK_MAX_EMAIL_LENGTH)}@example.com`
    const invalidEmails = [
      '',
      '   ',
      'not-an-email',
      'missing@domain',
      'missing@domain.c',
      'two..dots@example.com',
      tooLong,
      'user@example.com\r\nBcc:evil@example.com',
      'user\n@example.com',
      'user\0@example.com',
    ]

    for (const email of invalidEmails) {
      const res = validateFeedbackPayload({ email, message: 'Olá!' })
      assert.deepEqual(res, { ok: false, error: 'INVALID_EMAIL' })
    }
  })

  it('validates message length (empty, 201 chars, exact 200 chars)', () => {
    assert.deepEqual(
      validateFeedbackPayload({ email: 'user@example.com', message: '' }),
      { ok: false, error: 'EMPTY_MESSAGE' },
    )
    assert.deepEqual(
      validateFeedbackPayload({ email: 'user@example.com', message: '   \n\t  ' }),
      { ok: false, error: 'EMPTY_MESSAGE' },
    )
    assert.deepEqual(
      validateFeedbackPayload({
        email: 'user@example.com',
        message: 'a'.repeat(FEEDBACK_MAX_MESSAGE_LENGTH + 1),
      }),
      { ok: false, error: 'MESSAGE_TOO_LONG' },
    )

    const exact = 'a'.repeat(FEEDBACK_MAX_MESSAGE_LENGTH)
    assert.deepEqual(
      validateFeedbackPayload({ email: '  user@example.com  ', message: `  ${exact}  ` }),
      { ok: true, data: { email: 'user@example.com', message: exact } },
    )
  })

  it('submits valid payload to Web3Forms endpoint with expected headers and body', async () => {
    resetFeedbackCooldown()
    let capturedUrl = ''
    let capturedInit: RequestInit | undefined

    const mockFetch: typeof fetch = async (input, init) => {
      capturedUrl = String(input)
      capturedInit = init
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const res = await submitFeedback(
      { email: 'utilizador@exemplo.pt', message: 'Sugestão útil' },
      { fetchImpl: mockFetch, now: () => 1_000_000 },
    )

    assert.equal(res.ok, true)
    if (res.ok) {
      assert.equal(res.data.sentAt, new Date(1_000_000).toISOString())
    }
    assert.equal(capturedUrl, WEB3FORMS_ENDPOINT)
    assert.equal(capturedInit?.method, 'POST')
    assert.deepEqual(JSON.parse(String(capturedInit?.body)), {
      access_key: WEB3FORMS_ACCESS_KEY,
      email: 'utilizador@exemplo.pt',
      message: 'Sugestão útil',
      subject: FEEDBACK_SUBJECT,
    })
  })

  it('enforces 10s cooldown after a successful submission only', async () => {
    resetFeedbackCooldown()
    let currentTime = 2_000_000
    const okFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ success: true }), { status: 200 })

    const first = await submitFeedback(
      { email: 'user@example.com', message: 'Primeira mensagem' },
      { fetchImpl: okFetch, now: () => currentTime },
    )
    assert.equal(first.ok, true)

    currentTime += FEEDBACK_COOLDOWN_MS - 1
    const blocked = await submitFeedback(
      { email: 'user@example.com', message: 'Segunda mensagem' },
      { fetchImpl: okFetch, now: () => currentTime },
    )
    assert.deepEqual(blocked, { ok: false, error: 'COOLDOWN' })

    currentTime += 1
    const allowed = await submitFeedback(
      { email: 'user@example.com', message: 'Segunda mensagem' },
      { fetchImpl: okFetch, now: () => currentTime },
    )
    assert.equal(allowed.ok, true)
  })

  it('maps AbortError to TIMEOUT, network errors to NETWORK, and bad responses to SERVER without triggering cooldown', async () => {
    resetFeedbackCooldown()
    const now = () => 3_000_000

    const timeoutRes = await submitFeedback(
      { email: 'user@example.com', message: 'Teste timeout' },
      {
        fetchImpl: async () => {
          const err = new Error('aborted')
          err.name = 'AbortError'
          throw err
        },
        now,
      },
    )
    assert.deepEqual(timeoutRes, { ok: false, error: 'TIMEOUT' })

    const networkRes = await submitFeedback(
      { email: 'user@example.com', message: 'Teste rede' },
      {
        fetchImpl: async () => {
          throw new Error('offline')
        },
        now,
      },
    )
    assert.deepEqual(networkRes, { ok: false, error: 'NETWORK' })

    const httpErrorRes = await submitFeedback(
      { email: 'user@example.com', message: 'Teste 500' },
      {
        fetchImpl: async () => new Response('fail', { status: 500 }),
        now,
      },
    )
    assert.deepEqual(httpErrorRes, { ok: false, error: 'SERVER' })

    const successFalseRes = await submitFeedback(
      { email: 'user@example.com', message: 'Teste success false' },
      {
        fetchImpl: async () =>
          new Response(JSON.stringify({ success: false }), { status: 200 }),
        now,
      },
    )
    assert.deepEqual(successFalseRes, { ok: false, error: 'SERVER' })

    const retryRes = await submitFeedback(
      { email: 'user@example.com', message: 'Retry OK' },
      {
        fetchImpl: async () =>
          new Response(JSON.stringify({ success: true }), { status: 200 }),
        now,
      },
    )
    assert.equal(retryRes.ok, true)
  })

  it('returns SERVER without triggering cooldown for HTTP 200 with non-JSON body', async () => {
    resetFeedbackCooldown()
    const now = () => 4_000_000

    const nonJsonRes = await submitFeedback(
      { email: 'user@example.com', message: 'Teste HTML em 200' },
      {
        fetchImpl: async () => new Response('<html>502</html>', { status: 200 }),
        now,
      },
    )
    assert.deepEqual(nonJsonRes, { ok: false, error: 'SERVER' })

    const retryRes = await submitFeedback(
      { email: 'user@example.com', message: 'Retry após non-JSON' },
      {
        fetchImpl: async () =>
          new Response(JSON.stringify({ success: true }), { status: 200 }),
        now,
      },
    )
    assert.equal(retryRes.ok, true)
  })

  it('rejects concurrent submitFeedback calls with COOLDOWN while one request is inFlight', async () => {
    resetFeedbackCooldown()
    let fetchCalls = 0
    let resolveFetch!: (value: Response) => void
    const pendingFetch: typeof fetch = () => {
      fetchCalls += 1
      return new Promise<Response>((resolve) => {
        resolveFetch = resolve
      })
    }

    const firstPromise = submitFeedback(
      { email: 'user@example.com', message: 'Primeira pendente' },
      { fetchImpl: pendingFetch, now: () => 5_000_000 },
    )
    const secondRes = await submitFeedback(
      { email: 'user@example.com', message: 'Segunda simultânea' },
      { fetchImpl: pendingFetch, now: () => 5_000_000 },
    )

    assert.deepEqual(secondRes, { ok: false, error: 'COOLDOWN' })
    assert.equal(fetchCalls, 1)

    resolveFetch(new Response(JSON.stringify({ success: true }), { status: 200 }))
    const firstRes = await firstPromise
    assert.equal(firstRes.ok, true)
  })
})
