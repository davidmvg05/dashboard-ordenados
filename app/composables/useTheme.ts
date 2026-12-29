export type ThemePreference = 'light' | 'dark' | 'system'

function applyDomTheme(isDark: boolean): void {
  if (!import.meta.client) return
  document.documentElement.classList.toggle('dark', isDark)
  void window.api?.window?.setTitleBarTheme(isDark)
}

export function useTheme() {
  const colorMode = useColorMode()

  const theme = computed<ThemePreference>({
    get: () => {
      const pref = colorMode.preference
      if (pref === 'light' || pref === 'dark' || pref === 'system') return pref
      return 'system'
    },
    set: (value) => {
      colorMode.preference = value
    }
  })

  const isDark = computed<boolean>(() => colorMode.value === 'dark')

  function setTheme(next: ThemePreference, persist = true): void {
    colorMode.preference = next
    if (import.meta.client) {
      const resolvedDark =
        next === 'dark' ||
        (next === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
      applyDomTheme(resolvedDark)
      if (persist && window.api?.settings) {
        void window.api.settings.update({ theme: next })
      }
    }
  }

  function toggleTheme(): void {
    setTheme(isDark.value ? 'light' : 'dark')
  }

  return {
    theme,
    isDark,
    toggleTheme,
    setTheme
  }
}
