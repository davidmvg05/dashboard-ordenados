import {
  APP_VERSION,
  DOWNLOAD_AVAILABLE,
  DOWNLOAD_TARGETS,
  INTEGRITY_README_URL,
  type DownloadPlatform,
  type DownloadTargetId
} from './config'
import { SITE_LOCALE_EVENT, getSiteStrings } from './i18n'

export const DOWNLOAD_TARGET_STORAGE_KEY = 'ordenados-website-download-target'

interface NavigatorUADataLike {
  readonly platform?: string
  readonly architecture?: string
  getHighEntropyValues?(hints: readonly string[]): Promise<{ readonly architecture?: string }>
}

export function isDownloadTargetId(value: string | null | undefined): value is DownloadTargetId {
  return DOWNLOAD_TARGETS.some((target) => target.id === value)
}

function platformOf(id: DownloadTargetId): DownloadPlatform {
  return id.startsWith('win-') ? 'windows' : 'linux'
}

function readStoredTarget(): DownloadTargetId | null {
  try {
    const saved = window.localStorage.getItem(DOWNLOAD_TARGET_STORAGE_KEY)
    return isDownloadTargetId(saved) ? saved : null
  } catch {
    return null
  }
}

function saveTarget(id: DownloadTargetId): void {
  try {
    window.localStorage.setItem(DOWNLOAD_TARGET_STORAGE_KEY, id)
  } catch {
    // Storage may be unavailable.
  }
}

function detectTarget(): DownloadTargetId {
  const nav = navigator as Navigator & { readonly userAgentData?: NavigatorUADataLike }
  const platform = nav.userAgentData?.platform || navigator.platform || ''
  const ua = navigator.userAgent || ''
  if (/linux/i.test(platform) || (/linux/i.test(ua) && !/android/i.test(ua))) {
    return /android/i.test(ua) ? 'win-x64' : 'linux-appimage'
  }
  if (/win/i.test(platform) || /windows/i.test(ua)) {
    return /arm64|aarch64|woa/i.test(ua) || nav.userAgentData?.architecture === 'arm'
      ? 'win-arm64'
      : 'win-x64'
  }
  return 'win-x64'
}

interface Split {
  readonly root: HTMLElement
  readonly main: HTMLAnchorElement
  readonly toggle: HTMLButtonElement
  readonly popup: HTMLElement
  readonly tabs: HTMLButtonElement[]
  readonly menu: HTMLElement
  readonly tip: HTMLElement
  readonly info: HTMLButtonElement
}

