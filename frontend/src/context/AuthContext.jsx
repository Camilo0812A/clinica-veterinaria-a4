import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, proveedorGoogle } from '../firebase.js'
import { pedir } from '../api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargandoSesion, setCargandoSesion] = useState(true)
  const [procesandoSesion, setProcesandoSesion] = useState(false)
  const [identidadApi, setIdentidadApi] = useState(null)

  useEffect(() => onAuthStateChanged(auth, (usuarioActual) => {
    if (!usuarioActual) setIdentidadApi(null)
    setUsuario(usuarioActual)
    setCargandoSesion(false)
  }), [])

  useEffect(() => {
    if (!usuario) return

    let vigente = true
    pedir('/api/yo/').then(({ ok, datos }) => {
      if (vigente && ok) setIdentidadApi({ usuario, id: datos?.id ?? null })
    })
    return () => { vigente = false }
  }, [usuario])

  const idApi = identidadApi?.usuario === usuario ? identidadApi.id : null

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
    <AuthContext.Provider value={{ usuario, idApi, cargandoSesion, procesandoSesion, entrar, salir }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
