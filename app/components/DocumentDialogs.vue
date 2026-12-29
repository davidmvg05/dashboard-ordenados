<script setup lang="ts">
import type { DocumentType } from '#shared/types'

const MONTHS_PT = [
  { value: 1, label: '01 - Janeiro' },
  { value: 2, label: '02 - Fevereiro' },
  { value: 3, label: '03 - Março' },
  { value: 4, label: '04 - Abril' },
  { value: 5, label: '05 - Maio' },
  { value: 6, label: '06 - Junho' },
  { value: 7, label: '07 - Julho' },
  { value: 8, label: '08 - Agosto' },
  { value: 9, label: '09 - Setembro' },
  { value: 10, label: '10 - Outubro' },
  { value: 11, label: '11 - Novembro' },
  { value: 12, label: '12 - Dezembro' }
]

const DOC_TYPES: DocumentType[] = [
  'Ordenado',
  'Subsídio de Férias',
  'Subsídio de Natal',
  'Outro'
]

const {
  activeDialog,
  flatFolders,
  closeDialog,
  renameDoc,
  moveDoc,
  updateDocMeta,
  deleteDoc,
  createFolder,
  renameFolder,
  deleteFolder
} = useVault()

const isOpen = computed({
  get: () => activeDialog.value !== null,
  set: (val: boolean) => {
    if (!val) closeDialog()
  }
})

const submitting = ref(false)
const formError = ref<string | null>(null)

const renameValue = ref('')
const moveTarget = ref('')
const learnRule = ref(true)
const folderNameValue = ref('')

const metaYear = ref(new Date().getFullYear())
const metaMonth = ref(new Date().getMonth() + 1)
const metaDocType = ref<DocumentType>('Ordenado')
const metaGrossAmount = ref<string>('')
const metaNetAmount = ref<string>('')
const metaEntity = ref('')
const metaNotes = ref('')

watch(
  () => activeDialog.value,
  (dlg) => {
    formError.value = null
    submitting.value = false
    if (!dlg) return

    if (dlg.type === 'rename-doc') {
      renameValue.value = dlg.doc.fileName
    } else if (dlg.type === 'move-doc') {
      moveTarget.value = dlg.doc.folderPath
      learnRule.value = true
    } else if (dlg.type === 'edit-meta') {
      metaYear.value = dlg.doc.year
      metaMonth.value = dlg.doc.month
      metaDocType.value = dlg.doc.docType
      metaGrossAmount.value = typeof dlg.doc.grossAmount === 'number' ? String(dlg.doc.grossAmount) : ''
      metaNetAmount.value = typeof dlg.doc.netAmount === 'number' ? String(dlg.doc.netAmount) : ''
      metaEntity.value = dlg.doc.entity ?? ''
      metaNotes.value = dlg.doc.notes ?? ''
    } else if (dlg.type === 'create-folder') {
      folderNameValue.value = dlg.parentPath ? `${dlg.parentPath}/` : ''
    } else if (dlg.type === 'rename-folder') {
      folderNameValue.value = dlg.folder.name
    }
  }
)

const dialogTitle = computed(() => {
  switch (activeDialog.value?.type) {
    case 'rename-doc': return 'Renomear ficheiro'
    case 'move-doc': return 'Mover para pasta'
    case 'edit-meta': return 'Editar metadados'
    case 'delete-doc': return 'Eliminar ficheiro'
    case 'create-folder': return 'Criar nova pasta'
    case 'rename-folder': return 'Renomear pasta'
    case 'delete-folder': return 'Eliminar pasta'
    default: return ''
  }
})

const isDestructive = computed(
  () => activeDialog.value?.type === 'delete-doc' || activeDialog.value?.type === 'delete-folder'
)

