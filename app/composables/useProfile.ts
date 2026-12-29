export interface UserProfile {
  name: string
  avatarDataUrl: string | null
}

const STORAGE_KEY = 'ordenados-user-profile'
export const DEFAULT_AVATAR_URL = '/logo/logotipo.svg'

const DEFAULT_PROFILE: UserProfile = {
  name: 'Utilizador Local',
  avatarDataUrl: null
}

export async function compressAvatarFile(file: File, maxSize = 256): Promise<string> {
  if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.type)) {
    throw new Error('Formato inválido. Utilize PNG, JPG, GIF ou WebP.')
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('A imagem deve ter no máximo 10 MB.')
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Não foi possível ler a imagem.'))
    }
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'))
    reader.readAsDataURL(file)
  })

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('Imagem inválida ou corrompida.'))
    el.src = dataUrl
  })

  const ratio = Math.min(1, maxSize / Math.max(img.width, img.height))
  const width = Math.max(1, Math.round(img.width * ratio))
  const height = Math.max(1, Math.round(img.height * ratio))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return dataUrl

  ctx.drawImage(img, 0, 0, width, height)

  // Reduz automaticamente o tamanho final (WebP preferencial, fallback JPEG)
  const webp = canvas.toDataURL('image/webp', 0.82)
  if (webp.startsWith('data:image/webp')) return webp
  return canvas.toDataURL('image/jpeg', 0.82)
}

export function useProfile() {
  const profile = useState<UserProfile>('user-profile', () => ({ ...DEFAULT_PROFILE }))
  const loaded = useState<boolean>('user-profile-loaded', () => false)

  function load() {
    if (!import.meta.client || loaded.value) return
    loaded.value = true
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as Partial<UserProfile>
      profile.value = {
        name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : DEFAULT_PROFILE.name,
        avatarDataUrl: typeof parsed.avatarDataUrl === 'string' && parsed.avatarDataUrl.startsWith('data:image/')
          ? parsed.avatarDataUrl
          : null
      }
    } catch {
      profile.value = { ...DEFAULT_PROFILE }
    }
  }

  function save(patch: Partial<UserProfile>) {
    profile.value = {
      name: typeof patch.name === 'string' ? (patch.name.trim() || DEFAULT_PROFILE.name) : profile.value.name,
      avatarDataUrl: patch.avatarDataUrl !== undefined ? patch.avatarDataUrl : profile.value.avatarDataUrl
    }
    if (import.meta.client) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile.value))
      } catch {
        // Ignore storage quota errors silently
      }
    }
  }

  const displayName = computed(() => {
    const parts = profile.value.name.trim().split(/\s+/).filter(Boolean)
    if (parts.length <= 2) return parts.join(' ') || DEFAULT_PROFILE.name
    return `${parts[0]} ${parts[parts.length - 1]}`
  })

  const avatarSrc = computed(() => profile.value.avatarDataUrl || DEFAULT_AVATAR_URL)

  const initials = computed(() => {
    const parts = profile.value.name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return 'UL'
    if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
    return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase()
  })

  onMounted(() => {
    load()
  })

  return {
    profile,
    displayName,
    avatarSrc,
    initials,
    load,
    save
  }
}
