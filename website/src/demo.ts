import './styles/demo.css'
import {
  DEMO_APP_VERSION,
  DEMO_I18N,
  DEMO_LOCALE_INTL,
  DEMO_LOCALES,
  DEMO_MONTHS_LONG,
  DEMO_MONTHS_SHORT,
  DEMO_PAYSLIPS,
  DEMO_VAULT_PATH,
  formatDemoPayslipFileName,
  type DemoI18nStrings,
  type DemoLocale,
  type DemoPayslip
} from './data/demoData'

const SVG_W = 920
const SVG_H = 220
const PAD = { top: 18, right: 18, bottom: 28, left: 58 }
const INNER_W = SVG_W - PAD.left - PAD.right
const INNER_H = SVG_H - PAD.top - PAD.bottom

interface DemoFolder {
  id: string
  name: string
  year: number | null
}

interface DemoDoc extends DemoPayslip {
  folderId: string
}

interface YearSummary {
  year: number
  folderId: string
  count: number
  totalGross: number
  totalNet: number
}

interface PlottedPoint {
  key: string
  label: string
  monthLabel: string
  net: number
  gross: number
  x: number
  yNet: number
  yGross: number
}

interface DemoToast {
  id: number
  title: string
  sub?: string
  undo?: () => void
  timerId: number
}

type ModalState =
  | { type: 'create-folder'; value: string; error: string | null }
  | { type: 'rename-folder'; folderId: string; value: string; error: string | null }
  | { type: 'delete-folder'; folderId: string }

interface SearchItem {
  id: string
  group: string
  icon: string
  label: string
  subtitle: string
  action: () => void
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&': return '&amp;'
      case '<': return '&lt;'
      case '>': return '&gt;'
      case '"': return '&quot;'
      case "'": return '&#39;'
      default: return ch
    }
  })
}

function formatEurExact(value: number, locale: DemoLocale): string {
  return new Intl.NumberFormat(DEMO_LOCALE_INTL[locale], {
    style: 'currency',
    currency: 'EUR'
  }).format(value)
}

