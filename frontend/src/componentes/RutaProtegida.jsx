import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Cargando from './Cargando.jsx'

export default function RutaProtegida({ children }) {
  const { usuario, cargandoSesion } = useAuth()
  const location = useLocation()

  if (cargandoSesion) return <Cargando />
  if (!usuario) return <Navigate to="/login" replace state={{ desde: location }} />

  return children
}
