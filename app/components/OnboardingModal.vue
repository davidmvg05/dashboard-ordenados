<script setup lang="ts">
import type { AppLanguage } from '#shared/types'
import { DEFAULT_AVATAR_URL } from '~/composables/useProfile'

const TOTAL_STEPS = 4

const { t, language, languageOptions, setLanguage } = useI18n()
const { isDark, setThemeWithTransition } = useTheme()
const { profile, initials, save: saveUserProfile } = useProfile()
const {
  onboardingOpen,
  bootstrap,
  vaultRoot,
  pickVaultFolder,
  completeOnboarding
} = useVault()

const currentStep = ref(0)
const userName = ref(profile.value.name)
const userAvatar = ref<string | null>(profile.value.avatarDataUrl)
const selectedVaultPath = ref('')
const avatarInputRef = ref<HTMLInputElement | null>(null)
const formError = ref<string | null>(null)
const compressingAvatar = ref(false)
const submitting = ref(false)

watch(
  onboardingOpen,
  (open) => {
    if (!open) return
    currentStep.value = 0
    formError.value = null
    userName.value = profile.value.name
    userAvatar.value = profile.value.avatarDataUrl
    selectedVaultPath.value = bootstrap.value?.vaultRoot || vaultRoot.value || ''
  },
  { immediate: true }
)

const progressPercent = computed(() => ((currentStep.value + 1) / TOTAL_STEPS) * 100)

const stepTitle = computed(() => {
  switch (currentStep.value) {
    case 0: return t('onboarding.step0Title')
    case 1: return t('onboarding.step1Title')
    case 2: return t('onboarding.step2Title')
    default: return t('onboarding.step3Title')
  }
})

const stepSubtitle = computed(() => {
  switch (currentStep.value) {
    case 0: return t('onboarding.step0Subtitle')
    case 1: return t('onboarding.step1Subtitle')
    case 2: return t('onboarding.step2Subtitle')
    default: return t('onboarding.step3Subtitle')
  }
})

function selectLanguage(code: AppLanguage): void {
  setLanguage(code, false)
}

function selectTheme(next: 'light' | 'dark', event?: Event): void {
  setThemeWithTransition(next, event, false)
}

function triggerAvatarPick(): void {
  avatarInputRef.value?.click()
}

async function onAvatarChange(event: Event): Promise<void> {
  formError.value = null
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  compressingAvatar.value = true
  try {
    userAvatar.value = await compressAvatarFile(file, 256)
  } catch (err) {
    formError.value = err instanceof Error ? err.message : t('profile.avatarProcessError')
  } finally {
    compressingAvatar.value = false
    input.value = ''
  }
}

async function onPickFolder(): Promise<void> {
  const picked = await pickVaultFolder()
  if (picked) {
    selectedVaultPath.value = picked
  }
}

function goBack(): void {
  if (currentStep.value > 0) {
    formError.value = null
    currentStep.value -= 1
  }
}

function goNext(): void {
  if (currentStep.value < TOTAL_STEPS - 1) {
    formError.value = null
    currentStep.value += 1
  }
}

