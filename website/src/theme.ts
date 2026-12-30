const STORAGE_KEY = 'ordenados-website-theme'

export type ThemeMode = 'light' | 'dark'

export interface ThemeToggleLabels {
  toLight: string
  toDark: string
  titleLight: string
  titleDark: string
}

interface ViewTransitionResult {
  readonly ready: Promise<unknown>
}

interface DocumentWithViewTransition {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionResult
}

let currentLabels: ThemeToggleLabels = {
  toLight: 'Switch to light mode',
  toDark: 'Switch to dark mode',
  titleLight: 'Light mode',
  titleDark: 'Dark mode'
}

export function getCurrentTheme(): ThemeMode {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function updateToggleButton(button: HTMLButtonElement, theme: ThemeMode): void {
  const isDark = theme === 'dark'
  button.setAttribute('aria-pressed', String(isDark))
  button.setAttribute(
    'aria-label',
    isDark ? currentLabels.toLight : currentLabels.toDark
  )
  button.setAttribute(
    'title',
    isDark ? currentLabels.titleLight : currentLabels.titleDark
  )
}

export function setThemeToggleLabels(
  labels: ThemeToggleLabels,
  buttonId?: string
): void {
  currentLabels = { ...labels }
  if (buttonId) {
    const button = document.getElementById(buttonId) as HTMLButtonElement | null
    if (button) {
      updateToggleButton(button, getCurrentTheme())
    }
  }
}

function applyThemeDom(theme: ThemeMode, button?: HTMLButtonElement | null): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  if (button) {
    updateToggleButton(button, theme)
  }
}

export function applyTheme(theme: ThemeMode, button?: HTMLButtonElement | null): void {
  applyThemeDom(theme, button)
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Ignorar erros de storage em contextos restritos
  }
}

function startViewTransitionIfSupported(update: () => void): ViewTransitionResult | null {
  const doc = document as Document & DocumentWithViewTransition
  if (typeof doc.startViewTransition !== 'function') {
    return null
  }
  return doc.startViewTransition(update)
}

export function initThemeToggle(buttonId: string): void {
  const button = document.getElementById(buttonId) as HTMLButtonElement | null
  if (!button) return

  updateToggleButton(button, getCurrentTheme())

  button.addEventListener('click', () => {
    const next: ThemeMode = getCurrentTheme() === 'dark' ? 'light' : 'dark'
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      applyTheme(next, button)
      return
    }

    const rect = button.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )

    const transition = startViewTransitionIfSupported(() => {
      applyTheme(next, button)
    })

    if (!transition) {
      applyTheme(next, button)
      return
    }

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 950,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        )
      })
      .catch(() => {
        // Ignorar caso a transição seja interrompida
      })
  })

  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return
    if (event.newValue !== 'light' && event.newValue !== 'dark') return
    applyThemeDom(event.newValue, button)
  })
}
