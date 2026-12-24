import { useState } from 'react'
import {
  ListStatus,
  ProgrammeCards,
  PublicFooter,
  PublicHeader,
  programmeCategory,
  useApiList,
} from './ReferenceScreens'

const programmeFilters = ['All', 'Fellowships', 'Simulations', 'Trainings']

const categoryByFilter = {
  Fellowships: 'Fellowship',
  Simulations: 'Simulation',
  Trainings: 'Training',
}

export function ProgrammesScreen() {
  const programmes = useApiList('/api/programmes/')
  const [activeFilter, setActiveFilter] = useState('All')
  const visibleProgrammes = programmes.items.filter(
    (programme) =>
      activeFilter === 'All' ||
      programmeCategory(programme) === categoryByFilter[activeFilter],
  )

  return (
    <div className="rs-site rs-programmes-site">
      <PublicHeader activePath="/programmes" />
      <main className="rs-section rs-programmes-page">
        <div className="rs-programmes-heading">
          <div>
            <h1>Programmes</h1>
            <p>Run by YDAA. Members apply with one form.</p>
          </div>
          <div className="rs-filter-list" aria-label="Filter programmes">
            {programmeFilters.map((filter) => (
              <button
                type="button"
                key={filter}
                className={activeFilter === filter ? 'selected' : ''}
                aria-pressed={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
        <ListStatus
          loading={programmes.loading}
          error={programmes.error}
          hasItems={visibleProgrammes.length > 0}
          empty={
            activeFilter === 'All'
              ? 'There are no current programmes.'
              : `There are no ${activeFilter.toLowerCase()} programmes right now.`
          }
        />
        <ProgrammeCards items={visibleProgrammes} variant="directory" />
      </main>
      <PublicFooter />
    </div>
  )
}