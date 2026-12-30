import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import type { AppLanguage, DocumentType } from '../../shared/types'
import { MONTH_NAMES_EN } from './vault'

type PdfJsModule = typeof import('pdfjs-dist/legacy/build/pdf.mjs')
let pdfjsPromise: Promise<PdfJsModule> | null = null

function ensurePdfJsGlobals(): void {
  const g = globalThis as Record<string, unknown>
  if (typeof g.DOMMatrix === 'undefined') {
    g.DOMMatrix = class DOMMatrix {
      a = 1
      b = 0
      c = 0
      d = 1
      e = 0
      f = 0
      constructor(init?: number[] | string) {
        if (Array.isArray(init) && init.length >= 6) {
          this.a = init[0] ?? 1
          this.b = init[1] ?? 0
          this.c = init[2] ?? 0
          this.d = init[3] ?? 1
          this.e = init[4] ?? 0
          this.f = init[5] ?? 0
        }
      }
      translate(): this { return this }
      scale(): this { return this }
      multiplySelf(): this { return this }
      preMultiplySelf(): this { return this }
      invertSelf(): this { return this }
    }
  }
  if (typeof g.ImageData === 'undefined') {
    g.ImageData = class ImageData {}
  }
  if (typeof g.Path2D === 'undefined') {
    g.Path2D = class Path2D {
      addPath(): void {}
    }
  }
}

function loadPdfJs(): Promise<PdfJsModule> {
  if (pdfjsPromise === null) {
    ensurePdfJsGlobals()
    // @ts-expect-error pdfjs-dist ships types for pdf.mjs, not pdf.min.mjs
    pdfjsPromise = import('pdfjs-dist/legacy/build/pdf.min.mjs')
      .then((mod) => {
        const pdfjs = mod as unknown as PdfJsModule
        pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(
          require.resolve('pdfjs-dist/legacy/build/pdf.worker.min.mjs'),
        ).href
        return pdfjs
      })
      .catch((err) => {
        pdfjsPromise = null
        throw err
      })
  }
  return pdfjsPromise
}

export interface ParsedPdfInfo {
  year: number
  month: number
  docType: DocumentType
  grossAmount?: number
  netAmount?: number
  entity?: string
  signature: string
  matchTokens: string[]
  isLikelyPayslip: boolean
  rawText: string
  parseWarning?: string
}

const MONTH_TOKEN_MAP: Readonly<Record<string, number>> = {
  // Portuguese
  janeiro: 1,
  jan: 1,
  fevereiro: 2,
  fev: 2,
  marco: 3,
  mar: 3,
  abril: 4,
  abr: 4,
  maio: 5,
  mai: 5,
  junho: 6,
  jun: 6,
  julho: 7,
  jul: 7,
  agosto: 8,
  ago: 8,
  setembro: 9,
  set: 9,
  outubro: 10,
  out: 10,
  novembro: 11,
  nov: 11,
  dezembro: 12,
  dez: 12,
  // English
  january: 1,
  february: 2,
  feb: 2,
  march: 3,
  april: 4,
  apr: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  aug: 8,
  september: 9,
  october: 10,
  oct: 10,
  november: 11,
  december: 12,
  dec: 12,
}

const STOP_WORDS = new Set([
  'de',
  'da',
  'do',
  'das',
  'dos',
  'e',
  'em',
  'na',
  'no',
  'para',
  'por',
  'com',
  'sem',
  'pdf',
  'doc',
  'documento',
  'ficheiro',
  'copia',
  'copy',
  'scan',
  'final',
  'assinado',
  'v1',
  'v2',
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
  'janeiro',
  'fevereiro',
  'marco',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
  'feb',
  'apr',
  'aug',
  'oct',
  'dec',
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
])

