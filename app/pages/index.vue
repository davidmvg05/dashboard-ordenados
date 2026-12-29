<script setup lang="ts">
const {
  documents,
  selectFilesAndAnalyze
} = useVault()

const filterQuery = ref('')
const viewMode = ref<'list' | 'grid'>('list')

const eurFormatter = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR'
})

const filteredDocuments = computed(() => {
  const q = filterQuery.value.trim().toLocaleLowerCase('pt-PT')
  if (!q) return documents.value
  return documents.value.filter((doc) => {
    const haystack = [
      doc.fileName,
      doc.docType,
      String(doc.year),
      String(doc.month).padStart(2, '0'),
      doc.folderPath,
      doc.entity ?? ''
    ].join(' ').toLocaleLowerCase('pt-PT')
    return haystack.includes(q)
  })
})

const yearCount = computed(() => {
  const years = new Set(documents.value.map((d) => d.year))
  return years.size
})

function compareByLatest<T extends { year: number; month: number; importedAt: string }>(a: T, b: T): number {
  return (b.year - a.year) || (b.month - a.month) || b.importedAt.localeCompare(a.importedAt)
}

const latestNetFormatted = computed(() => {
  const latest = documents.value
    .filter((d) => typeof d.netAmount === 'number' && Number.isFinite(d.netAmount))
    .sort(compareByLatest)[0]
  if (!latest || typeof latest.netAmount !== 'number') return '—'
  return eurFormatter.format(latest.netAmount)
})

const latestGrossFormatted = computed(() => {
  const latest = documents.value
    .filter((d) => typeof d.grossAmount === 'number' && Number.isFinite(d.grossAmount))
    .sort(compareByLatest)[0]
  if (!latest || typeof latest.grossAmount !== 'number') return '—'
  return eurFormatter.format(latest.grossAmount)
})
</script>

<template>
  <div class="page-shell">
    <div class="page-header">
      <h1 class="page-title">Painel</h1>
      <button
        type="button"
        class="btn-primary-mono inline-flex items-center rounded-[var(--radius-control)] px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer"
        aria-label="Importar PDFs"
        @click="selectFilesAndAnalyze"
      >
        Importar PDFs
      </button>
    </div>

    <!-- Resumo (4 cartões 2x2 à esquerda) + Gráfico de evolução (à direita) -->
    <section aria-label="Resumo e evolução salarial" class="overview-grid">
      <div class="summary-grid">
        <div class="summary-card">
          <span class="summary-label">Vencimentos</span>
          <span class="summary-value tabular-nums">{{ documents.length }}</span>
        </div>
        <div class="summary-card">
          <span class="summary-label">Anos</span>
          <span class="summary-value tabular-nums">{{ yearCount }}</span>
        </div>
        <div class="summary-card">
          <span class="summary-label">Último líquido</span>
          <span class="summary-value tabular-nums">{{ latestNetFormatted }}</span>
        </div>
        <div class="summary-card">
          <span class="summary-label">Último bruto</span>
          <span class="summary-value tabular-nums">{{ latestGrossFormatted }}</span>
        </div>
      </div>

      <SalaryEvolutionChart :documents="documents" />
    </section>

    <!-- Barra de filtro (com lupa) e alternador Lista/Grelha -->
    <div class="toolbar-row">
      <div class="search-field-wrap">
        <label for="index-filter" class="sr-only">Filtrar por nome, tipo ou ano</label>
        <UIcon
          name="i-lucide-search"
          class="size-4 search-icon"
          aria-hidden="true"
        />
        <input
          id="index-filter"
          v-model="filterQuery"
          type="search"
          placeholder="Filtrar por nome, tipo ou ano…"
          class="filter-input"
        >
      </div>

      <div class="view-toggle" role="group" aria-label="Modo de visualização">
        <button
          type="button"
          class="toggle-btn"
          :class="{ 'is-active': viewMode === 'list' }"
          :aria-pressed="viewMode === 'list'"
          @click="viewMode = 'list'"
        >
          Lista
        </button>
        <button
          type="button"
          class="toggle-btn"
          :class="{ 'is-active': viewMode === 'grid' }"
          :aria-pressed="viewMode === 'grid'"
          @click="viewMode = 'grid'"
        >
          Grelha
        </button>
      </div>
    </div>

    <section aria-label="Documentos">
      <DocumentList
        :items="filteredDocuments"
        :view-mode="viewMode"
        :empty-title="filterQuery ? 'Sem resultados para o filtro' : 'Ainda não tem folhas importadas'"
        :empty-description="filterQuery
          ? 'Tente outro termo de pesquisa ou limpe o filtro.'
          : 'Importe os seus recibos em PDF para começar.'"
      >
        <template #emptyActions>
          <button
            v-if="!filterQuery"
            type="button"
            class="btn-primary"
            @click="selectFilesAndAnalyze"
          >
            Importar PDF
          </button>
          <button
            v-else
            type="button"
            class="btn-secondary"
            @click="filterQuery = ''"
          >
            Limpar filtro
          </button>
        </template>
      </DocumentList>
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

.overview-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
  align-items: stretch;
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
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.toolbar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.search-field-wrap {
  position: relative;
  flex: 1;
  min-width: 220px;
  max-width: 420px;
}

.search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.filter-input {
  width: 100%;
  padding: 9px 14px 9px 36px;
  font-size: 0.875rem;
  border-radius: 6px;
  border: 1px solid transparent;
  background-color: var(--bg-surface);
  color: var(--text-primary);
}

.filter-input::placeholder {
  color: var(--text-muted);
}

.filter-input:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 1px;
  background-color: var(--bg-canvas);
}

.view-toggle {
  display: inline-flex;
  padding: 3px;
  gap: 2px;
  border-radius: 8px;
  background-color: var(--bg-surface);
}

.toggle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  font-size: 0.8125rem;
  font-weight: 500;
  border-radius: 6px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: background-color 120ms ease-out, color 120ms ease-out;
}

.toggle-btn:hover {
  color: var(--text-primary);
}

.toggle-btn.is-active {
  background-color: var(--accent-bg);
  color: var(--accent-fg);
}

.toggle-btn:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 9px 16px;
  font-size: 0.8125rem;
  font-weight: 500;
  border-radius: 6px;
  text-decoration: none;
  cursor: pointer;
}

.btn-primary {
  background-color: var(--accent-bg);
  color: var(--accent-fg);
}

.btn-secondary {
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  border: 1px solid var(--border-subtle);
}

.btn-secondary:hover {
  background-color: var(--bg-hover);
  border-color: var(--border-strong);
}

.btn-primary:focus-visible,
.btn-secondary:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

@media (min-width: 992px) {
  .overview-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
}
</style>
