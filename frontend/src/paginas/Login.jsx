import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Heart, PawPrint, Stethoscope } from 'lucide-react'
import Cargando from '../componentes/Cargando.jsx'
import MensajeError from '../componentes/MensajeError.jsx'
import useTitulo from '../componentes/useTitulo.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { usuario, cargandoSesion, procesandoSesion, entrar } = useAuth()
  const { state } = useLocation()
  const [error, setError] = useState('')
  useTitulo('Iniciar sesión')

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
      <div className="login-panel" aria-hidden="true">
        <PawPrint className="flota flota-1" size={96} />
        <Stethoscope className="flota flota-2" size={72} />
        <Heart className="flota flota-3" size={56} />
        <p className="login-panel-texto">Cuidamos a quienes más quieres.</p>
      </div>
      <div className="login-tarjeta">
        <div className="login-iconos" aria-hidden="true">
          <PawPrint size={40} />
          <Stethoscope className="login-estetoscopio" size={18} />
        </div>
        <h1>Iniciar sesión</h1>
        <p>Entra para agendar, editar y cancelar tus citas.</p>
        <button type="button" className="boton-google" onClick={manejarEntrada} disabled={procesandoSesion}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
            <path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z" />
            <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
          </svg>
          {procesandoSesion ? 'Cargando…' : 'Entrar con Google'}
        </button>
        {error && !procesandoSesion && <MensajeError mensaje={error} reintentar={manejarEntrada} />}
      </div>
    </section>
  )
}
