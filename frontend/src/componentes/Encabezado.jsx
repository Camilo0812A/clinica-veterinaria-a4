import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import MensajeError from './MensajeError.jsx'

export default function Encabezado() {
  const { usuario, cargandoSesion, procesandoSesion, entrar, salir } = useAuth()
  const [error, setError] = useState(null)

  async function manejarSesion() {
    setError(null)
    try {
      await (usuario ? salir() : entrar())
    } catch {
      setError({
        conSesion: Boolean(usuario),
        mensaje: usuario
          ? 'No se pudo cerrar la sesión. Inténtalo de nuevo.'
          : 'No se pudo iniciar sesión con Google. Inténtalo de nuevo.',
      })
    }
  }

  return (
    <header className="encabezado">
      <div className="encabezado-contenido">
        <Link className="marca" to="/">Clínica Veterinaria A4</Link>
        {cargandoSesion ? (
          <p role="status">Cargando…</p>
        ) : (
          <div className="sesion">
            {usuario?.photoURL && (
              <img
                className="foto-perfil"
                src={usuario.photoURL}
                alt="Foto de perfil"
                referrerPolicy="no-referrer"
              />
            )}
            {usuario && <span className="nombre-usuario">{usuario.displayName}</span>}
            <button type="button" onClick={manejarSesion} disabled={procesandoSesion}>
              {procesandoSesion ? 'Cargando…' : usuario ? 'Salir' : 'Entrar con Google'}
            </button>
          </div>
        )}
        {error && error.conSesion === Boolean(usuario) && !procesandoSesion && (
          <MensajeError mensaje={error.mensaje} reintentar={manejarSesion} />
        )}
      </div>
    </header>
  )
}