export function initDownloadButtons(): void {
  const splits: Split[] = []
  for (const root of document.querySelectorAll<HTMLElement>('[data-download-split]')) {
    const main = root.querySelector<HTMLAnchorElement>('[data-download-main]')
    const toggle = root.querySelector<HTMLButtonElement>('[data-download-toggle]')
    const popup = root.querySelector<HTMLElement>('[data-download-menu]')
    const menu = root.querySelector<HTMLElement>('[data-download-options]')
    const tip = root.querySelector<HTMLElement>('[data-download-tip]')
    const info = root.querySelector<HTMLButtonElement>('[data-download-info]')
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-download-platform]'))
    if (main && toggle && popup && menu && tip && info && tabs.length === 2) {
      splits.push({ root, main, toggle, popup, tabs, menu, tip, info })
    }
  }
  if (!splits.length) return

  const stored = readStoredTarget()
  let selected = stored ?? detectTarget()
  let userSelected = stored !== null

  const close = (split: Split, restoreFocus = false): void => {
    split.popup.hidden = true
    split.toggle.setAttribute('aria-expanded', 'false')
    split.root.removeAttribute('data-menu-open')
    if (restoreFocus) split.toggle.focus({ preventScroll: true })
  }

  const hideTip = (split: Split): void => {
    split.root.removeAttribute('data-tip-open')
    split.info.setAttribute('aria-expanded', 'false')
    split.tip.hidden = true
  }

  const showTip = (split: Split): void => {
    if (!selected.startsWith('win-') || !split.popup.hidden) return
    split.tip.hidden = false
    split.root.setAttribute('data-tip-open', 'true')
    split.info.setAttribute('aria-expanded', 'true')
  }

  const renderMenu = (split: Split, platform: DownloadPlatform): void => {
    for (const tab of split.tabs) {
      const active = tab.dataset.downloadPlatform === platform
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
      if (active) {
        split.menu.setAttribute('aria-labelledby', tab.id)
        split.menu.parentElement?.setAttribute('aria-labelledby', tab.id)
      }
    }
    const fragment = document.createDocumentFragment()
    let group: HTMLElement | null = null
    for (const target of DOWNLOAD_TARGETS.filter((item) => platformOf(item.id) === platform)) {
      const architecture = target.id === 'win-arm64' ? 'ARM64' : 'x64'
      if (!group || target.id === 'win-arm64') {
        group = document.createElement('div')
        group.className = 'download-option-group'
        group.setAttribute('role', 'group')
        group.setAttribute('aria-label', architecture)
        const heading = document.createElement('span')
        heading.className = 'download-option-heading'
        heading.setAttribute('aria-hidden', 'true')
        heading.textContent = architecture
        group.append(heading)
        fragment.append(group)
      }
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'download-option'
      button.tabIndex = target.id === selected ? 0 : -1
      button.setAttribute('role', 'menuitemradio')
      button.setAttribute('aria-checked', String(target.id === selected))
      button.dataset.downloadTarget = target.id
      const label = document.createElement('span')
      label.textContent = target.id.startsWith('win-')
        ? getSiteStrings().downloadInstaller
        : target.id === 'linux-appimage' ? 'AppImage' : target.id === 'linux-deb' ? 'deb' : 'rpm'
      const check = document.createElement('span')
      check.className = 'download-option-check'
      check.setAttribute('aria-hidden', 'true')
      check.textContent = '✓'
      button.append(label, check)
      group.append(button)
    }
    split.menu.replaceChildren(fragment)
    if (!split.menu.querySelector('[aria-checked="true"]')) {
      const first = split.menu.querySelector<HTMLButtonElement>('[role="menuitemradio"]')
      if (first) first.tabIndex = 0
    }
  }

  const render = (): void => {
    const target = DOWNLOAD_TARGETS.find((item) => item.id === selected) ?? DOWNLOAD_TARGETS[0]
    const strings = getSiteStrings()
    for (const split of splits) {
      const label = split.main.querySelector<HTMLElement>('[data-download-label]')
      const sub = split.main.querySelector<HTMLElement>('[data-download-sub]')
      split.toggle.setAttribute('aria-label', strings.downloadChoosePlatform)
      split.info.setAttribute('aria-label', strings.downloadInformation)
      split.popup.querySelector('[role="tablist"]')?.setAttribute('aria-label', strings.downloadChoosePlatform)
      const version = split.popup.querySelector<HTMLElement>('.download-menu-version')
      if (version) version.textContent = `v${APP_VERSION}`
      if (DOWNLOAD_AVAILABLE) {
        split.main.href = target.url
        split.main.removeAttribute('aria-disabled')
        split.main.removeAttribute('tabindex')
        split.main.classList.remove('is-disabled')
        if (label) {
          label.dataset.i18n = 'downloadLabel'
          label.textContent = strings.downloadLabel
        }
      } else {
        split.main.removeAttribute('href')
        split.main.setAttribute('aria-disabled', 'true')
        split.main.tabIndex = 0
        split.main.classList.add('is-disabled')
        if (label) {
          label.dataset.i18n = 'downloadComingSoon'
          label.textContent = strings.downloadComingSoon
        }
      }
      if (sub) sub.textContent = `${target.label} · v${APP_VERSION}`
      split.root.toggleAttribute('data-unsigned-visible', target.isWindows)
      split.info.hidden = !target.isWindows
      if (target.isWindows) {
        split.main.setAttribute('aria-describedby', split.tip.id)
      } else {
        split.main.removeAttribute('aria-describedby')
        hideTip(split)
      }
      const link = split.tip.querySelector<HTMLAnchorElement>('[data-integrity-link]')
      if (link) link.href = INTEGRITY_README_URL
      const platform = split.tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')
      renderMenu(split, !split.popup.hidden && platform?.dataset.downloadPlatform === 'linux'
        ? 'linux' : platformOf(selected))
    }
  }

  const open = (split: Split, focusOption = false): void => {
    for (const other of splits) {
      close(other)
      hideTip(other)
    }
    renderMenu(split, platformOf(selected))
    split.popup.hidden = false
    split.toggle.setAttribute('aria-expanded', 'true')
    split.root.setAttribute('data-menu-open', 'true')
    const focus = focusOption
      ? split.menu.querySelector<HTMLButtonElement>('[aria-checked="true"]')
      : split.tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')
    focus?.focus({ preventScroll: true })
  }

  for (const split of splits) {
    let hovering = false
    let pinned = false
    let dismissed = false
    const ownsFocus = (): boolean =>
      split.main === document.activeElement || split.toggle === document.activeElement ||
      split.tip.contains(document.activeElement)
    const updateTip = (): void => {
      if (!hovering && !ownsFocus() && !pinned) dismissed = false
      if (!dismissed && (hovering || ownsFocus() || pinned)) showTip(split)
      else hideTip(split)
    }
    split.root.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') {
        hovering = true
        updateTip()
      }
    })
    split.root.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') {
        hovering = false
        updateTip()
      }
    })
    split.root.addEventListener('focusin', updateTip)
    split.root.addEventListener('focusout', (event) => {
      if (event.relatedTarget instanceof Node && split.root.contains(event.relatedTarget)) return
      window.setTimeout(() => {
        if (!split.root.contains(document.activeElement)) {
          pinned = false
          close(split)
        }
        updateTip()
      }, 0)
    })
    split.info.addEventListener('click', () => {
      pinned = !pinned
      dismissed = !pinned
      updateTip()
    })
    split.main.addEventListener('click', (event) => {
      if (!DOWNLOAD_AVAILABLE) event.preventDefault()
    })
    split.toggle.addEventListener('click', () => {
      pinned = false
      if (split.popup.hidden) open(split)
      else close(split)
    })
    split.toggle.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        open(split, true)
      }
    })
    for (const tab of split.tabs) {
      tab.addEventListener('click', () => {
        renderMenu(split, tab.dataset.downloadPlatform === 'linux' ? 'linux' : 'windows')
      })
      tab.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
        event.preventDefault()
        const next = event.key === 'Home' ? split.tabs[0]
          : event.key === 'End' ? split.tabs[1] : split.tabs[split.tabs.indexOf(tab) === 0 ? 1 : 0]
        if (next) {
          next.click()
          next.focus()
        }
      })
    }
    split.menu.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('[data-download-target]')
      const id = button?.dataset.downloadTarget
      if (!isDownloadTargetId(id)) return
      selected = id
      userSelected = true
      saveTarget(id)
      render()
      close(split, true)
    })
    split.popup.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close(split, true)
        return
      }
      if (event.key === 'Tab' && split.menu.contains(event.target as Node)) {
        close(split, true)
        return
      }
      if (split.tabs.includes(event.target as HTMLButtonElement) && event.key === 'ArrowDown') {
        event.preventDefault()
        split.menu.querySelector<HTMLButtonElement>('[role="menuitemradio"]')?.focus()
        return
      }
      const options = Array.from(split.menu.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'))
      const index = options.indexOf(event.target as HTMLButtonElement)
      if (index < 0) return
      let next: number
      if (event.key === 'ArrowDown') next = (index + 1) % options.length
      else if (event.key === 'ArrowUp') next = (index - 1 + options.length) % options.length
      else if (event.key === 'Home') next = 0
      else if (event.key === 'End') next = options.length - 1
      else return
      event.preventDefault()
      options[next]?.focus()
    })
    split.root.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && split.popup.hidden && !split.tip.hidden) {
        dismissed = true
        pinned = false
        if (split.tip.contains(document.activeElement)) split.main.focus({ preventScroll: true })
        hideTip(split)
      }
    })
    document.addEventListener('pointerdown', (event) => {
      if (!split.root.contains(event.target as Node)) {
        pinned = false
        dismissed = false
        close(split)
        hideTip(split)
      }
    })
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !split.tip.hidden && !split.root.contains(document.activeElement)) {
        dismissed = true
        pinned = false
        hideTip(split)
      }
    })
  }

  window.addEventListener('storage', (event) => {
    if (event.key === DOWNLOAD_TARGET_STORAGE_KEY && isDownloadTargetId(event.newValue)) {
      selected = event.newValue
      userSelected = true
      render()
    }
  })
  window.addEventListener(SITE_LOCALE_EVENT, render)
  render()

  const nav = navigator as Navigator & { readonly userAgentData?: NavigatorUADataLike }
  if (!stored && selected === 'win-x64' && nav.userAgentData?.getHighEntropyValues) {
    void nav.userAgentData.getHighEntropyValues(['architecture']).then((values) => {
      if (!userSelected && values.architecture?.toLowerCase() === 'arm') {
        selected = 'win-arm64'
        render()
      }
    }).catch(() => {})
  }
}
