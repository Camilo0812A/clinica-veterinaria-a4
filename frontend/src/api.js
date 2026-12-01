import { auth } from './firebase.js'

export async function pedir(ruta, { metodo = 'GET', cuerpo } = {}) {
  const url = import.meta.env.VITE_API_URL + ruta
  const headers = { Accept: 'application/json' }
  const body = cuerpo === undefined ? undefined : JSON.stringify(cuerpo)

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  try {
    const usuario = auth.currentUser
    if (usuario) {
      headers.Authorization = 'Bearer ' + await usuario.getIdToken()
    }
    const respuesta = await fetch(url, { method: metodo, headers, body })
    const contenido = await respuesta.text()
    let datos = null

    if (contenido) {
      try {
        datos = JSON.parse(contenido)
      } catch {
        datos = null
      }
    }

    return { ok: respuesta.ok, status: respuesta.status, datos }
  } catch {
    return { ok: false, status: 0, datos: null }
  }
}
