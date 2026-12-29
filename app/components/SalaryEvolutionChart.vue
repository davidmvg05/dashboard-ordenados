<script lang="ts">
const MONTHS_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
]

const eurFormatter = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0
})

const eurExact = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR'
})

const SVG_W = 920
const SVG_H = 220
const PAD = { top: 16, right: 16, bottom: 28, left: 54 }
const INNER_W = SVG_W - PAD.left - PAD.right
const INNER_H = SVG_H - PAD.top - PAD.bottom
</script>

<script setup lang="ts">
import type { DocumentRecord } from '#shared/types'

const props = defineProps<{
  documents: DocumentRecord[]
}>()

interface ChartPoint {
  key: string
  label: string
  net: number
  gross: number
  hasNet: boolean
  hasGross: boolean
}

const points = computed<ChartPoint[]>(() => {
  const buckets = new Map<string, ChartPoint>()
  for (const doc of props.documents) {
    const hasNet = typeof doc.netAmount === 'number' && Number.isFinite(doc.netAmount)
    const hasGross = typeof doc.grossAmount === 'number' && Number.isFinite(doc.grossAmount)
    if (!hasNet && !hasGross) continue

    const mm = String(doc.month).padStart(2, '0')
    const key = `${doc.year}-${mm}`
    const existing = buckets.get(key) ?? {
      key,
      label: `${MONTHS_SHORT[doc.month - 1] ?? mm} ${String(doc.year).slice(-2)}`,
      net: 0,
      gross: 0,
      hasNet: false,
      hasGross: false
    }
    if (hasNet) {
      existing.net += doc.netAmount!
      existing.hasNet = true
    }
    if (hasGross) {
      existing.gross += doc.grossAmount!
      existing.hasGross = true
    }
    buckets.set(key, existing)
  }
  return Array.from(buckets.values()).sort((a, b) => a.key.localeCompare(b.key))
})

const maxValue = computed(() => {
  let max = 0
  for (const p of points.value) {
    if (p.net > max) max = p.net
    if (p.gross > max) max = p.gross
  }
  return max > 0 ? Math.ceil(max * 1.15) : 1000
})

const yTicks = computed(() => [0, 0.5, 1].map((ratio) => ({
  value: maxValue.value * ratio,
  y: PAD.top + INNER_H - ratio * INNER_H
})))

const plottedPoints = computed(() => {
  const list = points.value
  const max = maxValue.value
  const count = list.length
  return list.map((p, index) => {
    const x = count <= 1 ? PAD.left + INNER_W / 2 : PAD.left + (index / (count - 1)) * INNER_W
    return {
      ...p,
      x,
      yNet: PAD.top + INNER_H - (p.net / max) * INNER_H,
      yGross: PAD.top + INNER_H - (p.gross / max) * INNER_H,
      hitX: x - 18
    }
  })
})

const netLine = computed(() =>
  plottedPoints.value
    .filter((p) => p.hasNet)
    .map((p) => `${p.x},${p.yNet}`)
    .join(' ')
)

const grossLine = computed(() =>
  plottedPoints.value
    .filter((p) => p.hasGross)
    .map((p) => `${p.x},${p.yGross}`)
    .join(' ')
)

const labelStep = computed(() => Math.max(1, Math.ceil(points.value.length / 12)))

const hoveredIndex = ref<number | null>(null)
const hoveredPoint = computed(() =>
  hoveredIndex.value !== null ? points.value[hoveredIndex.value] ?? null : null
)
</script>

