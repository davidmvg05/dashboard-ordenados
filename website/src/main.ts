import './styles/main.css'
import { APP_VERSION, AUTHOR_LINKS, DOWNLOAD_URL, GITHUB_REPO_URL } from './config'
import { initDemo } from './demo'
import { initThemeToggle } from './theme'

function bindLinks(): void {
  document.querySelectorAll<HTMLAnchorElement>('[data-download-link]').forEach((el) => {
    el.href = DOWNLOAD_URL
    el.setAttribute('rel', 'noopener noreferrer')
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

bindLinks()
initThemeToggle('page-theme-toggle')
initDemo('demo-mount')
