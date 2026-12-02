import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Banknote, Bird, Calendar, Cat, Clock, Dog, FileText, Flag, Hash, PawPrint, Pencil, Trash2, User } from 'lucide-react'
import { pedir } from '../api.js'
import Cargando from '../componentes/Cargando.jsx'
import MensajeError from '../componentes/MensajeError.jsx'
import Migas from '../componentes/Migas.jsx'
import useTitulo from '../componentes/useTitulo.js'
import { useAuth } from '../context/AuthContext.jsx'
import './DetalleCita.css'

const formatoDia = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' })
const formatoMes = new Intl.DateTimeFormat('es-CO', { month: 'short' })
const formatoHora = new Intl.DateTimeFormat('es-CO', { timeStyle: 'short' })
const formatoPesos = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

const iconosEspecie = { perro: Dog, gato: Cat, ave: Bird }

function formatearCosto(costo) {
  const numero = Number(costo)
  return costo !== '' && costo !== null && Number.isFinite(numero) ? formatoPesos.format(numero) : costo
}

export function AvatarMascota({ especie, grande = false }) {
  const Icono = iconosEspecie[String(especie ?? '').toLowerCase()] ?? PawPrint
  return (
    <span className={grande ? 'avatar-mascota avatar-grande' : 'avatar-mascota'} aria-hidden="true">
      <Icono size={grande ? 32 : 22} />
    </span>
  )
}

export function EstadoBadge({ estado }) {
  return <span className={`badge badge-${estado}`}>{estado}</span>
}

const erroresBorrado = {
  0: 'No se pudo conectar con el servidor.',
  401: 'Tu sesión expiró. Vuelve a iniciar sesión.',
  403: 'Este registro no es tuyo: no puedes borrarlo.',
}

export function DatosCita({ cita, mostrarIds = false }) {
  const fecha = new Date(cita.fecha_hora)
  const nombreCreador = cita.creado_por_nombre ?? ''
  return (
    <dl className={mostrarIds ? 'cita-datos cita-baldosas' : 'cita-datos'}>
      {mostrarIds && (
        <>
          <div className="cita-baldosa"><dt><Hash size={14} aria-hidden="true" />ID de la cita</dt><dd>{cita.id}</dd></div>
          <div className="cita-baldosa"><dt><PawPrint size={14} aria-hidden="true" />Mascota</dt><dd>{cita.mascota_nombre} (ID {cita.mascota})</dd></div>
        </>
      )}
      <div className="cita-dato-fecha cita-baldosa">
        <dt>{mostrarIds && <Calendar size={14} aria-hidden="true" />}Fecha y hora</dt>
        <dd>
          <time dateTime={cita.fecha_hora}>
            <span className="solo-lectores">{formatoDia.format(fecha)} {formatoHora.format(fecha)}</span>
            <span className="mini-calendario" aria-hidden="true">
              <span className="mini-calendario-mes">{formatoMes.format(fecha).replace('.', '')}</span>
              <span className="mini-calendario-dia">{fecha.getDate()}</span>
            </span>
            <span className="cita-dato-icono" aria-hidden="true"><Clock size={16} />{formatoHora.format(fecha)}</span>
          </time>
        </dd>
      </div>
      <div className="cita-baldosa"><dt>{mostrarIds && <FileText size={14} aria-hidden="true" />}Motivo</dt><dd>{cita.motivo}</dd></div>
      <div className="cita-baldosa"><dt>{mostrarIds && <Flag size={14} aria-hidden="true" />}Estado</dt><dd><EstadoBadge estado={cita.estado} /></dd></div>
      <div className="cita-baldosa"><dt>{mostrarIds && <Banknote size={14} aria-hidden="true" />}Costo</dt><dd className="cita-costo">{formatearCosto(cita.costo)}</dd></div>
      <div className="cita-baldosa">
        <dt>{mostrarIds && <User size={14} aria-hidden="true" />}Creado por</dt>
        <dd className="cita-creador">
          <span className="cita-inicial" aria-hidden="true">{nombreCreador.trim().charAt(0).toUpperCase() || '?'}</span>
          <span>{nombreCreador}{mostrarIds && ` (ID ${cita.creado_por})`}</span>
        </dd>
      </div>
    </dl>
  )
}

export function ResumenCita({ cita }) {
  const fecha = new Date(cita.fecha_hora)
  return (
    <div className="cita-resumen">
      <time dateTime={cita.fecha_hora}>
        <span className="solo-lectores">{formatoDia.format(fecha)} {formatoHora.format(fecha)}</span>
        <span className="mini-calendario" aria-hidden="true">
          <span className="mini-calendario-mes">{formatoMes.format(fecha).replace('.', '')}</span>
          <span className="mini-calendario-dia">{fecha.getDate()}</span>
        </span>
        <span className="cita-dato-icono" aria-hidden="true"><Clock size={16} />{formatoHora.format(fecha)}</span>
      </time>
      <span className="cita-costo-chip">{formatearCosto(cita.costo)}</span>
    </div>
  )
}

export function CreadorCita({ nombre }) {
  const texto = nombre ?? ''
  return (
    <span className="cita-creador">
      <span className="cita-inicial" aria-hidden="true">{texto.trim().charAt(0).toUpperCase() || '?'}</span>
      <span>{texto}</span>
    </span>
  )
}

export function AccionesCita({ id, alBorrar, compacta = false }) {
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
    <div className={compacta ? 'cita-acciones cita-acciones-compacta' : 'cita-acciones'}>
      <Link className="boton boton-secundario" to={`/citas/${id}/editar`}>
        <Pencil size={16} aria-hidden="true" />
        Editar
      </Link>
      <button type="button" className="cita-borrar boton-peligro" disabled={borrando} onClick={borrar}>
        <Trash2 size={16} aria-hidden="true" />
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
  useTitulo('Detalle de cita')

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
      <Migas actual="Detalle" />
      <h1>Detalle de la cita</h1>
      {!respuesta && <Cargando />}
      {respuesta?.status === 404 && <p role="alert" className="cita-error">La cita no existe</p>}
      {respuesta && respuesta.status !== 404 && !cita && (
        <MensajeError
          mensaje={respuesta.status === 0 ? 'No se pudo conectar con el servidor.' : 'No se pudo cargar la cita.'}
          reintentar={reintentar}
        />
      )}
      {cita && (
        <div className="detalle-cita-contenido">
          <div className="detalle-cita-mascota">
            <AvatarMascota especie={cita.mascota_especie ?? cita.especie} grande />
            <strong>{cita.mascota_nombre}</strong>
          </div>
          <div className="detalle-cita-cuerpo">
          <DatosCita cita={cita} mostrarIds />
          <Link className="enlace-historial" to={`/mascotas/${cita.mascota}/historial`}>Ver historial de {cita.mascota_nombre}</Link>
          {idApi !== null && cita.creado_por === idApi && (
            <AccionesCita id={cita.id} alBorrar={() => {
              if (enDetalle.current) navegar('/')
            }} />
          )}
          </div>
        </div>
      )}
    </section>
  )
}
