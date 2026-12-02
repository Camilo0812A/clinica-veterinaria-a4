import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Banknote, Calendar, CircleAlert, PawPrint, Save, Type } from 'lucide-react'
import { pedir } from '../api.js'
import Cargando from '../componentes/Cargando.jsx'
import MensajeError from '../componentes/MensajeError.jsx'
import Migas from '../componentes/Migas.jsx'
import useTitulo from '../componentes/useTitulo.js'
import './FormularioCita.css'

const campos = [
  { nombre: 'mascota', etiqueta: 'Mascota' },
  { nombre: 'fecha_hora', etiqueta: 'Fecha y hora', tipo: 'datetime-local' },
  { nombre: 'motivo', etiqueta: 'Motivo', tipo: 'text' },
  { nombre: 'costo', etiqueta: 'Costo', tipo: 'number', paso: '0.01' },
]

const iconosCampo = { mascota: PawPrint, fecha_hora: Calendar, motivo: Type, costo: Banknote }

const mensajes = {
  0: 'No se pudo conectar con el servidor.',
  401: 'Tu sesión expiró. Vuelve a iniciar sesión.',
  403: 'Este registro no es tuyo: no puedes editarlo.',
  404: 'La cita no existe',
}

function Errores({ id, mensajes }) {
  if (!mensajes?.length) return null

  return (
    <div id={id} className="formulario-cita-errores" role="alert">
      {mensajes.map((mensaje, indice) => (
        <div className="formulario-cita-error" key={indice}>
          <CircleAlert className="icono" size={16} aria-hidden="true" />
          <span>{mensaje}</span>
        </div>
      ))}
    </div>
  )
}

export default function FormularioCita() {
  const { id } = useParams()
  return <CamposCita key={id ?? 'nueva'} id={id} />
}

function CamposCita({ id }) {
  const navegar = useNavigate()
  useTitulo(id ? 'Editar cita' : 'Nueva cita')
  const ruta = id ? `/api/citas/${id}/` : '/api/citas/'
  const [mascotas, setMascotas] = useState([])
  const [valores, setValores] = useState({ mascota: '', fecha_hora: '', motivo: '', costo: '' })
  const [estado, setEstado] = useState('')
  const [cargando, setCargando] = useState(true)
  const [intento, setIntento] = useState(0)
  const [errorCarga, setErrorCarga] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errorGuardado, setErrorGuardado] = useState(null)
  const [errores, setErrores] = useState({})

  useEffect(() => {
    let vigente = true

    async function cargar() {
      if (id) {
        const respuesta = await pedir(ruta)
        if (!vigente) return
        if (!respuesta.ok) {
          setErrorCarga(mensajes[respuesta.status] ?? 'No se pudo cargar la cita.')
          setCargando(false)
          return
        }
        const cita = respuesta.datos
        setValores({
          mascota: String(cita.mascota),
          fecha_hora: cita.fecha_hora.slice(0, 16),
          motivo: cita.motivo,
          costo: cita.costo,
        })
        setEstado(cita.estado)
      }

      const lista = []
      for (let pagina = 1; vigente; pagina += 1) {
        const respuesta = await pedir(`/api/mascotas/?page=${pagina}`)
        if (!vigente) return
        if (!respuesta.ok) {
          setErrorCarga(respuesta.status === 404
            ? 'No se pudo cargar la lista de mascotas.'
            : mensajes[respuesta.status] ?? 'No se pudo cargar la lista de mascotas.')
          setCargando(false)
          return
        }
        lista.push(...respuesta.datos.results)
        if (respuesta.datos.next === null) break
      }
      setMascotas(lista)
      setCargando(false)
    }

    cargar()
    return () => { vigente = false }
  }, [id, ruta, intento])

  function reintentarCarga() {
    setErrorCarga('')
    setCargando(true)
    setIntento(intento + 1)
  }

  async function guardar(evento) {
    evento?.preventDefault()
    if (guardando) return

    setGuardando(true)
    setErrores({})
    setErrorGuardado(null)
    const respuesta = await pedir(ruta, {
      metodo: id ? 'PATCH' : 'POST',
      cuerpo: valores,
    })
    setGuardando(false)

    if (respuesta.status === 200 || respuesta.status === 201) {
      navegar(`/citas/${respuesta.datos.id}`)
    } else if (respuesta.status === 400 && respuesta.datos) {
      setErrores(respuesta.datos)
    } else {
      setErrorGuardado(respuesta.status)
    }
  }

  return (
    <div className="formulario-cita-pagina">
      <Migas actual={id ? 'Editar cita' : 'Nueva cita'} />
      <h1>{id ? 'Editar cita' : 'Nueva cita'}</h1>
      {cargando && <Cargando />}
      {errorCarga && <MensajeError mensaje={errorCarga} reintentar={reintentarCarga} />}
      {!cargando && !errorCarga && (
        <form className="formulario-cita" onSubmit={guardar} noValidate>
          <Errores mensajes={errores.non_field_errors} />
          {errorGuardado === 0 && <MensajeError mensaje={mensajes[0]} reintentar={guardar} />}
          {errorGuardado !== null && errorGuardado !== 0 && (
            <p className="formulario-cita-errores" role="alert">
              <CircleAlert className="icono" size={16} aria-hidden="true" />
              {mensajes[errorGuardado] ?? 'No se pudo guardar la cita.'}
            </p>
          )}
          <fieldset disabled={guardando}>
            {campos.map(({ nombre, etiqueta, tipo, paso }) => {
              const campoId = `cita-${nombre}`
              const errorId = `${campoId}-error`
              const tieneError = Boolean(errores[nombre]?.length)
              const atributos = {
                id: campoId,
                name: nombre,
                value: valores[nombre],
                onChange: (evento) => setValores({ ...valores, [nombre]: evento.target.value }),
                'aria-invalid': tieneError || undefined,
                'aria-describedby': tieneError ? errorId : undefined,
              }
              return (
                <div className="formulario-cita-campo" key={nombre}>
                  <label htmlFor={campoId}>{etiqueta}</label>
                  <div className="formulario-cita-control">
                  {(() => { const Icono = iconosCampo[nombre]; return <Icono className="icono formulario-cita-icono" size={18} aria-hidden="true" /> })()}
                  {nombre === 'mascota' ? (
                    <select {...atributos}>
                      <option value="">Selecciona una mascota</option>
                      {mascotas.map((mascota) => (
                        <option key={mascota.id} value={mascota.id}>{mascota.nombre}</option>
                      ))}
                    </select>
                  ) : (
                    <input {...atributos} type={tipo} step={paso} />
                  )}
                  </div>
                  <Errores id={errorId} mensajes={errores[nombre]} />
                </div>
              )
            })}
            {id && <p className="formulario-cita-estado"><strong>Estado</strong> {estado}</p>}
            <div className="formulario-cita-acciones">
              <button type="submit" disabled={guardando}>
                <Save size={18} aria-hidden="true" />
                {guardando ? 'Guardando…' : 'Guardar'}
              </button>
              <button type="button" className="formulario-cita-cancelar boton-secundario" onClick={() => navegar(-1)}>
                Cancelar
              </button>
            </div>
          </fieldset>
          {guardando && <Cargando />}
        </form>
      )}
    </div>
  )
}
