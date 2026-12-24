import { useState } from 'react'
import {
  ListStatus,
  OpportunityCards,
  PublicFooter,
  PublicHeader,
  useApiList,
} from './ReferenceScreens'

const opportunityFilters = [
  ['All', ''],
  ['Internships', 'internship'],
  ['Scholarships', 'scholarship'],
  ['Calls', 'call_for_papers'],
]

export function OpportunitiesScreen() {
  const opportunities = useApiList('/api/opportunities/')
  const [selectedFilter, setSelectedFilter] = useState('All')
  const selectedCategory =
    opportunityFilters.find(([label]) => label === selectedFilter)?.[1] || ''

  const visibleOpportunities = opportunities.items.filter((item) => (
    !selectedCategory || item.category === selectedCategory
  ))

  return (
    <div className="rs-site rs-programmes-site rs-opportunities-site">
      <PublicHeader activePath="/opportunities" />
      <main className="rs-section rs-programmes-page rs-opportunities-page">
        <div className="rs-programmes-heading">
          <div>
            <h1>Opportunities</h1>
            <p>From YDAA and its partners, closing soonest first.</p>
          </div>
          <div className="rs-filter-list" role="group" aria-label="Filter opportunities by type">
            {opportunityFilters.map(([label]) => (
              <button
                aria-pressed={selectedFilter === label}
                className={selectedFilter === label ? 'selected' : ''}
                key={label}
                onClick={() => setSelectedFilter(label)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <ListStatus
          loading={opportunities.loading}
          error={opportunities.error}
          hasItems={visibleOpportunities.length > 0}
          empty={selectedFilter === 'All'
            ? 'No open opportunities are available right now.'
            : `No ${selectedFilter.toLowerCase()} are available right now.`}
        />
        <OpportunityCards items={visibleOpportunities} variant="directory" />
      </main>
      <PublicFooter />
    </div>
  )
}