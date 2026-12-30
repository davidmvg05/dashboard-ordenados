<script setup lang="ts">
import type { AppLanguage } from '#shared/types'

import { DEFAULT_AVATAR_URL } from '~/composables/useProfile'

const toast = useToast()
const { t, language, languageOptions, setLanguage } = useI18n()
const { isDark, setThemeWithTransition } = useTheme()
const { profile, initials, save: saveUserProfile } = useProfile()
const {
  vaultRoot,
  contactModalOpen,
  pickVaultFolder,
  changeVaultFolder,
  openVaultFolder
} = useVault()

const profileName = ref(profile.value.name)
const profileAvatar = ref<string | null>(profile.value.avatarDataUrl)
const avatarInputRef = ref<HTMLInputElement | null>(null)
const profileError = ref<string | null>(null)
const compressingAvatar = ref(false)
const changingFolder = ref(false)

watch(profile, (next) => {
  profileName.value = next.name
  profileAvatar.value = next.avatarDataUrl
})

function triggerAvatarPick() {
  avatarInputRef.value?.click()
}

async function onAvatarChange(event: Event) {
  profileError.value = null
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  compressingAvatar.value = true
  try {
    profileAvatar.value = await compressAvatarFile(file, 256)
  } catch (err) {
    profileError.value = err instanceof Error ? err.message : t('profile.avatarProcessError')
  } finally {
    compressingAvatar.value = false
    input.value = ''
  }
}

function handleSaveProfile() {
  profileError.value = null
  if (!profileName.value.trim()) {
    profileError.value = t('profile.nameRequired')
    return
  }
  saveUserProfile({
    name: profileName.value.trim(),
    avatarDataUrl: profileAvatar.value
  })
  toast.add({
    title: t('profile.savedTitle'),
    description: t('profile.savedDesc'),
    icon: 'i-lucide-check'
  })
}

function selectLanguage(code: AppLanguage) {
  setLanguage(code, true)
}

function selectTheme(next: 'light' | 'dark', event?: Event) {
  setThemeWithTransition(next, event, true)
}

async function handleChangeVaultFolder() {
  const picked = await pickVaultFolder()
  if (!picked || picked === vaultRoot.value) return
  changingFolder.value = true
  try {
    await changeVaultFolder(picked)
  } finally {
    changingFolder.value = false
  }
}
</script>

