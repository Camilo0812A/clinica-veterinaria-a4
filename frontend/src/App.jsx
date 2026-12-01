import { Link, Route, Routes } from 'react-router-dom'
import Encabezado from './componentes/Encabezado.jsx'
import RutaProtegida from './componentes/RutaProtegida.jsx'
import DetalleCita from './paginas/DetalleCita.jsx'
import FormularioCita from './paginas/FormularioCita.jsx'
import HistorialMascota from './paginas/HistorialMascota.jsx'
import ListaCitas from './paginas/ListaCitas.jsx'
import Login from './paginas/Login.jsx'

function App() {
  return (
    <>
      <Encabezado />
      <main>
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
            element={
              <>
                <h1>Página no encontrada</h1>
                <Link to="/">Volver al inicio</Link>
              </>
            }
          />
        </Routes>
      </main>
    </>
  )
}

export default App
