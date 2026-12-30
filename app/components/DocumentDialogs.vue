<script setup lang="ts">
import type { DocumentType } from '#shared/types'

const DOC_TYPES: DocumentType[] = [
  'Ordenado',
  'Subsídio de Férias',
  'Subsídio de Natal',
  'Outro'
]

const { t, months, docTypeLabel } = useI18n()

const monthOptions = computed(() =>
  months.value.map((name, idx) => ({
    value: idx + 1,
    label: `${String(idx + 1).padStart(2, '0')} - ${name}`
  }))
)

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
    case 'rename-doc': return t('dialogs.renameDocTitle')
    case 'move-doc': return t('dialogs.moveDocTitle')
    case 'edit-meta': return t('dialogs.editMetaTitle')
    case 'delete-doc': return t('dialogs.deleteDocTitle')
    case 'create-folder': return t('dialogs.createFolderTitle')
    case 'rename-folder': return t('dialogs.renameFolderTitle')
    case 'delete-folder': return t('dialogs.deleteFolderTitle')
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
        formError.value = t('dialogs.renameDocError')
        return
      }
      const res = await renameDoc(dlg.doc.id, trimmed)
      if (!res) return
    } else if (dlg.type === 'move-doc') {
      const target = moveTarget.value.trim()
      if (!target) {
        formError.value = t('dialogs.moveDocError')
        return
      }
      const res = await moveDoc(dlg.doc.id, target, learnRule.value)
      if (!res) return
    } else if (dlg.type === 'edit-meta') {
      const parsedGross = metaGrossAmount.value.trim()
        ? Number(metaGrossAmount.value.replace(',', '.'))
        : null
      if (parsedGross !== null && !Number.isFinite(parsedGross)) {
        formError.value = t('dialogs.invalidGross')
        return
      }
      const parsedAmount = metaNetAmount.value.trim()
        ? Number(metaNetAmount.value.replace(',', '.'))
        : null
      if (parsedAmount !== null && !Number.isFinite(parsedAmount)) {
        formError.value = t('dialogs.invalidNet')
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
        formError.value = t('dialogs.createFolderError')
        return
      }
      const ok = await createFolder(path)
      if (!ok) return
    } else if (dlg.type === 'rename-folder') {
      const name = folderNameValue.value.trim()
      if (!name) {
        formError.value = t('dialogs.renameFolderError')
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
    formError.value = err instanceof Error ? err.message : t('dialogs.genericError')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="isOpen"
    :title="dialogTitle"
    :ui="{ content: 'max-w-md w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] flex flex-col divide-y-0', header: 'border-0 pb-2 shrink-0', body: 'border-0 py-3 overflow-y-auto flex-1 min-h-0', footer: 'border-0 pt-2 shrink-0' }"
  >
    <template #body>
      <form id="document-dialog-form" class="space-y-4" @submit.prevent="handleSubmit">
        <div v-if="formError" role="alert" class="dialog-alert">
          <UIcon name="i-lucide-triangle-alert" class="size-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span class="text-xs">{{ formError }}</span>
        </div>

        <!-- Rename file -->
        <div v-if="activeDialog?.type === 'rename-doc'">
          <label for="dlg-rename" class="field-label">{{ t('dialogs.renameDocLabel') }}</label>
          <input
            id="dlg-rename"
            v-model="renameValue"
            type="text"
            class="field-input"
            autofocus
          >
        </div>

        <!-- Move file -->
        <template v-else-if="activeDialog?.type === 'move-doc'">
          <div>
            <label for="dlg-move" class="field-label">{{ t('dialogs.moveDocLabel') }}</label>
            <input
              id="dlg-move"
              v-model="moveTarget"
              type="text"
              list="move-folder-list"
              :placeholder="t('dialogs.moveDocPlaceholder')"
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
              <strong>{{ t('dialogs.moveDocLearnTitle') }}</strong><br>
              <span style="color: var(--text-secondary);">
                {{ t('dialogs.moveDocLearnDesc') }}
              </span>
            </span>
          </label>
        </template>

        <!-- Edit metadata -->
        <template v-else-if="activeDialog?.type === 'edit-meta'">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label for="dlg-meta-year" class="field-label">{{ t('dialogs.year') }}</label>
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
              <label for="dlg-meta-month" class="field-label">{{ t('dialogs.month') }}</label>
              <select
                id="dlg-meta-month"
                v-model.number="metaMonth"
                class="field-input tabular-nums"
              >
                <option v-for="m in monthOptions" :key="m.value" :value="m.value">
                  {{ m.label }}
                </option>
              </select>
            </div>
          </div>

          <div>
            <label for="dlg-meta-type" class="field-label">{{ t('dialogs.docType') }}</label>
            <select id="dlg-meta-type" v-model="metaDocType" class="field-input">
              <option v-for="dt in DOC_TYPES" :key="dt" :value="dt">{{ docTypeLabel(dt) }}</option>
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label for="dlg-meta-gross" class="field-label">{{ t('dialogs.grossAmount') }}</label>
              <input
                id="dlg-meta-gross"
                v-model="metaGrossAmount"
                type="text"
                inputmode="decimal"
                placeholder="1650,00"
                class="field-input tabular-nums"
              >
            </div>
            <div>
              <label for="dlg-meta-amount" class="field-label">{{ t('dialogs.netAmount') }}</label>
              <input
                id="dlg-meta-amount"
                v-model="metaNetAmount"
                type="text"
                inputmode="decimal"
                placeholder="1250,40"
                class="field-input tabular-nums"
              >
            </div>
          </div>

          <div>
            <label for="dlg-meta-entity" class="field-label">{{ t('dialogs.entity') }}</label>
            <input
              id="dlg-meta-entity"
              v-model="metaEntity"
              type="text"
              :placeholder="t('dialogs.optional')"
              class="field-input"
            >
          </div>

          <div>
            <label for="dlg-meta-notes" class="field-label">{{ t('dialogs.notes') }}</label>
            <textarea
              id="dlg-meta-notes"
              v-model="metaNotes"
              rows="2"
              :placeholder="t('dialogs.notesPlaceholder')"
              class="field-input"
            />
          </div>
        </template>

        <!-- Delete file -->
        <div v-else-if="activeDialog?.type === 'delete-doc'" class="space-y-2 text-sm">
          <p style="color: var(--text-primary);">
            {{ t('dialogs.deleteDocConfirm') }}
          </p>
          <p class="font-semibold break-all" style="color: var(--text-primary);">
            {{ activeDialog.doc.fileName }}
          </p>
          <p class="text-xs" style="color: var(--text-secondary);">
            {{ t('dialogs.deleteDocWarn') }}
          </p>
        </div>

        <!-- Create folder -->
        <div v-else-if="activeDialog?.type === 'create-folder'">
          <label for="dlg-create-folder" class="field-label">{{ t('dialogs.createFolderLabel') }}</label>
          <input
            id="dlg-create-folder"
            v-model="folderNameValue"
            type="text"
            :placeholder="t('dialogs.createFolderPlaceholder')"
            class="field-input"
            autofocus
          >
        </div>

        <!-- Rename folder -->
        <div v-else-if="activeDialog?.type === 'rename-folder'">
          <label for="dlg-rename-folder" class="field-label">{{ t('dialogs.renameFolderLabel') }}</label>
          <input
            id="dlg-rename-folder"
            v-model="folderNameValue"
            type="text"
            class="field-input"
            autofocus
          >
          <p class="mt-1.5 text-xs" style="color: var(--text-secondary);">
            {{ t('dialogs.renameFolderCurrent', { path: activeDialog.folder.path }) }}
          </p>
        </div>

        <!-- Delete folder -->
        <div v-else-if="activeDialog?.type === 'delete-folder'" class="space-y-2 text-sm">
          <p style="color: var(--text-primary);">
            {{ t('dialogs.deleteFolderConfirm', { path: activeDialog.folder.path }) }}
          </p>
          <p class="text-xs" style="color: var(--text-secondary);">
            {{ t('dialogs.deleteFolderWarn') }}
          </p>
        </div>
      </form>
    </template>

    <template #footer>
      <div class="flex w-full items-center justify-end gap-2">
        <button type="button" class="btn-secondary" @click="closeDialog">
          {{ t('common.cancel') }}
        </button>
        <button
          type="submit"
          form="document-dialog-form"
          class="btn-primary"
          :class="{ 'btn-destructive': isDestructive }"
          :disabled="submitting"
        >
          {{ submitting ? t('common.saving') : isDestructive ? t('common.delete') : t('common.save') }}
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