const PAYSLIP_KEYWORDS = [
  'talao de vencimento',
  'recibo de vencimento',
  'recibo de ordenado',
  'folha de ordenado',
  'vencimento base',
  'total iliquido',
  'liquido a receber',
  'total liquido',
  'total a receber',
  'subsidio de ferias',
  'subsidio de natal',
  'seguranca social',
  'irs',
  'remuneracao',
  'vencimento',
  'ordenado',
  'payslip',
  'salario',
]

export function normalizeForMatching(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractYearMonth(source: string): { year?: number; month?: number; explicit?: boolean } {
  const normalized = normalizeForMatching(source)
  let year: number | undefined
  let month: number | undefined

  // Explicit Portuguese payslip label: "Relativo a 2025 / Maio"
  const relativoMatch = /relativo\s+a\s+((?:19|20|21)\d{2})\s*[/\-]\s*([a-z\u00C0-\u00FF]+)/i.exec(source)
  if (relativoMatch?.[1] && relativoMatch[2]) {
    const mNorm = normalizeForMatching(relativoMatch[2])
    const mapped = MONTH_TOKEN_MAP[mNorm]
    if (mapped !== undefined) {
      return { year: Number(relativoMatch[1]), month: mapped, explicit: true }
    }
  }

  // yyyy-mm or yyyy mm or yyyymm
  const ymMatch = /(?:^|[^0-9])((?:19|20|21)\d{2})[-_.\s/](0?[1-9]|1[0-2])(?:[^0-9]|$)/.exec(source)
  if (ymMatch) {
    year = Number(ymMatch[1])
    month = Number(ymMatch[2])
    return { year, month }
  }

  // mm-yyyy or mm/yyyy
  const myMatch = /(?:^|[^0-9])(0?[1-9]|1[0-2])[-_.\s/]((?:19|20|21)\d{2})(?:[^0-9]|$)/.exec(source)
  if (myMatch) {
    month = Number(myMatch[1])
    year = Number(myMatch[2])
    return { year, month }
  }

  // Compact yyyymm (e.g. 202503)
  const compactMatch = /(?:^|[^0-9])((?:19|20|21)\d{2})(0[1-9]|1[0-2])(?:[^0-9]|$)/.exec(source)
  if (compactMatch) {
    year = Number(compactMatch[1])
    month = Number(compactMatch[2])
    return { year, month }
  }

  // Named month in PT-PT
  const tokens = normalized.split(' ')
  for (const tok of tokens) {
    const mapped = MONTH_TOKEN_MAP[tok]
    if (mapped !== undefined) {
      month = mapped
      break
    }
  }

  const yearMatch = /\b((?:19|20|21)\d{2})\b/.exec(normalized)
  if (yearMatch) {
    year = Number(yearMatch[1])
  }

  return { year, month }
}

function extractDocType(normalizedFileName: string, normalizedText: string): DocumentType {
  const combined = `${normalizedFileName} ${normalizedText}`
  if (/subsidio\s+de\s+ferias|\bferias\b/.test(combined)) {
    return 'Subsídio de Férias'
  }
  if (/subsidio\s+de\s+natal|\bnatal\b/.test(combined)) {
    return 'Subsídio de Natal'
  }
  if (
    /talao\s+de\s+vencimento|recibo\s+de\s+vencimento|recibo\s+de\s+ordenado|folha\s+de\s+ordenado|vencimento\s+base|\bordenado\b|\bvencimento\b|\bpayslip\b|\bsalario\b/.test(
      combined,
    )
  ) {
    return 'Ordenado'
  }
  return 'Outro'
}

const MONEY_SOURCE =
  '(?<!\\d)(?:\\d{1,3}(?:[.\\s\\u00A0]\\d{3})*,\\d{2}|\\d+(?:[.,]\\d{2}))(?!\\s*%)'

const MONEY_GLOBAL_RE = new RegExp(MONEY_SOURCE, 'g')
const RE_TOTAL_ILIQUIDO = /total\s+il[ií]quido/i
const RE_TOTAL_DESCONTOS = /total\s+descontos/i
const RE_TOTAL_LIQUIDO = /total\s+l[ií]quido/i
const RE_LINE_GROSS = new RegExp(`total\\s+il[ií]quido[^\\d\\r\\n]{0,30}(${MONEY_SOURCE})`, 'i')
const RE_LINE_DISCOUNTS = new RegExp(`total\\s+descontos[^\\d\\r\\n]{0,30}(${MONEY_SOURCE})`, 'i')
const RE_LINE_NET = new RegExp(`total\\s+l[ií]quido[^\\d\\r\\n]{0,30}(${MONEY_SOURCE})`, 'i')
const GROSS_PATTERNS: readonly RegExp[] = [
  new RegExp(`total\\s+il[ií]quido[^\\d]{0,30}(${MONEY_SOURCE})`, 'i'),
  new RegExp(`(?:sal[aá]rio\\s+bruto|total\\s+bruto|total\\s+(?:de\\s+)?vencimentos|total\\s+abonos|gross\\s+pay)[^\\d]{0,30}(${MONEY_SOURCE})`, 'i'),
  new RegExp(`\\bil[ií]quido\\b[^\\d]{0,20}(${MONEY_SOURCE})`, 'i'),
  new RegExp(`(?:remunera[cç][aã]o\\s+base|vencimento\\s+base)[^\\d]{0,30}(${MONEY_SOURCE})`, 'i'),
]
const NET_PATTERNS: readonly RegExp[] = [
  new RegExp(`total\\s+l[ií]quido[^\\d]{0,30}(${MONEY_SOURCE})`, 'i'),
  new RegExp(`(?:l[ií]quido\\s+a\\s+receber|valor\\s+l[ií]quido|total\\s+a\\s+receber|net\\s+pay)[^\\d]{0,30}(${MONEY_SOURCE})`, 'i'),
  new RegExp(`\\bl[ií]quido\\b[^\\d]{0,20}(${MONEY_SOURCE})`, 'i'),
]
const MAX_TOTAL_CANDIDATES = 48

function parsePortugueseNumberInternal(raw: string, allowZero: boolean): number | undefined {
  const cleaned = raw.replace(/[\s\u00A0]+/g, '').replace(/[€$]/g, '')
  let normalized = cleaned
  if (cleaned.includes(',') && cleaned.includes('.')) {
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      normalized = cleaned.replace(/\./g, '').replace(',', '.')
    } else {
      normalized = cleaned.replace(/,/g, '')
    }
  } else if (cleaned.includes(',')) {
    normalized = cleaned.replace(',', '.')
  }
  const num = Number.parseFloat(normalized)
  if (!Number.isFinite(num) || num > 1_000_000) return undefined
  if (allowZero ? num < 0 : num <= 0) return undefined
  return Math.round(num * 100) / 100
}

