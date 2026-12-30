import type {
  FeedbackErrorCode,
  FeedbackPayload,
  FeedbackSubmitResult,
  IpcResult,
} from '../../shared/types'

export const WEB3FORMS_ACCESS_KEY = '972fe5bc-5029-4d01-948b-04794e493877'
export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'
export const FEEDBACK_SUBJECT = 'ORDENADOS Desktop — Contacto'
export const FEEDBACK_MAX_EMAIL_LENGTH = 254
export const FEEDBACK_MAX_MESSAGE_LENGTH = 200
export const FEEDBACK_COOLDOWN_MS = 10_000
export const FEEDBACK_TIMEOUT_MS = 10_000

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const CONTROL_CHAR_PATTERN = /[\r\n\0]/

let lastSuccessAt = 0

export interface FeedbackSubmitDeps {
  fetchImpl?: typeof fetch
  now?: () => number
  timeoutMs?: number
}

export function resetFeedbackCooldown(): void {
  lastSuccessAt = 0
}

export function validateFeedbackPayload(
  payload: unknown,
): { ok: true; data: FeedbackPayload } | { ok: false; error: FeedbackErrorCode } {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, error: 'INVALID_EMAIL' }
  }

  const record = payload as { email?: unknown; message?: unknown }
  const rawEmail = typeof record.email === 'string' ? record.email : ''
  if (CONTROL_CHAR_PATTERN.test(rawEmail)) {
    return { ok: false, error: 'INVALID_EMAIL' }
  }

  const email = rawEmail.trim()
  if (
    email.length === 0 ||
    email.length > FEEDBACK_MAX_EMAIL_LENGTH ||
    email.includes('..') ||
    !EMAIL_PATTERN.test(email)
  ) {
    return { ok: false, error: 'INVALID_EMAIL' }
  }

  const rawMessage = typeof record.message === 'string' ? record.message : ''
  const message = rawMessage.trim()
  if (message.length === 0) {
    return { ok: false, error: 'EMPTY_MESSAGE' }
  }
  if (message.length > FEEDBACK_MAX_MESSAGE_LENGTH) {
    return { ok: false, error: 'MESSAGE_TOO_LONG' }
  }

  return { ok: true, data: { email, message } }
}

export async function submitFeedback(
  payload: unknown,
  deps?: FeedbackSubmitDeps,
): Promise<IpcResult<FeedbackSubmitResult>> {
  const validated = validateFeedbackPayload(payload)
  if (!validated.ok) {
    return validated
  }

  const now = deps?.now ?? Date.now
  const currentTime = now()
  if (lastSuccessAt > 0 && currentTime - lastSuccessAt < FEEDBACK_COOLDOWN_MS) {
    return { ok: false, error: 'COOLDOWN' }
  }

  const fetchImpl = deps?.fetchImpl ?? fetch
  const timeoutMs = deps?.timeoutMs ?? FEEDBACK_TIMEOUT_MS
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetchImpl(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'ORDENADOS-Desktop',
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        email: validated.data.email,
        message: validated.data.message,
        subject: FEEDBACK_SUBJECT,
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      return { ok: false, error: 'SERVER' }
    }

    const data = (await response.json()) as { success?: boolean } | null
    if (data?.success !== true) {
      return { ok: false, error: 'SERVER' }
    }

    const sentTime = now()
    lastSuccessAt = sentTime
    return { ok: true, data: { sentAt: new Date(sentTime).toISOString() } }
  } catch (err) {
    const isAbort =
      typeof err === 'object' &&
      err !== null &&
      (err as { name?: unknown }).name === 'AbortError'
    return { ok: false, error: isAbort ? 'TIMEOUT' : 'NETWORK' }
  } finally {
    clearTimeout(timer)
  }
}
