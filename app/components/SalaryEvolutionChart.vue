<script setup lang="ts">
import type { DocumentRecord } from '#shared/types'

const PAD = { top: 16, right: 16, bottom: 28, left: 64 }

const props = defineProps<{
  documents: DocumentRecord[]
}>()

const { t, monthsShort, formatCurrency } = useI18n()

const chartBodyRef = ref<HTMLElement | null>(null)
const containerWidth = ref(720)
let resizeObserver: ResizeObserver | null = null
let resizeRafId: number | null = null
let pendingWidth: number | null = null

function disconnectObserver() {
  if (resizeRafId !== null) {
    cancelAnimationFrame(resizeRafId)
    resizeRafId = null
  }
  pendingWidth = null
  resizeObserver?.disconnect()
  resizeObserver = null
}

function attachObserver(el: HTMLElement | null) {
  disconnectObserver()
  if (!el || typeof ResizeObserver === 'undefined') return
  const initialWidth = el.getBoundingClientRect().width
  if (initialWidth > 0) containerWidth.value = initialWidth
  resizeObserver = new ResizeObserver((entries) => {
    const width = entries[0]?.contentRect.width
    if (typeof width === 'number' && width > 0) {
      pendingWidth = width
      if (resizeRafId === null) {
        resizeRafId = requestAnimationFrame(() => {
          resizeRafId = null
          if (pendingWidth !== null) {
            containerWidth.value = pendingWidth
            pendingWidth = null
          }
        })
      }
    }
  })
  resizeObserver.observe(el)
}

watch(chartBodyRef, (el) => {
  attachObserver(el)
}, { immediate: true, flush: 'post' })

onBeforeUnmount(() => {
  disconnectObserver()
})

const svgW = computed(() => Math.max(300, Math.round(containerWidth.value)))
const svgH = computed(() =>
  containerWidth.value < 520 ? 185 : containerWidth.value >= 1000 ? 230 : 210
)
const innerW = computed(() => svgW.value - PAD.left - PAD.right)
const innerH = computed(() => svgH.value - PAD.top - PAD.bottom)

interface ChartPoint {
  key: string
  label: string
  net: number
  gross: number
  hasNet: boolean
  hasGross: boolean
}

const points = computed<ChartPoint[]>(() => {
  const shortNames = monthsShort.value
  const buckets = new Map<string, ChartPoint>()
  for (const doc of props.documents) {
    const hasNet = typeof doc.netAmount === 'number' && Number.isFinite(doc.netAmount)
    const hasGross = typeof doc.grossAmount === 'number' && Number.isFinite(doc.grossAmount)
    if (!hasNet && !hasGross) continue

    const mm = String(doc.month).padStart(2, '0')
    const key = `${doc.year}-${mm}`
    const existing = buckets.get(key) ?? {
      key,
      label: `${shortNames[doc.month - 1] ?? mm} ${String(doc.year).slice(-2)}`,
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
  y: PAD.top + innerH.value - ratio * innerH.value
})))

const hitWidth = computed(() => {
  const count = points.value.length
  if (count <= 1) return Math.max(24, Math.min(80, innerW.value))
  return Math.max(16, Math.min(44, innerW.value / (count - 1)))
})

const plottedPoints = computed(() => {
  const list = points.value
  const max = maxValue.value
  const count = list.length
  const w = innerW.value
  const h = innerH.value
  const hw = hitWidth.value
  return list.map((p, index) => {
    const x = count <= 1 ? PAD.left + w / 2 : PAD.left + (index / (count - 1)) * w
    return {
      ...p,
      x,
      yNet: PAD.top + h - (p.net / max) * h,
      yGross: PAD.top + h - (p.gross / max) * h,
      hitX: x - hw / 2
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

const labelStep = computed(() =>
  Math.max(1, Math.ceil(points.value.length / Math.max(3, Math.floor(innerW.value / 68))))
)

function pointAriaLabel(p: ChartPoint): string {
  const parts = [p.label]
  if (p.hasNet) parts.push(`${t('chart.net')}: ${formatCurrency(p.net, true)}`)
  if (p.hasGross) parts.push(`${t('chart.gross')}: ${formatCurrency(p.gross, true)}`)
  return parts.join(', ')
}

const hoveredIndex = ref<number | null>(null)
const hoveredPoint = computed(() =>
  hoveredIndex.value !== null ? points.value[hoveredIndex.value] ?? null : null
)
</script>

<template>
  <div class="chart-card">
    <div class="chart-header">
      <div>
        <h2 class="chart-title">{{ t('chart.title') }}</h2>
        <p class="chart-subtitle">{{ t('chart.subtitle') }}</p>
      </div>
      <div class="chart-legend" :aria-label="t('chart.legendAria')">
        <span class="legend-item">
          <span class="legend-line legend-net" aria-hidden="true" />
          <span>{{ t('chart.net') }}</span>
        </span>
        <span class="legend-item">
          <span class="legend-line legend-gross" aria-hidden="true" />
          <span>{{ t('chart.gross') }}</span>
        </span>
      </div>
    </div>

    <div v-if="points.length === 0" class="chart-empty">
      <p class="chart-empty-title">{{ t('chart.emptyTitle') }}</p>
      <p class="chart-empty-text">
        {{ t('chart.emptyText') }}
      </p>
    </div>

    <div v-else ref="chartBodyRef" class="chart-body">
      <div v-if="hoveredPoint" class="chart-tooltip tabular-nums">
        <span class="font-medium">{{ hoveredPoint.label }}</span>
        <span v-if="hoveredPoint.hasNet">{{ t('chart.net') }}: {{ formatCurrency(hoveredPoint.net, true) }}</span>
        <span v-if="hoveredPoint.hasGross">{{ t('chart.gross') }}: {{ formatCurrency(hoveredPoint.gross, true) }}</span>
      </div>

      <svg
        :viewBox="`0 0 ${svgW} ${svgH}`"
        class="chart-svg"
        role="img"
        :aria-label="t('chart.svgAria')"
        @mouseleave="hoveredIndex = null"
      >
        <!-- Subtle horizontal grid -->
        <g v-for="tick in yTicks" :key="tick.y">
          <line
            :x1="PAD.left"
            :x2="svgW - PAD.right"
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
            font-size="11"
            class="tabular-nums"
          >
            {{ formatCurrency(tick.value, false) }}
          </text>
        </g>

        <!-- Gross salary line (dashed) -->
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

        <!-- Net salary line (solid) -->
        <polyline
          v-if="netLine"
          :points="netLine"
          fill="none"
          stroke="var(--text-primary)"
          stroke-width="2.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- Interactive points and X-axis labels -->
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
            :y="svgH - 8"
            text-anchor="middle"
            fill="var(--text-muted)"
            font-size="11"
          >
            {{ p.label }}
          </text>
          <rect
            :x="p.hitX"
            :y="PAD.top"
            :width="hitWidth"
            :height="innerH"
            fill="transparent"
            class="chart-hit-target"
            tabindex="0"
            role="button"
            :aria-label="pointAriaLabel(p)"
            @mouseenter="hoveredIndex = i"
            @focus="hoveredIndex = i"
            @blur="hoveredIndex = null"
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
  flex-wrap: wrap;
  gap: 10px;
  max-width: calc(100% - 16px);
  padding: 4px 8px;
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  background-color: var(--bg-canvas);
  font-size: 0.75rem;
  color: var(--text-primary);
  pointer-events: none;
}

.chart-hit-target:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: -2px;
}

.chart-svg {
  width: 100%;
  height: auto;
  display: block;
}
</style>
