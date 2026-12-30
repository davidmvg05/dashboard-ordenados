<script lang="ts">
function compareByLatest<T extends { year: number; month: number; importedAt: string }>(a: T, b: T): number {
  return (b.year - a.year) || (b.month - a.month) || b.importedAt.localeCompare(a.importedAt)
}
</script>

<script setup lang="ts">
const router = useRouter()
const { t, formatCurrency } = useI18n()
const {
  documents,
  folders,
  selectFilesAndAnalyze
} = useVault()

interface YearSummaryRow {
  year: number
  folderPath: string
  count: number
  totalGross: number
  totalNet: number
  hasGross: boolean
  hasNet: boolean
}

function formatTotal(value: number, hasValue: boolean): string {
  return hasValue ? formatCurrency(value, true) : '—'
}

const yearCount = computed(() => {
  const years = new Set(documents.value.map((d) => d.year))
  return years.size
})

const latestAmounts = computed(() => {
  let latestNet: (typeof documents.value)[number] | null = null
  let latestGross: (typeof documents.value)[number] | null = null
  for (const doc of documents.value) {
    if (typeof doc.netAmount === 'number' && Number.isFinite(doc.netAmount)) {
      if (!latestNet || compareByLatest(doc, latestNet) < 0) {
        latestNet = doc
      }
    }
    if (typeof doc.grossAmount === 'number' && Number.isFinite(doc.grossAmount)) {
      if (!latestGross || compareByLatest(doc, latestGross) < 0) {
        latestGross = doc
      }
    }
  }
  return { latestNet, latestGross }
})

const latestNetFormatted = computed(() => {
  const amount = latestAmounts.value.latestNet?.netAmount
  return typeof amount === 'number' ? formatCurrency(amount, true) : '—'
})

const latestGrossFormatted = computed(() => {
  const amount = latestAmounts.value.latestGross?.grossAmount
  return typeof amount === 'number' ? formatCurrency(amount, true) : '—'
})

const yearRows = computed<YearSummaryRow[]>(() => {
  const byYear = new Map<number, YearSummaryRow>()

  for (const folder of folders.value) {
    if (folder.kind !== 'year') continue
    const year = folder.year ?? Number.parseInt(folder.name, 10)
    if (!Number.isFinite(year)) continue
    if (!byYear.has(year)) {
      byYear.set(year, {
        year,
        folderPath: folder.path,
        count: 0,
        totalGross: 0,
        totalNet: 0,
        hasGross: false,
        hasNet: false
      })
    }
  }

  for (const doc of documents.value) {
    const existing = byYear.get(doc.year) ?? {
      year: doc.year,
      folderPath: String(doc.year),
      count: 0,
      totalGross: 0,
      totalNet: 0,
      hasGross: false,
      hasNet: false
    }
    existing.count += 1
    if (typeof doc.grossAmount === 'number' && Number.isFinite(doc.grossAmount)) {
      existing.totalGross += doc.grossAmount
      existing.hasGross = true
    }
    if (typeof doc.netAmount === 'number' && Number.isFinite(doc.netAmount)) {
      existing.totalNet += doc.netAmount
      existing.hasNet = true
    }
    byYear.set(doc.year, existing)
  }

  return Array.from(byYear.values()).sort((a, b) => b.year - a.year)
})

function openYear(folderPath: string): void {
  const encoded = folderPath
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/')
  void router.push(`/folders/${encoded}`)
}
</script>

