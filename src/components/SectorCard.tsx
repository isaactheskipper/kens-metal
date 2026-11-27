import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { Sector } from '../data/sectors'

export function SectorCard({ sector }: { sector: Sector }) {
  return (
    <Link to={`/sectors/${sector.slug}`} className="sector-card">
      <span className="sector-card-index">{sector.index}</span>
      <span className="sector-card-name">{sector.name}</span>
      <ArrowUpRight size={18} aria-hidden="true" />
    </Link>
  )
}
