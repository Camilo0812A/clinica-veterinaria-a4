import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { pedir } from '../api.js'
import Cargando from '../componentes/Cargando.jsx'
import MensajeError from '../componentes/MensajeError.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { AccionesCita, DatosCita } from './DetalleCita.jsx'
import './ListaCitas.css'

function CampoBusqueda({ busqueda, alBuscar }) {
  const [texto, setTexto] = useState(busqueda)

  return (
    <form onSubmit={(evento) => {
      evento.preventDefault()
      alBuscar(texto.trim())
    }}>
      <label htmlFor="buscar-citas">Buscar citas</label>
      <div className="lista-citas-busqueda">
        <input id="buscar-citas" type="search" value={texto} onChange={(evento) => setTexto(evento.target.value)} />
        <button type="submit">Buscar</button>
      </div>
    </form>
  )
}

export default function ListaCitas() {
  const { usuario, idApi, cargandoSesion } = useAuth()
  const [parametros, cambiarParametros] = useSearchParams()
  const [intento, setIntento] = useState(0)
  const [carga, setCarga] = useState(null)
  const busqueda = parametros.get('search') ?? ''
  const estado = parametros.get('estado') ?? ''
  const numeroPagina = Number(parametros.get('page'))
  const pagina = Number.isSafeInteger(numeroPagina) && numeroPagina > 0 ? numeroPagina : 1

  const consulta = new URLSearchParams({ page: String(pagina) })
  if (busqueda) consulta.set('search', busqueda)
  if (estado) consulta.set('estado', estado)
  const ruta = `/api/citas/?${consulta}`
  const respuesta = carga?.ruta === ruta && carga.intento === intento ? carga.respuesta : null

  useEffect(() => {
    if (cargandoSesion) return

    let vigente = true
    pedir(ruta).then((resultado) => {
      if (vigente) setCarga({ ruta, intento, respuesta: resultado })
    })
    return () => { vigente = false }
  }, [ruta, intento, cargandoSesion])

  useEffect(() => {
    if (pagina > 1 && respuesta?.status === 404) {
      cambiarParametros((actuales) => {
        const nuevos = new URLSearchParams(actuales)
        nuevos.delete('page')
        return nuevos
      }, { replace: true })
    }
  }, [pagina, respuesta, cambiarParametros])

  function actualizar(filtro, valor) {
    const nuevos = new URLSearchParams(parametros)
    if (filtro !== 'page') nuevos.delete('page')
    if (valor) nuevos.set(filtro, valor)
    else nuevos.delete(filtro)
    cambiarParametros(nuevos)
  }

  function recargar() {
    setIntento((anterior) => anterior + 1)
  }

  const datos = respuesta?.ok ? respuesta.datos : null
  const volviendoAlInicio = pagina > 1 && respuesta?.status === 404

  return (
    <section className="lista-citas">
      <div className="lista-citas-encabezado">
        <h1>Citas</h1>
        {usuario && <Link className="lista-citas-nueva" to="/citas/nueva">+ Nueva cita</Link>}
      </div>
      <div className="lista-citas-filtros">
        <CampoBusqueda key={busqueda} busqueda={busqueda} alBuscar={(texto) => actualizar('search', texto)} />
        <div>
          <label htmlFor="estado-citas">Estado</label>
          <select id="estado-citas" value={estado} onChange={(evento) => actualizar('estado', evento.target.value)}>
            <option value="">Todos</option>
            <option value="programada">programada</option>
            <option value="atendida">atendida</option>
            <option value="cancelada">cancelada</option>
          </select>
        </div>
      </div>
      {(!respuesta || volviendoAlInicio) && <Cargando />}
      {respuesta && !datos && !volviendoAlInicio && (
        <MensajeError
          mensaje={respuesta.status === 0 ? 'No se pudo conectar con el servidor.' : 'No se pudieron cargar las citas.'}
          reintentar={recargar}
        />
      )}
      {datos && (
        <>
          <p role="status">{datos.count} resultados</p>
          {datos.count === 0 && <p>Nada coincide con tu búsqueda</p>}
          {datos.results.map((cita) => (
            <article className="lista-citas-tarjeta" key={cita.id}>
              <h2><Link to={`/citas/${cita.id}`}>{cita.mascota_nombre}</Link></h2>
              <DatosCita cita={cita} />
              {idApi !== null && cita.creado_por === idApi && (
                <AccionesCita id={cita.id} alBorrar={recargar} />
              )}
            </article>
          ))}
          {datos.count > 0 && (
            <nav className="lista-citas-paginacion" aria-label="Paginación de citas">
              <button type="button" disabled={datos.previous === null} onClick={() => actualizar('page', pagina - 1)}>
                ‹ Anterior
              </button>
              <span>Página {pagina} de {Math.ceil(datos.count / 10)}</span>
              <button type="button" disabled={datos.next === null} onClick={() => actualizar('page', pagina + 1)}>
                Siguiente ›
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  )
}