function formatEurCompact(value: number, locale: DemoLocale): string {
  return new Intl.NumberFormat(DEMO_LOCALE_INTL[locale], {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(value)
}

const ICONS = {
  sun: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  sunMoon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.3 17.7-1.4 1.4"/><path d="m19.1 4.9-1.4 1.4"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
  user: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
  chevronDown: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  chevronsUpDown: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>`,
  arrowLeft: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
  dashboard: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>`,
  folder: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`,
  folderPlus: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 10v6"/><path d="M9 13h6"/><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`,
  fileText: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>`,
  upload: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>`,
  hardDrive: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" x2="2" y1="12" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" x2="6.01" y1="16" y2="16"/><line x1="10" x2="10.01" y1="16" y2="16"/></svg>`,
  search: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  panelClose: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/></svg>`,
  panelOpen: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/></svg>`,
  close: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>`,
  pencil: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>`,
  folderSync: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v1.5"/><path d="M13 15h4v4"/><path d="m17 15-4 4"/></svg>`,
  filePen: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 5-2.414-2.414A2 2 0 0 0 14.172 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2"/><path d="M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/></svg>`,
  folderOpen: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
  undo2: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/></svg>`,
  refreshCw: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`,
  winMinimize: `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><line x1="1" y1="6" x2="11" y2="6"/></svg>`,
  winMaximize: `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><rect x="1.5" y="1.5" width="9" height="9" rx="0.5"/></svg>`,
  winClose: `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" aria-hidden="true"><line x1="2" y1="2" x2="10" y2="10"/><line x1="10" y1="2" x2="2" y2="10"/></svg>`
} as const

const FLAG_SVGS: Record<DemoLocale, string> = {
  de: `<svg class="demo-flag-icon" viewBox="0 0 16 11" width="16" height="11" aria-hidden="true"><rect width="16" height="3.67" y="0" fill="#111111"/><rect width="16" height="3.67" y="3.67" fill="#DD0000"/><rect width="16" height="3.67" y="7.33" fill="#FFCE00"/></svg>`,
  en: `<svg class="demo-flag-icon" viewBox="0 0 16 11" width="16" height="11" aria-hidden="true"><rect width="16" height="11" fill="#012169"/><path d="M0 0L16 11M16 0L0 11" stroke="#FFFFFF" stroke-width="2.2"/><path d="M0 0L16 11M16 0L0 11" stroke="#C8102E" stroke-width="1.1"/><path d="M8 0V11M0 5.5H16" stroke="#FFFFFF" stroke-width="3.2"/><path d="M8 0V11M0 5.5H16" stroke="#C8102E" stroke-width="1.8"/></svg>`,
  es: `<svg class="demo-flag-icon" viewBox="0 0 16 11" width="16" height="11" aria-hidden="true"><rect width="16" height="2.75" y="0" fill="#AA151B"/><rect width="16" height="5.5" y="2.75" fill="#F1BF00"/><rect width="16" height="2.75" y="8.25" fill="#AA151B"/></svg>`,
  fr: `<svg class="demo-flag-icon" viewBox="0 0 16 11" width="16" height="11" aria-hidden="true"><rect width="5.34" height="11" x="0" fill="#002395"/><rect width="5.34" height="11" x="5.33" fill="#FFFFFF"/><rect width="5.34" height="11" x="10.66" fill="#ED2939"/></svg>`,
  pt: `<svg class="demo-flag-icon" viewBox="0 0 16 11" width="16" height="11" aria-hidden="true"><rect width="6.4" height="11" x="0" fill="#006600"/><rect width="9.6" height="11" x="6.4" fill="#FF0000"/><circle cx="6.4" cy="5.5" r="2.1" fill="#FFCC00"/></svg>`
}

function renderAvatarImg(
  size: number,
  sizeClass: string,
  alt = ''
): string {
  const ariaHidden = alt ? '' : ' aria-hidden="true"'
  return `<img src="./logo/logotipo.svg" alt="${escapeHtml(alt)}" width="${size}" height="${size}" class="${sizeClass}"${ariaHidden} />`
}

function createInitialFoldersAndDocs(): { folders: DemoFolder[]; docs: DemoDoc[] } {
  const years = Array.from(new Set(DEMO_PAYSLIPS.map((d) => d.year))).sort((a, b) => b - a)
  const folders: DemoFolder[] = years.map((yr) => ({
    id: `year-${yr}`,
    name: String(yr),
    year: yr
  }))
  const docs: DemoDoc[] = DEMO_PAYSLIPS.map((d) => ({
    ...d,
    folderId: `year-${d.year}`
  }))
  return { folders, docs }
}

function summarizeByYear(docs: DemoDoc[], folders: DemoFolder[]): YearSummary[] {
  const map = new Map<number, YearSummary>()
  const folderByYear = new Map<number, string>()
  for (const f of folders) {
    if (f.year !== null) folderByYear.set(f.year, f.id)
  }

  for (const doc of docs) {
    let entry = map.get(doc.year)
    if (!entry) {
      entry = {
        year: doc.year,
        folderId: folderByYear.get(doc.year) ?? doc.folderId,
        count: 0,
        totalGross: 0,
        totalNet: 0
      }
      map.set(doc.year, entry)
    }
    entry.count += 1
    entry.totalGross += doc.grossAmount
    entry.totalNet += doc.netAmount
  }

  return Array.from(map.values()).sort((a, b) => b.year - a.year)
}

function getFolderMonths(
  folderId: string,
  docs: DemoDoc[],
  locale: DemoLocale
): Array<{ month: number; name: string }> {
  const monthSet = new Set<number>()
  for (const doc of docs) {
    if (doc.folderId === folderId) {
      monthSet.add(doc.month)
    }
  }
  const longMonths = DEMO_MONTHS_LONG[locale]
  return Array.from(monthSet)
    .sort((a, b) => a - b)
    .map((month) => ({
      month,
      name: longMonths[month - 1] ?? String(month)
    }))
}

function sortLatestFirst(docs: DemoDoc[]): DemoDoc[] {
  return [...docs].sort((a, b) => (b.year - a.year) || (b.month - a.month))
}

function buildPlottedPoints(docs: DemoDoc[], locale: DemoLocale): {
  points: PlottedPoint[]
  maxValue: number
} {
  const sorted = [...docs].sort((a, b) => (a.year - b.year) || (a.month - b.month))
  let max = 0
  for (const d of sorted) {
    if (d.grossAmount > max) max = d.grossAmount
    if (d.netAmount > max) max = d.netAmount
  }
  const maxValue = max > 0 ? Math.ceil(max * 1.15) : 1000
  const count = sorted.length
  const shortMonths = DEMO_MONTHS_SHORT[locale]
  const longMonths = DEMO_MONTHS_LONG[locale]

  const points: PlottedPoint[] = sorted.map((d, index) => {
    const x = count <= 1 ? PAD.left + INNER_W / 2 : PAD.left + (index / (count - 1)) * INNER_W
    const shortMonth = shortMonths[d.month - 1] ?? String(d.month)
    const longMonth = longMonths[d.month - 1] ?? String(d.month)
    return {
      key: d.id,
      label: `${shortMonth} ${String(d.year).slice(-2)}`,
      monthLabel: `${longMonth} ${d.year}`,
      net: d.netAmount,
      gross: d.grossAmount,
      x,
      yNet: PAD.top + INNER_H - (d.netAmount / maxValue) * INNER_H,
      yGross: PAD.top + INNER_H - (d.grossAmount / maxValue) * INNER_H
    }
  })

  return { points, maxValue }
}

function renderChartSvg(
  points: PlottedPoint[],
  maxValue: number,
  locale: DemoLocale,
  t: DemoI18nStrings
): string {
  const yTicks = [0, 0.5, 1].map((ratio) => ({
    value: maxValue * ratio,
    y: PAD.top + INNER_H - ratio * INNER_H
  }))
  const grossLine = points.map((p) => `${p.x.toFixed(1)},${p.yGross.toFixed(1)}`).join(' ')
  const netLine = points.map((p) => `${p.x.toFixed(1)},${p.yNet.toFixed(1)}`).join(' ')
  const labelStep = Math.max(1, Math.ceil(points.length / 10))
  const hitW = points.length > 1 ? Math.max(18, INNER_W / (points.length - 1)) : 36

  const gridMarkup = yTicks
    .map(
      (tick) => `
      <line x1="${PAD.left}" x2="${SVG_W - PAD.right}" y1="${tick.y.toFixed(1)}" y2="${tick.y.toFixed(1)}" stroke="var(--demo-border)" stroke-width="1" />
      <text x="${PAD.left - 8}" y="${(tick.y + 4).toFixed(1)}" text-anchor="end" fill="var(--demo-text-muted)" font-size="10" class="tabular-nums">${formatEurCompact(tick.value, locale)}</text>`
    )
    .join('')

  const pointsMarkup = points
    .map((p, i) => {
      const showLabel =
        i % labelStep === 0 ||
        (i === points.length - 1 && (points.length - 1) % labelStep >= Math.ceil(labelStep / 2))
      const hitX = p.x - hitW / 2
      return `
      <g class="demo-chart-point" data-point-index="${i}">
        <circle class="pt-gross" cx="${p.x.toFixed(1)}" cy="${p.yGross.toFixed(1)}" r="2.75" fill="var(--demo-canvas)" stroke="var(--demo-text-secondary)" stroke-width="1.75" />
        <circle class="pt-net" cx="${p.x.toFixed(1)}" cy="${p.yNet.toFixed(1)}" r="3" fill="var(--demo-text-primary)" />
        ${showLabel ? `<text x="${p.x.toFixed(1)}" y="${SVG_H - 8}" text-anchor="middle" fill="var(--demo-text-muted)" font-size="10">${escapeHtml(p.label)}</text>` : ''}
        <rect
          class="demo-hit-zone"
          data-point-index="${i}"
          x="${hitX.toFixed(1)}"
          y="${PAD.top}"
          width="${hitW.toFixed(1)}"
          height="${INNER_H}"
          fill="transparent"
          tabindex="0"
          role="button"
          aria-label="${escapeHtml(p.monthLabel)}: ${escapeHtml(t.chartNet)} ${escapeHtml(formatEurExact(p.net, locale))}, ${escapeHtml(t.chartGross)} ${escapeHtml(formatEurExact(p.gross, locale))}"
        />
      </g>`
    })
    .join('')

  return `
    <svg viewBox="0 0 ${SVG_W} ${SVG_H}" class="demo-chart-svg" role="img" aria-label="${escapeHtml(t.chartAriaLabel)}">
      ${gridMarkup}
      <line class="demo-crosshair" x1="0" x2="0" y1="${PAD.top}" y2="${PAD.top + INNER_H}" stroke="var(--demo-border-strong)" stroke-width="1" stroke-dasharray="3 3" opacity="0" />
      <polyline points="${grossLine}" fill="none" stroke="var(--demo-text-secondary)" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round" stroke-linejoin="round" />
      <polyline points="${netLine}" fill="none" stroke="var(--demo-text-primary)" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" />
      ${pointsMarkup}
    </svg>`
}

function renderTitlebarMarkup(
  brandMenuOpen: boolean,
  updateState: 'idle' | 'checking' | 'done',
  t: DemoI18nStrings
): string {
  const updateButtonContent =
    updateState === 'checking'
      ? `<span class="demo-spinner" aria-hidden="true"></span><span>${escapeHtml(t.checkingUpdates)}</span>`
      : `${ICONS.refreshCw}<span>${escapeHtml(t.checkUpdates)}</span>`

  const brandPopover = brandMenuOpen
    ? `
      <div class="demo-popover demo-popover-brand" role="menu" aria-label="ORDENADOS">
        <button type="button" role="menuitem" class="demo-popover-item" data-brand-open-vault>
          <span class="demo-popover-item-left">${ICONS.folderOpen}<span>${escapeHtml(t.openVaultFolder)}</span></span>
        </button>
        <div class="demo-popover-divider" role="separator"></div>
        <div class="demo-popover-version tabular-nums">${escapeHtml(t.versionLabel)} ${DEMO_APP_VERSION}</div>
        <button
          type="button"
          role="menuitem"
          class="demo-popover-item"
          data-brand-check-updates
          ${updateState === 'checking' ? 'disabled' : ''}
        >
          <span class="demo-popover-item-left">${updateButtonContent}</span>
        </button>
        ${
          updateState === 'done'
            ? `<p class="demo-popover-update-msg" role="status" aria-live="polite">${escapeHtml(t.noUpdatesAvailable)}</p>`
            : ''
        }
      </div>`
    : ''

  return `
    <div class="demo-titlebar-left">
      <div class="demo-popover-anchor">
        <button
          type="button"
          class="demo-titlebar-brand-btn"
          id="demo-brand-menu-btn"
          aria-haspopup="menu"
          aria-expanded="${brandMenuOpen}"
          aria-label="ORDENADOS"
        >
          <img src="./logo/logotipo.svg" alt="" width="16" height="16" class="demo-titlebar-logo" aria-hidden="true" />
          ${ICONS.chevronDown}
        </button>
        ${brandPopover}
      </div>
    </div>
    <div class="demo-titlebar-right">
      <button type="button" class="demo-win-btn" data-win-action="minimize" aria-label="${escapeHtml(t.windowMinimize)}" title="${escapeHtml(t.windowMinimize)}">
        ${ICONS.winMinimize}
      </button>
      <button type="button" class="demo-win-btn" data-win-action="maximize" aria-label="${escapeHtml(t.windowMaximize)}" title="${escapeHtml(t.windowMaximize)}">
        ${ICONS.winMaximize}
      </button>
      <button type="button" class="demo-win-btn demo-win-btn-close" data-win-action="close" aria-label="${escapeHtml(t.windowClose)}" title="${escapeHtml(t.windowClose)}">
        ${ICONS.winClose}
      </button>
    </div>`
}

function renderFoldersPopover(
  folders: DemoFolder[],
  selectedFolderId: string | null,
  t: DemoI18nStrings
): string {
  return `
    <div class="demo-popover demo-popover-folders" role="menu" aria-label="${escapeHtml(t.folders)}">
      <p class="demo-popover-label">${escapeHtml(t.folders)}</p>
      ${folders
        .map(
          (f) => `
        <button
          type="button"
          role="menuitem"
          class="demo-popover-item${selectedFolderId === f.id ? ' is-active' : ''}"
          data-nav-folder="${escapeHtml(f.id)}"
        >
          <span class="demo-popover-item-left">${ICONS.folder}<span>${escapeHtml(f.name)}</span></span>
        </button>`
        )
        .join('')}
      <div class="demo-popover-divider" role="separator"></div>
      <button
        type="button"
        role="menuitem"
        class="demo-popover-item"
        data-collapsed-create-folder
      >
        <span class="demo-popover-item-left">${ICONS.folderPlus}<span>${escapeHtml(t.createFolder)}</span></span>
      </button>
    </div>`
}

function renderUserPopover(
  userName: string,
  demoDark: boolean,
  locale: DemoLocale,
  isCollapsed: boolean,
  aspetoOpen: boolean,
  langOpen: boolean,
  t: DemoI18nStrings
): string {
  const safeName = escapeHtml(userName)
  return `
    <div class="demo-popover demo-popover-user${isCollapsed ? ' is-side' : ''}" role="menu" aria-label="${escapeHtml(t.accountMenu)}">
      <div class="demo-popover-header">
        ${renderAvatarImg(24, 'demo-user-logo demo-user-logo-sm')}
        <span class="demo-popover-username">${safeName}</span>
      </div>
      <button
        type="button"
        role="menuitem"
        class="demo-popover-item"
        data-open-profile
      >
        <span class="demo-popover-item-left">${ICONS.user}<span>${escapeHtml(t.profile)}</span></span>
      </button>
      <div class="demo-popover-sub-anchor">
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded="${aspetoOpen}"
          class="demo-popover-item"
          data-toggle-aspeto
        >
          <span class="demo-popover-item-left">${ICONS.sunMoon}<span>${escapeHtml(t.appearance)}</span></span>
          ${ICONS.chevronRight}
        </button>
        ${
          aspetoOpen
            ? `<div class="demo-popover demo-popover-aspeto" role="menu" aria-label="${escapeHtml(t.appearance)}">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked="${!demoDark}"
                  class="demo-popover-item${!demoDark ? ' is-selected' : ''}"
                  data-set-theme="light"
                >
                  <span class="demo-popover-item-left">${ICONS.sun}<span>${escapeHtml(t.light)}</span></span>
                  ${!demoDark ? ICONS.check : ''}
                </button>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked="${demoDark}"
                  class="demo-popover-item${demoDark ? ' is-selected' : ''}"
                  data-set-theme="dark"
                >
                  <span class="demo-popover-item-left">${ICONS.moon}<span>${escapeHtml(t.dark)}</span></span>
                  ${demoDark ? ICONS.check : ''}
                </button>
              </div>`
            : ''
        }
      </div>
      <div class="demo-popover-sub-anchor">
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded="${langOpen}"
          class="demo-popover-item"
          data-toggle-lang
        >
          <span class="demo-popover-item-left">${ICONS.globe}<span>${escapeHtml(t.language)}</span></span>
          ${ICONS.chevronRight}
        </button>
        ${
          langOpen
            ? `<div class="demo-popover demo-popover-lang" role="menu" aria-label="${escapeHtml(t.language)}">
                ${DEMO_LOCALES.map((code) => {
                  const isSelected = locale === code
                  return `
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked="${isSelected}"
                    class="demo-popover-item${isSelected ? ' is-selected' : ''}"
                    data-set-locale="${code}"
                  >
                    <span class="demo-popover-item-left">${FLAG_SVGS[code]}<span>${code.toUpperCase()}</span></span>
                    ${isSelected ? ICONS.check : ''}
                  </button>`
                }).join('')}
              </div>`
            : ''
        }
      </div>
    </div>`
}

function renderSidebarMarkup(
  folders: DemoFolder[],
  docs: DemoDoc[],
  activeView: 'panel' | 'folder' | 'profile',
  selectedFolderId: string | null,
  expandedFolders: Set<string>,
  openFolderMenuId: string | null,
  sidebarOpen: boolean,
  demoDark: boolean,
  locale: DemoLocale,
  foldersMenuOpen: boolean,
  userMenuOpen: boolean,
  aspetoOpen: boolean,
  langOpen: boolean,
  userName: string,
  t: DemoI18nStrings
): string {
  const safeName = escapeHtml(userName)
  const isPanelActive = activeView === 'panel'
  const isFolderActive = activeView === 'folder' && selectedFolderId !== null

  if (!sidebarOpen) {
    return `
      <div class="demo-sidebar-top demo-sidebar-top-collapsed">
        <button type="button" class="demo-sb-logo-btn" id="demo-sb-home-logo" aria-label="${escapeHtml(t.goToPanel)}" title="ORDENADOS">
          ${renderAvatarImg(30, 'demo-sb-logo')}
        </button>
        <button type="button" class="demo-sb-icon-btn" id="demo-sidebar-toggle" aria-label="${escapeHtml(t.expandSidebar)}" title="${escapeHtml(t.expandSidebar)}">
          ${ICONS.panelOpen}
        </button>
        <button type="button" class="demo-sb-icon-btn" id="demo-search-trigger" aria-label="${escapeHtml(t.searchAriaLabel)}" title="${escapeHtml(t.searchPlaceholderShort)}">
          ${ICONS.search}
        </button>
      </div>
      <nav class="demo-sidebar-nav demo-sidebar-nav-collapsed" aria-label="${escapeHtml(t.navLabel)}">
        <button
          type="button"
          class="demo-sb-icon-btn${isPanelActive ? ' is-active' : ''}"
          data-nav-panel
          aria-label="${escapeHtml(t.panel)}"
          title="${escapeHtml(t.panel)}"
        >
          ${ICONS.dashboard}
        </button>
        <div class="demo-popover-anchor">
          <button
            type="button"
            id="demo-collapsed-folders-btn"
            class="demo-sb-icon-btn${isFolderActive ? ' is-active' : ''}"
            aria-haspopup="menu"
            aria-expanded="${foldersMenuOpen}"
            aria-label="${escapeHtml(t.folders)}"
            title="${escapeHtml(t.folders)}"
          >
            ${ICONS.folder}
          </button>
          ${foldersMenuOpen ? renderFoldersPopover(folders, activeView === 'folder' ? selectedFolderId : null, t) : ''}
        </div>
      </nav>
      <div class="demo-sidebar-footer demo-sidebar-footer-collapsed">
        <div class="demo-popover-anchor">
          <button
            type="button"
            id="demo-user-menu-btn"
            class="demo-sb-user-btn demo-sb-user-btn-collapsed"
            aria-haspopup="menu"
            aria-expanded="${userMenuOpen}"
            aria-label="${escapeHtml(t.accountMenu)}: ${safeName}"
            title="${safeName}"
          >
            ${renderAvatarImg(28, 'demo-user-logo')}
          </button>
          ${userMenuOpen ? renderUserPopover(userName, demoDark, locale, true, aspetoOpen, langOpen, t) : ''}
        </div>
      </div>`
  }

  const foldersMarkup = folders
    .map((folder) => {
      const months = getFolderMonths(folder.id, docs, locale)
      const hasMonths = months.length > 0
      const isExpanded = hasMonths && expandedFolders.has(folder.id)
      const isActive = activeView === 'folder' && selectedFolderId === folder.id
      const isMenuOpen = openFolderMenuId === folder.id
      const safeFolderName = escapeHtml(folder.name)
      const safeFolderId = escapeHtml(folder.id)

      return `
      <div class="demo-sb-year-group">
        <div class="demo-sb-year-row${isActive ? ' is-active' : ''}${isMenuOpen ? ' has-menu-open' : ''}">
          ${
            hasMonths
              ? `<button
                  type="button"
                  class="demo-sb-chevron"
                  data-toggle-folder="${safeFolderId}"
                  aria-expanded="${isExpanded}"
                  aria-label="${escapeHtml(isExpanded ? t.collapseFolder : t.expandFolder)} ${safeFolderName}"
                >
                  ${isExpanded ? ICONS.chevronDown : ICONS.chevronRight}
                </button>`
              : `<span class="demo-sb-chevron-spacer" aria-hidden="true"></span>`
          }
          <button
            type="button"
            class="demo-sb-year-link"
            data-nav-folder="${safeFolderId}"
          >
            <span class="demo-sb-folder-icon">${ICONS.folder}</span>
            <span>${safeFolderName}</span>
          </button>
          <div class="demo-sb-folder-menu">
            <button
              type="button"
              class="demo-sb-folder-menu-btn"
              data-folder-menu-btn="${safeFolderId}"
              aria-haspopup="menu"
              aria-expanded="${isMenuOpen}"
              aria-label="${escapeHtml(t.folderOptions)}: ${safeFolderName}"
            >···</button>
            ${
              isMenuOpen
                ? `<div class="demo-popover demo-popover-folder-actions" role="menu" aria-label="${escapeHtml(t.folderOptions)}">
                    <button
                      type="button"
                      role="menuitem"
                      class="demo-popover-item"
                      data-folder-action="rename"
                      data-folder-id="${safeFolderId}"
                    >
                      <span class="demo-popover-item-left">${ICONS.pencil}<span>${escapeHtml(t.editName)}</span></span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      class="demo-popover-item"
                      data-folder-action="delete"
                      data-folder-id="${safeFolderId}"
                    >
                      <span class="demo-popover-item-left">${ICONS.trash}<span>${escapeHtml(t.delete)}</span></span>
                    </button>
                  </div>`
                : ''
            }
          </div>
        </div>
        ${
          isExpanded
            ? `<div class="demo-sb-months">
                ${months
                  .map(
                    (m) => `
                  <button type="button" class="demo-sb-month-btn" data-nav-folder="${safeFolderId}">
                    <span>${escapeHtml(m.name)}</span>
                  </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </div>`
    })
    .join('')

  return `
    <div class="demo-sidebar-top">
      <div class="demo-sb-brand-row">
        <button type="button" class="demo-sb-logo-btn" id="demo-sb-home-logo" aria-label="${escapeHtml(t.goToPanel)}">
          ${renderAvatarImg(38, 'demo-sb-logo')}
        </button>
        <button type="button" class="demo-sb-icon-btn demo-sb-collapse-btn" id="demo-sidebar-toggle" aria-label="${escapeHtml(t.collapseSidebar)}" title="${escapeHtml(t.collapseSidebar)}">
          ${ICONS.panelClose}
        </button>
      </div>
      <button type="button" class="demo-search-btn" id="demo-search-trigger" aria-label="${escapeHtml(t.searchAriaLabel)}">
        <span class="demo-search-btn-left">${ICONS.search}<span>${escapeHtml(t.searchPlaceholderShort)}</span></span>
        <kbd>Ctrl+K</kbd>
      </button>
    </div>
    <nav class="demo-sidebar-nav" aria-label="${escapeHtml(t.navLabel)}">
      <button
        type="button"
        class="demo-sb-nav-item${isPanelActive ? ' is-active' : ''}"
        data-nav-panel
      >
        ${ICONS.dashboard}
        <span>${escapeHtml(t.panel)}</span>
      </button>
      <div class="demo-sb-section">
        <div class="demo-sb-section-head">
          <span class="demo-sb-section-label-wrap">
            ${ICONS.folder}
            <span class="demo-sb-section-label">${escapeHtml(t.folders)}</span>
          </span>
          <button
            type="button"
            class="demo-sb-add-folder-btn"
            id="demo-add-folder-btn"
            aria-label="${escapeHtml(t.createFolder)}"
            title="${escapeHtml(t.createFolder)}"
          >
            ${ICONS.plus}
          </button>
        </div>
        <div class="demo-sb-years">${foldersMarkup}</div>
      </div>
    </nav>
    <div class="demo-sidebar-footer">
      <div class="demo-popover-anchor demo-popover-anchor-full">
        <button
          type="button"
          id="demo-user-menu-btn"
          class="demo-sb-user-btn"
          aria-haspopup="menu"
          aria-expanded="${userMenuOpen}"
          aria-label="${escapeHtml(t.accountMenu)}: ${safeName}"
        >
          <span class="demo-sb-user">
            ${renderAvatarImg(28, 'demo-user-logo')}
            <span class="demo-sb-username">${safeName}</span>
          </span>
          <span class="demo-sb-user-chevrons">${ICONS.chevronsUpDown}</span>
        </button>
        ${userMenuOpen ? renderUserPopover(userName, demoDark, locale, false, aspetoOpen, langOpen, t) : ''}
      </div>
    </div>`
}

function renderOverviewBody(
  docs: DemoDoc[],
  yearSummaries: YearSummary[],
  points: PlottedPoint[],
  maxValue: number,
  locale: DemoLocale,
  t: DemoI18nStrings
): string {
  const latest = sortLatestFirst(docs)[0]
  const latestNet = latest ? formatEurExact(latest.netAmount, locale) : '-'
  const latestGross = latest ? formatEurExact(latest.grossAmount, locale) : '-'

  const rowsMarkup = yearSummaries
    .map(
      (row) => `
      <tr
        class="demo-year-row"
        data-open-folder="${escapeHtml(row.folderId)}"
        tabindex="0"
        role="button"
        aria-label="${escapeHtml(t.openYearAria)} ${row.year}"
      >
        <td class="demo-td-year tabular-nums">
          <span class="demo-year-title">${row.year}</span>
          <div class="demo-mobile-meta tabular-nums">
            <span class="demo-mobile-period">${row.count} ${escapeHtml(row.count === 1 ? t.yearCountSingular : t.yearCountPlural)}</span>
            <span class="demo-mobile-values">${escapeHtml(t.grossShort)}: ${formatEurExact(row.totalGross, locale)} · ${escapeHtml(t.netShort)}: ${formatEurExact(row.totalNet, locale)}</span>
          </div>
        </td>
        <td class="demo-col-count tabular-nums">${row.count}</td>
        <td class="demo-col-gross text-right tabular-nums">${formatEurExact(row.totalGross, locale)}</td>
        <td class="demo-col-net demo-td-net text-right tabular-nums">${formatEurExact(row.totalNet, locale)}</td>
        <td class="demo-col-chevron text-right">${ICONS.chevronRight}</td>
      </tr>`
    )
    .join('')

  return `
    <div class="demo-view-header">
      <h3 class="demo-view-title" tabindex="-1">${escapeHtml(t.panel)}</h3>
      <button type="button" class="demo-import-btn" id="demo-import-btn">
        ${escapeHtml(t.importPdfs)}
      </button>
    </div>

    <div class="demo-kpi-grid" role="region" aria-label="${escapeHtml(t.panel)}">
      <div class="demo-kpi-card">
        <span class="demo-kpi-label">${escapeHtml(t.kpiPayslips)}</span>
        <span class="demo-kpi-value tabular-nums">${docs.length}</span>
      </div>
      <div class="demo-kpi-card">
        <span class="demo-kpi-label">${escapeHtml(t.kpiYears)}</span>
        <span class="demo-kpi-value tabular-nums">${yearSummaries.length}</span>
      </div>
      <div class="demo-kpi-card">
        <span class="demo-kpi-label">${escapeHtml(t.kpiLatestNet)}</span>
        <span class="demo-kpi-value tabular-nums">${latestNet}</span>
      </div>
      <div class="demo-kpi-card">
        <span class="demo-kpi-label">${escapeHtml(t.kpiLatestGross)}</span>
        <span class="demo-kpi-value tabular-nums">${latestGross}</span>
      </div>
    </div>

    <div class="demo-chart-card">
      <div class="demo-chart-head">
        <div>
          <p class="demo-chart-title">${escapeHtml(t.chartTitle)}</p>
          <p class="demo-chart-subtitle">${escapeHtml(t.chartSubtitle)}</p>
        </div>
        <div class="demo-chart-legend" aria-label="${escapeHtml(t.chartLegendLabel)}">
          <span class="demo-legend-item"><span class="demo-legend-line demo-legend-net" aria-hidden="true"></span>${escapeHtml(t.chartNet)}</span>
          <span class="demo-legend-item"><span class="demo-legend-line demo-legend-gross" aria-hidden="true"></span>${escapeHtml(t.chartGross)}</span>
        </div>
      </div>
      <div class="demo-chart-wrap">
        <div class="demo-chart-tooltip tabular-nums" id="demo-chart-tooltip" hidden aria-live="polite"></div>
        <div class="demo-chart-scroll" tabindex="0" role="region" aria-label="${escapeHtml(t.chartAriaLabel)}">
          ${renderChartSvg(points, maxValue, locale, t)}
        </div>
      </div>
    </div>

    <div class="demo-table-wrap">
      <table class="demo-table demo-year-table">
        <caption class="sr-only">${escapeHtml(t.tableCaption)}</caption>
        <thead>
          <tr>
            <th scope="col">${escapeHtml(t.colYear)}</th>
            <th scope="col" class="demo-col-count">${escapeHtml(t.colPayslips)}</th>
            <th scope="col" class="demo-col-gross text-right">${escapeHtml(t.colTotalGross)}</th>
            <th scope="col" class="demo-col-net text-right">${escapeHtml(t.colTotalNet)}</th>
            <th scope="col" class="demo-col-chevron text-right"><span class="sr-only">${escapeHtml(t.colOpen)}</span></th>
          </tr>
        </thead>
        <tbody>
          ${rowsMarkup}
        </tbody>
      </table>
    </div>`
}

function getDocMenuActions(t: DemoI18nStrings) {
  return [
    { id: 'open', label: t.actionOpen, icon: ICONS.eye },
    { id: 'rename', label: t.actionRename, icon: ICONS.pencil },
    { id: 'move', label: t.actionMove, icon: ICONS.folderSync },
    { id: 'edit-meta', label: t.actionEditMeta, icon: ICONS.filePen },
    { id: 'reveal', label: t.actionReveal, icon: ICONS.folderOpen },
    { id: 'delete', label: t.actionDelete, icon: ICONS.trash }
  ] as const
}

function renderDocMenuPopover(docId: string, openUp: boolean, t: DemoI18nStrings): string {
  const actions = getDocMenuActions(t)
  return `
    <div class="demo-popover demo-popover-doc${openUp ? ' is-up' : ''}" role="menu" aria-label="${escapeHtml(t.docMenuLabel)}">
      ${actions
        .map(
          (action) => `
        <button
          type="button"
          role="menuitem"
          class="demo-popover-item"
          data-doc-action="${action.id}"
          data-doc-id="${escapeHtml(docId)}"
        >
          <span class="demo-popover-item-left">${action.icon}<span>${escapeHtml(action.label)}</span></span>
        </button>`
        )
        .join('')}
    </div>`
}

function renderFolderDetailBody(
  folder: DemoFolder,
  folderDocs: DemoDoc[],
  selectedDocId: string | null,
  openDocMenuId: string | null,
  locale: DemoLocale,
  t: DemoI18nStrings
): string {
  const docs = [...folderDocs].sort(
    (a, b) =>
      (a.month - b.month) ||
      formatDemoPayslipFileName(a.month, locale).localeCompare(
        formatDemoPayslipFileName(b.month, locale),
        DEMO_LOCALE_INTL[locale]
      )
  )
  const longMonths = DEMO_MONTHS_LONG[locale]
  const safeFolderName = escapeHtml(folder.name)

  const subtitle = `${docs.length} ${docs.length === 1 ? t.payslipSingular : t.payslipPlural}`

  const rowsMarkup = docs
    .map((d, index) => {
      const monthName = longMonths[d.month - 1] ?? String(d.month).padStart(2, '0')
      const period = `${monthName} ${d.year}`
      const isSelected = selectedDocId === d.id
      const isMenuOpen = openDocMenuId === d.id
      const openUp = docs.length >= 4 && index >= docs.length - 4
      const safeFileName = escapeHtml(formatDemoPayslipFileName(d.month, locale))
      const safeId = escapeHtml(d.id)

      return `
      <tr
        class="demo-doc-row${isSelected ? ' is-selected' : ''}"
        data-doc-row="${safeId}"
        tabindex="0"
        aria-selected="${isSelected}"
      >
        <td class="demo-doc-name-cell">
          <div class="demo-doc-name-inner">
            <span class="demo-doc-filename">${safeFileName}</span>
            <div class="demo-mobile-meta tabular-nums">
              <span class="demo-mobile-period">${escapeHtml(period)}</span>
              <span class="demo-mobile-values">${escapeHtml(t.grossShort)}: ${formatEurExact(d.grossAmount, locale)} · ${escapeHtml(t.netShort)}: ${formatEurExact(d.netAmount, locale)}</span>
            </div>
          </div>
        </td>
        <td class="demo-col-period tabular-nums">${escapeHtml(period)}</td>
        <td class="demo-col-amount text-right tabular-nums">${formatEurExact(d.grossAmount, locale)}</td>
        <td class="demo-col-amount text-right tabular-nums">${formatEurExact(d.netAmount, locale)}</td>
        <td class="demo-col-actions text-right">
          <div class="demo-row-menu">
            <button
              type="button"
              class="demo-row-menu-btn${isSelected ? ' is-inverted' : ''}"
              data-doc-menu-btn="${safeId}"
              aria-haspopup="menu"
              aria-expanded="${isMenuOpen}"
              aria-label="${escapeHtml(t.docActionsAria)} ${safeFileName}"
            >···</button>
            ${isMenuOpen ? renderDocMenuPopover(d.id, openUp, t) : ''}
          </div>
        </td>
      </tr>`
    })
    .join('')

  const contentMarkup =
    docs.length === 0
      ? `
        <div class="demo-empty-folder">
          ${ICONS.folderOpen}
          <p class="demo-empty-folder-title">${escapeHtml(t.emptyFolderTitle)}</p>
          <p class="demo-empty-folder-desc">${escapeHtml(t.emptyFolderDesc)}</p>
          <button type="button" class="demo-import-btn" id="demo-empty-import-btn">
            ${ICONS.upload}
            <span>${escapeHtml(t.importPdfs)}</span>
          </button>
        </div>`
      : `
        <div class="demo-table-wrap demo-doc-table-wrap${openDocMenuId ? ' has-open-menu' : ''}">
          <table class="demo-table demo-doc-table">
            <caption class="sr-only">${safeFolderName}</caption>
            <thead>
              <tr>
                <th scope="col">${escapeHtml(t.colFile)}</th>
                <th scope="col" class="demo-col-period">${escapeHtml(t.colPeriod)}</th>
                <th scope="col" class="demo-col-amount text-right">${escapeHtml(t.colGross)}</th>
                <th scope="col" class="demo-col-amount text-right">${escapeHtml(t.colNet)}</th>
                <th scope="col" class="demo-col-actions text-right"><span class="sr-only">${escapeHtml(t.colActions)}</span></th>
              </tr>
            </thead>
            <tbody>
              ${rowsMarkup}
            </tbody>
          </table>
        </div>`

  return `
    <nav class="demo-breadcrumb" aria-label="${escapeHtml(t.breadcrumbLabel)}">
      <button type="button" class="demo-breadcrumb-btn" id="demo-back-btn">
        ${ICONS.arrowLeft}
        <span>${escapeHtml(t.panel)}</span>
      </button>
      <span class="demo-breadcrumb-sep" aria-hidden="true">${ICONS.chevronRight}</span>
      <span class="demo-breadcrumb-current" aria-current="page">${safeFolderName}</span>
    </nav>

    <div class="demo-view-header">
      <div>
        <h3 class="demo-view-title" tabindex="-1">${safeFolderName}</h3>
        <p class="demo-view-subtitle tabular-nums">${escapeHtml(subtitle)}</p>
      </div>
      <button type="button" class="demo-import-btn" id="demo-folder-import-btn">
        ${ICONS.upload}
        <span>${escapeHtml(t.importHere)}</span>
      </button>
    </div>

    ${contentMarkup}`
}

function renderProfileBody(
  userName: string,
  demoDark: boolean,
  locale: DemoLocale,
  t: DemoI18nStrings
): string {
  const safeName = escapeHtml(userName)
  return `
    <div class="demo-profile-content">
      <div class="demo-profile-header">
        <div>
          <h3 class="demo-view-title" tabindex="-1">${escapeHtml(t.profile)}</h3>
          <p class="demo-view-subtitle">${escapeHtml(t.profileSubtitle)}</p>
        </div>
        <button type="button" class="demo-import-btn" id="demo-profile-save" disabled aria-disabled="true">
          ${escapeHtml(t.saveChanges)}
        </button>
      </div>

      <div class="demo-profile-panel">
        <div class="demo-profile-row">
          <div class="demo-profile-row-copy">
            <label for="demo-profile-name" class="demo-profile-label">${escapeHtml(t.profileNameLabel)}</label>
            <p class="demo-profile-hint">${escapeHtml(t.profileNameHint)}</p>
          </div>
          <div class="demo-profile-row-control">
            <input
              id="demo-profile-name"
              type="text"
              value="${safeName}"
              placeholder="${escapeHtml(t.profileNamePlaceholder)}"
              class="demo-profile-input"
              disabled
              aria-disabled="true"
            />
          </div>
        </div>

        <div class="demo-profile-row">
          <div class="demo-profile-row-copy">
            <span class="demo-profile-label">${escapeHtml(t.avatarLabel)}</span>
            <p class="demo-profile-hint">${escapeHtml(t.avatarHint)}</p>
          </div>
          <div class="demo-profile-row-control demo-profile-avatar-control">
            ${renderAvatarImg(36, 'demo-user-logo demo-user-logo-md', t.avatarAlt)}
            <div class="demo-profile-btn-group">
              <button type="button" class="demo-profile-secondary-btn" id="demo-profile-avatar-btn" disabled aria-disabled="true">
                ${escapeHtml(t.avatarChoose)}
              </button>
              <button type="button" class="demo-profile-secondary-btn" id="demo-profile-avatar-reset" disabled aria-disabled="true">
                ${escapeHtml(t.avatarLogo)}
              </button>
            </div>
          </div>
        </div>

        <div class="demo-profile-row">
          <div class="demo-profile-row-copy">
            <span class="demo-profile-label">${escapeHtml(t.appearance)}</span>
            <p class="demo-profile-hint">${escapeHtml(t.appearanceHint)}</p>
          </div>
          <div class="demo-profile-row-control demo-profile-row-control-end">
            <div class="demo-profile-seg-group" role="group" aria-label="${escapeHtml(t.appearance)}">
              <button
                type="button"
                class="demo-profile-seg-btn${!demoDark ? ' is-active' : ''}"
                data-profile-theme="light"
                aria-pressed="${!demoDark}"
              >
                ${ICONS.sun}
                <span>${escapeHtml(t.light)}</span>
              </button>
              <button
                type="button"
                class="demo-profile-seg-btn${demoDark ? ' is-active' : ''}"
                data-profile-theme="dark"
                aria-pressed="${demoDark}"
              >
                ${ICONS.moon}
                <span>${escapeHtml(t.dark)}</span>
              </button>
            </div>
          </div>
        </div>

        <div class="demo-profile-row">
          <div class="demo-profile-row-copy">
            <span class="demo-profile-label">${escapeHtml(t.language)}</span>
            <p class="demo-profile-hint">${escapeHtml(t.languageHint)}</p>
          </div>
          <div class="demo-profile-row-control">
            <div class="demo-profile-lang-group" role="group" aria-label="${escapeHtml(t.language)}">
              ${DEMO_LOCALES.map((code) => {
                const isSelected = locale === code
                return `
                <button
                  type="button"
                  class="demo-profile-lang-btn${isSelected ? ' is-active' : ''}"
                  data-profile-locale="${code}"
                  aria-pressed="${isSelected}"
                >
                  ${FLAG_SVGS[code]}
                  <span>${code.toUpperCase()}</span>
                </button>`
              }).join('')}
            </div>
          </div>
        </div>

        <div class="demo-profile-row">
          <div class="demo-profile-row-copy">
            <span class="demo-profile-label">${escapeHtml(t.vaultPathLabel)}</span>
            <p class="demo-profile-hint">${escapeHtml(t.vaultPathHint)}</p>
            <div class="demo-profile-vault-path-inline">${ICONS.hardDrive}<span>${escapeHtml(DEMO_VAULT_PATH)}</span></div>
          </div>
          <div class="demo-profile-row-control demo-profile-row-control-end">
            <div class="demo-profile-btn-group">
              <button type="button" class="demo-profile-secondary-btn" disabled aria-disabled="true">
                ${escapeHtml(t.changeFolder)}
              </button>
              <button type="button" class="demo-profile-secondary-btn" disabled aria-disabled="true">
                ${ICONS.folderOpen}
                <span>${escapeHtml(t.openFolder)}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>`
}

function renderModalMarkup(
  modal: ModalState | null,
  folders: DemoFolder[],
  t: DemoI18nStrings
): string {
  if (!modal) return ''

  if (modal.type === 'create-folder') {
    return `
      <div class="demo-modal-overlay" id="demo-modal-overlay">
        <div class="demo-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="demo-modal-title">
          <div class="demo-modal-header">
            <h4 class="demo-modal-title" id="demo-modal-title">${escapeHtml(t.createFolderTitle)}</h4>
          </div>
          <div class="demo-modal-body">
            <input
              type="text"
              id="demo-modal-input"
              class="demo-modal-input"
              value="${escapeHtml(modal.value)}"
              placeholder="${escapeHtml(t.createFolderPlaceholder)}"
              autocomplete="off"
            />
            ${modal.error ? `<p class="demo-modal-desc" role="alert">${escapeHtml(modal.error)}</p>` : ''}
          </div>
          <div class="demo-modal-footer">
            <button type="button" class="demo-modal-btn-secondary" data-modal-cancel>${escapeHtml(t.cancel)}</button>
            <button type="button" class="demo-modal-btn-primary" data-modal-confirm>${escapeHtml(t.create)}</button>
          </div>
        </div>
      </div>`
  }

  if (modal.type === 'rename-folder') {
    return `
      <div class="demo-modal-overlay" id="demo-modal-overlay">
        <div class="demo-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="demo-modal-title">
          <div class="demo-modal-header">
            <h4 class="demo-modal-title" id="demo-modal-title">${escapeHtml(t.renameFolderTitle)}</h4>
          </div>
          <div class="demo-modal-body">
            <input
              type="text"
              id="demo-modal-input"
              class="demo-modal-input"
              value="${escapeHtml(modal.value)}"
              placeholder="${escapeHtml(t.renameFolderPlaceholder)}"
              autocomplete="off"
            />
            ${modal.error ? `<p class="demo-modal-desc" role="alert">${escapeHtml(modal.error)}</p>` : ''}
          </div>
          <div class="demo-modal-footer">
            <button type="button" class="demo-modal-btn-secondary" data-modal-cancel>${escapeHtml(t.cancel)}</button>
            <button type="button" class="demo-modal-btn-primary" data-modal-confirm>${escapeHtml(t.save)}</button>
          </div>
        </div>
      </div>`
  }

  const targetFolder = folders.find((f) => f.id === modal.folderId)
  const folderName = targetFolder ? targetFolder.name : ''
  return `
    <div class="demo-modal-overlay" id="demo-modal-overlay">
      <div class="demo-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="demo-modal-title">
        <div class="demo-modal-header">
          <h4 class="demo-modal-title" id="demo-modal-title">${escapeHtml(t.deleteFolderTitle)}</h4>
        </div>
        <div class="demo-modal-body">
          <p class="demo-modal-desc">
            ${escapeHtml(t.deleteFolderDescPrefix)} <strong>${escapeHtml(folderName)}</strong>? ${escapeHtml(t.deleteFolderDescSuffix)}
          </p>
        </div>
        <div class="demo-modal-footer">
          <button type="button" class="demo-modal-btn-secondary" data-modal-cancel>${escapeHtml(t.cancel)}</button>
          <button type="button" class="demo-modal-btn-primary" data-modal-confirm>${escapeHtml(t.delete)}</button>
        </div>
      </div>
    </div>`
}

function renderToastsMarkup(toasts: DemoToast[], t: DemoI18nStrings): string {
  return toasts
    .map((toast) => {
      const actionLabel = toast.undo ? t.undo : t.dismiss
      const actionIcon = toast.undo ? ICONS.undo2 : ICONS.close
      return `
        <div class="demo-toast" role="status" aria-live="polite">
          <div class="demo-toast-content">
            <p class="demo-toast-title">${escapeHtml(toast.title)}</p>
            ${toast.sub ? `<p class="demo-toast-sub">${escapeHtml(toast.sub)}</p>` : ''}
          </div>
          <button
            type="button"
            class="demo-toast-action-btn"
            data-toast-action="${toast.id}"
            aria-label="${escapeHtml(actionLabel)}"
            title="${escapeHtml(actionLabel)}"
          >
            ${actionIcon}
          </button>
        </div>`
    })
    .join('')
}

export function initDemo(containerId: string): void {
  const container = document.getElementById(containerId)
  if (!container) return

  const initial = createInitialFoldersAndDocs()
  const folders: DemoFolder[] = initial.folders
  const docs: DemoDoc[] = initial.docs
  let folderSeq = 1
  let toastSeq = 1

  let locale: DemoLocale = 'en'
  try {
    const stored = window.localStorage.getItem('ordenados-website-lang') as DemoLocale | null
    if (stored && DEMO_LOCALES.includes(stored)) {
      locale = stored
    }
  } catch {
    // Ignore storage access errors and default to 'en'.
  }
  let activeView: 'panel' | 'folder' | 'profile' = 'panel'
  let selectedFolderId: string | null = null
  let selectedDocId: string | null = null
  let openDocMenuId: string | null = null
  let openFolderMenuId: string | null = null
  const demoUserName = 'Utilizador Demo'
  let demoDark = document.documentElement.classList.contains('dark')
  let sidebarOpen = !window.matchMedia('(max-width: 768px)').matches
  let searchOpen = false
  let searchQuery = ''
  let brandMenuOpen = false
  let updateCheckState: 'idle' | 'checking' | 'done' = 'idle'
  let updateTimerId: number | null = null
  let foldersMenuOpen = false
  let userMenuOpen = false
  let aspetoOpen = false
  let langOpen = false
  let modalState: ModalState | null = null
  const expandedFolders = new Set<string>()
  const toasts: DemoToast[] = []

  const getT = (): DemoI18nStrings => DEMO_I18N[locale]
  const mobileViewportMq = window.matchMedia('(max-width: 767px)')
  const isMobileDemoViewport = (): boolean => mobileViewportMq.matches

  container.innerHTML = `
    <div class="demo-window${demoDark ? ' demo-dark' : ''}" id="demo-window">
      <header class="demo-titlebar" id="demo-titlebar"></header>
      <div class="demo-app-shell">
        <aside class="demo-sidebar" id="demo-sidebar" aria-label="${escapeHtml(getT().sidebarLabel)}"></aside>
        <div class="demo-sidebar-backdrop" id="demo-sidebar-backdrop" hidden></div>
        <div class="demo-main" id="demo-body"></div>
      </div>

      <div class="demo-search-overlay" id="demo-search-overlay" hidden>
        <div class="demo-search-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(getT().searchDialogLabel)}">
          <div class="demo-search-input-row">
            ${ICONS.search}
            <input
              type="search"
              id="demo-search-input"
              class="demo-search-input"
              placeholder="${escapeHtml(getT().searchInputPlaceholder)}"
              autocomplete="off"
            />
            <button type="button" class="demo-sb-icon-btn" id="demo-search-close" aria-label="${escapeHtml(getT().searchClose)}">
              ${ICONS.close}
            </button>
          </div>
          <div class="demo-search-results" id="demo-search-results"></div>
        </div>
      </div>

      <div id="demo-modal-root"></div>
      <div class="demo-toast-stack" id="demo-toast-stack"></div>
    </div>`

  const demoWindow = container.querySelector('#demo-window') as HTMLDivElement
  const demoTitlebar = container.querySelector('#demo-titlebar') as HTMLElement
  const demoSidebar = container.querySelector('#demo-sidebar') as HTMLElement
  const sidebarBackdrop = container.querySelector('#demo-sidebar-backdrop') as HTMLDivElement
  const demoBody = container.querySelector('#demo-body') as HTMLDivElement
  const searchOverlay = container.querySelector('#demo-search-overlay') as HTMLDivElement
  const searchDialog = searchOverlay.querySelector('.demo-search-dialog') as HTMLDivElement
  const searchInput = container.querySelector('#demo-search-input') as HTMLInputElement
  const searchResults = container.querySelector('#demo-search-results') as HTMLDivElement
  const searchCloseBtn = container.querySelector('#demo-search-close') as HTMLButtonElement
  const modalRoot = container.querySelector('#demo-modal-root') as HTMLDivElement
  const toastStack = container.querySelector('#demo-toast-stack') as HTMLDivElement

  function dismissToast(id: number): void {
    const idx = toasts.findIndex((item) => item.id === id)
    if (idx === -1) return
    const existing = toasts[idx]
    if (existing) window.clearTimeout(existing.timerId)
    toasts.splice(idx, 1)
    renderToasts()
  }

  function showToast(title: string, sub?: string, undo?: () => void): void {
    const id = toastSeq++
    const timerId = window.setTimeout(() => {
      dismissToast(id)
    }, 5500)
    toasts.push({ id, title, sub, undo, timerId })
    if (toasts.length > 3) {
      const oldest = toasts.shift()
      if (oldest) window.clearTimeout(oldest.timerId)
    }
    renderToasts()
  }

  function renderToasts(): void {
    toastStack.innerHTML = renderToastsMarkup(toasts, getT())
    toastStack.querySelectorAll<HTMLButtonElement>('[data-toast-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.toastAction)
        const toast = toasts.find((item) => item.id === id)
        if (!toast) return
        const undoFn = toast.undo
        dismissToast(id)
        if (undoFn) undoFn()
      })
    })
  }

  function syncStaticAriaLabels(): void {
    const t = getT()
    demoSidebar.setAttribute('aria-label', t.sidebarLabel)
    searchDialog.setAttribute('aria-label', t.searchDialogLabel)
    searchInput.placeholder = t.searchInputPlaceholder
    searchCloseBtn.setAttribute('aria-label', t.searchClose)
  }

  function setDemoTheme(dark: boolean): void {
    demoDark = dark
    demoWindow.classList.toggle('demo-dark', demoDark)
    userMenuOpen = false
    aspetoOpen = false
    langOpen = false
    render(false)
  }

  function setLocale(next: DemoLocale): void {
    locale = next
    userMenuOpen = false
    aspetoOpen = false
    langOpen = false
    syncStaticAriaLabels()
    renderTitlebar()
    renderToasts()
    render(false)
    if (modalState) renderModal(false)
    if (searchOpen) renderSearchResults()
  }

  function clearUpdateTimer(): void {
    if (updateTimerId !== null) {
      window.clearTimeout(updateTimerId)
      updateTimerId = null
    }
  }

  function closeMenus(): void {
    const hadTitlebar = brandMenuOpen
    const hadSidebarMenus = foldersMenuOpen || userMenuOpen || openFolderMenuId !== null
    const hadDocMenu = openDocMenuId !== null
    if (!hadTitlebar && !hadSidebarMenus && !hadDocMenu) return
    brandMenuOpen = false
    clearUpdateTimer()
    updateCheckState = 'idle'
    foldersMenuOpen = false
    userMenuOpen = false
    aspetoOpen = false
    langOpen = false
    openFolderMenuId = null
    openDocMenuId = null
    if (hadTitlebar) renderTitlebar()
    if (hadSidebarMenus) renderSidebar()
    if (hadDocMenu && activeView === 'folder' && selectedFolderId !== null) render(false)
  }

  function resetFolderViewState(): void {
    selectedDocId = null
    openDocMenuId = null
  }

  function renderTitlebar(): void {
    const t = getT()
    demoTitlebar.innerHTML = renderTitlebarMarkup(brandMenuOpen, updateCheckState, t)

    demoTitlebar.querySelector('#demo-brand-menu-btn')?.addEventListener('click', (event) => {
      event.stopPropagation()
      brandMenuOpen = !brandMenuOpen
      if (!brandMenuOpen) {
        clearUpdateTimer()
        updateCheckState = 'idle'
      }
      foldersMenuOpen = false
      userMenuOpen = false
      aspetoOpen = false
      langOpen = false
      openFolderMenuId = null
      openDocMenuId = null
      renderTitlebar()
      renderSidebar()
    })

    demoTitlebar.querySelector('[data-brand-open-vault]')?.addEventListener('click', (event) => {
      event.stopPropagation()
      brandMenuOpen = false
      clearUpdateTimer()
      updateCheckState = 'idle'
      renderTitlebar()
      showToast(t.openVaultToastTitle, t.openVaultToastSub)
    })

    demoTitlebar.querySelector('[data-brand-check-updates]')?.addEventListener('click', (event) => {
      event.stopPropagation()
      if (updateCheckState === 'checking') return
      clearUpdateTimer()
      updateCheckState = 'checking'
      renderTitlebar()
      updateTimerId = window.setTimeout(() => {
        updateTimerId = null
        updateCheckState = 'done'
        if (brandMenuOpen) renderTitlebar()
      }, 900)
    })

    demoTitlebar.querySelectorAll<HTMLButtonElement>('[data-win-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showToast(t.windowDemoToastTitle, t.windowDemoToastSub)
      })
    })
  }

  function openModal(next: ModalState): void {
    closeMenus()
    modalState = next
    renderModal(true)
  }

  function closeModal(): void {
    if (!modalState) return
    modalState = null
    renderModal(false)
  }

  function submitModal(): void {
    if (!modalState) return
    const t = getT()

    if (modalState.type === 'create-folder') {
      const input = modalRoot.querySelector('#demo-modal-input') as HTMLInputElement | null
      const name = (input?.value ?? modalState.value).trim()
      if (!name) {
        modalState = { ...modalState, value: name, error: t.folderNameRequired }
        renderModal(true)
        return
      }
      if (folders.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
        modalState = { ...modalState, value: name, error: t.folderNameDuplicate }
        renderModal(true)
        return
      }
      const parsedYear = /^\d{4}$/.test(name) ? Number(name) : null
      const created: DemoFolder = {
        id: `custom-${folderSeq++}`,
        name,
        year: parsedYear
      }
      folders.push(created)
      modalState = null
      renderModal(false)
      activeView = 'folder'
      selectedFolderId = created.id
      resetFolderViewState()
      render(true)
      showToast(t.folderCreatedTitle, created.name)
      return
    }

    if (modalState.type === 'rename-folder') {
      const targetFolderId = modalState.folderId
      const input = modalRoot.querySelector('#demo-modal-input') as HTMLInputElement | null
      const name = (input?.value ?? modalState.value).trim()
      if (!name) {
        modalState = { ...modalState, value: name, error: t.folderNameRequired }
        renderModal(true)
        return
      }
      if (folders.some((f) => f.id !== targetFolderId && f.name.toLowerCase() === name.toLowerCase())) {
        modalState = { ...modalState, value: name, error: t.folderNameDuplicate }
        renderModal(true)
        return
      }
      const target = folders.find((f) => f.id === targetFolderId)
      if (target) {
        target.name = name
      }
      modalState = null
      renderModal(false)
      render(false)
      showToast(t.folderRenamedTitle, name)
      return
    }

    if (modalState.type === 'delete-folder') {
      const targetFolderId = modalState.folderId
      const targetIndex = folders.findIndex((f) => f.id === targetFolderId)
      if (targetIndex === -1) {
        closeModal()
        return
      }
      const removedFolder = folders.splice(targetIndex, 1)[0]
      if (!removedFolder) {
        closeModal()
        return
      }
      const removedDocs: Array<{ doc: DemoDoc; index: number }> = []
      for (let i = docs.length - 1; i >= 0; i--) {
        const currentDoc = docs[i]
        if (currentDoc && currentDoc.folderId === removedFolder.id) {
          removedDocs.push({ doc: currentDoc, index: i })
          docs.splice(i, 1)
        }
      }
      const wasViewing = activeView === 'folder' && selectedFolderId === removedFolder.id
      if (wasViewing) {
        activeView = 'panel'
        selectedFolderId = null
        resetFolderViewState()
      }
      modalState = null
      renderModal(false)
      render(false)
      showToast(t.folderDeletedTitle, removedFolder.name, () => {
        const insertAt = Math.min(targetIndex, folders.length)
        folders.splice(insertAt, 0, removedFolder)
        for (const item of removedDocs.reverse()) {
          const docPos = Math.min(item.index, docs.length)
          docs.splice(docPos, 0, item.doc)
        }
        render(false)
      })
    }
  }

  function renderModal(focusInput: boolean): void {
    modalRoot.innerHTML = renderModalMarkup(modalState, folders, getT())
    if (!modalState) return

    const overlay = modalRoot.querySelector('#demo-modal-overlay') as HTMLDivElement | null
    const input = modalRoot.querySelector('#demo-modal-input') as HTMLInputElement | null

    overlay?.addEventListener('click', (event) => {
      if (event.target === overlay) closeModal()
    })

    modalRoot.querySelector('[data-modal-cancel]')?.addEventListener('click', closeModal)
    modalRoot.querySelector('[data-modal-confirm]')?.addEventListener('click', submitModal)

    if (input) {
      input.addEventListener('input', () => {
        if (modalState && (modalState.type === 'create-folder' || modalState.type === 'rename-folder')) {
          modalState.value = input.value
        }
      })
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          submitModal()
        }
      })
      if (focusInput) {
        input.focus()
        input.select()
      }
    } else if (focusInput) {
      const confirmBtn = modalRoot.querySelector('[data-modal-confirm]') as HTMLButtonElement | null
      confirmBtn?.focus()
    }
  }

  function getSearchItems(): SearchItem[] {
    const t = getT()
    const longMonths = DEMO_MONTHS_LONG[locale]
    return [
      {
        id: 'action-import',
        group: t.searchGroupActions,
        icon: ICONS.upload,
        label: t.importPdfs,
        subtitle: t.searchActionImportSub,
        action: () => {
          closeSearch()
          showToast(t.importDemoToastTitle, t.importDemoToastSub)
        }
      },
      {
        id: 'action-create-folder',
        group: t.searchGroupActions,
        icon: ICONS.folderPlus,
        label: t.createFolder,
        subtitle: t.searchActionCreateFolderSub,
        action: () => {
          closeSearch()
          openModal({ type: 'create-folder', value: '', error: null })
        }
      },
      {
        id: 'action-theme',
        group: t.searchGroupActions,
        icon: demoDark ? ICONS.sun : ICONS.moon,
        label: t.searchActionTheme,
        subtitle: demoDark ? t.searchActionThemeToLight : t.searchActionThemeToDark,
        action: () => {
          setDemoTheme(!demoDark)
          closeSearch()
        }
      },
      ...folders.map((f) => {
        const folderDocs = docs.filter((d) => d.folderId === f.id)
        const totalNet = folderDocs.reduce((sum, d) => sum + d.netAmount, 0)
        return {
          id: `folder-${f.id}`,
          group: t.searchGroupFolders,
          icon: ICONS.folder,
          label: f.name,
          subtitle:
            folderDocs.length > 0
              ? `${folderDocs.length} · ${t.netShort} ${formatEurExact(totalNet, locale)}`
              : t.emptyFolderTitle,
          action: () => {
            activeView = 'folder'
            selectedFolderId = f.id
            resetFolderViewState()
            closeSearch()
            render(true)
          }
        }
      }),
      ...sortLatestFirst(docs).map((d) => ({
        id: `doc-${d.id}`,
        group: t.searchGroupPayslips,
        icon: ICONS.fileText,
        label: formatDemoPayslipFileName(d.month, locale),
        subtitle: `${longMonths[d.month - 1] ?? d.month} ${d.year} · ${t.netShort} ${formatEurExact(d.netAmount, locale)}`,
        action: () => {
          activeView = 'folder'
          selectedFolderId = d.folderId
          resetFolderViewState()
          selectedDocId = d.id
          closeSearch()
          render(true)
        }
      }))
    ]
  }

  function renderSearchResults(): void {
    const t = getT()
    const q = searchQuery.trim().toLowerCase()
    const filtered = getSearchItems().filter(
      (item) =>
        !q ||
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    )

    if (filtered.length === 0) {
      searchResults.innerHTML = `<p class="demo-search-empty">${escapeHtml(t.searchEmptyPrefix)} "${escapeHtml(searchQuery)}".</p>`
      return
    }

    const groups = new Map<string, SearchItem[]>()
    for (const item of filtered.slice(0, 12)) {
      const list = groups.get(item.group) ?? []
      list.push(item)
      groups.set(item.group, list)
    }

    searchResults.innerHTML = Array.from(groups.entries())
      .map(
        ([groupName, list]) => `
        <div class="demo-search-group">
          <p class="demo-search-group-label">${escapeHtml(groupName)}</p>
          ${list
            .map(
              (item) => `
            <button type="button" class="demo-search-item" data-search-id="${escapeHtml(item.id)}">
              <span class="demo-search-item-icon">${item.icon}</span>
              <span class="demo-search-item-body">
                <span class="demo-search-item-label">${escapeHtml(item.label)}</span>
                <span class="demo-search-item-sub">${escapeHtml(item.subtitle)}</span>
              </span>
            </button>`
            )
            .join('')}
        </div>`
      )
      .join('')

    const lookup = new Map(filtered.map((item) => [item.id, item]))
    searchResults.querySelectorAll<HTMLButtonElement>('.demo-search-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.searchId
        if (id) lookup.get(id)?.action()
      })
    })
  }

  function openSearch(): void {
    closeMenus()
    searchOpen = true
    searchQuery = ''
    searchOverlay.hidden = false
    searchInput.value = ''
    renderSearchResults()
    searchInput.focus()
  }

  function closeSearch(): void {
    if (!searchOpen) return
    searchOpen = false
    searchOverlay.hidden = true
  }

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value
    renderSearchResults()
  })

  searchCloseBtn.addEventListener('click', closeSearch)
  searchOverlay.addEventListener('click', (event) => {
    if (event.target === searchOverlay) {
      closeSearch()
    }
  })

  document.addEventListener('click', (event) => {
    if (!brandMenuOpen && !foldersMenuOpen && !userMenuOpen && !openFolderMenuId && !openDocMenuId) return
    const target = event.target as Node | null
    if (
      target &&
      (demoSidebar.contains(target) ||
        demoTitlebar.contains(target) ||
        (target instanceof Element && target.closest('.demo-row-menu')))
    ) {
      return
    }
    closeMenus()
  })

  sidebarBackdrop.addEventListener('click', () => {
    sidebarOpen = false
    closeMenus()
    renderSidebar()
  })

  mobileViewportMq.addEventListener('change', () => {
    sidebarBackdrop.hidden = !(sidebarOpen && isMobileDemoViewport())
  })

  demoWindow.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      if (searchOpen) closeSearch()
      else openSearch()
      return
    }
    if (event.key === 'Escape') {
      if (modalState) {
        event.preventDefault()
        closeModal()
      } else if (searchOpen) {
        event.preventDefault()
        closeSearch()
      } else if (brandMenuOpen || foldersMenuOpen || userMenuOpen || openFolderMenuId || openDocMenuId) {
        event.preventDefault()
        closeMenus()
      } else if (sidebarOpen && isMobileDemoViewport()) {
        event.preventDefault()
        sidebarOpen = false
        renderSidebar()
      }
    }
  })

  function renderSidebar(): void {
    const t = getT()
    demoSidebar.classList.toggle('is-collapsed', !sidebarOpen)
    sidebarBackdrop.hidden = !(sidebarOpen && isMobileDemoViewport())
    demoSidebar.innerHTML = renderSidebarMarkup(
      folders,
      docs,
      activeView,
      selectedFolderId,
      expandedFolders,
      openFolderMenuId,
      sidebarOpen,
      demoDark,
      locale,
      foldersMenuOpen,
      userMenuOpen,
      aspetoOpen,
      langOpen,
      demoUserName,
      t
    )

    demoSidebar.querySelector('#demo-sidebar-toggle')?.addEventListener('click', () => {
      sidebarOpen = !sidebarOpen
      foldersMenuOpen = false
      userMenuOpen = false
      aspetoOpen = false
      langOpen = false
      openFolderMenuId = null
      renderSidebar()
    })

    demoSidebar.querySelector('#demo-search-trigger')?.addEventListener('click', openSearch)

    demoSidebar.querySelector('#demo-add-folder-btn')?.addEventListener('click', (event) => {
      event.stopPropagation()
      openModal({ type: 'create-folder', value: '', error: null })
    })

    demoSidebar.querySelector('[data-collapsed-create-folder]')?.addEventListener('click', (event) => {
      event.stopPropagation()
      foldersMenuOpen = false
      openModal({ type: 'create-folder', value: '', error: null })
    })

    demoSidebar.querySelector('#demo-collapsed-folders-btn')?.addEventListener('click', (event) => {
      event.stopPropagation()
      foldersMenuOpen = !foldersMenuOpen
      brandMenuOpen = false
      userMenuOpen = false
      aspetoOpen = false
      langOpen = false
      openFolderMenuId = null
      renderTitlebar()
      renderSidebar()
    })

    demoSidebar.querySelector('#demo-user-menu-btn')?.addEventListener('click', (event) => {
      event.stopPropagation()
      userMenuOpen = !userMenuOpen
      if (!userMenuOpen) {
        aspetoOpen = false
        langOpen = false
      }
      brandMenuOpen = false
      foldersMenuOpen = false
      openFolderMenuId = null
      renderTitlebar()
      renderSidebar()
    })

    demoSidebar.querySelector('[data-open-profile]')?.addEventListener('click', (event) => {
      event.stopPropagation()
      userMenuOpen = false
      aspetoOpen = false
      langOpen = false
      foldersMenuOpen = false
      openFolderMenuId = null
      if (isMobileDemoViewport()) sidebarOpen = false
      activeView = 'profile'
      selectedFolderId = null
      resetFolderViewState()
      render(true)
    })

    demoSidebar.querySelector('[data-toggle-aspeto]')?.addEventListener('click', (event) => {
      event.stopPropagation()
      aspetoOpen = !aspetoOpen
      if (aspetoOpen) langOpen = false
      renderSidebar()
    })

    demoSidebar.querySelector('[data-toggle-lang]')?.addEventListener('click', (event) => {
      event.stopPropagation()
      langOpen = !langOpen
      if (langOpen) aspetoOpen = false
      renderSidebar()
    })

    demoSidebar.querySelectorAll<HTMLButtonElement>('[data-set-theme]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation()
        setDemoTheme(btn.dataset.setTheme === 'dark')
      })
    })

    demoSidebar.querySelectorAll<HTMLButtonElement>('[data-set-locale]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation()
        const code = btn.dataset.setLocale as DemoLocale | undefined
        if (code && DEMO_LOCALES.includes(code)) {
          setLocale(code)
        }
      })
    })

    const goToPanel = (): void => {
      activeView = 'panel'
      selectedFolderId = null
      resetFolderViewState()
      foldersMenuOpen = false
      userMenuOpen = false
      aspetoOpen = false
      langOpen = false
      openFolderMenuId = null
      if (isMobileDemoViewport()) sidebarOpen = false
      render(true)
    }

    demoSidebar.querySelector('#demo-sb-home-logo')?.addEventListener('click', goToPanel)
    demoSidebar.querySelectorAll<HTMLButtonElement>('[data-nav-panel]').forEach((btn) => {
      btn.addEventListener('click', goToPanel)
    })

    demoSidebar.querySelectorAll<HTMLButtonElement>('[data-toggle-folder]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation()
        const id = btn.dataset.toggleFolder
        if (!id) return
        if (expandedFolders.has(id)) {
          expandedFolders.delete(id)
        } else {
          expandedFolders.add(id)
        }
        renderSidebar()
      })
    })

    demoSidebar.querySelectorAll<HTMLButtonElement>('[data-nav-folder]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.navFolder
        if (!id) return
        activeView = 'folder'
        selectedFolderId = id
        resetFolderViewState()
        foldersMenuOpen = false
        userMenuOpen = false
        aspetoOpen = false
        langOpen = false
        openFolderMenuId = null
        if (isMobileDemoViewport()) sidebarOpen = false
        render(true)
      })
    })

    demoSidebar.querySelectorAll<HTMLButtonElement>('[data-folder-menu-btn]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation()
        const id = btn.dataset.folderMenuBtn
        if (!id) return
        openFolderMenuId = openFolderMenuId === id ? null : id
        brandMenuOpen = false
        foldersMenuOpen = false
        userMenuOpen = false
        aspetoOpen = false
        langOpen = false
        renderTitlebar()
        renderSidebar()
      })
    })

    demoSidebar.querySelectorAll<HTMLButtonElement>('[data-folder-action]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation()
        const action = btn.dataset.folderAction
        const id = btn.dataset.folderId
        openFolderMenuId = null
        if (!id) return
        const target = folders.find((f) => f.id === id)
        if (!target) return
        if (action === 'rename') {
          openModal({ type: 'rename-folder', folderId: id, value: target.name, error: null })
        } else if (action === 'delete') {
          openModal({ type: 'delete-folder', folderId: id })
        }
      })
    })
  }

  function attachOverviewInteractions(points: PlottedPoint[]): void {
    const t = getT()
    const chartCard = demoBody.querySelector('.demo-chart-card') as HTMLDivElement | null
    const tooltip = demoBody.querySelector('#demo-chart-tooltip') as HTMLDivElement | null
    const svg = demoBody.querySelector('.demo-chart-svg') as SVGSVGElement | null
    const crosshair = demoBody.querySelector('.demo-crosshair') as SVGLineElement | null
    const importBtn = demoBody.querySelector('#demo-import-btn') as HTMLButtonElement | null
    let activePointIndex: number | null = null

    importBtn?.addEventListener('click', () => {
      showToast(t.importDemoToastTitle, t.importDemoToastSub)
    })

    function showPoint(index: number): void {
      const point = points[index]
      if (!point || !tooltip) return
      activePointIndex = index
      tooltip.hidden = false
      tooltip.innerHTML = `
        <strong>${escapeHtml(point.monthLabel)}</strong>
        <span>${escapeHtml(t.chartNet)}: ${escapeHtml(formatEurExact(point.net, locale))}</span>
        <span>${escapeHtml(t.chartGross)}: ${escapeHtml(formatEurExact(point.gross, locale))}</span>`
      if (crosshair) {
        crosshair.setAttribute('x1', point.x.toFixed(1))
        crosshair.setAttribute('x2', point.x.toFixed(1))
        crosshair.setAttribute('opacity', '1')
      }
      demoBody.querySelectorAll<SVGGElement>('.demo-chart-point').forEach((g) => {
        const isActive = Number(g.dataset.pointIndex) === index
        g.classList.toggle('is-active', isActive)
        const netCircle = g.querySelector('.pt-net')
        const grossCircle = g.querySelector('.pt-gross')
        if (netCircle) netCircle.setAttribute('r', isActive ? '5' : '3')
        if (grossCircle) grossCircle.setAttribute('r', isActive ? '4.5' : '2.75')
      })
    }

    function hideTooltip(): void {
      activePointIndex = null
      if (tooltip) tooltip.hidden = true
      if (crosshair) crosshair.setAttribute('opacity', '0')
      demoBody.querySelectorAll<SVGGElement>('.demo-chart-point').forEach((g) => {
        g.classList.remove('is-active')
        const netCircle = g.querySelector('.pt-net')
        const grossCircle = g.querySelector('.pt-gross')
        if (netCircle) netCircle.setAttribute('r', '3')
        if (grossCircle) grossCircle.setAttribute('r', '2.75')
      })
    }

    demoBody.querySelectorAll<SVGRectElement>('.demo-hit-zone').forEach((rect) => {
      const index = Number(rect.dataset.pointIndex)
      rect.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'touch') {
          showPoint(index)
        }
      })
      rect.addEventListener('focus', () => {
        if (rect.matches(':focus-visible')) {
          showPoint(index)
        }
      })
      rect.addEventListener('blur', hideTooltip)
      rect.addEventListener('click', (event) => {
        event.stopPropagation()
        if (activePointIndex === index) {
          hideTooltip()
        } else {
          showPoint(index)
        }
      })
    })

    if (svg) {
      svg.addEventListener('mouseleave', hideTooltip)
    }

    chartCard?.addEventListener('click', (event) => {
      const target = event.target as Element | null
      if (activePointIndex !== null && (!target || !target.closest('.demo-hit-zone'))) {
        hideTooltip()
      }
    })

    demoBody.querySelectorAll<HTMLTableRowElement>('.demo-year-row').forEach((row) => {
      const openFolder = (): void => {
        const folderId = row.dataset.openFolder
        if (!folderId) return
        activeView = 'folder'
        selectedFolderId = folderId
        resetFolderViewState()
        render(true)
      }
      row.addEventListener('click', openFolder)
      row.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          openFolder()
        }
      })
    })
  }

  function render(focusTarget = false): void {
    const t = getT()
    renderSidebar()

    if (activeView === 'panel') {
      const yearSummaries = summarizeByYear(docs, folders)
      const { points, maxValue } = buildPlottedPoints(docs, locale)
      demoBody.innerHTML = renderOverviewBody(docs, yearSummaries, points, maxValue, locale, t)
      attachOverviewInteractions(points)
      if (focusTarget) {
        const title = demoBody.querySelector('.demo-view-title') as HTMLElement | null
        title?.focus()
      }
      return
    }

    if (activeView === 'profile') {
      demoBody.innerHTML = renderProfileBody(
        demoUserName,
        demoDark,
        locale,
        t
      )

      demoBody.querySelectorAll<HTMLButtonElement>('[data-profile-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setDemoTheme(btn.dataset.profileTheme === 'dark')
        })
      })

      demoBody.querySelectorAll<HTMLButtonElement>('[data-profile-locale]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.profileLocale as DemoLocale | undefined
          if (code && DEMO_LOCALES.includes(code)) {
            setLocale(code)
          }
        })
      })

      if (focusTarget) {
        const title = demoBody.querySelector('.demo-view-title') as HTMLElement | null
        title?.focus()
      }
      return
    }

    const activeFolder = folders.find((f) => f.id === selectedFolderId)
    if (!activeFolder) {
      activeView = 'panel'
      selectedFolderId = null
      render(focusTarget)
      return
    }

    const folderDocs = docs.filter((d) => d.folderId === activeFolder.id)
    demoBody.innerHTML = renderFolderDetailBody(
      activeFolder,
      folderDocs,
      selectedDocId,
      openDocMenuId,
      locale,
      t
    )

    const backBtn = demoBody.querySelector('#demo-back-btn') as HTMLButtonElement | null
    backBtn?.addEventListener('click', () => {
      activeView = 'panel'
      selectedFolderId = null
      resetFolderViewState()
      render(true)
    })

    demoBody.querySelector('#demo-folder-import-btn')?.addEventListener('click', () => {
      showToast(t.importDemoToastTitle, t.importDemoToastSub)
    })

    demoBody.querySelector('#demo-empty-import-btn')?.addEventListener('click', () => {
      showToast(t.importDemoToastTitle, t.importDemoToastSub)
    })

    demoBody.querySelectorAll<HTMLTableRowElement>('.demo-doc-row').forEach((row) => {
      const selectRow = (): void => {
        const id = row.dataset.docRow
        if (!id) return
        selectedDocId = id
        openDocMenuId = null
        render(false)
      }
      row.addEventListener('click', selectRow)
      row.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          selectRow()
        }
      })
    })

    demoBody.querySelectorAll<HTMLButtonElement>('[data-doc-menu-btn]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation()
        const id = btn.dataset.docMenuBtn
        if (!id) return
        openDocMenuId = openDocMenuId === id ? null : id
        brandMenuOpen = false
        foldersMenuOpen = false
        userMenuOpen = false
        aspetoOpen = false
        langOpen = false
        openFolderMenuId = null
        renderTitlebar()
        renderSidebar()
        render(false)
      })
    })

    demoBody.querySelectorAll<HTMLButtonElement>('[data-doc-action]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation()
        const actionId = btn.dataset.docAction
        const docId = btn.dataset.docId
        const actions = getDocMenuActions(t)
        const action = actions.find((a) => a.id === actionId)
        const docIndex = docs.findIndex((d) => d.id === docId)
        openDocMenuId = null

        if (actionId === 'delete' && docIndex !== -1) {
          const removedDoc = docs.splice(docIndex, 1)[0]
          if (!removedDoc) return
          if (selectedDocId === removedDoc.id) selectedDocId = null
          render(false)
          showToast(t.payslipDeletedTitle, formatDemoPayslipFileName(removedDoc.month, locale), () => {
            const insertAt = Math.min(docIndex, docs.length)
            docs.splice(insertAt, 0, removedDoc)
            render(false)
          })
          return
        }

        if (action && docIndex !== -1) {
          const doc = docs[docIndex]
          if (!doc) return
          selectedDocId = doc.id
          render(false)
          showToast(action.label, `${formatDemoPayslipFileName(doc.month, locale)} · ${t.docDemoToastSub}`)
        }
      })
    })

    if (focusTarget) {
      backBtn?.focus()
    }
  }

  window.addEventListener('ordenados:site-locale-change', (event: Event) => {
    const nextLocale = (event as CustomEvent<{ locale?: string }>).detail?.locale as DemoLocale | undefined
    if (nextLocale && DEMO_LOCALES.includes(nextLocale)) {
      setLocale(nextLocale)
    }
  })

  renderTitlebar()
  render(false)
}
