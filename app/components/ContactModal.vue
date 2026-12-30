<script setup lang="ts">
const MAX_EMAIL_LENGTH = 254
const MAX_MESSAGE_LENGTH = 200
const SUCCESS_AUTO_CLOSE_MS = 7000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const CONTROL_CHAR_PATTERN = /[\r\n\0]/
const MODAL_UI_FORM = {
  content: 'max-w-md w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] flex flex-col',
  header: 'pb-2 shrink-0',
  body: 'py-3 overflow-y-auto flex-1 min-h-0',
  footer: 'pt-2 shrink-0'
} as const
const MODAL_UI_SUCCESS = {
  content: 'max-w-md w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] flex flex-col',
  header: 'sr-only',
  body: 'py-6 overflow-y-auto flex-1 min-h-0',
  footer: 'pt-2 shrink-0'
} as const

const { t } = useI18n()
const { contactModalOpen, submitFeedback } = useVault()

const email = ref('')
const message = ref('')
const errorMsg = ref<string | null>(null)
const submitting = ref(false)
const view = ref<'form' | 'success'>('form')

const emailInputRef = ref<HTMLInputElement | null>(null)
const closeSuccessBtnRef = ref<HTMLButtonElement | null>(null)
let autoCloseTimer: ReturnType<typeof setTimeout> | null = null
let disposed = false

const modalUi = computed(() => (view.value === 'success' ? MODAL_UI_SUCCESS : MODAL_UI_FORM))

function clearAutoCloseTimer(): void {
  if (autoCloseTimer !== null) {
    clearTimeout(autoCloseTimer)
    autoCloseTimer = null
  }
}

function mapErrorCode(code: string): string {
  switch (code) {
    case 'INVALID_EMAIL': return t('contact.errorInvalidEmail')
    case 'EMPTY_MESSAGE': return t('contact.errorEmptyMessage')
    case 'MESSAGE_TOO_LONG': return t('contact.errorMessageTooLong')
    case 'COOLDOWN': return t('contact.errorCooldown')
    case 'TIMEOUT': return t('contact.errorTimeout')
    case 'NETWORK': return t('contact.errorOffline')
    default: return t('contact.errorGeneric')
  }
}

onMounted(() => {
  nextTick(() => {
    if (!disposed) emailInputRef.value?.focus()
  })
})

onBeforeUnmount(() => {
  disposed = true
  clearAutoCloseTimer()
})

watch(view, (nextView, _prev, onCleanup) => {
  onCleanup(clearAutoCloseTimer)
  if (nextView === 'success') {
    nextTick(() => {
      if (!disposed) closeSuccessBtnRef.value?.focus()
    })
    autoCloseTimer = setTimeout(() => {
      autoCloseTimer = null
      if (!disposed) contactModalOpen.value = false
    }, SUCCESS_AUTO_CLOSE_MS)
  }
})

function validateClient(trimmedEmail: string, trimmedMessage: string): string | null {
  if (
    !trimmedEmail ||
    trimmedEmail.length > MAX_EMAIL_LENGTH ||
    trimmedEmail.includes('..') ||
    CONTROL_CHAR_PATTERN.test(trimmedEmail) ||
    !EMAIL_PATTERN.test(trimmedEmail)
  ) {
    return t('contact.errorInvalidEmail')
  }

  if (!trimmedMessage) {
    return t('contact.errorEmptyMessage')
  }
  if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
    return t('contact.errorMessageTooLong')
  }

  return null
}

async function handleSubmit(): Promise<void> {
  if (submitting.value) return
  errorMsg.value = null

  const trimmedEmail = email.value.trim()
  const trimmedMessage = message.value.trim()

  const validationError = validateClient(trimmedEmail, trimmedMessage)
  if (validationError) {
    errorMsg.value = validationError
    return
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    errorMsg.value = t('contact.errorOffline')
    return
  }

  submitting.value = true
  try {
    const res = await submitFeedback({
      email: trimmedEmail,
      message: trimmedMessage
    })
    if (disposed) return
    if (!res.ok) {
      errorMsg.value = mapErrorCode(res.error)
      return
    }
    view.value = 'success'
  } catch {
    if (disposed) return
    errorMsg.value = t('contact.errorGeneric')
  } finally {
    if (!disposed) submitting.value = false
  }
}

function closeModal(): void {
  clearAutoCloseTimer()
  contactModalOpen.value = false
}
</script>

