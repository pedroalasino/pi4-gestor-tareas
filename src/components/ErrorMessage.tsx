export function ErrorMessage({ message, onDismiss }: { message: string | null; onDismiss?: () => void }) {
  if (!message) return null
  return (
    <div className="alert alert--error" role="alert">
      <span>{message}</span>
      {onDismiss && (
        <button type="button" className="btn btn--ghost btn--sm" onClick={onDismiss} aria-label="Cerrar mensaje">
          ✕
        </button>
      )}
    </div>
  )
}
