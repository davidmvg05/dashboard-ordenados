import { initI18n } from './i18n'
import { bindLinks } from './links'
import { initThemeToggle } from './theme'

bindLinks()
initThemeToggle('page-theme-toggle')
initI18n()
