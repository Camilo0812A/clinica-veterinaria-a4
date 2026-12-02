export default function Pie() {
  return (
    <footer className="pie">
      <p>Clínica Veterinaria A4 · Programación Web · UFPS</p>
      <nav aria-label="Enlaces del proyecto">
        <a href={`${import.meta.env.VITE_API_URL}/api/docs/`} target="_blank" rel="noopener noreferrer">
          Documentación de la API
        </a>
        <a href="https://github.com/Camilo0812A/clinica-veterinaria-a4" target="_blank" rel="noopener noreferrer">
          Repositorio
        </a>
      </nav>
    </footer>
  )
}