<template>
  <UModal
    v-model:open="contactModalOpen"
    :close="view !== 'success'"
    :title="view === 'success' ? t('contact.successTitle') : t('contact.title')"
    :description="view === 'success' ? undefined : t('contact.description')"
    :ui="modalUi"
  >
    <template #body>
      <!-- Vista de formulário -->
      <form
        v-if="view === 'form'"
        id="contact-form"
        class="space-y-4"
        novalidate
        @submit.prevent="handleSubmit"
      >
        <div v-if="errorMsg" role="alert" class="dialog-alert">
          <UIcon name="i-lucide-triangle-alert" class="size-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span class="text-xs">{{ errorMsg }}</span>
        </div>

        <div>
          <label for="contact-email" class="field-label">{{ t('contact.emailLabel') }}</label>
          <input
            id="contact-email"
            ref="emailInputRef"
            v-model="email"
            type="email"
            maxlength="254"
            required
            autocomplete="email"
            :placeholder="t('contact.emailPlaceholder')"
            class="field-input"
            :disabled="submitting"
          >
        </div>

        <div>
          <div class="mb-1 flex items-center justify-between gap-2">
            <label for="contact-message" class="field-label !mb-0">{{ t('contact.messageLabel') }}</label>
            <span class="tabular-nums text-xs text-[var(--text-muted)]">
              {{ message.length }}/{{ MAX_MESSAGE_LENGTH }}
            </span>
          </div>
          <textarea
            id="contact-message"
            v-model="message"
            maxlength="200"
            rows="4"
            required
            :placeholder="t('contact.messagePlaceholder')"
            class="field-input resize-none"
            :disabled="submitting"
          />
        </div>
      </form>

      <!-- Vista de sucesso -->
      <div
        v-else
        class="flex flex-col items-center justify-center gap-4 py-6 text-center"
        role="status"
        aria-live="polite"
      >
        <svg
          class="success-mark"
          viewBox="0 0 52 52"
          fill="none"
          aria-hidden="true"
        >
          <circle
            class="success-circle"
            cx="26"
            cy="26"
            r="23"
            stroke="currentColor"
            stroke-width="2"
          />
          <path
            class="success-check"
            d="M15.5 26.5L22.5 33.5L36.5 19.5"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>

        <div class="space-y-1">
          <h3 class="text-base font-semibold text-[var(--text-primary)]">
            {{ t('contact.successTitle') }}
          </h3>
          <p class="text-sm text-[var(--text-secondary)]">
            {{ t('contact.successMessage') }}
          </p>
        </div>

        <button
          ref="closeSuccessBtnRef"
          type="button"
          class="btn-primary mt-2"
          @click="closeModal"
        >
          {{ t('common.close') }}
        </button>
      </div>
    </template>

    <template v-if="view === 'form'" #footer>
      <div class="flex w-full items-center justify-end gap-2">
        <button
          type="button"
          class="btn-secondary"
          :disabled="submitting"
          @click="closeModal"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="submit"
          form="contact-form"
          class="btn-primary"
          :disabled="submitting"
        >
          <UIcon
            v-if="submitting"
            name="i-lucide-loader-circle"
            class="size-4 shrink-0 animate-spin"
            aria-hidden="true"
          />
          <span>{{ submitting ? t('contact.sending') : t('contact.send') }}</span>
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

.field-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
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

.btn-primary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  border: 1px solid var(--border-subtle);
}

.btn-secondary:hover:not(:disabled) {
  background-color: var(--bg-hover);
  border-color: var(--border-strong);
}

.btn-secondary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-primary:focus-visible,
.btn-secondary:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.success-mark {
  width: 52px;
  height: 52px;
  color: var(--text-primary);
}

.success-circle {
  stroke-dasharray: 145;
  stroke-dashoffset: 145;
  transform-origin: 26px 26px;
  animation: draw-circle 380ms var(--ease-out) forwards;
}

.success-check {
  stroke-dasharray: 32;
  stroke-dashoffset: 32;
  animation: draw-check 260ms var(--ease-out) 180ms forwards;
}

@keyframes draw-circle {
  0% {
    stroke-dashoffset: 145;
    transform: scale(0.92);
  }
  100% {
    stroke-dashoffset: 0;
    transform: scale(1);
  }
}

@keyframes draw-check {
  0% {
    stroke-dashoffset: 32;
  }
  100% {
    stroke-dashoffset: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .success-circle,
  .success-check {
    animation: none;
    stroke-dashoffset: 0;
    transform: none;
  }
}
</style>