<template>
  <div class="profile-shell">
    <section class="profile-content" aria-labelledby="heading-profile">
      <header class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 id="heading-profile" class="page-title">{{ t('profile.title') }}</h1>
          <p class="page-subtitle">
            {{ t('profile.subtitle') }}
          </p>
        </div>
        <button type="button" class="btn-primary" @click="handleSaveProfile">
          {{ t('profile.saveChanges') }}
        </button>
      </header>

      <div v-if="profileError" role="alert" class="rule-alert">
        <UIcon name="i-lucide-triangle-alert" class="size-4 shrink-0" aria-hidden="true" />
        <span class="text-xs">{{ profileError }}</span>
      </div>

      <div class="profile-panel">
        <!-- Name -->
        <div class="profile-row">
          <div class="row-copy">
            <label for="profile-name" class="row-label">{{ t('profile.nameLabel') }}</label>
            <p class="row-hint">{{ t('profile.nameHint') }}</p>
          </div>
          <div class="row-control">
            <input
              id="profile-name"
              v-model="profileName"
              type="text"
              :placeholder="t('profile.namePlaceholder')"
              class="field-input"
            >
          </div>
        </div>

        <!-- Avatar -->
        <div class="profile-row">
          <div class="row-copy">
            <span class="row-label">{{ t('profile.avatarLabel') }}</span>
            <p class="row-hint">{{ t('profile.avatarHint') }}</p>
          </div>
          <div class="row-control flex flex-wrap items-center gap-3">
            <img
              :src="profileAvatar || DEFAULT_AVATAR_URL"
              :alt="initials"
              class="h-10 w-10 shrink-0"
              :class="profileAvatar ? 'rounded-full object-cover' : 'object-contain'"
            >
            <input
              ref="avatarInputRef"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              class="sr-only"
              @change="onAvatarChange"
            >
            <button type="button" class="btn-secondary" :disabled="compressingAvatar" @click="triggerAvatarPick">
              {{ compressingAvatar ? t('profile.optimizing') : t('profile.choose') }}
            </button>
            <button
              type="button"
              class="btn-secondary"
              :disabled="!profileAvatar"
              @click="profileAvatar = null"
            >
              {{ t('profile.useLogo') }}
            </button>
          </div>
        </div>

        <!-- Appearance -->
        <div class="profile-row">
          <div class="row-copy">
            <span class="row-label">{{ t('profile.appearanceLabel') }}</span>
            <p class="row-hint">{{ t('profile.appearanceHint') }}</p>
          </div>
          <div class="row-control flex items-center gap-2" role="group" :aria-label="t('profile.appearanceLabel')">
            <button
              type="button"
              class="toggle-btn"
              :class="{ 'is-active': !isDark }"
              :aria-pressed="!isDark"
              @click="selectTheme('light', $event)"
            >
              <UIcon name="i-lucide-sun" class="size-4 shrink-0" aria-hidden="true" />
              <span>{{ t('nav.light') }}</span>
            </button>
            <button
              type="button"
              class="toggle-btn"
              :class="{ 'is-active': isDark }"
              :aria-pressed="isDark"
              @click="selectTheme('dark', $event)"
            >
              <UIcon name="i-lucide-moon" class="size-4 shrink-0" aria-hidden="true" />
              <span>{{ t('nav.dark') }}</span>
            </button>
          </div>
        </div>

        <!-- Language -->
        <div class="profile-row">
          <div class="row-copy">
            <span class="row-label">{{ t('profile.languageLabel') }}</span>
            <p class="row-hint">{{ t('profile.languageHint') }}</p>
          </div>
          <div class="row-control flex flex-wrap items-center gap-1.5" role="group" :aria-label="t('profile.languageLabel')">
            <button
              v-for="opt in languageOptions"
              :key="opt.code"
              type="button"
              class="toggle-btn lang-btn"
              :class="{ 'is-active': language === opt.code }"
              :aria-pressed="language === opt.code"
              @click="selectLanguage(opt.code)"
            >
              <FlagIcon :code="opt.code" />
              <span>{{ opt.label }}</span>
            </button>
          </div>
        </div>

        <!-- Payslips folder -->
        <div class="profile-row">
          <div class="row-copy">
            <span class="row-label">{{ t('profile.vaultFolderLabel') }}</span>
            <p class="row-hint">{{ t('profile.vaultFolderHint') }}</p>
            <p v-if="vaultRoot" class="path-text mt-1.5" :title="vaultRoot">
              <UIcon name="i-lucide-hard-drive" class="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
              <span class="truncate">{{ vaultRoot }}</span>
            </p>
          </div>
          <div class="row-control flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="btn-secondary"
              :disabled="changingFolder"
              @click="handleChangeVaultFolder"
            >
              <UIcon
                v-if="changingFolder"
                name="i-lucide-loader-circle"
                class="size-3.5 shrink-0 animate-spin"
                aria-hidden="true"
              />
              <span>{{ changingFolder ? t('profile.changingFolder') : t('profile.changeFolder') }}</span>
            </button>
            <button type="button" class="btn-secondary" @click="openVaultFolder">
              <UIcon name="i-lucide-folder-open" class="size-3.5 shrink-0" aria-hidden="true" />
              <span>{{ t('profile.openFolder') }}</span>
            </button>
          </div>
        </div>

        <!-- Contact -->
        <div class="profile-row">
          <div class="row-copy">
            <span class="row-label">{{ t('profile.contactLabel') }}</span>
            <p class="row-hint">{{ t('profile.contactHint') }}</p>
          </div>
          <div class="row-control flex flex-wrap items-center gap-2">
            <button type="button" class="btn-secondary" @click="contactModalOpen = true">
              <UIcon name="i-lucide-mail" class="size-3.5 shrink-0" aria-hidden="true" />
              <span>{{ t('profile.contactAction') }}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.profile-shell {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.page-subtitle {
  margin-top: 2px;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.profile-content {
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-panel {
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-surface);
  padding: 4px 24px;
}

.profile-row {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 0;
}

.profile-row + .profile-row {
  border-top: 1px solid var(--border-subtle);
}

.row-copy {
  min-width: 0;
  flex: 1;
}

.row-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
}

.row-hint {
  margin-top: 2px;
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.path-text {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  font-size: 0.75rem;
  color: var(--text-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.row-control {
  width: 100%;
  justify-content: flex-start;
}

@container app-main (min-width: 640px) {
  .profile-row {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }

  .row-control {
    width: auto;
    min-width: 260px;
    justify-content: flex-end;
  }
}

@media (max-width: 576px) {
  .profile-panel {
    padding: 4px 16px;
  }
}

.rule-alert {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 6px;
  background-color: var(--bg-surface);
  color: var(--text-primary);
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

.toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  font-size: 0.8125rem;
  font-weight: 500;
  border-radius: 6px;
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  cursor: pointer;
  transition: background-color 120ms ease-out, border-color 120ms ease-out, color 120ms ease-out;
}

.lang-btn {
  padding: 6px 10px;
}

.toggle-btn:hover {
  background-color: var(--bg-hover);
  border-color: var(--border-strong);
}

.toggle-btn.is-active {
  background-color: var(--accent-bg);
  color: var(--accent-fg);
  border-color: var(--accent-bg);
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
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

.toggle-btn:focus-visible,
.btn-primary:focus-visible,
.btn-secondary:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}
</style>
