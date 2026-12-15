/** AWS SES (v2) sender. Credentials come only from server-side env vars. */
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2'

export interface OutgoingEmail {
  to: string
  subject: string
  text: string
  html: string
}

export interface SesConfig {
  region: string
  accessKeyId: string
  secretAccessKey: string
  from: string
}

let client: SESv2Client | null = null

export async function sendEmailWithSes(email: OutgoingEmail, cfg: SesConfig): Promise<void> {
  client ??= new SESv2Client({
    region: cfg.region,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
  })
  await client.send(
    new SendEmailCommand({
      FromEmailAddress: cfg.from,
      Destination: { ToAddresses: [email.to] },
      Content: {
        Simple: {
          Subject: { Data: email.subject, Charset: 'UTF-8' },
          Body: { Text: { Data: email.text, Charset: 'UTF-8' }, Html: { Data: email.html, Charset: 'UTF-8' } },
        },
      },
    }),
  )
}
