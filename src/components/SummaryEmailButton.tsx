import { useState } from 'react'

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent'; to: string } | { kind: 'error'; message: string }

interface Props {
  disabled?: boolean
  onSend: () => Promise<{ sentTo?: string }>
}

export function SummaryEmailButton({ disabled, onSend }: Props) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const handleClick = async () => {
    setStatus({ kind: 'sending' })
    try {
      const res = await onSend()
      setStatus({ kind: 'sent', to: res.sentTo ?? 'tu email' })
    } catch (err) {
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'No pudimos enviar el email.' })
    }
  }

  return (
    <div className="summary">
      <button type="button" className="btn btn--outline" onClick={handleClick} disabled={disabled || status.kind === 'sending'}>
        {status.kind === 'sending' ? 'Enviando…' : '✉ Enviarme el resumen por email'}
      </button>
      <p className="summary__status" role="status" aria-live="polite">
        {status.kind === 'sent' && <span className="ok">Listo: te mandamos el resumen a {status.to}.</span>}
        {status.kind === 'error' && <span className="err">{status.message}</span>}
      </p>
    </div>
  )
}
