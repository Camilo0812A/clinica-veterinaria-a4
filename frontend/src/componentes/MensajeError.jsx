import { CircleAlert, RefreshCw } from 'lucide-react'

export default function MensajeError({ mensaje, reintentar }) {
  return (
    <div className="mensaje-error">
      <div className="mensaje-error-texto">
        <CircleAlert className="icono" size={20} color="#b91c1c" aria-hidden="true" />
        <p role="alert">{mensaje}</p>
      </div>
      <button type="button" className="boton-secundario" onClick={reintentar}>
        <RefreshCw className="icono" size={16} aria-hidden="true" />
        Reintentar
      </button>
    </div>
  )
}
