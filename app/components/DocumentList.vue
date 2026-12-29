<script lang="ts">
const MONTHS_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const eurFormatter = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR'
})
</script>

<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import type { DocumentRecord } from '#shared/types'

const props = withDefaults(defineProps<{
  items: DocumentRecord[]
  emptyTitle?: string
  emptyDescription?: string
  showFolder?: boolean
  viewMode?: 'list' | 'grid'
}>(), {
  emptyTitle: 'Nenhuma folha encontrada',
  emptyDescription: 'Importe PDFs ou ajuste os filtros de pesquisa para ver documentos aqui.',
  showFolder: true,
  viewMode: 'list'
})

const emit = defineEmits<{
  select: [doc: DocumentRecord]
}>()

const {
  selectedDocId,
  openDialog,
  openExternal,
  revealInFolder
} = useVault()

const sortedItems = computed(() =>
  [...props.items].sort((a, b) =>
    (b.year - a.year) ||
    (a.month - b.month) ||
    a.fileName.localeCompare(b.fileName, 'pt-PT')
  )
)

function formatPeriod(year: number, month: number): string {
  const name = MONTHS_PT[month - 1] ?? String(month).padStart(2, '0')
  return `${name} ${year}`
}

function formatAmount(amount?: number): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return '—'
  return eurFormatter.format(amount)
}

function selectDoc(doc: DocumentRecord) {
  selectedDocId.value = doc.id
  emit('select', doc)
}

function onRowKeydown(event: KeyboardEvent, doc: DocumentRecord) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    selectDoc(doc)
  }
}

function onRowDoubleClick(doc: DocumentRecord) {
  void openExternal(doc.id)
}

function onDragStart(event: DragEvent, doc: DocumentRecord) {
  if (!event.dataTransfer) return
  event.dataTransfer.setData('application/x-doc-id', doc.id)
  event.dataTransfer.setData('text/plain', doc.fileName)
  event.dataTransfer.effectAllowed = 'move'
}

const menuItemsById = computed<Map<string, DropdownMenuItem[][]>>(() => {
  const map = new Map<string, DropdownMenuItem[][]>()
  for (const doc of props.items) {
    map.set(doc.id, [
      [
        {
          label: 'Abrir',
          icon: 'i-lucide-eye',
          onSelect: () => { void openExternal(doc.id) }
        },
        {
          label: 'Renomear',
          icon: 'i-lucide-pencil',
          onSelect: () => openDialog({ type: 'rename-doc', doc })
        },
        {
          label: 'Mover para...',
          icon: 'i-lucide-folder-sync',
          onSelect: () => openDialog({ type: 'move-doc', doc })
        },
        {
          label: 'Editar metadados',
          icon: 'i-lucide-file-pen-line',
          onSelect: () => openDialog({ type: 'edit-meta', doc })
        },
        {
          label: 'Revelar na pasta',
          icon: 'i-lucide-folder-open',
          onSelect: () => { void revealInFolder(doc.id) }
        },
        {
          label: 'Eliminar',
          icon: 'i-lucide-trash-2',
          onSelect: () => openDialog({ type: 'delete-doc', doc })
        }
      ]
    ])
  }
  return map
})
</script>

