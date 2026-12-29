import {
  DEMO_PAYSLIPS,
  MONTHS_LONG,
  MONTHS_SHORT,
  type DemoPayslip
} from './data/demoData'

const eurExact = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR'
})

const eurCompact = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0
})

const SVG_W = 920
const SVG_H = 220
const PAD = { top: 18, right: 18, bottom: 28, left: 58 }
const INNER_W = SVG_W - PAD.left - PAD.right
const INNER_H = SVG_H - PAD.top - PAD.bottom

interface YearSummary {
  year: number
  count: number
  totalGross: number
  totalNet: number
  months: Array<{ month: number; name: string; count: number }>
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

function summarizeByYear(docs: DemoPayslip[]): YearSummary[] {
  const map = new Map<number, { summary: YearSummary; monthCounts: Map<number, number> }>()
  for (const doc of docs) {
    let entry = map.get(doc.year)
    if (!entry) {
      entry = {
        summary: {
          year: doc.year,
          count: 0,
          totalGross: 0,
          totalNet: 0,
          months: []
        },
        monthCounts: new Map<number, number>()
      }
      map.set(doc.year, entry)
    }
    entry.summary.count += 1
    entry.summary.totalGross += doc.grossAmount
    entry.summary.totalNet += doc.netAmount
    entry.monthCounts.set(doc.month, (entry.monthCounts.get(doc.month) ?? 0) + 1)
  }

  return Array.from(map.values())
    .map(({ summary, monthCounts }) => {
      summary.months = Array.from(monthCounts.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([month, count]) => ({
          month,
          name: MONTHS_LONG[month - 1] ?? String(month),
          count
        }))
      return summary
    })
    .sort((a, b) => b.year - a.year)
}

function sortLatestFirst(docs: DemoPayslip[]): DemoPayslip[] {
  return [...docs].sort((a, b) => (b.year - a.year) || (b.month - a.month))
}

function buildPlottedPoints(docs: DemoPayslip[]): {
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

  const points: PlottedPoint[] = sorted.map((d, index) => {
    const x = count <= 1 ? PAD.left + INNER_W / 2 : PAD.left + (index / (count - 1)) * INNER_W
    const shortMonth = MONTHS_SHORT[d.month - 1] ?? String(d.month)
    const longMonth = MONTHS_LONG[d.month - 1] ?? String(d.month)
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

const ICONS = {
  sun: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  sunMoon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.3 17.7-1.4 1.4"/><path d="m19.1 4.9-1.4 1.4"/></svg>`,
  user: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
  chevronDown: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  chevronsUpDown: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>`,
  arrowLeft: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  file: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>`,
  dashboard: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>`,
  folder: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`,
  search: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  panelClose: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/></svg>`,
  panelOpen: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/></svg>`,
  close: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>`,
  pencil: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>`,
  folderSync: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v1.5"/><path d="M13 15h4v4"/><path d="m17 15-4 4"/></svg>`,
  filePen: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 5-2.414-2.414A2 2 0 0 0 14.172 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2"/><path d="M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/></svg>`,
  folderOpen: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`
} as const

const DOC_MENU_ACTIONS = [
  { id: 'open', label: 'Abrir', icon: ICONS.eye },
  { id: 'rename', label: 'Renomear', icon: ICONS.pencil },
  { id: 'move', label: 'Mover para...', icon: ICONS.folderSync },
  { id: 'edit-meta', label: 'Editar metadados', icon: ICONS.filePen },
  { id: 'reveal', label: 'Revelar na pasta', icon: ICONS.folderOpen },
  { id: 'delete', label: 'Eliminar', icon: ICONS.trash }
] as const

function renderChartSvg(points: PlottedPoint[], maxValue: number): string {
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
      <text x="${PAD.left - 8}" y="${(tick.y + 4).toFixed(1)}" text-anchor="end" fill="var(--demo-text-muted)" font-size="10" class="tabular-nums">${eurCompact.format(tick.value)}</text>`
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
        ${showLabel ? `<text x="${p.x.toFixed(1)}" y="${SVG_H - 8}" text-anchor="middle" fill="var(--demo-text-muted)" font-size="10">${p.label}</text>` : ''}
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
          aria-label="${p.monthLabel}: Líquido ${eurExact.format(p.net)}, Bruto ${eurExact.format(p.gross)}"
        />
      </g>`
    })
    .join('')

  return `
    <svg viewBox="0 0 ${SVG_W} ${SVG_H}" class="demo-chart-svg" role="img" aria-label="Gráfico interativo de evolução mensal do ordenado líquido e bruto (dados fictícios)">
      ${gridMarkup}
      <line class="demo-crosshair" x1="0" x2="0" y1="${PAD.top}" y2="${PAD.top + INNER_H}" stroke="var(--demo-border-strong)" stroke-width="1" stroke-dasharray="3 3" opacity="0" />
      <polyline points="${grossLine}" fill="none" stroke="var(--demo-text-secondary)" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round" stroke-linejoin="round" />
      <polyline points="${netLine}" fill="none" stroke="var(--demo-text-primary)" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" />
      ${pointsMarkup}
    </svg>`
}

function renderFoldersPopover(yearSummaries: YearSummary[], selectedYear: number | null): string {
  return `
    <div class="demo-popover demo-popover-folders" role="menu" aria-label="Pastas de anos">
      <p class="demo-popover-label">Pastas</p>
      ${yearSummaries
        .map(
          (y) => `
        <button
          type="button"
          role="menuitem"
          class="demo-popover-item${selectedYear === y.year ? ' is-active' : ''}"
          data-nav-year="${y.year}"
        >
          <span class="demo-popover-item-left">${ICONS.folder}<span class="tabular-nums">${y.year}</span></span>
          <span class="demo-popover-count tabular-nums">${y.count}</span>
        </button>`
        )
        .join('')}
    </div>`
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

function renderUserPopover(
  userName: string,
  demoDark: boolean,
  isCollapsed: boolean,
  aspetoOpen: boolean
): string {
  const safeName = escapeHtml(userName)
  return `
    <div class="demo-popover demo-popover-user${isCollapsed ? ' is-side' : ''}" role="menu" aria-label="Menu do utilizador">
      <div class="demo-popover-header">
        <img src="./logo/logotipo.svg" alt="" width="24" height="24" class="demo-user-logo demo-user-logo-sm" aria-hidden="true" />
        <span class="demo-popover-username">${safeName}</span>
      </div>
      <button
        type="button"
        role="menuitem"
        class="demo-popover-item"
        data-open-profile
      >
        <span class="demo-popover-item-left">${ICONS.user}<span>Perfil</span></span>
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
          <span class="demo-popover-item-left">${ICONS.sunMoon}<span>Aspeto</span></span>
          ${ICONS.chevronRight}
        </button>
        ${
          aspetoOpen
            ? `<div class="demo-popover demo-popover-aspeto" role="menu" aria-label="Aspeto">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked="${!demoDark}"
                  class="demo-popover-item${!demoDark ? ' is-selected' : ''}"
                  data-set-theme="light"
                >
                  <span class="demo-popover-item-left">${ICONS.sun}<span>Claro</span></span>
                  ${!demoDark ? ICONS.check : ''}
                </button>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked="${demoDark}"
                  class="demo-popover-item${demoDark ? ' is-selected' : ''}"
                  data-set-theme="dark"
                >
                  <span class="demo-popover-item-left">${ICONS.moon}<span>Escuro</span></span>
                  ${demoDark ? ICONS.check : ''}
                </button>
              </div>`
            : ''
        }
      </div>
    </div>`
}

function renderSidebarMarkup(
  yearSummaries: YearSummary[],
  activeView: 'panel' | 'year' | 'profile',
  selectedYear: number | null,
  expandedYears: Set<number>,
  sidebarOpen: boolean,
  demoDark: boolean,
  foldersMenuOpen: boolean,
  userMenuOpen: boolean,
  aspetoOpen: boolean,
  userName: string
): string {
  const safeName = escapeHtml(userName)
  const isPanelActive = activeView === 'panel'
  const isYearActive = activeView === 'year' && selectedYear !== null

  if (!sidebarOpen) {
    return `
      <div class="demo-sidebar-top demo-sidebar-top-collapsed">
        <button type="button" class="demo-sb-logo-btn" id="demo-sb-home-logo" aria-label="Ir para Painel" title="ORDENADOS">
          <img src="./logo/logotipo.svg" alt="" width="30" height="30" class="demo-sb-logo" aria-hidden="true" />
        </button>
        <button type="button" class="demo-sb-icon-btn" id="demo-sidebar-toggle" aria-label="Expandir barra lateral" title="Expandir barra lateral">
          ${ICONS.panelOpen}
        </button>
        <button type="button" class="demo-sb-icon-btn" id="demo-search-trigger" aria-label="Pesquisar (Ctrl+K)" title="Pesquisar">
          ${ICONS.search}
        </button>
      </div>
      <nav class="demo-sidebar-nav demo-sidebar-nav-collapsed" aria-label="Navegação da demo">
        <button
          type="button"
          class="demo-sb-icon-btn${isPanelActive ? ' is-active' : ''}"
          data-nav-panel
          aria-label="Painel"
          title="Painel"
        >
          ${ICONS.dashboard}
        </button>
        <div class="demo-popover-anchor">
          <button
            type="button"
            id="demo-collapsed-folders-btn"
            class="demo-sb-icon-btn${isYearActive ? ' is-active' : ''}"
            aria-haspopup="menu"
            aria-expanded="${foldersMenuOpen}"
            aria-label="Pastas"
            title="Pastas"
          >
            ${ICONS.folder}
          </button>
          ${foldersMenuOpen ? renderFoldersPopover(yearSummaries, activeView === 'year' ? selectedYear : null) : ''}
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
            aria-label="Menu da conta: ${safeName}"
            title="${safeName}"
          >
            <img src="./logo/logotipo.svg" alt="" width="28" height="28" class="demo-user-logo" aria-hidden="true" />
          </button>
          ${userMenuOpen ? renderUserPopover(userName, demoDark, true, aspetoOpen) : ''}
        </div>
      </div>`
  }

  const yearsMarkup = yearSummaries
    .map((y) => {
      const isExpanded = expandedYears.has(y.year)
      const isActive = activeView === 'year' && selectedYear === y.year
      return `
      <div class="demo-sb-year-group">
        <div class="demo-sb-year-row${isActive ? ' is-active' : ''}">
          <button
            type="button"
            class="demo-sb-chevron"
            data-toggle-year="${y.year}"
            aria-expanded="${isExpanded}"
            aria-label="${isExpanded ? `Recolher ${y.year}` : `Expandir ${y.year}`}"
          >
            ${isExpanded ? ICONS.chevronDown : ICONS.chevronRight}
          </button>
          <button
            type="button"
            class="demo-sb-year-link tabular-nums"
            data-nav-year="${y.year}"
          >
            ${y.year}
          </button>
          <span class="demo-sb-count tabular-nums">${y.count}</span>
        </div>
        ${
          isExpanded
            ? `<div class="demo-sb-months">
                ${y.months
                  .map(
                    (m) => `
                  <button type="button" class="demo-sb-month-btn" data-nav-year="${y.year}">
                    <span>${m.name}</span>
                    <span class="tabular-nums">${m.count}</span>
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
        <button type="button" class="demo-sb-logo-btn" id="demo-sb-home-logo" aria-label="Ir para Painel">
          <img src="./logo/logotipo.svg" alt="" width="38" height="38" class="demo-sb-logo" aria-hidden="true" />
        </button>
        <button type="button" class="demo-sb-icon-btn demo-sb-collapse-btn" id="demo-sidebar-toggle" aria-label="Recolher barra lateral" title="Recolher barra lateral">
          ${ICONS.panelClose}
        </button>
      </div>
      <button type="button" class="demo-search-btn" id="demo-search-trigger" aria-label="Pesquisar folhas, pastas e ações (Ctrl+K)">
        <span class="demo-search-btn-left">${ICONS.search}<span>Pesquisar…</span></span>
        <kbd>Ctrl+K</kbd>
      </button>
    </div>
    <nav class="demo-sidebar-nav" aria-label="Navegação da demo">
      <button
        type="button"
        class="demo-sb-nav-item${isPanelActive ? ' is-active' : ''}"
        data-nav-panel
      >
        ${ICONS.dashboard}
        <span>Painel</span>
      </button>
      <div class="demo-sb-section">
        <p class="demo-sb-section-label">Pastas</p>
        <div class="demo-sb-years">${yearsMarkup}</div>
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
          aria-label="Menu da conta: ${safeName}"
        >
          <span class="demo-sb-user">
            <img src="./logo/logotipo.svg" alt="" width="28" height="28" class="demo-user-logo" aria-hidden="true" />
            <span class="demo-sb-username">${safeName}</span>
          </span>
          <span class="demo-sb-user-chevrons">${ICONS.chevronsUpDown}</span>
        </button>
        ${userMenuOpen ? renderUserPopover(userName, demoDark, false, aspetoOpen) : ''}
      </div>
    </div>`
}

function renderOverviewBody(
  yearSummaries: YearSummary[],
  points: PlottedPoint[],
  maxValue: number,
  showImportNotice: boolean
): string {
  const latest = sortLatestFirst(DEMO_PAYSLIPS)[0]
  const latestNet = latest ? eurExact.format(latest.netAmount) : '—'
  const latestGross = latest ? eurExact.format(latest.grossAmount) : '—'

  const rowsMarkup = yearSummaries
    .map(
      (row) => `
      <tr
        class="demo-year-row"
        data-year="${row.year}"
        tabindex="0"
        role="button"
        aria-label="Abrir recibos fictícios de ${row.year}"
      >
        <td class="demo-td-year tabular-nums">${row.year}</td>
        <td class="tabular-nums">${row.count}</td>
        <td class="demo-col-gross text-right tabular-nums">${eurExact.format(row.totalGross)}</td>
        <td class="demo-td-net text-right tabular-nums">${eurExact.format(row.totalNet)}</td>
        <td class="demo-col-chevron text-right">${ICONS.chevronRight}</td>
      </tr>`
    )
    .join('')

  return `
    <div class="demo-view-header">
      <h3 class="demo-view-title" tabindex="-1">Painel</h3>
      <button type="button" class="demo-import-btn" id="demo-import-btn">
        Importar PDFs
      </button>
    </div>

    ${
      showImportNotice
        ? `<p class="demo-inline-notice" role="status" aria-live="polite">
            Modo demonstração — descarregue a aplicação para importar os seus recibos em PDF.
          </p>`
        : ''
    }

    <div class="demo-kpi-grid" role="region" aria-label="Indicadores principais de demonstração">
      <div class="demo-kpi-card">
        <span class="demo-kpi-label">Vencimentos</span>
        <span class="demo-kpi-value tabular-nums">${DEMO_PAYSLIPS.length}</span>
      </div>
      <div class="demo-kpi-card">
        <span class="demo-kpi-label">Anos</span>
        <span class="demo-kpi-value tabular-nums">${yearSummaries.length}</span>
      </div>
      <div class="demo-kpi-card">
        <span class="demo-kpi-label">Último líquido</span>
        <span class="demo-kpi-value tabular-nums">${latestNet}</span>
      </div>
      <div class="demo-kpi-card">
        <span class="demo-kpi-label">Último bruto</span>
        <span class="demo-kpi-value tabular-nums">${latestGross}</span>
      </div>
    </div>

    <div class="demo-chart-card">
      <div class="demo-chart-head">
        <div>
          <p class="demo-chart-title">Evolução do ordenado</p>
          <p class="demo-chart-subtitle">Soma mensal dos valores lidos nos PDFs (dados fictícios).</p>
        </div>
        <div class="demo-chart-legend" aria-label="Legenda do gráfico">
          <span class="demo-legend-item"><span class="demo-legend-line demo-legend-net" aria-hidden="true"></span>Líquido</span>
          <span class="demo-legend-item"><span class="demo-legend-line demo-legend-gross" aria-hidden="true"></span>Bruto</span>
        </div>
      </div>
      <div class="demo-chart-wrap">
        <div class="demo-chart-tooltip tabular-nums" id="demo-chart-tooltip" hidden aria-live="polite"></div>
        ${renderChartSvg(points, maxValue)}
      </div>
    </div>

    <div class="demo-table-wrap">
      <table class="demo-table">
        <caption class="sr-only">Resumo anual de vencimentos fictícios. Selecione um ano para abrir os recibos.</caption>
        <thead>
          <tr>
            <th scope="col">Ano</th>
            <th scope="col">Vencimentos</th>
            <th scope="col" class="demo-col-gross text-right">Total Bruto</th>
            <th scope="col" class="text-right">Total Líquido</th>
            <th scope="col" class="demo-col-chevron text-right"><span class="sr-only">Abrir</span></th>
          </tr>
        </thead>
        <tbody>
          ${rowsMarkup}
        </tbody>
      </table>
    </div>`
}

function renderDocMenuPopover(docId: string, openUp: boolean): string {
  return `
    <div class="demo-popover demo-popover-doc${openUp ? ' is-up' : ''}" role="menu" aria-label="Opções do recibo">
      ${DOC_MENU_ACTIONS.map(
        (action) => `
        <button
          type="button"
          role="menuitem"
          class="demo-popover-item"
          data-doc-action="${action.id}"
          data-doc-id="${docId}"
        >
          <span class="demo-popover-item-left">${action.icon}<span>${action.label}</span></span>
        </button>`
      ).join('')}
    </div>`
}

function renderYearDetailBody(
  year: number,
  selectedDocId: string | null,
  openDocMenuId: string | null,
  docActionNotice: string | null
): string {
  const docs = DEMO_PAYSLIPS.filter((d) => d.year === year).sort(
    (a, b) => (a.month - b.month) || a.fileName.localeCompare(b.fileName, 'pt-PT')
  )
  const totalGross = docs.reduce((sum, d) => sum + d.grossAmount, 0)
  const totalNet = docs.reduce((sum, d) => sum + d.netAmount, 0)

  const rowsMarkup = docs
    .map((d, index) => {
      const monthName = MONTHS_LONG[d.month - 1] ?? String(d.month).padStart(2, '0')
      const period = `${monthName} ${d.year}`
      const isSelected = selectedDocId === d.id
      const isMenuOpen = openDocMenuId === d.id
      const openUp = docs.length >= 4 && index >= docs.length - 4
      return `
      <tr
        class="demo-doc-row${isSelected ? ' is-selected' : ''}"
        data-doc-row="${d.id}"
        tabindex="0"
        aria-selected="${isSelected}"
      >
        <td class="demo-doc-name-cell">
          <div class="demo-doc-name-inner">
            <span class="demo-doc-filename">${d.fileName}</span>
            <div class="demo-mobile-meta tabular-nums">
              <span>${period}</span>
              <span aria-hidden="true">·</span>
              <span>Bruto: ${eurExact.format(d.grossAmount)}</span>
              <span aria-hidden="true">·</span>
              <span>Líquido: ${eurExact.format(d.netAmount)}</span>
            </div>
          </div>
        </td>
        <td class="demo-col-period tabular-nums">${period}</td>
        <td class="demo-col-amount text-right tabular-nums">${eurExact.format(d.grossAmount)}</td>
        <td class="demo-col-amount text-right tabular-nums">${eurExact.format(d.netAmount)}</td>
        <td class="demo-col-actions text-right">
          <div class="demo-row-menu">
            <button
              type="button"
              class="demo-row-menu-btn${isSelected ? ' is-inverted' : ''}"
              data-doc-menu-btn="${d.id}"
              aria-haspopup="menu"
              aria-expanded="${isMenuOpen}"
              aria-label="Ações para ${d.fileName}"
            >···</button>
            ${isMenuOpen ? renderDocMenuPopover(d.id, openUp) : ''}
          </div>
        </td>
      </tr>`
    })
    .join('')

  return `
    <nav class="demo-breadcrumb" aria-label="Localização da pasta">
      <button type="button" class="demo-breadcrumb-btn" id="demo-back-btn">
        ${ICONS.arrowLeft}
        <span>Painel</span>
      </button>
      <span class="demo-breadcrumb-sep" aria-hidden="true">${ICONS.chevronRight}</span>
      <span class="demo-breadcrumb-current tabular-nums" aria-current="page">${year}</span>
    </nav>

    <div class="demo-view-header">
      <div>
        <h3 class="demo-view-title tabular-nums" tabindex="-1">${year}</h3>
        <p class="demo-view-subtitle tabular-nums">
          ${docs.length} ${docs.length === 1 ? 'folha nesta pasta' : 'folhas nesta pasta'} · Bruto ${eurExact.format(totalGross)} · Líquido ${eurExact.format(totalNet)}
        </p>
      </div>
    </div>

    ${
      docActionNotice
        ? `<p class="demo-inline-notice" role="status" aria-live="polite">${docActionNotice}</p>`
        : ''
    }

    <div class="demo-table-wrap demo-doc-table-wrap${openDocMenuId ? ' has-open-menu' : ''}">
      <table class="demo-table demo-doc-table">
        <caption class="sr-only">Lista de folhas de ordenado fictícias do ano ${year}</caption>
        <thead>
          <tr>
            <th scope="col">Ficheiro</th>
            <th scope="col" class="demo-col-period">Período</th>
            <th scope="col" class="demo-col-amount text-right">Bruto</th>
            <th scope="col" class="demo-col-amount text-right">Líquido</th>
            <th scope="col" class="demo-col-actions text-right"><span class="sr-only">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          ${rowsMarkup}
        </tbody>
      </table>
    </div>`
}

function renderProfileBody(
  userName: string,
  profileError: string | null,
  profileNotice: string | null
): string {
  const safeName = escapeHtml(userName)
  return `
    <div class="demo-profile-content">
      <div class="demo-profile-header">
        <div>
          <h3 class="demo-view-title" tabindex="-1">Perfil</h3>
          <p class="demo-view-subtitle">
            Mostrado no rodapé da barra lateral. Todos os dados ficam guardados localmente.
          </p>
        </div>
        <button type="button" class="demo-import-btn" id="demo-profile-save">
          Guardar alterações
        </button>
      </div>

      ${
        profileError
          ? `<div role="alert" class="demo-profile-alert">${ICONS.alert}<span>${escapeHtml(profileError)}</span></div>`
          : ''
      }
      ${
        profileNotice
          ? `<p role="status" aria-live="polite" class="demo-inline-notice">${escapeHtml(profileNotice)}</p>`
          : ''
      }

      <div class="demo-profile-panel">
        <div class="demo-profile-row">
          <div class="demo-profile-row-copy">
            <label for="demo-profile-name" class="demo-profile-label">Nome</label>
            <p class="demo-profile-hint">Primeiro e último nome exibidos no menu da conta.</p>
          </div>
          <div class="demo-profile-row-control">
            <input
              id="demo-profile-name"
              type="text"
              value="${safeName}"
              placeholder="Ex.: Ana Silva"
              class="demo-profile-input"
            />
          </div>
        </div>

        <div class="demo-profile-row">
          <div class="demo-profile-row-copy">
            <span class="demo-profile-label">Avatar</span>
            <p class="demo-profile-hint">JPG, GIF, WebP ou PNG até 10 MB. A imagem é reduzida automaticamente.</p>
          </div>
          <div class="demo-profile-row-control demo-profile-avatar-control">
            <img src="./logo/logotipo.svg" alt="Avatar atual: logótipo ORDENADOS" width="36" height="36" class="demo-user-logo demo-user-logo-md" />
            <button type="button" class="demo-profile-secondary-btn" id="demo-profile-avatar-btn">
              Escolher
            </button>
          </div>
        </div>
      </div>
    </div>`
}

interface SearchItem {
  id: string
  group: string
  label: string
  subtitle: string
  action: () => void
}

export function initDemo(containerId: string): void {
  const container = document.getElementById(containerId)
  if (!container) return

  const yearSummaries = summarizeByYear(DEMO_PAYSLIPS)
  const { points, maxValue } = buildPlottedPoints(DEMO_PAYSLIPS)

  let activeView: 'panel' | 'year' | 'profile' = 'panel'
  let selectedYear: number | null = null
  let selectedDocId: string | null = null
  let openDocMenuId: string | null = null
  let docActionNotice: string | null = null
  let demoUserName = 'Utilizador Demo'
  let profileError: string | null = null
  let profileNotice: string | null = null
  let demoDark = document.documentElement.classList.contains('dark')
  let sidebarOpen = !window.matchMedia('(max-width: 768px)').matches
  let searchOpen = false
  let searchQuery = ''
  let showImportNotice = false
  let foldersMenuOpen = false
  let userMenuOpen = false
  let aspetoOpen = false
  const expandedYears = new Set<number>()

  container.innerHTML = `
    <div class="demo-window${demoDark ? ' demo-dark' : ''}" id="demo-window">
      <div class="demo-app-shell">
        <aside class="demo-sidebar" id="demo-sidebar" aria-label="Barra lateral da aplicação"></aside>
        <div class="demo-main" id="demo-body"></div>
      </div>

      <div class="demo-search-overlay" id="demo-search-overlay" hidden>
        <div class="demo-search-dialog" role="dialog" aria-modal="true" aria-label="Pesquisar no cofre">
          <div class="demo-search-input-row">
            ${ICONS.search}
            <input
              type="search"
              id="demo-search-input"
              class="demo-search-input"
              placeholder="Pesquisar folhas, pastas ou ações…"
              autocomplete="off"
            />
            <button type="button" class="demo-sb-icon-btn" id="demo-search-close" aria-label="Fechar pesquisa">
              ${ICONS.close}
            </button>
          </div>
          <div class="demo-search-results" id="demo-search-results"></div>
        </div>
      </div>
    </div>`

  const demoWindow = container.querySelector('#demo-window') as HTMLDivElement
  const demoSidebar = container.querySelector('#demo-sidebar') as HTMLElement
  const demoBody = container.querySelector('#demo-body') as HTMLDivElement
  const searchOverlay = container.querySelector('#demo-search-overlay') as HTMLDivElement
  const searchInput = container.querySelector('#demo-search-input') as HTMLInputElement
  const searchResults = container.querySelector('#demo-search-results') as HTMLDivElement
  const searchCloseBtn = container.querySelector('#demo-search-close') as HTMLButtonElement

  function setDemoTheme(dark: boolean): void {
    demoDark = dark
    demoWindow.classList.toggle('demo-dark', demoDark)
    userMenuOpen = false
    aspetoOpen = false
    renderSidebar()
  }

  function closeMenus(): void {
    const hadSidebarMenus = foldersMenuOpen || userMenuOpen
    const hadDocMenu = openDocMenuId !== null
    if (!hadSidebarMenus && !hadDocMenu) return
    foldersMenuOpen = false
    userMenuOpen = false
    aspetoOpen = false
    openDocMenuId = null
    if (hadSidebarMenus) renderSidebar()
    if (hadDocMenu && activeView === 'year' && selectedYear !== null) render(false)
  }

  function resetYearViewState(): void {
    selectedDocId = null
    openDocMenuId = null
    docActionNotice = null
  }

  function resetProfileFeedback(): void {
    profileError = null
    profileNotice = null
  }

  function getSearchItems(): SearchItem[] {
    return [
      {
        id: 'action-panel',
        group: 'Ações rápidas',
        label: 'Ir para Painel',
        subtitle: 'Visão geral de vencimentos e evolução salarial',
        action: () => {
          activeView = 'panel'
          selectedYear = null
          resetYearViewState()
          resetProfileFeedback()
          closeSearch()
          render(true)
        }
      },
      {
        id: 'action-profile',
        group: 'Ações rápidas',
        label: 'Perfil',
        subtitle: 'Alterar nome e avatar exibidos na barra lateral',
        action: () => {
          activeView = 'profile'
          selectedYear = null
          resetYearViewState()
          resetProfileFeedback()
          closeSearch()
          render(true)
        }
      },
      {
        id: 'action-theme',
        group: 'Ações rápidas',
        label: 'Alternar tema',
        subtitle: demoDark ? 'Mudar para modo claro' : 'Mudar para modo escuro',
        action: () => {
          setDemoTheme(!demoDark)
          closeSearch()
        }
      },
      ...yearSummaries.map((y) => ({
        id: `year-${y.year}`,
        group: 'Pastas',
        label: String(y.year),
        subtitle: `${y.count} folhas · Líquido ${eurExact.format(y.totalNet)}`,
        action: () => {
          activeView = 'year'
          selectedYear = y.year
          resetYearViewState()
          resetProfileFeedback()
          closeSearch()
          render(true)
        }
      })),
      ...sortLatestFirst(DEMO_PAYSLIPS).map((d) => ({
        id: `doc-${d.id}`,
        group: 'Folhas',
        label: d.fileName,
        subtitle: `${MONTHS_LONG[d.month - 1] ?? d.month} ${d.year} · Líquido ${eurExact.format(d.netAmount)}`,
        action: () => {
          activeView = 'year'
          selectedYear = d.year
          resetYearViewState()
          resetProfileFeedback()
          selectedDocId = d.id
          closeSearch()
          render(true)
        }
      }))
    ]
  }

  function renderSearchResults(): void {
    const q = searchQuery.trim().toLowerCase()
    const filtered = getSearchItems().filter(
      (item) =>
        !q ||
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    )

    if (filtered.length === 0) {
      searchResults.innerHTML = `<p class="demo-search-empty">Nenhum resultado encontrado para "${searchQuery.replace(/[<>&"]/g, '')}".</p>`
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
          <p class="demo-search-group-label">${groupName}</p>
          ${list
            .map(
              (item) => `
            <button type="button" class="demo-search-item" data-search-id="${item.id}">
              <span class="demo-search-item-label">${item.label}</span>
              <span class="demo-search-item-sub">${item.subtitle}</span>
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
    foldersMenuOpen = false
    userMenuOpen = false
    aspetoOpen = false
    renderSidebar()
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
    if (!foldersMenuOpen && !userMenuOpen && !openDocMenuId) return
    const target = event.target as Node | null
    if (target && (demoSidebar.contains(target) || (target instanceof Element && target.closest('.demo-row-menu')))) return
    closeMenus()
  })

  demoWindow.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (searchOpen) {
        event.preventDefault()
        closeSearch()
      } else if (foldersMenuOpen || userMenuOpen || openDocMenuId) {
        event.preventDefault()
        closeMenus()
      }
    }
  })

  function renderSidebar(): void {
    demoSidebar.classList.toggle('is-collapsed', !sidebarOpen)
    demoSidebar.innerHTML = renderSidebarMarkup(
      yearSummaries,
      activeView,
      selectedYear,
      expandedYears,
      sidebarOpen,
      demoDark,
      foldersMenuOpen,
      userMenuOpen,
      aspetoOpen,
      demoUserName
    )

    demoSidebar.querySelector('#demo-sidebar-toggle')?.addEventListener('click', () => {
      sidebarOpen = !sidebarOpen
      foldersMenuOpen = false
      userMenuOpen = false
      aspetoOpen = false
      renderSidebar()
    })

    demoSidebar.querySelector('#demo-search-trigger')?.addEventListener('click', openSearch)

    demoSidebar.querySelector('#demo-collapsed-folders-btn')?.addEventListener('click', (event) => {
      event.stopPropagation()
      foldersMenuOpen = !foldersMenuOpen
      userMenuOpen = false
      aspetoOpen = false
      renderSidebar()
    })

    demoSidebar.querySelector('#demo-user-menu-btn')?.addEventListener('click', (event) => {
      event.stopPropagation()
      userMenuOpen = !userMenuOpen
      if (!userMenuOpen) aspetoOpen = false
      foldersMenuOpen = false
      renderSidebar()
    })

    demoSidebar.querySelector('[data-open-profile]')?.addEventListener('click', (event) => {
      event.stopPropagation()
      userMenuOpen = false
      aspetoOpen = false
      foldersMenuOpen = false
      activeView = 'profile'
      selectedYear = null
      resetYearViewState()
      resetProfileFeedback()
      render(true)
    })

    demoSidebar.querySelector('[data-toggle-aspeto]')?.addEventListener('click', (event) => {
      event.stopPropagation()
      aspetoOpen = !aspetoOpen
      renderSidebar()
    })

    demoSidebar.querySelectorAll<HTMLButtonElement>('[data-set-theme]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation()
        setDemoTheme(btn.dataset.setTheme === 'dark')
      })
    })

    demoSidebar.querySelector('#demo-sb-home-logo')?.addEventListener('click', () => {
      activeView = 'panel'
      selectedYear = null
      resetYearViewState()
      resetProfileFeedback()
      foldersMenuOpen = false
      userMenuOpen = false
      aspetoOpen = false
      render(true)
    })

    demoSidebar.querySelectorAll<HTMLButtonElement>('[data-nav-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeView = 'panel'
        selectedYear = null
        resetYearViewState()
        resetProfileFeedback()
        foldersMenuOpen = false
        userMenuOpen = false
        aspetoOpen = false
        render(true)
      })
    })

    demoSidebar.querySelectorAll<HTMLButtonElement>('[data-toggle-year]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation()
        const yr = Number(btn.dataset.toggleYear)
        if (!Number.isFinite(yr)) return
        if (expandedYears.has(yr)) {
          expandedYears.delete(yr)
        } else {
          expandedYears.add(yr)
        }
        renderSidebar()
      })
    })

    demoSidebar.querySelectorAll<HTMLButtonElement>('[data-nav-year]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const yr = Number(btn.dataset.navYear)
        if (!Number.isFinite(yr)) return
        activeView = 'year'
        selectedYear = yr
        resetYearViewState()
        resetProfileFeedback()
        foldersMenuOpen = false
        userMenuOpen = false
        aspetoOpen = false
        render(true)
      })
    })
  }

  function attachOverviewInteractions(): void {
    const tooltip = demoBody.querySelector('#demo-chart-tooltip') as HTMLDivElement | null
    const svg = demoBody.querySelector('.demo-chart-svg') as SVGSVGElement | null
    const crosshair = demoBody.querySelector('.demo-crosshair') as SVGLineElement | null
    const importBtn = demoBody.querySelector('#demo-import-btn') as HTMLButtonElement | null

    importBtn?.addEventListener('click', () => {
      showImportNotice = !showImportNotice
      render(false)
    })

    function showPoint(index: number): void {
      const point = points[index]
      if (!point || !tooltip) return
      tooltip.hidden = false
      tooltip.innerHTML = `
        <strong>${point.monthLabel}</strong>
        <span>Líquido: ${eurExact.format(point.net)}</span>
        <span>Bruto: ${eurExact.format(point.gross)}</span>`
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
      rect.addEventListener('mouseenter', () => showPoint(index))
      rect.addEventListener('focus', () => showPoint(index))
      rect.addEventListener('blur', hideTooltip)
    })

    if (svg) {
      svg.addEventListener('mouseleave', hideTooltip)
    }

    demoBody.querySelectorAll<HTMLTableRowElement>('.demo-year-row').forEach((row) => {
      const openYear = (): void => {
        const yr = Number(row.dataset.year)
        if (!Number.isFinite(yr)) return
        activeView = 'year'
        selectedYear = yr
        resetYearViewState()
        resetProfileFeedback()
        render(true)
      }
      row.addEventListener('click', openYear)
      row.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          openYear()
        }
      })
    })
  }

  function render(focusTarget = false): void {
    renderSidebar()

    if (activeView === 'panel') {
      demoBody.innerHTML = renderOverviewBody(yearSummaries, points, maxValue, showImportNotice)
      attachOverviewInteractions()
      if (focusTarget) {
        const title = demoBody.querySelector('.demo-view-title') as HTMLElement | null
        title?.focus()
      }
      return
    }

    if (activeView === 'profile') {
      demoBody.innerHTML = renderProfileBody(demoUserName, profileError, profileNotice)
      const nameInput = demoBody.querySelector('#demo-profile-name') as HTMLInputElement | null
      const saveBtn = demoBody.querySelector('#demo-profile-save') as HTMLButtonElement | null
      const avatarBtn = demoBody.querySelector('#demo-profile-avatar-btn') as HTMLButtonElement | null

      const saveProfile = (): void => {
        const nextName = (nameInput?.value ?? '').trim()
        if (!nextName) {
          profileError = 'Indique o seu nome.'
          profileNotice = null
          render(false)
          return
        }
        demoUserName = nextName
        profileError = null
        profileNotice = 'Perfil guardado — Os seus dados foram atualizados na demonstração.'
        render(false)
      }

      saveBtn?.addEventListener('click', saveProfile)
      nameInput?.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          saveProfile()
        }
      })
      avatarBtn?.addEventListener('click', () => {
        profileError = null
        profileNotice = 'Modo demonstração — na aplicação Windows pode escolher uma imagem local para o avatar.'
        render(false)
      })

      if (focusTarget) {
        const title = demoBody.querySelector('.demo-view-title') as HTMLElement | null
        title?.focus()
      }
      return
    }

    if (selectedYear === null) {
      activeView = 'panel'
      render(focusTarget)
      return
    }

    demoBody.innerHTML = renderYearDetailBody(
      selectedYear,
      selectedDocId,
      openDocMenuId,
      docActionNotice
    )
    const backBtn = demoBody.querySelector('#demo-back-btn') as HTMLButtonElement | null
    backBtn?.addEventListener('click', () => {
      activeView = 'panel'
      selectedYear = null
      resetYearViewState()
      render(true)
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
        foldersMenuOpen = false
        userMenuOpen = false
        renderSidebar()
        render(false)
      })
    })

    demoBody.querySelectorAll<HTMLButtonElement>('[data-doc-action]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation()
        const actionId = btn.dataset.docAction
        const docId = btn.dataset.docId
        const action = DOC_MENU_ACTIONS.find((a) => a.id === actionId)
        const doc = DEMO_PAYSLIPS.find((d) => d.id === docId)
        openDocMenuId = null
        if (action && doc) {
          selectedDocId = doc.id
          docActionNotice = `Modo demonstração — ação «${action.label}» (${doc.fileName}) disponível na aplicação Windows.`
        }
        render(false)
      })
    })

    if (focusTarget) {
      backBtn?.focus()
    }
  }

  render(false)
}
