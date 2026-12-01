import { useParams } from 'react-router-dom'

export default function FormularioCita() {
  const { id } = useParams()

  return (
    <>
      <h1>{id ? 'Editar cita' : 'Nueva cita'}</h1>
      <p>Próximamente</p>
    </>
  )
}
