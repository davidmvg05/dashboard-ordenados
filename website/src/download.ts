import {
  APP_VERSION,
  DOWNLOAD_AVAILABLE,
  DOWNLOAD_TARGETS,
  INTEGRITY_README_URL,
  type DownloadTarget,
  type DownloadTargetId
} from './config'
import { SITE_LOCALE_EVENT, getSiteStrings } from './i18n'

export const DOWNLOAD_TARGET_STORAGE_KEY = 'ordenados-website-download-target'

const DEFAULT_TARGET_ID: DownloadTargetId = 'win-x64'

interface NavigatorUADataLike {
  readonly platform?: string
  readonly architecture?: string
  getHighEntropyValues?(
    hints: readonly string[]
  ): Promise<{ readonly architecture?: string }>
}

interface DownloadSplitInstance {
  readonly root: HTMLElement
  readonly mainLink: HTMLAnchorElement
  readonly labelEl: HTMLElement | null
  readonly subEl: HTMLElement | null
  readonly toggleBtn: HTMLButtonElement
  readonly menuEl: HTMLElement
  readonly tipEl: HTMLElement | null
  readonly noteEl: HTMLElement | null
  readonly options: HTMLButtonElement[]
}

let initialized = false

export function isDownloadTargetId(value: string | null | undefined): value is DownloadTargetId {
  return DOWNLOAD_TARGETS.some((target) => target.id === value)
}

function getTargetById(id: DownloadTargetId): DownloadTarget {
  return DOWNLOAD_TARGETS.find((target) => target.id === id) ?? DOWNLOAD_TARGETS[0]
}