function parsePortugueseNumber(raw: string): number | undefined {
  return parsePortugueseNumberInternal(raw, false)
}

function matchAmountByPatterns(text: string, patterns: readonly RegExp[]): number | undefined {
  for (const regex of patterns) {
    const match = regex.exec(text)
    if (match?.[1]) {
      const value = parsePortugueseNumber(match[1])
      if (value !== undefined) return value
    }
  }
  return undefined
}

function extractPayslipTotals(text: string): { grossAmount?: number; netAmount?: number } {
  if (!text) return {}

  // 1. Scope totals block from the first relevant label (with 200-char leading margin)
  const startMatch =
    RE_TOTAL_ILIQUIDO.exec(text) ??
    RE_TOTAL_DESCONTOS.exec(text) ??
    RE_TOTAL_LIQUIDO.exec(text)

  const totalsBlock = startMatch
    ? text.slice(Math.max(0, startMatch.index - 200), startMatch.index + 800)
    : text

  // 2. Check label -> value on the same line inside the totals block
  const lineGrossMatch = RE_LINE_GROSS.exec(totalsBlock)
  const lineDiscountsMatch = RE_LINE_DISCOUNTS.exec(totalsBlock)
  const lineNetMatch = RE_LINE_NET.exec(totalsBlock)

  const lineGross = lineGrossMatch?.[1] ? parsePortugueseNumber(lineGrossMatch[1]) : undefined
  const lineDiscounts = lineDiscountsMatch?.[1]
    ? parsePortugueseNumberInternal(lineDiscountsMatch[1], true)
    : undefined
  const lineNet = lineNetMatch?.[1] ? parsePortugueseNumber(lineNetMatch[1]) : undefined

  if (lineGross !== undefined && lineNet !== undefined && lineGross >= lineNet) {
    return { grossAmount: lineGross, netAmount: lineNet }
  }

  // 3. Invariant check (g - d ≈ n) for 2-column / stacked-label layouts
  MONEY_GLOBAL_RE.lastIndex = 0
  const values: number[] = []
  let m: RegExpExecArray | null
  while (values.length < MAX_TOTAL_CANDIDATES && (m = MONEY_GLOBAL_RE.exec(totalsBlock)) !== null) {
    const val = parsePortugueseNumberInternal(m[0], true)
    if (val !== undefined) values.push(val)
  }

  if (values.length >= 3) {
    let best: { g: number; n: number } | undefined
    for (let i = 0; i < values.length; i += 1) {
      const g = values[i]!
      if (g < 100) continue
      for (let j = 0; j < values.length; j += 1) {
        if (j === i) continue
        const d = values[j]!
        if (d < 0) continue
        for (let k = 0; k < values.length; k += 1) {
          if (k === i || k === j) continue
          const n = values[k]!
          if (g >= n && n > 0 && d >= 0 && Math.abs(g - d - n) <= 0.02) {
            if (!best || g > best.g) {
              best = { g, n }
            }
          }
        }
      }
    }
    if (best) {
      return { grossAmount: best.g, netAmount: best.n }
    }
  }

  // 4. Fallback ordered by strict priority (one regex per tier)
  const grossAmount = lineGross ?? matchAmountByPatterns(text, GROSS_PATTERNS)
  const netAmount = lineNet ?? matchAmountByPatterns(text, NET_PATTERNS)

  // Keep values matched by exact label even if inconsistent; never swap blindly
  void lineDiscounts
  return { grossAmount, netAmount }
}