<template>
  <div class="chart-card">
    <div class="chart-header">
      <div>
        <h2 class="chart-title">Evolução do ordenado</h2>
        <p class="chart-subtitle">Soma mensal dos valores lidos nos PDFs importados.</p>
      </div>
      <div class="chart-legend" aria-label="Legenda do gráfico">
        <span class="legend-item">
          <span class="legend-line legend-net" aria-hidden="true" />
          <span>Líquido</span>
        </span>
        <span class="legend-item">
          <span class="legend-line legend-gross" aria-hidden="true" />
          <span>Bruto</span>
        </span>
      </div>
    </div>

    <div v-if="points.length === 0" class="chart-empty">
      <p class="chart-empty-title">Sem valores salariais registados</p>
      <p class="chart-empty-text">
        Ao importar recibos em PDF, os valores líquido e bruto serão somados aqui por mês.
      </p>
    </div>

    <div v-else class="chart-body">
      <div v-if="hoveredPoint" class="chart-tooltip tabular-nums">
        <span class="font-medium">{{ hoveredPoint.label }}</span>
        <span v-if="hoveredPoint.hasNet">Líquido: {{ eurExact.format(hoveredPoint.net) }}</span>
        <span v-if="hoveredPoint.hasGross">Bruto: {{ eurExact.format(hoveredPoint.gross) }}</span>
      </div>

      <svg
        :viewBox="`0 0 ${SVG_W} ${SVG_H}`"
        class="chart-svg"
        role="img"
        aria-label="Gráfico de evolução mensal do salário líquido e bruto"
        @mouseleave="hoveredIndex = null"
      >
        <!-- Grelha horizontal discreta -->
        <g v-for="tick in yTicks" :key="tick.y">
          <line
            :x1="PAD.left"
            :x2="SVG_W - PAD.right"
            :y1="tick.y"
            :y2="tick.y"
            stroke="var(--border-subtle)"
            stroke-width="1"
          />
          <text
            :x="PAD.left - 8"
            :y="tick.y + 4"
            text-anchor="end"
            fill="var(--text-muted)"
            font-size="10"
            class="tabular-nums"
          >
            {{ eurFormatter.format(tick.value) }}
          </text>
        </g>

        <!-- Linha Salário Bruto (tracejada) -->
        <polyline
          v-if="grossLine"
          :points="grossLine"
          fill="none"
          stroke="var(--text-secondary)"
          stroke-width="2"
          stroke-dasharray="5 4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- Linha Salário Líquido (sólida) -->
        <polyline
          v-if="netLine"
          :points="netLine"
          fill="none"
          stroke="var(--text-primary)"
          stroke-width="2.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- Pontos interativos e rótulos do eixo X -->
        <g v-for="(p, i) in plottedPoints" :key="p.key">
          <circle
            v-if="p.hasGross"
            :cx="p.x"
            :cy="p.yGross"
            :r="hoveredIndex === i ? 4.5 : 3"
            fill="var(--bg-canvas)"
            stroke="var(--text-secondary)"
            stroke-width="2"
          />
          <circle
            v-if="p.hasNet"
            :cx="p.x"
            :cy="p.yNet"
            :r="hoveredIndex === i ? 5 : 3.25"
            fill="var(--text-primary)"
          />
          <text
            v-if="i % labelStep === 0 || (i === plottedPoints.length - 1 && (plottedPoints.length - 1) % labelStep >= Math.ceil(labelStep / 2))"
            :x="p.x"
            :y="SVG_H - 8"
            text-anchor="middle"
            fill="var(--text-muted)"
            font-size="10"
          >
            {{ p.label }}
          </text>
          <rect
            :x="p.hitX"
            :y="PAD.top"
            width="36"
            :height="INNER_H"
            fill="transparent"
            @mouseenter="hoveredIndex = i"
          />
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.chart-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
  min-height: 200px;
  padding: 18px 20px;
  border-radius: 10px;
  background-color: var(--bg-surface);
}

.chart-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.chart-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
}

.chart-subtitle {
  margin-top: 2px;
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.chart-legend {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.legend-line {
  width: 16px;
  height: 0;
}

.legend-net {
  border-top: 2px solid var(--text-primary);
}

.legend-gross {
  border-top: 2px dashed var(--text-secondary);
}

.chart-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 28px 16px;
}

.chart-empty-title {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-primary);
}

.chart-empty-text {
  margin-top: 4px;
  max-width: 280px;
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.chart-body {
  position: relative;
  margin-top: 12px;
}

.chart-tooltip {
  position: absolute;
  top: 0;
  right: 8px;
  display: flex;
  gap: 10px;
  padding: 4px 8px;
  border-radius: 6px;
  background-color: var(--bg-canvas);
  font-size: 0.75rem;
  color: var(--text-primary);
  pointer-events: none;
}

.chart-svg {
  width: 100%;
  height: auto;
  display: block;
}
</style>
