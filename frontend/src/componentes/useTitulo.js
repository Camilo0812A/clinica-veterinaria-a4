import { useEffect } from 'react'

export default function useTitulo(titulo) {
  useEffect(() => {
    document.title = `${titulo} · Clínica Veterinaria A4`
  }, [titulo])
}