function extractEntity(text: string): string | undefined {
  if (!text) return undefined
  const match = /(?:entidade(?:\s+patronal|\s+empregadora)?|empregador|empresa)\s*[:\-]\s*([^\n\r]{3,60})/i.exec(
    text,
  )
  if (match?.[1]) {
    const candidate = match[1]
      .replace(/\b(?:NIF|NIPC|IBAN|NISS)\b.*$/i, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (candidate.length >= 3 && !/\d{9}/.test(candidate)) {
      return candidate
    }
  }
  return undefined
}

export function buildDocumentSignature(
  fileName: string,
  docType?: DocumentType,
  entity?: string,
): { signature: string; matchTokens: string[] } {
  const stem = fileName.replace(/\.pdf$/i, '')
  const normalizedStem = normalizeForMatching(stem)
  const fileTokens = normalizedStem
    .split(' ')
    .filter((tok) => tok.length >= 3 && !/^\d+$/.test(tok) && !STOP_WORDS.has(tok))

  const extraTokens: string[] = []
  if (docType && docType !== 'Outro') {
    for (const tok of normalizeForMatching(docType).split(' ')) {
      if (tok.length >= 3 && !STOP_WORDS.has(tok)) {
        extraTokens.push(tok)
      }
    }
  }
  if (entity) {
    for (const tok of normalizeForMatching(entity).split(' ')) {
      if (tok.length >= 3 && !/^\d+$/.test(tok) && !STOP_WORDS.has(tok)) {
        extraTokens.push(tok)
      }
    }
  }

  const deduped = Array.from(new Set([...fileTokens, ...extraTokens])).slice(0, 12)
  const sigBase = fileTokens.length > 0 ? fileTokens.join('-') : deduped.join('-')
  return {
    signature: sigBase || 'documento',
    matchTokens: deduped,
  }
}

const STANDARD_FILENAME_PREFIX: Readonly<Record<AppLanguage, string>> = {
  pt: 'Talão de Vencimento',
  en: 'Payslip',
  es: 'Nómina',
  fr: 'Bulletin de paie',
  de: 'Gehaltsabrechnung',
}

const MONTH_NAMES_BY_LANGUAGE: Readonly<Record<AppLanguage, readonly string[]>> = {
  pt: [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ],
  en: MONTH_NAMES_EN,
  es: [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ],
  fr: [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
  ],
  de: [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
  ],
}

export function buildStandardFileName(
  _year: number,
  month: number,
  language: AppLanguage = 'en',
): string {
  const index = Math.max(1, Math.min(12, Math.trunc(month))) - 1
  const prefix = STANDARD_FILENAME_PREFIX[language] ?? STANDARD_FILENAME_PREFIX.en
  const months = MONTH_NAMES_BY_LANGUAGE[language] ?? MONTH_NAMES_BY_LANGUAGE.en
  const monthName = months[index] ?? months[0]
  return `${prefix} - ${monthName}.pdf`
}

export function analyzeTextAndFilename(
  fileName: string,
  rawText: string,
  referenceDate: Date = new Date(),
): ParsedPdfInfo {
  const stem = fileName.replace(/\.pdf$/i, '')
  const normFile = normalizeForMatching(stem)
  const normText = normalizeForMatching(rawText)

  const fromName = extractYearMonth(stem)
  const fromText = extractYearMonth(rawText)

  // Prefer explicit PDF period ("Relativo a YYYY / Mês") over random filenames
  const year = fromText.explicit
    ? (fromText.year ?? fromName.year ?? referenceDate.getFullYear())
    : (fromName.year ?? fromText.year ?? referenceDate.getFullYear())
  const month = fromText.explicit
    ? (fromText.month ?? fromName.month ?? referenceDate.getMonth() + 1)
    : (fromName.month ?? fromText.month ?? referenceDate.getMonth() + 1)

  const docType = extractDocType(normFile, normText)
  const { grossAmount, netAmount } = extractPayslipTotals(rawText)
  const entity = extractEntity(rawText)
  const { signature, matchTokens } = buildDocumentSignature(fileName, docType, entity)

  const combined = `${normFile} ${normText}`
  const isLikelyPayslip =
    docType !== 'Outro' || PAYSLIP_KEYWORDS.some((kw) => combined.includes(kw))

  return {
    year,
    month,
    docType,
    grossAmount,
    netAmount,
    entity,
    signature,
    matchTokens,
    isLikelyPayslip,
    rawText,
  }
}

export interface PositionedTextItem {
  str: string
  x: number
  y: number
  width: number
}

interface TextSegment {
  text: string
  xStart: number
  xEnd: number
  y: number
}

function groupItemsIntoLines(items: PositionedTextItem[]): PositionedTextItem[][] {
  // Group items by horizontal line (|y1 - y2| <= 6)
  const lines: PositionedTextItem[][] = []
  for (const item of items) {
    let targetLine: PositionedTextItem[] | undefined
    for (const line of lines) {
      if (Math.abs(item.y - line[0]!.y) <= 6) {
        targetLine = line
        break
      }
    }
    if (targetLine) {
      targetLine.push(item)
    } else {
      lines.push([item])
    }
  }
  return lines
}

export function extractTotalsFromPositionedItems(
  items: PositionedTextItem[],
): { grossAmount?: number; netAmount?: number } {
  const valid = items.filter((it) => typeof it.str === 'string' && it.str.trim().length > 0)
  if (valid.length === 0) return {}

  const lines = groupItemsIntoLines(valid)

  // Sort each line by ascending x and merge adjacent segments (gap <= 8)
  const segments: TextSegment[] = []
  for (const line of lines) {
    line.sort((a, b) => a.x - b.x)
    let linePrev: TextSegment | undefined
    for (const item of line) {
      const text = item.str.trim()
      const xStart = item.x
      const xEnd = item.x + Math.max(0, item.width)
      if (linePrev && xStart - linePrev.xEnd <= 8) {
        const gap = xStart - linePrev.xEnd
        const prevEndsTight = /[.,]$/.test(linePrev.text)
        const nextStartsTight = /^[.,%]/.test(text)
        const joiner = gap <= 2.5 || prevEndsTight || nextStartsTight ? '' : ' '
        linePrev.text = `${linePrev.text}${joiner}${text}`
        linePrev.xEnd = Math.max(linePrev.xEnd, xEnd)
        linePrev.y = (linePrev.y + item.y) / 2
      } else {
        const seg: TextSegment = { text, xStart, xEnd, y: item.y }
        segments.push(seg)
        linePrev = seg
      }
    }
  }

  const findNearestValueForLabel = (
    labelRegex: RegExp,
    inlineRegex: RegExp,
    allowZero: boolean,
  ): number | undefined => {
    const labelSeg = segments.find((seg) => labelRegex.test(seg.text))
    if (!labelSeg) return undefined

    // Value merged into the same segment as the label
    const inlineMatch = inlineRegex.exec(labelSeg.text)
    if (inlineMatch?.[1]) {
      const inlineVal = parsePortugueseNumberInternal(inlineMatch[1], allowZero)
      if (inlineVal !== undefined) return inlineVal
    }

    // Value in a separate segment to the right on the same horizontal band (|Δy| <= 14)
    let best: { value: number; dist: number } | undefined
    for (const seg of segments) {
      if (seg === labelSeg) continue
      if (Math.abs(seg.y - labelSeg.y) > 14) continue
      if (seg.xStart < labelSeg.xStart || seg.xStart < labelSeg.xEnd - 10) continue

      MONEY_GLOBAL_RE.lastIndex = 0
      const m = MONEY_GLOBAL_RE.exec(seg.text)
      if (!m) continue
      const val = parsePortugueseNumberInternal(m[0], allowZero)
      if (val === undefined) continue
      const dist = seg.xStart - labelSeg.xEnd
      if (!best || dist < best.dist) {
        best = { value: val, dist }
      }
    }
    return best?.value
  }

  const gross = findNearestValueForLabel(RE_TOTAL_ILIQUIDO, RE_LINE_GROSS, false)
  const discounts = findNearestValueForLabel(RE_TOTAL_DESCONTOS, RE_LINE_DISCOUNTS, true)
  const net = findNearestValueForLabel(RE_TOTAL_LIQUIDO, RE_LINE_NET, false)

  if (gross !== undefined && net !== undefined && gross >= net) {
    return { grossAmount: gross, netAmount: net }
  }
  if (gross !== undefined && discounts !== undefined && gross >= discounts) {
    return {
      grossAmount: gross,
      netAmount: Math.round((gross - discounts) * 100) / 100,
    }
  }
  return {
    ...(gross !== undefined ? { grossAmount: gross } : {}),
    ...(net !== undefined ? { netAmount: net } : {}),
  }
}

function buildTextFromPositionedItems(items: PositionedTextItem[]): string {
  const valid = items.filter((it) => typeof it.str === 'string' && it.str.trim().length > 0)
  if (valid.length === 0) return ''

  const lines = groupItemsIntoLines(valid)

  // Sort visual lines top-to-bottom (PDF y increases upward)
  lines.sort((a, b) => b[0]!.y - a[0]!.y)

  return lines
    .map((line) => {
      line.sort((a, b) => a.x - b.x)
      return line.map((it) => it.str.trim()).join(' ')
    })
    .join('\n')
}

export const MAX_PDF_PARSE_PAGES = 20
export const MAX_PDF_TEXT_CHARS = 100_000

export async function parsePdfFile(filePath: string): Promise<ParsedPdfInfo> {
  const fileName = path.basename(filePath)
  let rawText = ''
  let positionedTotals: { grossAmount?: number; netAmount?: number } = {}
  let parseWarning: string | undefined

  let loadingTask: ReturnType<PdfJsModule['getDocument']> | null = null
  let doc: Awaited<ReturnType<PdfJsModule['getDocument']>['promise']> | null = null

  try {
    let buffer: Buffer | null = await fs.readFile(filePath)
    let data: Uint8Array | null = new Uint8Array(
      buffer.buffer,
      buffer.byteOffset,
      buffer.byteLength,
    )
    buffer = null

    const pdfjs = await loadPdfJs()
    loadingTask = pdfjs.getDocument({
      data,
      useSystemFonts: true,
      disableFontFace: true,
      isEvalSupported: false,
      useWorkerFetch: false,
      verbosity: 0,
    })
    data = null

    doc = await loadingTask.promise
    const pageTexts: string[] = []
    const maxPages = Math.min(doc.numPages, MAX_PDF_PARSE_PAGES)
    let totalChars = 0
    for (let p = 1; p <= maxPages; p += 1) {
      const page = await doc.getPage(p)
      let hitTextLimit = false
      try {
        const textContent = await page.getTextContent()
        const pageItems: PositionedTextItem[] = []
        for (const rawItem of textContent.items) {
          if (
            rawItem &&
            typeof rawItem === 'object' &&
            'str' in rawItem &&
            typeof rawItem.str === 'string' &&
            rawItem.str.trim().length > 0 &&
            'transform' in rawItem &&
            Array.isArray(rawItem.transform) &&
            typeof rawItem.transform[4] === 'number' &&
            typeof rawItem.transform[5] === 'number'
          ) {
            pageItems.push({
              str: rawItem.str,
              x: rawItem.transform[4],
              y: rawItem.transform[5],
              width: 'width' in rawItem && typeof rawItem.width === 'number' ? rawItem.width : 0,
            })
          }
        }
        const pageText = buildTextFromPositionedItems(pageItems)
        if (pageText) {
          if (totalChars + pageText.length > MAX_PDF_TEXT_CHARS) {
            pageTexts.push(pageText.slice(0, Math.max(0, MAX_PDF_TEXT_CHARS - totalChars)))
            totalChars = MAX_PDF_TEXT_CHARS
            hitTextLimit = true
          } else {
            pageTexts.push(pageText)
            totalChars += pageText.length
          }
        }

        if (positionedTotals.grossAmount === undefined || positionedTotals.netAmount === undefined) {
          const pageTotals = extractTotalsFromPositionedItems(pageItems)
          if (pageTotals.grossAmount !== undefined && positionedTotals.grossAmount === undefined) {
            positionedTotals.grossAmount = pageTotals.grossAmount
          }
          if (pageTotals.netAmount !== undefined && positionedTotals.netAmount === undefined) {
            positionedTotals.netAmount = pageTotals.netAmount
          }
        }
      } finally {
        page.cleanup()
      }
      if (hitTextLimit) break
    }
    rawText = pageTexts.join('\n')
  } catch {
    parseWarning = 'Não foi possível extrair texto interno do PDF; classificação baseada no nome do ficheiro.'
  } finally {
    if (doc) {
      try {
        await doc.destroy()
      } catch {
        // Ignore errors while destroying PDF document
      }
    }
    if (loadingTask) {
      try {
        await loadingTask.destroy()
      } catch {
        // Ignore errors while destroying PDF loading task
      }
    }
  }

  const parsed = analyzeTextAndFilename(fileName, rawText)
  const merged: ParsedPdfInfo = {
    ...parsed,
    ...(positionedTotals.grossAmount !== undefined
      ? { grossAmount: positionedTotals.grossAmount }
      : {}),
    ...(positionedTotals.netAmount !== undefined
      ? { netAmount: positionedTotals.netAmount }
      : {}),
  }
  return parseWarning ? { ...merged, parseWarning } : merged
}
