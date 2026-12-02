import { useEffect, useState } from 'react'

export function EsqueletoTarjetas({ cantidad = 3 }) {
  return (
    <div aria-hidden="true" className="esqueleto-lista">
      {Array.from({ length: cantidad }, (_, indice) => (
        <div className="skeleton-tarjeta" key={indice}>
          <span className="skeleton" style={{ width: '40%', height: 20 }} />
          <span className="skeleton skeleton-fila" style={{ width: '75%' }} />
          <span className="skeleton skeleton-fila" style={{ width: '55%' }} />
        </div>
      ))}
    </div>
  )
}

export default function Cargando({ esqueleto = false }) {
  const [demorado, setDemorado] = useState(false)

  useEffect(() => {
    const temporizador = setTimeout(() => setDemorado(true), 5000)
    return () => clearTimeout(temporizador)
  }, [])

  return (
    <div className="estado-carga" role="status">
      <div className="estado-carga-fila">
        <span className="spinner" aria-hidden="true" />
        <p>Cargando…</p>
      </div>
      {demorado && <p>El servidor está despertando, puede tardar cerca de un minuto…</p>}
      {esqueleto && <EsqueletoTarjetas />}
    </div>
  )
}
