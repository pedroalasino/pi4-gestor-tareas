export function Loader({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="loader__dot" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
