/**
 * Calls our own serverless function. The browser never talks to AWS:
 * the AWS credentials only exist on the server (Vercel env vars).
 */
import type { SendSummaryRequest, SendSummaryResponse } from '../types/api'
import type { TaskSummaryItem } from '../types/task'

export async function sendTasksSummary(idToken: string, tasks: TaskSummaryItem[]): Promise<SendSummaryResponse> {
  let res: Response
  try {
    res = await fetch('/api/send-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
      body: JSON.stringify({ tasks } satisfies SendSummaryRequest),
    })
  } catch {
    throw new Error('No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.')
  }
  const data = (await res.json().catch(() => ({}))) as SendSummaryResponse
  if (!res.ok || !data.ok) {
    throw new Error(data.error ?? `El envío falló (error ${res.status}).`)
  }
  return data
}
