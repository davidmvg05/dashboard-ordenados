import { APP_VERSION, AUTHOR_LINKS, DOWNLOAD_AVAILABLE, DOWNLOAD_URL, GITHUB_REPO_URL } from './config'

function handleDisabledClick(event: MouseEvent): void {
  event.preventDefault()
}

export function bindLinks(): void {
  document.querySelectorAll<HTMLAnchorElement>('[data-download-link]').forEach((el) => {
    const label = el.querySelector<HTMLElement>('[data-i18n="downloadLabel"], [data-i18n="downloadComingSoon"]')
    if (DOWNLOAD_AVAILABLE) {
      el.href = DOWNLOAD_URL
      el.setAttribute('rel', 'noopener noreferrer')
      el.removeAttribute('aria-disabled')
      el.removeAttribute('tabindex')
      el.classList.remove('is-disabled')
      el.removeEventListener('click', handleDisabledClick)
      if (label) {
        label.dataset.i18n = 'downloadLabel'
      }
    } else {
      el.removeAttribute('href')
      el.removeAttribute('rel')
      el.setAttribute('aria-disabled', 'true')
      el.setAttribute('tabindex', '-1')
      el.classList.add('is-disabled')
      el.removeEventListener('click', handleDisabledClick)
      el.addEventListener('click', handleDisabledClick)
      if (label) {
        label.dataset.i18n = 'downloadComingSoon'
      }
    }
  })

  document.querySelectorAll<HTMLAnchorElement>('[data-github-repo]').forEach((el) => {
    el.href = GITHUB_REPO_URL
    el.setAttribute('target', '_blank')
    el.setAttribute('rel', 'noopener noreferrer')
  })

  document.querySelectorAll<HTMLAnchorElement>('[data-author-linkedin]').forEach((el) => {
    el.href = AUTHOR_LINKS.linkedin
    el.setAttribute('target', '_blank')
    el.setAttribute('rel', 'noopener noreferrer')
  })

  document.querySelectorAll<HTMLAnchorElement>('[data-author-portfolio]').forEach((el) => {
    el.href = AUTHOR_LINKS.portfolio
    el.setAttribute('target', '_blank')
    el.setAttribute('rel', 'noopener noreferrer')
  })

  document.querySelectorAll<HTMLAnchorElement>('[data-author-github]').forEach((el) => {
    el.href = AUTHOR_LINKS.github
    el.setAttribute('target', '_blank')
    el.setAttribute('rel', 'noopener noreferrer')
  })

  document.querySelectorAll<HTMLElement>('[data-app-version]').forEach((el) => {
    el.textContent = APP_VERSION
  })
}
