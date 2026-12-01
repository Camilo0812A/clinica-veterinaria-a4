import { useEffect, useState } from 'react'

export default function Cargando() {
  const [demorado, setDemorado] = useState(false)

  useEffect(() => {
    const temporizador = setTimeout(() => setDemorado(true), 5000)
    return () => clearTimeout(temporizador)
  }, [])

  return (
    <div className="estado-carga" role="status">
      <p>Cargando…</p>
      {demorado && <p>El servidor está despertando, puede tardar cerca de un minuto…</p>}
    </div>
  )
}