async function handleSubmit() {
  const dlg = activeDialog.value
  if (!dlg) return

  submitting.value = true
  formError.value = null

  try {
    if (dlg.type === 'rename-doc') {
      const trimmed = renameValue.value.trim()
      if (!trimmed) {
        formError.value = 'Introduza um nome válido.'
        return
      }
      const res = await renameDoc(dlg.doc.id, trimmed)
      if (!res) return
    } else if (dlg.type === 'move-doc') {
      const target = moveTarget.value.trim()
      if (!target) {
        formError.value = 'Indique a pasta de destino.'
        return
      }
      const res = await moveDoc(dlg.doc.id, target, learnRule.value)
      if (!res) return
    } else if (dlg.type === 'edit-meta') {
      const parsedGross = metaGrossAmount.value.trim()
        ? Number(metaGrossAmount.value.replace(',', '.'))
        : null
      if (parsedGross !== null && !Number.isFinite(parsedGross)) {
        formError.value = 'Valor bruto inválido.'
        return
      }
      const parsedAmount = metaNetAmount.value.trim()
        ? Number(metaNetAmount.value.replace(',', '.'))
        : null
      if (parsedAmount !== null && !Number.isFinite(parsedAmount)) {
        formError.value = 'Valor líquido inválido.'
        return
      }
      const res = await updateDocMeta(dlg.doc.id, {
        year: Number(metaYear.value),
        month: Number(metaMonth.value),
        docType: metaDocType.value,
        grossAmount: parsedGross,
        netAmount: parsedAmount,
        entity: metaEntity.value.trim() || null,
        notes: metaNotes.value.trim() || null
      })
      if (!res) return
    } else if (dlg.type === 'delete-doc') {
      const ok = await deleteDoc(dlg.doc.id)
      if (!ok) return
    } else if (dlg.type === 'create-folder') {
      const path = folderNameValue.value.trim()
      if (!path) {
        formError.value = 'Indique o nome da pasta.'
        return
      }
      const ok = await createFolder(path)
      if (!ok) return
    } else if (dlg.type === 'rename-folder') {
      const name = folderNameValue.value.trim()
      if (!name) {
        formError.value = 'Indique o novo nome da pasta.'
        return
      }
      const ok = await renameFolder(dlg.folder.path, name)
      if (!ok) return
    } else if (dlg.type === 'delete-folder') {
      const ok = await deleteFolder(dlg.folder.path)
      if (!ok) return
    }

    closeDialog()
  } catch (err) {
    formError.value = err instanceof Error ? err.message : 'Operação falhou. Tente novamente.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="isOpen"
    :title="dialogTitle"
    :ui="{ content: 'max-w-md' }"
  >
    <template #body>
      <form id="document-dialog-form" class="space-y-4" @submit.prevent="handleSubmit">
        <div v-if="formError" role="alert" class="dialog-alert">
          <UIcon name="i-lucide-triangle-alert" class="size-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span class="text-xs">{{ formError }}</span>
        </div>

        <!-- Renomear ficheiro -->
        <div v-if="activeDialog?.type === 'rename-doc'">
          <label for="dlg-rename" class="field-label">Novo nome do ficheiro PDF</label>
          <input
            id="dlg-rename"
            v-model="renameValue"
            type="text"
            class="field-input"
            autofocus
          >
        </div>

        <!-- Mover ficheiro -->
        <template v-else-if="activeDialog?.type === 'move-doc'">
          <div>
            <label for="dlg-move" class="field-label">Pasta de destino (existente ou nova)</label>
            <input
              id="dlg-move"
              v-model="moveTarget"
              type="text"
              list="move-folder-list"
              placeholder="Ex.: 2025/04-Abril ou Despesas Médicas"
              class="field-input"
              autofocus
            >
            <datalist id="move-folder-list">
              <option v-for="folder in flatFolders" :key="folder.path" :value="folder.path" />
            </datalist>
          </div>

          <label class="flex items-start gap-2.5 cursor-pointer text-xs" style="color: var(--text-primary);">
            <input
              v-model="learnRule"
              type="checkbox"
              class="native-checkbox mt-0.5"
            >
            <span>
              <strong>Aprender esta regra para futuros ficheiros semelhantes</strong><br>
              <span style="color: var(--text-secondary);">
                Da próxima vez que importar um recibo idêntico, a aplicação sugere esta pasta automaticamente.
              </span>
            </span>
          </label>
        </template>

        <!-- Editar metadados -->
        <template v-else-if="activeDialog?.type === 'edit-meta'">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="dlg-meta-year" class="field-label">Ano</label>
              <input
                id="dlg-meta-year"
                v-model.number="metaYear"
                type="number"
                min="1990"
                max="2100"
                class="field-input tabular-nums"
              >
            </div>
            <div>
              <label for="dlg-meta-month" class="field-label">Mês</label>
              <select
                id="dlg-meta-month"
                v-model.number="metaMonth"
                class="field-input tabular-nums"
              >
                <option v-for="m in MONTHS_PT" :key="m.value" :value="m.value">
                  {{ m.label }}
                </option>
              </select>
            </div>
          </div>

          <div>
            <label for="dlg-meta-type" class="field-label">Tipo de documento</label>
            <select id="dlg-meta-type" v-model="metaDocType" class="field-input">
              <option v-for="t in DOC_TYPES" :key="t" :value="t">{{ t }}</option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="dlg-meta-gross" class="field-label">Valor bruto (EUR)</label>
              <input
                id="dlg-meta-gross"
                v-model="metaGrossAmount"
                type="text"
                inputmode="decimal"
                placeholder="Ex.: 1650,00"
                class="field-input tabular-nums"
              >
            </div>
            <div>
              <label for="dlg-meta-amount" class="field-label">Valor líquido (EUR)</label>
              <input
                id="dlg-meta-amount"
                v-model="metaNetAmount"
                type="text"
                inputmode="decimal"
                placeholder="Ex.: 1250,40"
                class="field-input tabular-nums"
              >
            </div>
          </div>

          <div>
            <label for="dlg-meta-entity" class="field-label">Entidade</label>
            <input
              id="dlg-meta-entity"
              v-model="metaEntity"
              type="text"
              placeholder="Opcional"
              class="field-input"
            >
          </div>

          <div>
            <label for="dlg-meta-notes" class="field-label">Notas</label>
            <textarea
              id="dlg-meta-notes"
              v-model="metaNotes"
              rows="2"
              placeholder="Notas internas opcionais"
              class="field-input"
            />
          </div>
        </template>

        <!-- Eliminar ficheiro -->
        <div v-else-if="activeDialog?.type === 'delete-doc'" class="space-y-2 text-sm">
          <p style="color: var(--text-primary);">
            Tem a certeza de que pretende eliminar permanentemente o ficheiro:
          </p>
          <p class="font-semibold break-all" style="color: var(--text-primary);">
            {{ activeDialog.doc.fileName }}
          </p>
          <p class="text-xs" style="color: var(--text-secondary);">
            Esta ação remove o PDF do cofre local e não pode ser anulada.
          </p>
        </div>

        <!-- Criar pasta -->
        <div v-else-if="activeDialog?.type === 'create-folder'">
          <label for="dlg-create-folder" class="field-label">Nome ou caminho da pasta</label>
          <input
            id="dlg-create-folder"
            v-model="folderNameValue"
            type="text"
            placeholder="Ex.: Subsídios ou 2025/Prémios"
            class="field-input"
            autofocus
          >
        </div>

        <!-- Renomear pasta -->
        <div v-else-if="activeDialog?.type === 'rename-folder'">
          <label for="dlg-rename-folder" class="field-label">Novo nome da pasta</label>
          <input
            id="dlg-rename-folder"
            v-model="folderNameValue"
            type="text"
            class="field-input"
            autofocus
          >
          <p class="mt-1.5 text-xs" style="color: var(--text-secondary);">
            Pasta atual: {{ activeDialog.folder.path }}
          </p>
        </div>

        <!-- Eliminar pasta -->
        <div v-else-if="activeDialog?.type === 'delete-folder'" class="space-y-2 text-sm">
          <p style="color: var(--text-primary);">
            Tem a certeza de que pretende eliminar a pasta <strong>{{ activeDialog.folder.path }}</strong>?
          </p>
          <p class="text-xs" style="color: var(--text-secondary);">
            Certifique-se de que não existem ficheiros importantes nesta pasta antes de continuar.
          </p>
        </div>
      </form>
    </template>

    <template #footer>
      <div class="flex w-full items-center justify-end gap-2">
        <button type="button" class="btn-secondary" @click="closeDialog">
          Cancelar
        </button>
        <button
          type="submit"
          form="document-dialog-form"
          class="btn-primary"
          :class="{ 'btn-destructive': isDestructive }"
          :disabled="submitting"
        >
          {{ submitting ? 'A guardar…' : isDestructive ? 'Eliminar' : 'Guardar' }}
        </button>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.dialog-alert {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 10px;
  border: 1px dashed var(--border-strong);
  border-radius: 6px;
  background-color: var(--bg-surface);
  color: var(--text-primary);
}

.field-label {
  display: block;
  margin-bottom: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.field-input {
  width: 100%;
  padding: 7px 10px;
  font-size: 0.875rem;
  border-radius: 6px;
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-canvas);
  color: var(--text-primary);
}

.field-input:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 1px;
  border-color: var(--border-strong);
}

.native-checkbox {
  width: 16px;
  height: 16px;
  accent-color: var(--accent-bg);
  cursor: pointer;
}

.btn-primary,
.btn-secondary {
  padding: 7px 14px;
  font-size: 0.8125rem;
  font-weight: 500;
  border-radius: 6px;
  cursor: pointer;
}

.btn-primary {
  background-color: var(--accent-bg);
  color: var(--accent-fg);
  border: 1px solid var(--accent-bg);
}

.btn-destructive {
  border-style: dashed;
  border-color: var(--text-primary);
}

.btn-primary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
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
</style>
