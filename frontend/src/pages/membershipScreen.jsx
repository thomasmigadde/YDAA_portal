import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ListStatus,
  PublicFooter,
  PublicHeader,
  useApiList,
} from './ReferenceScreens'

function membershipArtwork(categoryName) {
  const name = categoryName.toLowerCase()
  if (name.includes('student')) return 'student'
  if (name.includes('professional')) return 'professional'
  if (name.includes('fellow') || name.includes('alumni')) return 'alumni'
  if (name.includes('partner') || name.includes('institution')) return 'partner'
  return 'default'
}

function membershipOrder(categoryName) {
  const name = categoryName.toLowerCase()
  if (name.includes('student')) return 0
  if (name.includes('professional')) return 1
  if (name.includes('fellow') || name.includes('alumni')) return 2
  if (name.includes('partner') || name.includes('institution')) return 3
  return 4
}

function membershipBenefits(categoryName) {
  const name = categoryName.toLowerCase()
  if (name.includes('student')) return ['Member card', 'Student events', 'Apply to programmes']
  if (name.includes('professional')) return ['Member card', 'Mentor matching', 'Apply to programmes']
  if (name.includes('fellow') || name.includes('alumni')) {
    return ['Member card', 'Alumni directory', 'Mentor others']
  }
  if (name.includes('partner') || name.includes('institution')) {
    return ['Listing as a partner', 'Post opportunities', 'Host events']
  }
  return []
}

function MembershipPrice({ category }) {
  const name = category.category_name.toLowerCase()
  if (name.includes('partner') || name.includes('institution')) {
    return <strong className="rs-membership-select-price rs-membership-select-price-agreement">By agreement</strong>
  }

  const amount = Number(category.fee)
  const formattedAmount = Number.isFinite(amount)
    ? new Intl.NumberFormat('en-UG', { maximumFractionDigits: 0 }).format(amount)
    : category.fee

  return (
    <strong className="rs-membership-select-price">
      <small>UGX</small> {formattedAmount} <small>a year</small>
    </strong>
  )
}

export function MembershipScreen() {
  const [searchParams] = useSearchParams()
  const categories = useApiList('/api/membership-categories/')
  const [selectedCategoryId, setSelectedCategoryId] = useState(searchParams.get('category') || '')
  const orderedCategories = [...categories.items].sort(
    (first, second) => membershipOrder(first.category_name) - membershipOrder(second.category_name),
  )
  const selectedCategory = categories.items.find(
    (category) => category.category_id === Number(selectedCategoryId),
  )

  return (
    <div className="rs-site rs-programmes-site rs-membership-select-site">
      <PublicHeader />
      <main className="rs-section rs-membership-select-page">
        <div className="rs-membership-select-heading">
          <h1>Choose your membership</h1>
          <p>Pick a card. You only pay after YDAA approves your application.</p>
        </div>

        <ListStatus
          loading={categories.loading}
          error={categories.error}
          hasItems={categories.items.length > 0}
          empty="Membership options will appear here when they are available."
        />

        <div className="rs-membership-select-grid">
          {orderedCategories.map((category) => {
            const isSelected = selectedCategory?.category_id === category.category_id
            const artwork = membershipArtwork(category.category_name)
            const benefits = membershipBenefits(category.category_name)
            return (
              <article
                className={`rs-membership-select-card${isSelected ? ' is-selected' : ''}`}
                key={category.category_id}
              >
                <button
                  type="button"
                  className="rs-membership-select-card-button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategoryId(String(category.category_id))}
                >
                  <span
                    className={`rs-membership-select-art rs-membership-select-art-${artwork}`}
                    aria-hidden="true"
                  >
                    <span />
                  </span>
                  <span className="rs-membership-select-card-content">
                    <strong className="rs-membership-select-title">{category.category_name}</strong>
                    <span className="rs-membership-select-description">{category.description}</span>
                    <MembershipPrice category={category} />
                    {benefits.length > 0 && (
                      <span className="rs-membership-select-benefits">
                        {benefits.map((benefit) => <span key={benefit}>{benefit}</span>)}
                      </span>
                    )}
                    {category.requires_student_proof && (
                      <span className="rs-membership-proof-note">Student verification required</span>
                    )}
                  </span>
                </button>
              </article>
            )
          })}
        </div>

        {categories.items.length > 0 && (
          <div className={`rs-membership-selection-bar${selectedCategory ? ' has-selection' : ''}`}>
            <div>
              {selectedCategory ? (
                <>
                  <small>Selected membership</small>
                  <strong>{selectedCategory.category_name}</strong>
                  <MembershipPrice category={selectedCategory} />
                </>
              ) : (
                <small>Choose a membership to continue</small>
              )}
            </div>
            {selectedCategory ? (
              <Link
                to={`/membership/apply?category=${selectedCategory.category_id}`}
                state={{ from: `/membership/apply?category=${selectedCategory.category_id}` }}
              >
                Continue
              </Link>
            ) : (
              <button type="button" disabled>Continue</button>
            )}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  )
}