<template>
  <div v-if="items.length === 0" class="doc-empty">
    <h2 class="text-base font-semibold" style="color: var(--text-primary);">
      {{ emptyTitle }}
    </h2>
    <p class="mt-2 text-sm max-w-md" style="color: var(--text-secondary);">
      {{ emptyDescription }}
    </p>
    <div v-if="$slots.emptyActions" class="mt-6 flex flex-wrap items-center justify-center gap-2.5">
      <slot name="emptyActions" />
    </div>
  </div>

  <!-- Vista em Lista (Tabela Semântica) -->
  <div v-else-if="viewMode === 'list'" class="doc-table-wrap">
    <table class="doc-table">
      <caption class="sr-only">Lista de folhas de ordenado e documentos</caption>
      <thead>
        <tr>
          <th scope="col">Ficheiro</th>
          <th scope="col" class="col-period">Período</th>
          <th scope="col" class="col-amount text-right">Bruto</th>
          <th scope="col" class="col-amount text-right">Líquido</th>
          <th scope="col" class="col-actions text-right">
            <span class="sr-only">Ações</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="doc in sortedItems"
          :key="doc.id"
          class="doc-row"
          :class="{ 'is-selected': selectedDocId === doc.id }"
          draggable="true"
          tabindex="0"
          :aria-selected="selectedDocId === doc.id"
          @click="selectDoc(doc)"
          @dblclick="onRowDoubleClick(doc)"
          @keydown="onRowKeydown($event, doc)"
          @dragstart="onDragStart($event, doc)"
        >
          <td class="doc-name-cell">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 min-w-0">
                <span class="truncate font-medium">{{ doc.fileName }}</span>
                <span
                  v-if="doc.suggestedByLearnedRule"
                  class="learned-badge shrink-0"
                  :class="{ 'is-inverted': selectedDocId === doc.id }"
                  title="Encaminhado por regra aprendida"
                >
                  Aprendida
                </span>
              </div>
              <div class="mobile-meta tabular-nums">
                <span>{{ formatPeriod(doc.year, doc.month) }}</span>
                <template v-if="typeof doc.grossAmount === 'number'">
                  <span aria-hidden="true">·</span>
                  <span>Bruto: {{ formatAmount(doc.grossAmount) }}</span>
                </template>
                <template v-if="typeof doc.netAmount === 'number'">
                  <span aria-hidden="true">·</span>
                  <span>Líquido: {{ formatAmount(doc.netAmount) }}</span>
                </template>
              </div>
            </div>
          </td>
          <td class="col-period tabular-nums whitespace-nowrap">
            {{ formatPeriod(doc.year, doc.month) }}
          </td>
          <td class="col-amount text-right tabular-nums whitespace-nowrap">
            {{ formatAmount(doc.grossAmount) }}
          </td>
          <td class="col-amount text-right tabular-nums whitespace-nowrap">
            {{ formatAmount(doc.netAmount) }}
          </td>
          <td class="col-actions text-right" @click.stop>
            <UDropdownMenu
              :items="menuItemsById.get(doc.id)"
              :content="{ align: 'end' }"
              :ui="{ separator: 'hidden' }"
            >
              <button
                type="button"
                class="icon-btn"
                :class="{ 'is-inverted': selectedDocId === doc.id }"
                :aria-label="`Ações para ${doc.fileName}`"
              >
                ···
              </button>
            </UDropdownMenu>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- Vista em Grelha (Cartões) -->
  <div v-else class="doc-grid" role="list" aria-label="Lista de folhas de ordenado">
    <article
      v-for="doc in sortedItems"
      :key="doc.id"
      role="listitem"
      class="doc-card stagger-item"
      :class="{ 'is-selected': selectedDocId === doc.id }"
      draggable="true"
      tabindex="0"
      :aria-selected="selectedDocId === doc.id"
      @click="selectDoc(doc)"
      @dblclick="onRowDoubleClick(doc)"
      @keydown="onRowKeydown($event, doc)"
      @dragstart="onDragStart($event, doc)"
    >
      <div class="flex items-start justify-between gap-2">
        <span class="text-xs font-medium tabular-nums card-meta">
          {{ formatPeriod(doc.year, doc.month) }}
        </span>
        <div @click.stop>
          <UDropdownMenu
            :items="menuItemsById.get(doc.id)"
            :content="{ align: 'end' }"
            :ui="{ separator: 'hidden' }"
          >
            <button
              type="button"
              class="icon-btn"
              :class="{ 'is-inverted': selectedDocId === doc.id }"
              :aria-label="`Ações para ${doc.fileName}`"
            >
              ···
            </button>
          </UDropdownMenu>
        </div>
      </div>

      <h3 class="mt-2.5 text-sm font-medium leading-snug line-clamp-2" :title="doc.fileName">
        {{ doc.fileName }}
      </h3>

      <div class="mt-4 grid grid-cols-2 gap-3 tabular-nums">
        <div class="flex flex-col gap-0.5">
          <span class="text-[11px] card-meta">Bruto</span>
          <span class="text-sm font-medium">{{ formatAmount(doc.grossAmount) }}</span>
        </div>
        <div class="flex flex-col gap-0.5">
          <span class="text-[11px] card-meta">Líquido</span>
          <span class="text-sm font-semibold">{{ formatAmount(doc.netAmount) }}</span>
        </div>
      </div>

      <div v-if="doc.suggestedByLearnedRule" class="mt-3 pt-2.5 flex items-center justify-end card-footer">
        <span
          class="learned-badge shrink-0"
          :class="{ 'is-inverted': selectedDocId === doc.id }"
        >
          Aprendida
        </span>
      </div>
    </article>
  </div>
