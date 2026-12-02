import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export default function Migas({ actual }) {
  return (
    <nav className="migas" aria-label="Migas de pan">
      <ol>
        <li><Link to="/">Citas</Link></li>
        <li aria-current="page">
          <ChevronRight size={14} aria-hidden="true" />
          <span>{actual}</span>
        </li>
      </ol>
    </nav>
  )
}
