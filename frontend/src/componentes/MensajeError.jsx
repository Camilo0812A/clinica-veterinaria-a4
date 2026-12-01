export default function MensajeError({ mensaje, reintentar }) {
  return (
    <div className="mensaje-error">
      <p role="alert">{mensaje}</p>
      <button type="button" onClick={reintentar}>Reintentar</button>
    </div>
  )
}