<template>
  <div class="page-shell">
    <div class="page-header">
      <h1 class="page-title">{{ t('dashboard.title') }}</h1>
      <button
        type="button"
        class="btn-primary-mono inline-flex items-center rounded-[var(--radius-control)] px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer"
        :aria-label="t('dashboard.importPdfs')"
        @click="selectFilesAndAnalyze"
      >
        {{ t('dashboard.importPdfs') }}
      </button>
    </div>

    <!-- 4 KPI summary cards (container-aware: 1 col < 380px, 2x2 default, 4 cols >= 760px) -->
    <section :aria-label="t('dashboard.summaryAria')" class="summary-grid">
      <div class="summary-card">
        <span class="summary-label">{{ t('dashboard.payslips') }}</span>
        <span class="summary-value tabular-nums">{{ documents.length }}</span>
      </div>
      <div class="summary-card">
        <span class="summary-label">{{ t('dashboard.years') }}</span>
        <span class="summary-value tabular-nums">{{ yearCount }}</span>
      </div>
      <div class="summary-card">
        <span class="summary-label">{{ t('dashboard.latestNet') }}</span>
        <span class="summary-value tabular-nums">{{ latestNetFormatted }}</span>
      </div>
      <div class="summary-card">
        <span class="summary-label">{{ t('dashboard.latestGross') }}</span>
        <span class="summary-value tabular-nums">{{ latestGrossFormatted }}</span>
      </div>
    </section>

    <!-- Full-width salary evolution chart -->
    <section :aria-label="t('dashboard.evolutionAria')">
      <SalaryEvolutionChart :documents="documents" />
    </section>

    <!-- Yearly summary table -->
    <section :aria-label="t('dashboard.yearlySummaryAria')">
      <div v-if="yearRows.length === 0" class="years-empty">
        <h2 class="text-base font-semibold" style="color: var(--text-primary);">
          {{ t('dashboard.emptyTitle') }}
        </h2>
        <p class="mt-2 text-sm max-w-md" style="color: var(--text-secondary);">
          {{ t('dashboard.emptyDesc') }}
        </p>
        <div class="mt-6">
          <button
            type="button"
            class="btn-primary"
            @click="selectFilesAndAnalyze"
          >
            {{ t('dashboard.emptyCta') }}
          </button>
        </div>
      </div>

      <div v-else class="years-table-wrap">
        <table class="years-table">
          <caption class="sr-only">{{ t('dashboard.caption') }}</caption>
          <thead>
            <tr>
              <th scope="col">{{ t('dashboard.year') }}</th>
              <th scope="col">{{ t('dashboard.payslips') }}</th>
              <th scope="col" class="col-gross text-right">{{ t('dashboard.totalGross') }}</th>
              <th scope="col" class="text-right">{{ t('dashboard.totalNet') }}</th>
              <th scope="col" class="col-chevron text-right">
                <span class="sr-only">{{ t('dashboard.open') }}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in yearRows"
              :key="row.year"
              class="year-row"
              tabindex="0"
              role="link"
              :aria-label="t('dashboard.openYearAria', { year: row.year })"
              @click="openYear(row.folderPath)"
              @keydown.enter.prevent="openYear(row.folderPath)"
              @keydown.space.prevent="openYear(row.folderPath)"
            >
              <td class="font-semibold tabular-nums whitespace-nowrap">{{ row.year }}</td>
              <td class="tabular-nums whitespace-nowrap">{{ row.count }}</td>
              <td class="col-gross text-right tabular-nums whitespace-nowrap">
                {{ formatTotal(row.totalGross, row.hasGross) }}
              </td>
              <td class="text-right font-medium tabular-nums whitespace-nowrap">
                {{ formatTotal(row.totalNet, row.hasNet) }}
              </td>
              <td class="col-chevron text-right">
                <UIcon
                  name="i-lucide-chevron-right"
                  class="size-4 inline-block chevron-icon"
                  aria-hidden="true"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-shell {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.summary-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding: 18px 20px;
  border-radius: 10px;
  background-color: var(--bg-surface);
  color: var(--text-primary);
}

.summary-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.summary-value {
  font-size: clamp(1.125rem, 2.2cqi, 1.5rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.years-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 48px 24px;
  border-radius: 10px;
  background-color: var(--bg-surface);
}

.years-table-wrap {
  width: 100%;
  overflow-x: auto;
  border-radius: 10px;
  background-color: var(--bg-surface);
}

.years-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.years-table thead {
  background-color: var(--bg-surface);
  border-bottom: 1px solid var(--border-subtle);
}

.years-table th {
  text-align: left;
  padding: 10px 14px;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
}

.years-table th.text-right,
.years-table td.text-right {
  text-align: right;
}

.years-table td {
  padding: 12px 14px;
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}

.years-table tbody tr:last-child td {
  border-bottom: none;
}

.year-row {
  cursor: pointer;
  color: var(--text-primary);
  transition: background-color 140ms ease-out;
}

.year-row:hover {
  background-color: var(--bg-hover);
}

.year-row:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: -2px;
}

.col-chevron {
  width: 40px;
}

.chevron-icon {
  color: var(--text-muted);
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 9px 16px;
  font-size: 0.8125rem;
  font-weight: 500;
  border-radius: 6px;
  background-color: var(--accent-bg);
  color: var(--accent-fg);
  cursor: pointer;
}

.btn-primary:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

@container app-main (max-width: 379px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }
}

@container app-main (min-width: 760px) {
  .summary-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
  }
}

@container app-main (max-width: 500px) {
  .col-gross {
    display: none;
  }
}

@media (max-width: 576px) {
  .page-shell {
    gap: 14px;
  }

  .summary-card {
    padding: 14px 16px;
  }

  .col-gross {
    display: none;
  }
}

@media (max-width: 480px) {
  .years-table th,
  .years-table td {
    padding: 10px;
  }
}

@media (max-height: 680px) {
  .page-shell {
    gap: 14px;
  }

  .summary-card {
    padding: 12px 16px;
    gap: 4px;
  }
}
</style>
