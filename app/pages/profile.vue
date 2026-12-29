<script setup lang="ts">
const toast = useToast()
const { profile, avatarSrc, initials, save: saveUserProfile } = useProfile()

const profileName = ref(profile.value.name)
const profileAvatar = ref<string | null>(profile.value.avatarDataUrl)
const avatarInputRef = ref<HTMLInputElement | null>(null)
const profileError = ref<string | null>(null)
const compressingAvatar = ref(false)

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
    profileError.value = err instanceof Error ? err.message : 'Não foi possível processar a imagem.'
  } finally {
    compressingAvatar.value = false
    input.value = ''
  }
}

function handleSaveProfile() {
  profileError.value = null
  if (!profileName.value.trim()) {
    profileError.value = 'Indique o seu nome.'
    return
  }
  saveUserProfile({
    name: profileName.value.trim(),
    avatarDataUrl: profileAvatar.value
  })
  toast.add({
    title: 'Perfil guardado',
    description: 'Os seus dados foram atualizados localmente.',
    icon: 'i-lucide-check'
  })
}
</script>

<template>
  <div class="profile-shell">
    <section class="profile-content" aria-labelledby="heading-profile">
      <header class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 id="heading-profile" class="page-title">Perfil</h1>
          <p class="page-subtitle">
            Mostrado no rodapé da barra lateral. Todos os dados ficam guardados localmente.
          </p>
        </div>
        <button type="button" class="btn-primary" @click="handleSaveProfile">
          Guardar alterações
        </button>
      </header>

      <div v-if="profileError" role="alert" class="rule-alert">
        <UIcon name="i-lucide-triangle-alert" class="size-4 shrink-0" aria-hidden="true" />
        <span class="text-xs">{{ profileError }}</span>
      </div>

      <div class="profile-panel">
        <div class="profile-row">
          <div class="row-copy">
            <label for="profile-name" class="row-label">Nome</label>
            <p class="row-hint">Primeiro e último nome exibidos no menu da conta.</p>
          </div>
          <div class="row-control">
            <input
              id="profile-name"
              v-model="profileName"
              type="text"
              placeholder="Ex.: Ana Silva"
              class="field-input"
            >
          </div>
        </div>

        <div class="profile-row">
          <div class="row-copy">
            <span class="row-label">Avatar</span>
            <p class="row-hint">JPG, GIF, WebP ou PNG até 10 MB. A imagem é reduzida automaticamente.</p>
          </div>
          <div class="row-control flex items-center justify-end gap-3">
            <UAvatar
              :src="profileAvatar || avatarSrc"
              :text="initials"
              size="md"
            />
            <input
              ref="avatarInputRef"
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              class="sr-only"
              @change="onAvatarChange"
            >
            <button type="button" class="btn-secondary" :disabled="compressingAvatar" @click="triggerAvatarPick">
              {{ compressingAvatar ? 'A otimizar…' : 'Escolher' }}
            </button>
            <button
              v-if="profileAvatar"
              type="button"
              class="btn-secondary"
              @click="profileAvatar = null"
            >
              Usar logotipo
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
  max-width: 720px;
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

.row-control {
  width: 100%;
}

@media (min-width: 768px) {
  .profile-row {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }

  .row-control {
    width: auto;
    min-width: 260px;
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
</style>
