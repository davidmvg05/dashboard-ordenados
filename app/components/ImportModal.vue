<script setup lang="ts">
const { t } = useI18n()
const {
  importModalOpen,
  importCandidates,
  importProgress,
  loading
} = useVault()

watch(importModalOpen, (open) => {
  if (!open && !loading.value) {
    importProgress.value = []
    importCandidates.value = []
  }
})

function close() {
  if (loading.value) return
  importModalOpen.value = false
}
</script>

<template>
  <UModal
    v-model:open="importModalOpen"
    :title="t('importModal.title')"
    :description="t('importModal.description')"
    :ui="{ content: 'max-w-xl w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] flex flex-col divide-y-0', header: 'border-0 pb-2 shrink-0', body: 'border-0 py-3 overflow-y-auto flex-1 min-h-0', footer: 'border-0 pt-2 shrink-0' }"
    :dismissible="!loading"
  >
    <template #body>
      <div class="space-y-2.5" role="status" aria-live="polite">
        <p v-if="importProgress.length === 0" class="text-sm py-6 text-center" style="color: var(--text-secondary);">
          {{ t('importModal.empty') }}
        </p>

        <div
          v-for="prog in importProgress"
          :key="prog.filePath"
          class="progress-row"
        >
          <div class="flex items-center justify-between gap-3 text-xs">
            <span class="truncate font-medium" style="color: var(--text-primary);">{{ prog.fileName }}</span>
            <span class="inline-flex items-center gap-1.5 shrink-0 tabular-nums" style="color: var(--text-secondary);">
              <template v-if="prog.status === 'pending'">
                <span>{{ t('importModal.statusPending') }}</span>
              </template>
              <template v-else-if="prog.status === 'reading' || prog.status === 'importing'">
                <span>{{ t('importModal.statusProcessing') }}</span>
              </template>
              <template v-else-if="prog.status === 'done'">
                <UIcon name="i-lucide-check" class="size-3.5" style="color: var(--text-primary);" aria-hidden="true" />
                <span style="color: var(--text-primary);">{{ t('importModal.statusDone') }}</span>
              </template>
              <template v-else-if="prog.status === 'duplicate'">
                <UIcon name="i-lucide-info" class="size-3.5" aria-hidden="true" />
                <span>{{ t('importModal.statusDuplicate') }}</span>
              </template>
              <template v-else-if="prog.status === 'error'">
                <UIcon name="i-lucide-x-circle" class="size-3.5" style="color: var(--text-primary);" aria-hidden="true" />
                <span style="color: var(--text-primary);">{{ t('importModal.statusError') }}</span>
              </template>
            </span>
          </div>

          <div class="progress-track">
            <div class="progress-fill" :style="{ width: `${prog.percent}%` }" />
          </div>

          <p
            v-if="prog.status === 'done' && prog.resultLabel"
            class="text-[11px] truncate"
            style="color: var(--text-secondary);"
            :title="prog.resultLabel"
          >
            {{ prog.resultLabel }}
          </p>
          <p
            v-else-if="(prog.status === 'error' || prog.status === 'duplicate') && prog.errorMessage"
            class="text-[11px]"
            style="color: var(--text-secondary);"
          >
            {{ prog.errorMessage }}
          </p>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full items-center justify-end">
        <button
          type="button"
          class="btn-primary"
          :disabled="loading"
          @click="close"
        >
          {{ t('importModal.done') }}
        </button>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.progress-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border-radius: 8px;
  background-color: var(--bg-surface);
}

.progress-track {
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background-color: var(--border-subtle);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: var(--accent-bg);
  transition: width 260ms ease-out;
}

.btn-primary {
  padding: 7px 16px;
  font-size: 0.8125rem;
  font-weight: 500;
  border-radius: 6px;
  cursor: pointer;
  background-color: var(--accent-bg);
  color: var(--accent-fg);
  border: 1px solid var(--accent-bg);
  transition: opacity 120ms ease-out;
}

.btn-primary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-primary:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}
</style>
