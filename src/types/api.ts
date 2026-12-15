import type { TaskSummaryItem } from './task'

export interface SendSummaryRequest {
  tasks: TaskSummaryItem[]
}

export interface SendSummaryResponse {
  ok: boolean
  sentTo?: string
  error?: string
}