function readStoredTarget(): DownloadTargetId | null {
  try {
    const saved = window.localStorage.getItem(DOWNLOAD_TARGET_STORAGE_KEY)
    if (isDownloadTargetId(saved)) {
      return saved
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return null
}

function saveTarget(id: DownloadTargetId): void {
  try {
    window.localStorage.setItem(DOWNLOAD_TARGET_STORAGE_KEY, id)
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function detectInitialTargetSync(): DownloadTargetId {
  const nav = navigator as Navigator & { readonly userAgentData?: NavigatorUADataLike }
  const ua = navigator.userAgent || ''
  const platform = nav.userAgentData?.platform || navigator.platform || ''

  if (/linux/i.test(platform) || (/linux/i.test(ua) && !/android/i.test(ua))) {
    return 'linux-appimage'
  }

  if (
    /win/i.test(platform) ||
    /windows/i.test(ua)
  ) {
    if (
      /arm64|aarch64|woa/i.test(ua) ||
      nav.userAgentData?.architecture?.toLowerCase() === 'arm'
    ) {
      return 'win-arm64'
    }
    return 'win-x64'
  }

  return DEFAULT_TARGET_ID
}

function handleDisabledClick(event: MouseEvent): void {
  event.preventDefault()
}

function handleDisabledKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
  }
}

function buildMenuOptions(menuEl: HTMLElement): HTMLButtonElement[] {
  const fragment = document.createDocumentFragment()
  const buttons: HTMLButtonElement[] = []

  for (const target of DOWNLOAD_TARGETS) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.setAttribute('role', 'menuitemradio')
    btn.className = 'download-option'
    btn.dataset.downloadTarget = target.id
    btn.setAttribute('aria-checked', 'false')

    const labelSpan = document.createElement('span')
    labelSpan.className = 'download-option-label'
    labelSpan.textContent = target.label

    const checkSpan = document.createElement('span')
    checkSpan.className = 'download-option-check'
    checkSpan.setAttribute('aria-hidden', 'true')
    checkSpan.textContent = '✓'

    btn.append(labelSpan, checkSpan)
    fragment.append(btn)
    buttons.push(btn)
  }

  menuEl.replaceChildren(fragment)
  return buttons
}

export function initDownloadButtons(): void {
  const roots = Array.from(document.querySelectorAll<HTMLElement>('[data-download-split]'))
  if (roots.length === 0 || initialized) {
    return
  }
  initialized = true

  document.querySelectorAll<HTMLAnchorElement>('[data-integrity-link]').forEach((link) => {
    link.href = INTEGRITY_README_URL
    link.setAttribute('target', '_blank')
    link.setAttribute('rel', 'noopener noreferrer')
  })

  const instances: DownloadSplitInstance[] = []

  for (const root of roots) {
    const mainLink = root.querySelector<HTMLAnchorElement>('[data-download-main]')
    const toggleBtn = root.querySelector<HTMLButtonElement>('[data-download-toggle]')
    const menuEl = root.querySelector<HTMLElement>('[data-download-menu]')

    if (!mainLink || !toggleBtn || !menuEl) {
      continue
    }

    const options = buildMenuOptions(menuEl)
    instances.push({
      root,
      mainLink,
      labelEl: mainLink.querySelector<HTMLElement>('[data-download-label]'),
      subEl: mainLink.querySelector<HTMLElement>('[data-download-sub]'),
      toggleBtn,
      menuEl,
      tipEl: root.querySelector<HTMLElement>('[data-download-tip]'),
      noteEl: root.querySelector<HTMLElement>('[data-download-note]'),
      options
    })
  }

  if (instances.length === 0) {
    return
  }

  const storedTarget = readStoredTarget()
  let currentTargetId: DownloadTargetId = storedTarget ?? detectInitialTargetSync()
  let userSelected = storedTarget !== null

  const closeInstance = (instance: DownloadSplitInstance, restoreFocus: boolean): void => {
    if (instance.menuEl.hidden) return
    instance.menuEl.hidden = true
    instance.toggleBtn.setAttribute('aria-expanded', 'false')
    instance.root.removeAttribute('data-menu-open')
    if (restoreFocus) {
      instance.toggleBtn.focus({ preventScroll: true })
    }
  }

  const closeAllExcept = (keep?: DownloadSplitInstance): void => {
    for (const instance of instances) {
      if (instance !== keep) {
        closeInstance(instance, false)
      }
    }
  }

  const openInstance = (
    instance: DownloadSplitInstance,
    focusTarget: 'active' | 'first' | 'last'
  ): void => {
    closeAllExcept(instance)
    instance.menuEl.hidden = false
    instance.toggleBtn.setAttribute('aria-expanded', 'true')
    instance.root.setAttribute('data-menu-open', 'true')

    if (instance.options.length === 0) return
    if (focusTarget === 'first') {
      instance.options[0]?.focus({ preventScroll: true })
    } else if (focusTarget === 'last') {
      instance.options[instance.options.length - 1]?.focus({ preventScroll: true })
    } else {
      const active =
        instance.options.find((btn) => btn.dataset.downloadTarget === currentTargetId) ??
        instance.options[0]
      active?.focus({ preventScroll: true })
    }
  }

  const renderAll = (): void => {
    const target = getTargetById(currentTargetId)
    const strings = getSiteStrings()

    for (const instance of instances) {
      const { root, mainLink, labelEl, subEl, toggleBtn, tipEl, noteEl, options } = instance

      toggleBtn.setAttribute('aria-label', strings.downloadChoosePlatform)
      toggleBtn.setAttribute('title', strings.downloadChoosePlatform)

      if (DOWNLOAD_AVAILABLE) {
        mainLink.href = target.url
        mainLink.setAttribute('rel', 'noopener noreferrer')
        mainLink.removeAttribute('aria-disabled')
        mainLink.removeAttribute('tabindex')
        mainLink.classList.remove('is-disabled')
        mainLink.removeEventListener('click', handleDisabledClick)
        mainLink.removeEventListener('keydown', handleDisabledKeydown)
        if (labelEl) {
          labelEl.dataset.i18n = 'downloadLabel'
          labelEl.textContent = strings.downloadLabel
        }
      } else {
        mainLink.removeAttribute('href')
        mainLink.removeAttribute('rel')
        mainLink.setAttribute('aria-disabled', 'true')
        mainLink.setAttribute('tabindex', '0')
        mainLink.classList.add('is-disabled')
        mainLink.removeEventListener('click', handleDisabledClick)
        mainLink.addEventListener('click', handleDisabledClick)
        mainLink.removeEventListener('keydown', handleDisabledKeydown)
        mainLink.addEventListener('keydown', handleDisabledKeydown)
        if (labelEl) {
          labelEl.dataset.i18n = 'downloadComingSoon'
          labelEl.textContent = strings.downloadComingSoon
        }
      }

      if (subEl) {
        subEl.textContent = `${target.label} · v${APP_VERSION}`
      }

      if (target.isWindows) {
        root.setAttribute('data-unsigned-visible', 'true')
        if (tipEl) {
          tipEl.hidden = false
          if (tipEl.id) {
            mainLink.setAttribute('aria-describedby', tipEl.id)
          }
        }
        if (noteEl) {
          noteEl.hidden = false
        }
      } else {
        root.removeAttribute('data-unsigned-visible')
        mainLink.removeAttribute('aria-describedby')
        if (tipEl) {
          tipEl.hidden = true
        }
        if (noteEl) {
          noteEl.hidden = true
        }
      }

      for (const opt of options) {
        const isCurrent = opt.dataset.downloadTarget === currentTargetId
        opt.setAttribute('aria-checked', String(isCurrent))
      }
    }
  }

  const selectTarget = (next: DownloadTargetId, source?: DownloadSplitInstance): void => {
    userSelected = true
    currentTargetId = next
    saveTarget(next)
    renderAll()
    if (source) {
      closeInstance(source, true)
    } else {
      closeAllExcept()
    }
  }

  for (const instance of instances) {
    const { toggleBtn, menuEl, options } = instance

    toggleBtn.addEventListener('click', (event: MouseEvent) => {
      event.stopPropagation()
      if (!menuEl.hidden) {
        closeInstance(instance, false)
      } else {
        openInstance(instance, 'active')
      }
    })

    toggleBtn.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        openInstance(instance, 'first')
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        openInstance(instance, 'last')
      } else if (event.key === 'Escape' && !menuEl.hidden) {
        event.preventDefault()
        closeInstance(instance, true)
      }
    })

    menuEl.addEventListener('keydown', (event: KeyboardEvent) => {
      if (options.length === 0) return
      const currentIndex = options.indexOf(document.activeElement as HTMLButtonElement)

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % options.length : 0
        options[nextIndex]?.focus({ preventScroll: true })
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        const prevIndex =
          currentIndex >= 0
            ? (currentIndex - 1 + options.length) % options.length
            : options.length - 1
        options[prevIndex]?.focus({ preventScroll: true })
      } else if (event.key === 'Home') {
        event.preventDefault()
        options[0]?.focus({ preventScroll: true })
      } else if (event.key === 'End') {
        event.preventDefault()
        options[options.length - 1]?.focus({ preventScroll: true })
      } else if (event.key === 'Escape') {
        event.preventDefault()
        closeInstance(instance, true)
      } else if (event.key === 'Tab') {
        closeInstance(instance, false)
      }
    })

    for (const opt of options) {
      opt.addEventListener('click', () => {
        const value = opt.dataset.downloadTarget
        if (isDownloadTargetId(value)) {
          selectTarget(value, instance)
        }
      })
    }
  }

  document.addEventListener('click', (event: MouseEvent) => {
    const targetNode = event.target as Node | null
    for (const instance of instances) {
      if (instance.menuEl.hidden) continue
      if (
        targetNode &&
        (instance.toggleBtn.contains(targetNode) || instance.menuEl.contains(targetNode))
      ) {
        continue
      }
      closeInstance(instance, false)
    }
  })

  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key !== DOWNLOAD_TARGET_STORAGE_KEY) return
    if (!isDownloadTargetId(event.newValue)) return
    userSelected = true
    currentTargetId = event.newValue
    renderAll()
  })

  window.addEventListener(SITE_LOCALE_EVENT, () => {
    renderAll()
  })

  renderAll()

  if (!userSelected && currentTargetId === 'win-x64') {
    const nav = navigator as Navigator & { readonly userAgentData?: NavigatorUADataLike }
    if (typeof nav.userAgentData?.getHighEntropyValues === 'function') {
      void nav.userAgentData
        .getHighEntropyValues(['architecture'])
        .then((values) => {
          if (!userSelected && values.architecture?.toLowerCase() === 'arm') {
            currentTargetId = 'win-arm64'
            renderAll()
          }
        })
        .catch(() => {
          // Ignore User-Agent Client Hints errors
        })
    }
  }
}
