import { initI18n } from './i18n'
import { bindLinks } from './links'
import { initThemeToggle } from './theme'

function initLazyDemo(mountId: string): void {
  const mount = document.getElementById(mountId)
  if (!mount) return

  let loaded = false
  let observer: IntersectionObserver | null = null
  const demoLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href="#dashboard"]'))

  const loadDemo = (): void => {
    if (loaded) return
    loaded = true
    observer?.disconnect()
    observer = null
    demoLinks.forEach((link) => link.removeEventListener('click', loadDemo))

    void import('./demo').then(({ initDemo }) => {
      initDemo(mountId)
    })
  }

  if (window.location.hash === '#dashboard') {
    loadDemo()
    return
  }

  demoLinks.forEach((link) => link.addEventListener('click', loadDemo, { once: true }))

  if (typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadDemo()
        }
      },
      { rootMargin: '400px' }
    )
    observer.observe(mount)
  } else if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => loadDemo(), { timeout: 1500 })
  } else {
    window.setTimeout(loadDemo, 300)
  }
}

function initHeroVideo(): void {
  const video = document.querySelector<HTMLVideoElement>('.hero-video')
  if (!video) return

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion) {
    video.removeAttribute('autoplay')
    video.autoplay = false
    video.pause()
    return
  }

  if (typeof IntersectionObserver !== 'function') return

  let userPaused = false
  let autoPausing = false

  video.addEventListener('pause', () => {
    if (autoPausing) {
      autoPausing = false
      return
    }
    if (!video.ended) {
      userPaused = true
    }
  })

  video.addEventListener('play', () => {
    userPaused = false
    autoPausing = false
  })

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0]
      if (!entry) return

      if (entry.isIntersecting) {
        if (!userPaused && video.paused) {
          void video.play().catch(() => {
            // Ignore autoplay restriction errors
          })
        }
      } else if (!video.paused) {
        autoPausing = true
        video.pause()
      }
    },
    { threshold: 0.15 }
  )

  observer.observe(video)
}

bindLinks()
initThemeToggle('page-theme-toggle')
initI18n()
initHeroVideo()
initLazyDemo('demo-mount')
