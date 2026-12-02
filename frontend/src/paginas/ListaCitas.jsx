import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CalendarX, ChevronLeft, ChevronRight, Heart, PawPrint, Plus, Search, Stethoscope } from 'lucide-react'
import { pedir } from '../api.js'
import Cargando from '../componentes/Cargando.jsx'
import useTitulo from '../componentes/useTitulo.js'
import MensajeError from '../componentes/MensajeError.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { AccionesCita, AvatarMascota, CreadorCita, EstadoBadge, ResumenCita } from './DetalleCita.jsx'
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
        <div className="lista-citas-input">
          <Search className="icono" size={18} aria-hidden="true" />
          <input id="buscar-citas" type="search" value={texto} onChange={(evento) => setTexto(evento.target.value)} />
        </div>
        <button type="submit">Buscar</button>
      </div>
    </form>
  )
}

export default function ListaCitas() {
  const { usuario, idApi, cargandoSesion } = useAuth()
  useTitulo('Citas')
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
        <span className="hero-mancha hero-mancha-1" aria-hidden="true" />
        <span className="hero-mancha hero-mancha-2" aria-hidden="true" />
        <span className="hero-mancha hero-mancha-3" aria-hidden="true" />
        <div className="lista-citas-titulo">
          <h1>Citas</h1>
          <p>Consulta y administra las citas de la clínica.</p>
          {datos && <span className="lista-citas-total" aria-hidden="true"><PawPrint size={14} />{datos.count} en total</span>}
        </div>
        <div className="hero-composicion" aria-hidden="true">
          <span className="hero-vidrio hero-vidrio-1"><PawPrint size={56} /></span>
          <span className="hero-vidrio hero-vidrio-2"><Stethoscope size={30} /></span>
          <span className="hero-vidrio hero-vidrio-3"><Heart size={26} /></span>
        </div>
        {usuario && (
          <Link className="boton lista-citas-nueva brillo" to="/citas/nueva">
            <Plus size={18} aria-hidden="true" />
            Nueva cita
          </Link>
        )}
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
      {(!respuesta || volviendoAlInicio) && <Cargando esqueleto />}
      {respuesta && !datos && !volviendoAlInicio && (
        <MensajeError
          mensaje={respuesta.status === 0 ? 'No se pudo conectar con el servidor.' : 'No se pudieron cargar las citas.'}
          reintentar={recargar}
        />
      )}
      {datos && (
        <>
          <p role="status">{datos.count} resultados</p>
          {datos.count === 0 && (
            <div className="estado-vacio">
              <CalendarX className="icono-grande" size={48} aria-hidden="true" />
              <h2>Sin resultados</h2>
              <p>Nada coincide con tu búsqueda</p>
            </div>
          )}
          <div className="lista-citas-rejilla">
          {datos.results.map((cita, indice) => (
            <article className={`lista-citas-tarjeta estado-${cita.estado}`} key={cita.id} style={{ '--i': indice }}>
              <div className="lista-citas-tarjeta-cabecera">
                <AvatarMascota especie={cita.mascota_especie ?? cita.especie} />
                <div className="lista-citas-titulos">
                  <h2><Link to={`/citas/${cita.id}`}>{cita.mascota_nombre}</Link></h2>
                  <p className="lista-citas-motivo">{cita.motivo}</p>
                </div>
                <EstadoBadge estado={cita.estado} />
              </div>
              <ResumenCita cita={cita} />
              <div className="lista-citas-pie">
                <CreadorCita nombre={cita.creado_por_nombre} />
                {idApi !== null && cita.creado_por === idApi && (
                  <AccionesCita id={cita.id} alBorrar={recargar} compacta />
                )}
              </div>
            </article>
          ))}
          </div>
          {datos.count > 0 && (
            <nav className="lista-citas-paginacion" aria-label="Paginación de citas">
              <button type="button" disabled={datos.previous === null} onClick={() => actualizar('page', pagina - 1)}>
                <ChevronLeft size={18} aria-hidden="true" />
                Anterior
              </button>
              <span>Página {pagina} de {Math.ceil(datos.count / 10)}</span>
              <button type="button" disabled={datos.next === null} onClick={() => actualizar('page', pagina + 1)}>
                Siguiente
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  )
}