async function handleSubmit(): Promise<void> {
  if (currentStep.value < TOTAL_STEPS - 1) {
    goNext()
    return
  }

  formError.value = null
  const cleanName = userName.value.trim() || t('onboarding.defaultUserName')
  submitting.value = true
  try {
    saveUserProfile({
      name: cleanName,
      avatarDataUrl: userAvatar.value
    })
    const ok = await completeOnboarding({
      language: language.value,
      theme: isDark.value ? 'dark' : 'light',
      vaultRoot: selectedVaultPath.value || undefined
    })
    if (!ok) {
      formError.value = t('dialogs.genericError')
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="onboardingOpen"
    :dismissible="false"
    :close="false"
    :title="t('onboarding.title')"
    :description="t('onboarding.subtitle')"
    :ui="{
      content: 'max-w-2xl w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] flex flex-col divide-y-0',
      header: 'border-0 pb-1 shrink-0',
      body: 'border-0 py-4 overflow-y-auto flex-1 min-h-0',
      footer: 'border-0 pt-2 shrink-0'
    }"
  >
    <template #header>
      <div class="flex w-full flex-col gap-4">
        <div
          class="progress-track"
          role="progressbar"
          :aria-valuenow="currentStep + 1"
          :aria-valuemin="1"
          :aria-valuemax="TOTAL_STEPS"
        >
          <div class="progress-fill" :style="{ width: `${progressPercent}%` }" />
        </div>
        <div>
          <h2 class="text-lg font-semibold tracking-tight" style="color: var(--text-primary);">
            {{ stepTitle }}
          </h2>
          <p class="mt-1 text-sm" style="color: var(--text-secondary);">
            {{ stepSubtitle }}
          </p>
        </div>
      </div>
    </template>

    <template #body>
      <form id="onboarding-form" class="min-h-[168px] flex flex-col justify-center" @submit.prevent="handleSubmit">
        <div v-if="formError" role="alert" class="onboarding-alert mb-4">
          <UIcon name="i-lucide-triangle-alert" class="size-4 shrink-0" aria-hidden="true" />
          <span class="text-xs">{{ formError }}</span>
        </div>

        <!-- Step 0: Language -->
        <div v-if="currentStep === 0" class="flex flex-wrap justify-center gap-2.5" role="group" :aria-label="t('onboarding.languageLabel')">
          <button
            v-for="opt in languageOptions"
            :key="opt.code"
            type="button"
            class="lang-btn"
            :class="{ 'is-active': language === opt.code }"
            :aria-pressed="language === opt.code"
            @click="selectLanguage(opt.code)"
          >
            <FlagIcon :code="opt.code" />
            <span>{{ opt.label }}</span>
          </button>
        </div>

        <!-- Step 1: Profile (Name and Avatar) -->
        <div v-else-if="currentStep === 1" class="space-y-5">
          <div class="space-y-1.5">
            <label for="onboarding-name" class="field-label">{{ t('onboarding.nameLabel') }}</label>
            <input
              id="onboarding-name"
              v-model="userName"
              type="text"
              :placeholder="t('onboarding.namePlaceholder')"
              class="field-input"
              autofocus
            >
          </div>

          <div class="space-y-1.5">
            <span class="field-label">{{ t('onboarding.avatarLabel') }}</span>
            <div class="flex flex-wrap items-center gap-3">
              <img
                :src="userAvatar || DEFAULT_AVATAR_URL"
                :alt="initials"
                class="h-12 w-12 shrink-0"
                :class="userAvatar ? 'rounded-full object-cover' : 'object-contain'"
              >
              <input
                ref="avatarInputRef"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                class="sr-only"
                @change="onAvatarChange"
              >
              <button
                type="button"
                class="btn-secondary"
                :disabled="compressingAvatar"
                @click="triggerAvatarPick"
              >
                {{ compressingAvatar ? t('profile.optimizing') : t('profile.choose') }}
              </button>
              <button
                type="button"
                class="btn-secondary"
                :disabled="!userAvatar"
                @click="userAvatar = null"
              >
                {{ t('profile.useLogo') }}
              </button>
            </div>
            <p class="field-hint">{{ t('onboarding.avatarHint') }}</p>
          </div>
        </div>

        <!-- Step 2: Appearance -->
        <div v-else-if="currentStep === 2" class="grid grid-cols-2 gap-3" role="group" :aria-label="t('onboarding.appearanceLabel')">
          <button
            type="button"
            class="theme-card"
            :class="{ 'is-active': !isDark }"
            :aria-pressed="!isDark"
            @click="selectTheme('light', $event)"
          >
            <UIcon name="i-lucide-sun" class="size-5 shrink-0" aria-hidden="true" />
            <span class="text-sm font-medium">{{ t('nav.light') }}</span>
          </button>
          <button
            type="button"
            class="theme-card"
            :class="{ 'is-active': isDark }"
            :aria-pressed="isDark"
            @click="selectTheme('dark', $event)"
          >
            <UIcon name="i-lucide-moon" class="size-5 shrink-0" aria-hidden="true" />
            <span class="text-sm font-medium">{{ t('nav.dark') }}</span>
          </button>
        </div>

        <!-- Step 3: Payslips folder -->
        <div v-else class="space-y-3">
          <div class="flex flex-wrap items-center gap-2.5">
            <div class="path-box flex-1 min-w-0">
              <UIcon name="i-lucide-hard-drive" class="size-4 shrink-0 opacity-70" aria-hidden="true" />
              <span class="truncate text-xs" :title="selectedVaultPath">{{ selectedVaultPath || '—' }}</span>
            </div>
            <button type="button" class="btn-secondary shrink-0" @click="onPickFolder">
              {{ t('onboarding.chooseFolder') }}
            </button>
          </div>
          <p class="field-hint">{{ t('onboarding.vaultFolderHint') }}</p>
        </div>
      </form>
    </template>

    <template #footer>
      <div class="grid grid-cols-3 items-center w-full gap-3">
        <div class="justify-self-start">
          <button
            v-if="currentStep > 0"
            type="button"
            class="btn-secondary"
            :disabled="submitting"
            @click="goBack"
          >
            {{ t('onboarding.back') }}
          </button>
        </div>

        <span class="justify-self-center text-xs tabular-nums" style="color: var(--text-muted);">
          {{ t('onboarding.stepOf', { current: currentStep + 1, total: TOTAL_STEPS }) }}
        </span>

        <div class="justify-self-end">
          <button
            v-if="currentStep < TOTAL_STEPS - 1"
            type="button"
            class="btn-primary"
            @click="goNext"
          >
            {{ t('onboarding.next') }}
          </button>
          <button
            v-else
            type="submit"
            form="onboarding-form"
            class="btn-primary"
            :disabled="submitting"
          >
            {{ submitting ? t('onboarding.finishing') : t('onboarding.finish') }}
          </button>
        </div>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.progress-track {
  width: 100%;
  height: 3px;
  border-radius: 999px;
  background-color: var(--border-subtle);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  background-color: var(--accent-bg);
  transition: width 220ms ease-out;
}

.onboarding-alert {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 6px;
  border: 1px dashed var(--border-strong);
  background-color: var(--bg-surface);
  color: var(--text-primary);
}

.field-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-primary);
}

.field-hint {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.field-input {
  width: 100%;
  padding: 8px 12px;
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

.path-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-surface);
  color: var(--text-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.lang-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  cursor: pointer;
  transition: background-color 120ms ease-out, border-color 120ms ease-out, color 120ms ease-out;
}

.theme-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 28px 16px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  cursor: pointer;
  transition: background-color 120ms ease-out, border-color 120ms ease-out, color 120ms ease-out;
}

.lang-btn:hover,
.theme-card:hover {
  background-color: var(--bg-hover);
  border-color: var(--border-strong);
}

.lang-btn.is-active,
.theme-card.is-active {
  background-color: var(--accent-bg);
  color: var(--accent-fg);
  border-color: var(--accent-bg);
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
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

.btn-primary:disabled,
.btn-secondary:disabled {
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

.lang-btn:focus-visible,
.theme-card:focus-visible,
.btn-primary:focus-visible,
.btn-secondary:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}
</style>
