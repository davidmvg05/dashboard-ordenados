const STORAGE_KEY = 'ordenados-website-theme'

export type ThemeMode = 'light' | 'dark'

export function getCurrentTheme(): ThemeMode {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function updateToggleButton(button: HTMLButtonElement, theme: ThemeMode): void {
  const isDark = theme === 'dark'
  button.setAttribute('aria-pressed', String(isDark))
  button.setAttribute(
    'aria-label',
    isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'
  )
  button.setAttribute('title', isDark ? 'Modo claro' : 'Modo escuro')
}

export function applyTheme(theme: ThemeMode, button?: HTMLButtonElement | null): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Ignorar erros de storage em contextos restritos
  }
  if (button) {
    updateToggleButton(button, theme)
  }
}

export function initThemeToggle(buttonId: string): void {
  const button = document.getElementById(buttonId) as HTMLButtonElement | null
  if (!button) return

  updateToggleButton(button, getCurrentTheme())

  button.addEventListener('click', () => {
    const next: ThemeMode = getCurrentTheme() === 'dark' ? 'light' : 'dark'
    applyTheme(next, button)
  })
}
