import { Link, Route, Routes } from 'react-router-dom'

function App() {
  return (
    <main>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <h1>Clínica Veterinaria A4</h1>
              <p>En construcción</p>
            </>
          }
        />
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
  )
}

export default App
