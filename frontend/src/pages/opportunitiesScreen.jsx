import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ListStatus,
  OpportunityCards,
  PublicFooter,
  PublicHeader,
  opportunityFilters,
  useApiList,
} from './ReferenceScreens'

export function OpportunitiesScreen() {
  const opportunities = useApiList('/api/opportunities/')
  const [selectedFilter, setSelectedFilter] = useState('All')
  const filterTerms = opportunityFilters.find(([label]) => label === selectedFilter)?.[1] || []
  const selectedCategory =
  opportunityFilters.find(([label]) => label === selectedFilter)?.[1] || ''

  const visibleOpportunities = opportunities.items.filter((item) => (
    !selectedCategory || item.category === selectedCategory
  ))

  return (
    <div className="rs-site">
      <PublicHeader />
      <main className="rs-section rs-tinted rs-opportunities-page">
        <div className="rs-section-heading">
          <h1>Open opportunities</h1>
          <Link to="/membership">Become a member</Link>
        </div>
        <p>Explore current opportunities published by YDAA.</p>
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
        <ListStatus
          loading={opportunities.loading}
          error={opportunities.error}
          hasItems={visibleOpportunities.length > 0}
          empty={selectedFilter === 'All'
            ? 'No open opportunities are available right now.'
            : `No ${selectedFilter.toLowerCase()} are available right now.`}
        />
        <OpportunityCards items={visibleOpportunities} />
      </main>
      <PublicFooter />
    </div>
  )
}