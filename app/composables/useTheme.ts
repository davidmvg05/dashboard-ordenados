export type ThemePreference = 'light' | 'dark' | 'system'

export type ThemeTransitionOrigin = Event | HTMLElement | { x: number; y: number } | null

interface ViewTransitionResult {
  readonly ready: Promise<unknown>
}

interface DocumentWithViewTransition {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionResult
}

let lastPointerOrigin: { x: number; y: number; time: number } | null = null
let pointerTrackerAttached = false

function ensurePointerTracker(): void {
  if (!import.meta.client || pointerTrackerAttached) return
  pointerTrackerAttached = true
  window.addEventListener(
    'pointerdown',
    (ev: PointerEvent) => {
      if (ev.clientX > 0 || ev.clientY > 0) {
        lastPointerOrigin = { x: ev.clientX, y: ev.clientY, time: Date.now() }
      }
    },
    { capture: true, passive: true }
  )
}

function applyDomTheme(isDark: boolean): void {
  if (!import.meta.client) return
  document.documentElement.classList.toggle('dark', isDark)
  void window.api?.window?.setTitleBarTheme(isDark)
}

function resolveTransitionOrigin(origin?: ThemeTransitionOrigin): { x: number; y: number } {
  const fallback = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2
  }
  if (!origin) return fallback

  if (
    typeof origin === 'object' &&
    'x' in origin &&
    'y' in origin &&
    typeof origin.x === 'number' &&
    typeof origin.y === 'number' &&
    Number.isFinite(origin.x) &&
    Number.isFinite(origin.y)
  ) {
    return { x: origin.x, y: origin.y }
  }

  const getElementCenter = (el: unknown): { x: number; y: number } | null => {
    if (!(el instanceof Element)) return null
    const target =
      el.closest('button, [role="menuitemcheckbox"], [role="menuitem"]') ?? el
    const rect = target.getBoundingClientRect()
    if (rect.width <= 0 && rect.height <= 0) return null
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    }
  }

  const fromEvent = (ev: Event): { x: number; y: number } | null => {
    const fromCurrent = getElementCenter(ev.currentTarget)
    if (fromCurrent) return fromCurrent
    const fromTarget = getElementCenter(ev.target)
    if (fromTarget) return fromTarget
    if (ev instanceof MouseEvent && (ev.clientX > 0 || ev.clientY > 0)) {
      return { x: ev.clientX, y: ev.clientY }
    }
    if ('detail' in ev && ev.detail && typeof ev.detail === 'object') {
      const original = (ev.detail as { originalEvent?: unknown }).originalEvent
      if (original instanceof Event) {
        return fromEvent(original)
      }
    }
    return null
  }

  if (origin instanceof Element) {
    return getElementCenter(origin) ?? fallback
  }

  if (origin instanceof Event) {
    const resolved = fromEvent(origin)
    if (resolved) return resolved
  }

  if (lastPointerOrigin && Date.now() - lastPointerOrigin.time < 1000) {
    return { x: lastPointerOrigin.x, y: lastPointerOrigin.y }
  }

  if (document.activeElement instanceof HTMLElement) {
    const fromActive = getElementCenter(document.activeElement)
    if (fromActive) return fromActive
  }

  return fallback
}

export function useTheme() {
  ensurePointerTracker()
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

  function setThemeWithTransition(
    next: ThemePreference,
    origin?: ThemeTransitionOrigin,
    persist = true
  ): void {
    if (!import.meta.client) {
      setTheme(next, persist)
      return
    }

    const resolvedDark =
      next === 'dark' ||
      (next === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    const currentlyDark = document.documentElement.classList.contains('dark')
    if (resolvedDark === currentlyDark) {
      setTheme(next, persist)
      return
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const doc = document as Document & DocumentWithViewTransition
    if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
      setTheme(next, persist)
      return
    }

    const { x, y } = resolveTransitionOrigin(origin)
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )

    const transition = doc.startViewTransition(() => {
      setTheme(next, persist)
    })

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
            duration: 600,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        )
      })
      .catch(() => {
        // Ignore silently if transition is interrupted by rapid clicks
      })
  }

  function toggleTheme(origin?: ThemeTransitionOrigin): void {
    setThemeWithTransition(isDark.value ? 'light' : 'dark', origin, true)
  }

  return {
    theme,
    isDark,
    toggleTheme,
    setTheme,
    setThemeWithTransition
  }
}