</template>

<style scoped>
.doc-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 64px 24px;
  border-radius: 10px;
  background-color: var(--bg-surface);
}

.doc-table-wrap {
  width: 100%;
  overflow-x: auto;
  border-radius: 10px;
  background-color: var(--bg-surface);
}

.doc-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.doc-table thead {
  background-color: var(--bg-surface);
  border-bottom: 1px solid var(--border-subtle);
}

.doc-table th {
  text-align: left;
  padding: 10px 12px;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
}

.doc-table th.col-amount,
.doc-table td.col-amount,
.doc-table th.col-actions,
.doc-table td.col-actions {
  text-align: right;
}

.doc-table td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}

.doc-table tbody tr:last-child td {
  border-bottom: none;
}

.doc-row {
  cursor: pointer;
  color: var(--text-primary);
  content-visibility: auto;
  contain-intrinsic-size: auto 44px;
  transition: background-color 140ms ease-out, color 140ms ease-out;
}

.doc-row:hover {
  background-color: var(--bg-hover);
}

.doc-row.is-selected {
  background-color: var(--accent-bg);
  color: var(--accent-fg);
}

.doc-row:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: -2px;
}

.doc-name-cell {
  max-width: 380px;
}

.mobile-meta {
  display: none;
  margin-top: 2px;
  font-size: 0.75rem;
  color: var(--text-secondary);
  gap: 6px;
  flex-wrap: wrap;
}

.doc-row.is-selected .mobile-meta {
  color: var(--accent-fg);
  opacity: 0.85;
}

.col-actions {
  width: 44px;
}

.learned-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 0.6875rem;
  font-weight: 500;
  background-color: var(--accent-bg);
  color: var(--accent-fg);
}

.learned-badge.is-inverted {
  background-color: var(--accent-fg);
  color: var(--accent-bg);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 6px;
  border: 1px solid transparent;
  color: var(--text-secondary);
  transition: background-color 120ms ease-out, border-color 120ms ease-out, color 120ms ease-out;
}

.icon-btn:hover {
  background-color: var(--bg-hover);
  border-color: var(--border-strong);
  color: var(--text-primary);
}

.icon-btn.is-inverted {
  color: var(--accent-fg);
}

.icon-btn.is-inverted:hover {
  background-color: transparent;
  border-color: var(--accent-fg);
  color: var(--accent-fg);
}

.icon-btn:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.doc-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 12px;
}

.doc-card {
  display: flex;
  flex-direction: column;
  padding: 14px;
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  cursor: pointer;
  content-visibility: auto;
  contain-intrinsic-size: auto 150px;
  transition: background-color 140ms ease-out, border-color 140ms ease-out;
}

.doc-card:hover {
  background-color: var(--bg-hover);
  border-color: var(--border-strong);
}

.doc-card.is-selected {
  background-color: var(--accent-bg);
  color: var(--accent-fg);
  border-color: var(--accent-bg);
}

.doc-card:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.card-meta {
  color: var(--text-secondary);
}

.doc-card.is-selected .card-meta {
  color: var(--accent-fg);
  opacity: 0.85;
}

.card-footer {
  border-top: 1px solid var(--border-subtle);
}

.doc-card.is-selected .card-footer {
  border-top-color: var(--accent-fg);
}

/* Breakpoints obrigatórios (Design System.md) */
@media (max-width: 480px) {
  .col-period,
  .col-amount {
    display: none;
  }

  .mobile-meta {
    display: flex;
  }

  .doc-table th,
  .doc-table td {
    padding: 8px 10px;
  }
}

@media (min-width: 768px) {
  .doc-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 992px) {
  .doc-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1400px) {
  .doc-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
