/**
 * Core of POST /api/send-summary, independent from Vercel so it can be tested
 * with fake dependencies. Flow:
 *   1. Check the Firebase ID token -> who is asking (logged-in users only).
 *   2. Validate the tasks in the body.
 *   3. Send the email to the VERIFIED email of that user (never an address
 *      sent by the client, so the endpoint can't be used to spam others).
 */
import type { SendSummaryResponse } from '../src/types/api.js'
import { buildSummaryEmail, parseTasks } from './summaryEmail.js'
import type { OutgoingEmail } from './sesClient.js'
import type { VerifiedUser } from './verifyFirebaseToken.js'

export interface HandlerDeps {
  verifyToken: (token: string) => Promise<VerifiedUser>
  sendEmail: (email: OutgoingEmail) => Promise<void>
  log?: (msg: string, extra?: Record<string, unknown>) => void
}

export interface HandlerRequest {
  method?: string
  authorization?: string
  body: unknown
}

export interface HandlerResult {
  status: number
  body: SendSummaryResponse
}

export async function handleSendSummary(req: HandlerRequest, deps: HandlerDeps): Promise<HandlerResult> {
  const log = deps.log ?? (() => {})
  if (req.method !== 'POST') return { status: 405, body: { ok: false, error: 'Método no permitido.' } }

  const token = req.authorization?.startsWith('Bearer ') ? req.authorization.slice(7) : null
  if (!token) return { status: 401, body: { ok: false, error: 'Tenés que iniciar sesión.' } }

  let user: VerifiedUser
  try {
    user = await deps.verifyToken(token)
  } catch {
    return { status: 401, body: { ok: false, error: 'Tu sesión no es válida. Volvé a iniciar sesión.' } }
  }
  if (!user.email) return { status: 400, body: { ok: false, error: 'Tu cuenta no tiene un email asociado.' } }

  let tasks
  try {
    tasks = parseTasks(req.body)
  } catch (e) {
    return { status: 400, body: { ok: false, error: (e as Error).message } }
  }

  try {
    await deps.sendEmail({ to: user.email, ...buildSummaryEmail(tasks) })
  } catch (e) {
    // Log the real reason on the server, show a friendly one to the user.
    log('SES send failed', { uid: user.uid, error: (e as Error).name })
    return { status: 502, body: { ok: false, error: 'No pudimos enviar el email. Probá de nuevo en un rato.' } }
  }

  log('Summary sent', { uid: user.uid, tasks: tasks.length })
  return { status: 200, body: { ok: true, sentTo: user.email } }
}
