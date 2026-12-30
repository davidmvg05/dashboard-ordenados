import { WEB3FORMS_ACCESS_KEY, WEB3FORMS_ENDPOINT } from './config'
import { SITE_LOCALE_EVENT, getSiteStrings, initI18n, type I18nKey } from './i18n'
import { bindLinks } from './links'
import { initThemeToggle } from './theme'

bindLinks()
initThemeToggle('page-theme-toggle')
initI18n()

const MAX_EMAIL_LENGTH = 254
const MAX_MESSAGE_LENGTH = 200
const COOLDOWN_MS = 10_000
const COOLDOWN_STORAGE_KEY = 'ordenados-contact-last-sent'
const REQUEST_TIMEOUT_MS = 10_000
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function readLastSuccessAt(): number {
  try {
    const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY)
    const parsed = raw ? Number(raw) : 0
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
  } catch {
    return 0
  }
}

function saveLastSuccessAt(timestamp: number): void {
  try {
    window.localStorage.setItem(COOLDOWN_STORAGE_KEY, String(timestamp))
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

type ErrorKey = Extract<
  I18nKey,
  | 'contactErrEmailRequired'
  | 'contactErrEmailInvalid'
  | 'contactErrMessageRequired'
  | 'contactErrMessageMax'
  | 'contactErrCooldown'
  | 'contactErrOffline'
  | 'contactErrTimeout'
  | 'contactErrGeneric'
>

interface Web3FormsResponse {
  success?: boolean
}

function validateEmail(raw: string): ErrorKey | null {
  const value = raw.trim()
  if (!value) {
    return 'contactErrEmailRequired'
  }
  if (
    value.length > MAX_EMAIL_LENGTH ||
    CONTROL_CHARS_RE.test(value) ||
    value.includes('..') ||
    !EMAIL_RE.test(value)
  ) {
    return 'contactErrEmailInvalid'
  }
  const atIndex = value.indexOf('@')
  const local = value.slice(0, atIndex)
  const domain = value.slice(atIndex + 1)
  if (
    local.startsWith('.') ||
    local.endsWith('.') ||
    domain.startsWith('.') ||
    domain.endsWith('.')
  ) {
    return 'contactErrEmailInvalid'
  }
  return null
}

function validateMessage(raw: string): ErrorKey | null {
  if (!raw.trim()) {
    return 'contactErrMessageRequired'
  }
  if (raw.length > MAX_MESSAGE_LENGTH) {
    return 'contactErrMessageMax'
  }
  return null
}

function initContactForm(): void {
  const form = document.getElementById('contact-form') as HTMLFormElement | null
  const emailInput = document.getElementById('contact-email') as HTMLInputElement | null
  const emailErrorEl = document.getElementById('contact-email-error') as HTMLElement | null
  const messageInput = document.getElementById('contact-message') as HTMLTextAreaElement | null
  const messageErrorEl = document.getElementById('contact-message-error') as HTMLElement | null
  const messageCountEl = document.getElementById('contact-message-count') as HTMLElement | null
  const botcheckInput = document.getElementById('contact-botcheck') as HTMLInputElement | null
  const statusEl = document.getElementById('contact-status') as HTMLElement | null
  const submitBtn = document.getElementById('contact-submit') as HTMLButtonElement | null
  const submitLabel = submitBtn?.querySelector('span') ?? null
  const successPanel = document.getElementById('contact-success') as HTMLElement | null

  if (
    !form ||
    !emailInput ||
    !emailErrorEl ||
    !messageInput ||
    !messageErrorEl ||
    !messageCountEl ||
    !botcheckInput ||
    !statusEl ||
    !submitBtn ||
    !successPanel
  ) {
    return
  }

  let isSubmitting = false
  let lastSuccessAt = readLastSuccessAt()
  let emailTouched = false
  let messageTouched = false
  let emailErrorKey: ErrorKey | null = null
  let messageErrorKey: ErrorKey | null = null
  let statusErrorKey: ErrorKey | null = null

  const updateCounter = (): void => {
    messageCountEl.textContent = `${messageInput.value.length}/${MAX_MESSAGE_LENGTH}`
  }

  const renderFieldError = (
    input: HTMLInputElement | HTMLTextAreaElement,
    errorEl: HTMLElement,
    key: ErrorKey | null
  ): void => {
    if (key) {
      errorEl.textContent = getSiteStrings()[key]
      errorEl.hidden = false
      input.setAttribute('aria-invalid', 'true')
      input.setAttribute('aria-describedby', errorEl.id)
    } else {
      errorEl.textContent = ''
      errorEl.hidden = true
      input.setAttribute('aria-invalid', 'false')
      input.removeAttribute('aria-describedby')
    }
  }

  const renderStatus = (key: ErrorKey | null): void => {
    statusErrorKey = key
    if (key) {
      statusEl.textContent = getSiteStrings()[key]
      statusEl.hidden = false
    } else {
      statusEl.textContent = ''
      statusEl.hidden = true
    }
  }

  const setSubmitState = (loading: boolean): void => {
    isSubmitting = loading
    submitBtn.disabled = loading
    if (loading) {
      submitBtn.setAttribute('aria-busy', 'true')
    } else {
      submitBtn.removeAttribute('aria-busy')
    }
    if (submitLabel) {
      submitLabel.textContent = loading
        ? getSiteStrings().contactSending
        : getSiteStrings().contactSubmit
    }
  }

  const runEmailValidation = (): ErrorKey | null => {
    emailErrorKey = validateEmail(emailInput.value)
    renderFieldError(emailInput, emailErrorEl, emailErrorKey)
    return emailErrorKey
  }

  const runMessageValidation = (): ErrorKey | null => {
    messageErrorKey = validateMessage(messageInput.value)
    renderFieldError(messageInput, messageErrorEl, messageErrorKey)
    return messageErrorKey
  }

  const resetFormState = (): void => {
    form.reset()
    emailTouched = false
    messageTouched = false
    emailErrorKey = null
    messageErrorKey = null
    renderFieldError(emailInput, emailErrorEl, null)
    renderFieldError(messageInput, messageErrorEl, null)
    renderStatus(null)
    updateCounter()
    setSubmitState(false)
  }

  const showSuccess = (): void => {
    form.hidden = true
    renderStatus(null)
    successPanel.hidden = false
    // Re-trigger SVG animation cleanly when submitting multiple times
    const animated = successPanel.querySelectorAll<SVGElement>(
      '.contact-check-svg, .contact-check-circle, .contact-check-mark'
    )
    animated.forEach((el) => {
      el.style.animation = 'none'
    })
    void successPanel.getBoundingClientRect()
    animated.forEach((el) => {
      el.style.animation = ''
    })
    successPanel.focus()
  }

  emailInput.addEventListener('blur', () => {
    emailTouched = true
    runEmailValidation()
  })

  emailInput.addEventListener('input', () => {
    if (emailErrorKey !== null) {
      runEmailValidation()
    }
  })

  messageInput.addEventListener('blur', () => {
    messageTouched = true
    runMessageValidation()
  })

  messageInput.addEventListener('input', () => {
    updateCounter()
    if (messageErrorKey !== null) {
      runMessageValidation()
    }
  })

  window.addEventListener(SITE_LOCALE_EVENT, () => {
    renderFieldError(emailInput, emailErrorEl, emailErrorKey)
    renderFieldError(messageInput, messageErrorEl, messageErrorKey)
    renderStatus(statusErrorKey)
    if (submitLabel) {
      submitLabel.textContent = isSubmitting
        ? getSiteStrings().contactSending
        : getSiteStrings().contactSubmit
    }
  })

  form.addEventListener('submit', async (event: SubmitEvent) => {
    event.preventDefault()
    if (isSubmitting) return

    if (botcheckInput.checked) {
      resetFormState()
      return
    }

    emailTouched = true
    messageTouched = true
    const eErr = runEmailValidation()
    const mErr = runMessageValidation()

    if (eErr || mErr) {
      if (eErr) {
        emailInput.focus()
      } else {
        messageInput.focus()
      }
      return
    }

    if (lastSuccessAt > 0 && Date.now() - lastSuccessAt < COOLDOWN_MS) {
      renderStatus('contactErrCooldown')
      return
    }

    if (navigator.onLine === false) {
      renderStatus('contactErrOffline')
      return
    }

    renderStatus(null)
    setSubmitState(true)

    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: 'ORDENADOS Website — Contacto',
          email: emailInput.value.trim(),
          message: messageInput.value.trim(),
          botcheck: false
        }),
        signal: controller.signal
      })

      let data: Web3FormsResponse | null = null
      try {
        data = (await response.json()) as Web3FormsResponse
      } catch {
        data = null
      }

      if (response.ok && data?.success === true) {
        lastSuccessAt = Date.now()
        saveLastSuccessAt(lastSuccessAt)
        resetFormState()
        showSuccess()
      } else {
        renderStatus('contactErrGeneric')
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        renderStatus('contactErrTimeout')
      } else if (err instanceof TypeError) {
        renderStatus('contactErrOffline')
      } else {
        renderStatus('contactErrGeneric')
      }
    } finally {
      window.clearTimeout(timeoutId)
      if (!form.hidden) {
        setSubmitState(false)
      }
    }
  })

  // Keep references to touched flags purposeful (used if future blur hooks expand)
  void emailTouched
  void messageTouched
  updateCounter()
}

initContactForm()
