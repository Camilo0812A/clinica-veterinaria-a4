import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, proveedorGoogle } from '../firebase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargandoSesion, setCargandoSesion] = useState(true)
  const [procesandoSesion, setProcesandoSesion] = useState(false)

  useEffect(() => onAuthStateChanged(auth, (usuarioActual) => {
    setUsuario(usuarioActual)
    setCargandoSesion(false)
  }), [])

  async function cambiarSesion(operacion) {
    setProcesandoSesion(true)
    try {
      await operacion()
    } finally {
      setProcesandoSesion(false)
    }
  }

  function entrar() {
    return cambiarSesion(() => signInWithPopup(auth, proveedorGoogle))
  }

  function salir() {
    return cambiarSesion(() => signOut(auth))
  }

  return (
    <AuthContext.Provider value={{ usuario, cargandoSesion, procesandoSesion, entrar, salir }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
