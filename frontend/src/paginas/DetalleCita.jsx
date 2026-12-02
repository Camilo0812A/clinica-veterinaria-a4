import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { pedir } from '../api.js'
import Cargando from '../componentes/Cargando.jsx'
import MensajeError from '../componentes/MensajeError.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import './DetalleCita.css'

const formatoFecha = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const erroresBorrado = {
  0: 'No se pudo conectar con el servidor.',
  401: 'Tu sesión expiró. Vuelve a iniciar sesión.',
  403: 'Este registro no es tuyo: no puedes borrarlo.',
}

export function DatosCita({ cita, mostrarIds = false }) {
  return (
    <dl className="cita-datos">
      {mostrarIds && (
        <>
          <div><dt>ID de la cita</dt><dd>{cita.id}</dd></div>
          <div><dt>Mascota</dt><dd>{cita.mascota_nombre} (ID {cita.mascota})</dd></div>
        </>
      )}
      <div>
        <dt>Fecha y hora</dt>
        <dd><time dateTime={cita.fecha_hora}>{formatoFecha.format(new Date(cita.fecha_hora))}</time></dd>
      </div>
      <div><dt>Motivo</dt><dd>{cita.motivo}</dd></div>
      <div><dt>Estado</dt><dd>{cita.estado}</dd></div>
      <div><dt>Costo</dt><dd>{cita.costo}</dd></div>
      <div>
        <dt>Creado por</dt>
        <dd>{cita.creado_por_nombre}{mostrarIds && ` (ID ${cita.creado_por})`}</dd>
      </div>
    </dl>
  )
}

export function AccionesCita({ id, alBorrar }) {
  const [borrando, setBorrando] = useState(false)
  const [error, setError] = useState('')

  async function borrar() {
    if (borrando || !window.confirm('¿Quieres borrar esta cita?')) return

    setError('')
    setBorrando(true)
    const { status } = await pedir(`/api/citas/${id}/`, { metodo: 'DELETE' })
    setBorrando(false)

    if (status === 204) {
      alBorrar()
    } else {
      setError(erroresBorrado[status] ?? 'No se pudo borrar la cita.')
    }
  }

  return (
    <div className="cita-acciones">
      <Link to={`/citas/${id}/editar`}>Editar</Link>
      <button type="button" className="cita-borrar" disabled={borrando} onClick={borrar}>
        {borrando ? 'Borrando…' : 'Borrar'}
      </button>
      {borrando && <Cargando />}
      {error && <p role="alert" className="cita-error">{error}</p>}
    </div>
  )
}

export default function DetalleCita() {
  const { id } = useParams()
  return <Detalle key={id} id={id} />
}

function Detalle({ id }) {
  const navegar = useNavigate()
  const { idApi, cargandoSesion } = useAuth()
  const [respuesta, setRespuesta] = useState(null)
  const [intento, setIntento] = useState(0)
  const enDetalle = useRef(false)

  useEffect(() => {
    enDetalle.current = true
    return () => { enDetalle.current = false }
  }, [])

  useEffect(() => {
    if (cargandoSesion) return

    let vigente = true
    pedir(`/api/citas/${id}/`).then((resultado) => {
      if (vigente) setRespuesta(resultado)
    })
    return () => { vigente = false }
  }, [id, intento, cargandoSesion])

  function reintentar() {
    setRespuesta(null)
    setIntento((anterior) => anterior + 1)
  }

  const cita = respuesta?.ok ? respuesta.datos : null

  return (
    <section className="detalle-cita">
      <Link to="/">Volver a citas</Link>
      <h1>Detalle de la cita</h1>
      {!respuesta && <Cargando />}
      {respuesta?.status === 404 && <p role="alert">La cita no existe</p>}
      {respuesta && respuesta.status !== 404 && !cita && (
        <MensajeError
          mensaje={respuesta.status === 0 ? 'No se pudo conectar con el servidor.' : 'No se pudo cargar la cita.'}
          reintentar={reintentar}
        />
      )}
      {cita && (
        <div className="detalle-cita-contenido">
          <DatosCita cita={cita} mostrarIds />
          <Link to={`/mascotas/${cita.mascota}/historial`}>Ver historial de {cita.mascota_nombre}</Link>
          {idApi !== null && cita.creado_por === idApi && (
            <AccionesCita id={cita.id} alBorrar={() => {
              if (enDetalle.current) navegar('/')
            }} />
          )}
        </div>
      )}
    </section>
  )
}
