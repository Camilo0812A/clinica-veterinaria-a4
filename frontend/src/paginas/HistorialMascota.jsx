import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CalendarX, Ban } from 'lucide-react'
import { pedir } from '../api.js'
import Cargando from '../componentes/Cargando.jsx'
import MensajeError from '../componentes/MensajeError.jsx'
import Migas from '../componentes/Migas.jsx'
import useTitulo from '../componentes/useTitulo.js'
import { useAuth } from '../context/AuthContext.jsx'
import { AvatarMascota, DatosCita } from './DetalleCita.jsx'
import './HistorialMascota.css'

const formatoFecha = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const erroresCancelar = {
  0: 'No se pudo conectar con el servidor.',
  401: 'Tu sesión expiró. Vuelve a iniciar sesión.',
  403: 'Esta cita no es tuya: no puedes cancelarla.',
}

export default function HistorialMascota() {
  const { id } = useParams()
  return <Historial key={id} id={id} />
}

function Historial({ id }) {
  const { idApi, cargandoSesion } = useAuth()
  const [carga, setCarga] = useState(null)
  const [intento, setIntento] = useState(0)
  const [citas, setCitas] = useState([])
  const [cancelando, setCancelando] = useState(null)
  const [errores, setErrores] = useState({})

  useEffect(() => {
    if (cargandoSesion) return

    let vigente = true
    Promise.all([
      pedir(`/api/mascotas/${id}/`),
      pedir(`/api/mascotas/${id}/historial/`),
    ]).then(([mascota, historial]) => {
      if (!vigente) return
      setCarga({ mascota, historial })
      setCitas(historial.ok && Array.isArray(historial.datos) ? historial.datos : [])
    })
    return () => { vigente = false }
  }, [id, intento, cargandoSesion])

  function reintentar() {
    setCarga(null)
    setErrores({})
    setIntento((anterior) => anterior + 1)
  }

  async function cancelar(citaId) {
    if (cancelando !== null || !window.confirm('¿Quieres cancelar esta cita?')) return

    setErrores((actuales) => ({ ...actuales, [citaId]: '' }))
    setCancelando(citaId)
    const { ok, status, datos } = await pedir(`/api/citas/${citaId}/cancelar/`, { metodo: 'POST' })
    setCancelando(null)

    if (ok && datos) {
      setCitas((actuales) => actuales.map((cita) => (cita.id === citaId ? datos : cita)))
    } else {
      const mensaje = status === 400 && datos?.estado
        ? [].concat(datos.estado).join(' ')
        : erroresCancelar[status] ?? 'No se pudo cancelar la cita.'
      setErrores((actuales) => ({ ...actuales, [citaId]: mensaje }))
    }
  }

  const mascota = carga?.mascota.ok ? carga.mascota.datos : null
  const noExiste = carga?.mascota.status === 404
  const fallo = carga && !noExiste && !(mascota && carga.historial.ok)
  useTitulo(mascota ? `Historial de ${mascota.nombre}` : 'Historial de la mascota')
  const sinRed = carga?.mascota.status === 0 || carga?.historial.status === 0

  return (
    <section className="historial-mascota">
      <Migas actual={mascota ? `Historial de ${mascota.nombre}` : 'Historial'} />
      <div className="historial-titulo">
        {mascota && <AvatarMascota especie={mascota.especie} grande />}
        <h1>{mascota ? `Historial de ${mascota.nombre}` : 'Historial de la mascota'}</h1>
      </div>
      {!carga && <Cargando />}
      {noExiste && <p role="alert" className="historial-error">La mascota no existe</p>}
      {fallo && (
        <MensajeError
          mensaje={sinRed ? 'No se pudo conectar con el servidor.' : 'No se pudo cargar el historial.'}
          reintentar={reintentar}
        />
      )}
      {mascota && carga.historial.ok && (
        <>
          {citas.length === 0 && (
            <div className="estado-vacio">
              <CalendarX className="icono-grande" size={48} aria-hidden="true" />
              <p>Esta mascota no tiene citas.</p>
            </div>
          )}
          <div className="historial-linea">
          {citas.map((cita, indice) => (
            <article className={`historial-tarjeta historial-${cita.estado}`} key={cita.id} style={{ '--i': indice }}>
              <h2><Link to={`/citas/${cita.id}`}>{formatoFecha.format(new Date(cita.fecha_hora))}</Link></h2>
              <DatosCita cita={cita} />
              {cita.estado === 'programada' && idApi !== null && cita.creado_por === idApi && (
                <div className="historial-acciones">
                  <button
                    type="button"
                    className="historial-cancelar boton-peligro"
                    disabled={cancelando !== null}
                    onClick={() => cancelar(cita.id)}
                  >
                    <Ban size={16} aria-hidden="true" />
                    {cancelando === cita.id ? 'Cancelando…' : 'Cancelar cita'}
                  </button>
                  {cancelando === cita.id && <Cargando />}
                </div>
              )}
              {errores[cita.id] && <p role="alert" className="historial-error">{errores[cita.id]}</p>}
            </article>
          ))}
          </div>
        </>
      )}
    </section>
  )
}
