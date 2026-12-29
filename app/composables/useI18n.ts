import type { AppLanguage, DocumentType } from '#shared/types'
import {
  INTL_LOCALES,
  LANGUAGE_OPTIONS,
  MESSAGES,
  MONTHS_FULL,
  MONTHS_SHORT,
  type MessageKey
} from '~/locales/messages'

const LANGUAGE_STORAGE_KEY = 'ordenados-language'
const VALID_LANGUAGES: readonly AppLanguage[] = ['de', 'en', 'es', 'fr', 'pt']

function isAppLanguage(value: unknown): value is AppLanguage {
  return typeof value === 'string' && (VALID_LANGUAGES as readonly string[]).includes(value)
}

function readStoredLanguage(): AppLanguage {
  if (!import.meta.client) return 'en'
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (isAppLanguage(raw)) return raw
  } catch {
    // Ignore storage errors
  }
  return 'en'
}

export function useI18n() {
  const language = useState<AppLanguage>('app:language', () => readStoredLanguage())

  const intlLocale = computed<string>(() => INTL_LOCALES[language.value])
  const months = computed<readonly string[]>(() => MONTHS_FULL[language.value])
  const monthsShort = computed<readonly string[]>(() => MONTHS_SHORT[language.value])

  function applyDocumentLang(lang: AppLanguage): void {
    if (!import.meta.client) return
    document.documentElement.lang = INTL_LOCALES[lang]
  }

  function setLanguage(lang: AppLanguage, persist = true): void {
    if (!isAppLanguage(lang)) return
    language.value = lang
    if (import.meta.client) {
      applyDocumentLang(lang)
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang)
      } catch {
        // Ignore storage errors
      }
      if (persist && window.api?.app?.setLanguage) {
        void window.api.app.setLanguage(lang)
      }
    }
  }

  function t(key: MessageKey, params?: Record<string, string | number>): string {
    const dict = MESSAGES[language.value] ?? MESSAGES.pt
    let text = dict[key] ?? MESSAGES.pt[key] ?? key
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replaceAll(`{${k}}`, String(v))
      }
    }
    return text
  }

  function docTypeLabel(docType: DocumentType): string {
    switch (docType) {
      case 'Ordenado': return t('docType.salary')
      case 'Subsídio de Férias': return t('docType.holidayAllowance')
      case 'Subsídio de Natal': return t('docType.christmasAllowance')
      case 'Outro': return t('docType.other')
      default: return docType
    }
  }

  const exactFormatters = new Map<string, Intl.NumberFormat>()
  const roundedFormatters = new Map<string, Intl.NumberFormat>()

  function formatCurrency(amount: number, exact = true): string {
    const loc = intlLocale.value
    const cache = exact ? exactFormatters : roundedFormatters
    let formatter = cache.get(loc)
    if (!formatter) {
      formatter = new Intl.NumberFormat(loc, {
        style: 'currency',
        currency: 'EUR',
        ...(exact ? {} : { maximumFractionDigits: 0 })
      })
      cache.set(loc, formatter)
    }
    return formatter.format(amount)
  }

  if (import.meta.client) {
    applyDocumentLang(language.value)
  }

  return {
    language,
    languageOptions: LANGUAGE_OPTIONS,
    intlLocale,
    months,
    monthsShort,
    t,
    docTypeLabel,
    setLanguage,
    formatCurrency
  }
}
