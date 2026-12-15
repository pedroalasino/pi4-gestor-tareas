/**
 * Vercel Function: POST /api/send-summary
 * Thin adapter between Vercel and the testable logic in /functions.
 * Runs on the server, so AWS credentials never reach the browser.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { handleSendSummary } from '../functions/sendSummaryHandler.js'
import { sendEmailWithSes } from '../functions/sesClient.js'
import { verifyFirebaseToken } from '../functions/verifyFirebaseToken.js'

const REQUIRED = ['SES_AWS_ACCESS_KEY_ID', 'SES_AWS_SECRET_ACCESS_KEY', 'SES_AWS_REGION', 'SES_FROM_EMAIL', 'FIREBASE_PROJECT_ID'] as const

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const missing = REQUIRED.filter((k) => !process.env[k])
  if (missing.length) {
    console.error(`Missing server env vars: ${missing.join(', ')}`)
    return res.status(500).json({ ok: false, error: 'El servidor no está configurado para enviar emails.' })
  }
  const env = process.env as Record<(typeof REQUIRED)[number], string>

  const result = await handleSendSummary(
    { method: req.method, authorization: req.headers.authorization, body: req.body },
    {
      verifyToken: (token) => verifyFirebaseToken(token, env.FIREBASE_PROJECT_ID),
      sendEmail: (email) =>
        sendEmailWithSes(email, {
          region: env.SES_AWS_REGION,
          accessKeyId: env.SES_AWS_ACCESS_KEY_ID,
          secretAccessKey: env.SES_AWS_SECRET_ACCESS_KEY,
          from: env.SES_FROM_EMAIL,
        }),
      log: (msg, extra) => console.log(msg, extra ?? {}),
    },
  )
  return res.status(result.status).json(result.body)
}
