import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import Cargando from '../componentes/Cargando.jsx'
import MensajeError from '../componentes/MensajeError.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { usuario, cargandoSesion, procesandoSesion, entrar } = useAuth()
  const { state } = useLocation()
  const [error, setError] = useState('')

  async function manejarEntrada() {
    setError('')
    try {
      await entrar()
    } catch {
      setError('No se pudo iniciar sesión con Google. Verifica que el navegador permita ventanas emergentes e inténtalo de nuevo.')
    }
  }

  if (cargandoSesion) return <Cargando />
  if (usuario) return <Navigate to={state?.desde?.pathname || '/'} replace />

  return (
    <section className="login">
      <h1>Iniciar sesión</h1>
      <button type="button" onClick={manejarEntrada} disabled={procesandoSesion}>
        {procesandoSesion ? 'Cargando…' : 'Entrar con Google'}
      </button>
      {error && !procesandoSesion && <MensajeError mensaje={error} reintentar={manejarEntrada} />}
    </section>
  )
}
