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
  const map = new Map<number, YearSummary>()
  for (const doc of docs) {
    const current = map.get(doc.year) ?? {
      year: doc.year,
      count: 0,
      totalGross: 0,
      totalNet: 0
    }
    current.count += 1
    current.totalGross += doc.grossAmount
    current.totalNet += doc.netAmount
    map.set(doc.year, current)
  }
  return Array.from(map.values()).sort((a, b) => b.year - a.year)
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

const SUN_ICON = `<svg class="icon-svg icon-sun" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`
const MOON_ICON = `<svg class="icon-svg icon-moon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`
const CHEVRON_RIGHT = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`
const ARROW_LEFT = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`
const FILE_ICON = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>`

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

function renderOverviewBody(
  yearSummaries: YearSummary[],
  points: PlottedPoint[],
  maxValue: number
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
        <td class="demo-col-chevron text-right">${CHEVRON_RIGHT}</td>
      </tr>`
    )
    .join('')

  return `
    <div class="demo-view-header">
      <div>
        <h3 class="demo-view-title">Painel</h3>
      </div>
      <span class="demo-badge-muted">Dados fictícios · 2024–2026</span>
    </div>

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
          <p class="demo-chart-subtitle">Passe o cursor ou navegue com Tab pelos pontos para ver o detalhe mensal.</p>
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

function renderYearDetailBody(year: number): string {
  const docs = DEMO_PAYSLIPS.filter((d) => d.year === year).sort((a, b) => b.month - a.month)
  const totalGross = docs.reduce((sum, d) => sum + d.grossAmount, 0)
  const totalNet = docs.reduce((sum, d) => sum + d.netAmount, 0)

  const rowsMarkup = docs
    .map((d) => {
      const monthName = MONTHS_LONG[d.month - 1] ?? String(d.month)
      return `
      <tr>
        <td class="demo-td-month">${monthName}${d.note ? `<span class="demo-doc-note">${d.note}</span>` : ''}</td>
        <td class="demo-col-file">
          <span class="demo-file-name">${FILE_ICON}<span>${d.fileName}</span></span>
        </td>
        <td class="demo-col-gross text-right tabular-nums">${eurExact.format(d.grossAmount)}</td>
        <td class="demo-td-net text-right tabular-nums">${eurExact.format(d.netAmount)}</td>
      </tr>`
    })
    .join('')

  return `
    <div class="demo-view-header">
      <div class="demo-detail-title-group">
        <button type="button" class="demo-back-btn" id="demo-back-btn">
          ${ARROW_LEFT}
          <span>Voltar ao Painel</span>
        </button>
        <h3 class="demo-view-title tabular-nums">Recibos de ${year}</h3>
      </div>
      <span class="demo-badge-muted tabular-nums">${docs.length} recibos · Líquido ${eurExact.format(totalNet)}</span>
    </div>

    <div class="demo-kpi-grid demo-kpi-grid-detail">
      <div class="demo-kpi-card">
        <span class="demo-kpi-label">Recibos em ${year}</span>
        <span class="demo-kpi-value tabular-nums">${docs.length}</span>
      </div>
      <div class="demo-kpi-card">
        <span class="demo-kpi-label">Total Bruto</span>
        <span class="demo-kpi-value tabular-nums">${eurExact.format(totalGross)}</span>
      </div>
      <div class="demo-kpi-card">
        <span class="demo-kpi-label">Total Líquido</span>
        <span class="demo-kpi-value tabular-nums">${eurExact.format(totalNet)}</span>
      </div>
    </div>

    <div class="demo-table-wrap">
      <table class="demo-table">
        <caption class="sr-only">Recibos fictícios do ano ${year}</caption>
        <thead>
          <tr>
            <th scope="col">Mês</th>
            <th scope="col" class="demo-col-file">Ficheiro</th>
            <th scope="col" class="demo-col-gross text-right">Bruto</th>
            <th scope="col" class="text-right">Líquido</th>
          </tr>
        </thead>
        <tbody>
          ${rowsMarkup}
        </tbody>
      </table>
    </div>`
}

export function initDemo(containerId: string): void {
  const container = document.getElementById(containerId)
  if (!container) return

  const yearSummaries = summarizeByYear(DEMO_PAYSLIPS)
  const { points, maxValue } = buildPlottedPoints(DEMO_PAYSLIPS)

  let selectedYear: number | null = null
  let demoDark = document.documentElement.classList.contains('dark')

  container.innerHTML = `
    <div class="demo-window${demoDark ? ' demo-dark' : ''}" id="demo-window">
      <div class="demo-titlebar">
        <div class="demo-titlebar-left">
          <span class="demo-window-dots" aria-hidden="true"><span></span><span></span><span></span></span>
          <span class="demo-titlebar-brand">ORDENADOS</span>
        </div>
        <button
          type="button"
          class="demo-theme-btn"
          id="demo-theme-toggle"
          aria-pressed="${demoDark}"
          aria-label="${demoDark ? 'Ativar modo claro na demo' : 'Ativar modo escuro na demo'}"
        >
          ${SUN_ICON}
          ${MOON_ICON}
          <span class="demo-theme-label">${demoDark ? 'Claro' : 'Escuro'}</span>
        </button>
      </div>
      <div class="demo-body" id="demo-body"></div>
    </div>`

  const demoWindow = container.querySelector('#demo-window') as HTMLDivElement
  const demoBody = container.querySelector('#demo-body') as HTMLDivElement
  const demoThemeBtn = container.querySelector('#demo-theme-toggle') as HTMLButtonElement
  const demoThemeLabel = demoThemeBtn.querySelector('.demo-theme-label') as HTMLSpanElement

  function syncDemoThemeButton(): void {
    demoWindow.classList.toggle('demo-dark', demoDark)
    demoThemeBtn.setAttribute('aria-pressed', String(demoDark))
    demoThemeBtn.setAttribute(
      'aria-label',
      demoDark ? 'Ativar modo claro na demo' : 'Ativar modo escuro na demo'
    )
    demoThemeLabel.textContent = demoDark ? 'Claro' : 'Escuro'
  }

  demoThemeBtn.addEventListener('click', () => {
    demoDark = !demoDark
    syncDemoThemeButton()
  })

  function attachOverviewInteractions(): void {
    const tooltip = demoBody.querySelector('#demo-chart-tooltip') as HTMLDivElement | null
    const svg = demoBody.querySelector('.demo-chart-svg') as SVGSVGElement | null
    const crosshair = demoBody.querySelector('.demo-crosshair') as SVGLineElement | null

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
        selectedYear = yr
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
    if (selectedYear === null) {
      demoBody.innerHTML = renderOverviewBody(yearSummaries, points, maxValue)
      attachOverviewInteractions()
      if (focusTarget) {
        const title = demoBody.querySelector('.demo-view-title') as HTMLElement | null
        title?.focus()
      }
      return
    }

    demoBody.innerHTML = renderYearDetailBody(selectedYear)
    const backBtn = demoBody.querySelector('#demo-back-btn') as HTMLButtonElement | null
    backBtn?.addEventListener('click', () => {
      selectedYear = null
      render(true)
    })
    if (focusTarget) {
      backBtn?.focus()
    }
  }

  render(false)
}
