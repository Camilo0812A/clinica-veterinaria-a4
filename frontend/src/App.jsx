import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { PawPrint } from 'lucide-react'
import Encabezado from './componentes/Encabezado.jsx'
import Pie from './componentes/Pie.jsx'
import useTitulo from './componentes/useTitulo.js'
import RutaProtegida from './componentes/RutaProtegida.jsx'
import DetalleCita from './paginas/DetalleCita.jsx'
import FormularioCita from './paginas/FormularioCita.jsx'
import HistorialMascota from './paginas/HistorialMascota.jsx'
import ListaCitas from './paginas/ListaCitas.jsx'
import Login from './paginas/Login.jsx'

function NoEncontrada() {
  useTitulo('Página no encontrada')
  return (
    <div className="pagina-404">
      <span className="icono-404" aria-hidden="true"><PawPrint size={44} /></span>
      <span className="codigo-404" aria-hidden="true">404</span>
      <h1>Página no encontrada</h1>
      <Link className="boton" to="/">Volver al inicio</Link>
    </div>
  )
}

function App() {
  const { pathname } = useLocation()
  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <Encabezado />
      <main id="contenido" tabIndex={-1}>
        <div className="transicion-pagina" key={pathname}>
        <Routes>
          <Route path="/" element={<ListaCitas />} />
          <Route
            path="/citas/nueva"
            element={<RutaProtegida><FormularioCita /></RutaProtegida>}
          />
          <Route path="/citas/:id" element={<DetalleCita />} />
          <Route
            path="/citas/:id/editar"
            element={<RutaProtegida><FormularioCita /></RutaProtegida>}
          />
          <Route path="/mascotas/:id/historial" element={<HistorialMascota />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="*"
            element={<NoEncontrada />}
          />
        </Routes>
        </div>
      </main>
      <Pie />
    </>
  )
}

export default App
