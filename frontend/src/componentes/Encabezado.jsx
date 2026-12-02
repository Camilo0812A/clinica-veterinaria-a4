import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, PawPrint } from 'lucide-react'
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
        <Link className="marca" to="/">
          <span className="marca-logo"><PawPrint size={20} aria-hidden="true" /></span>
          <span className="marca-texto">Clínica Veterinaria A4</span>
        </Link>
        {cargandoSesion ? (
          <p role="status">Cargando…</p>
        ) : (
          <div className="sesion">
            {usuario && (
              <span className="sesion-pildora">
                {usuario.photoURL && (
                  <img
                    className="foto-perfil"
                    src={usuario.photoURL}
                    alt="Foto de perfil"
                    referrerPolicy="no-referrer"
                  />
                )}
                <span className="nombre-usuario">{usuario.displayName}</span>
              </span>
            )}
            <button
              type="button"
              className={usuario ? 'boton-fantasma' : undefined}
              onClick={manejarSesion}
              disabled={procesandoSesion}
            >
              {usuario && !procesandoSesion && <LogOut size={16} aria-hidden="true" />}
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
