import { Link } from 'react-router-dom'
import {
  ListStatus,
  PublicFooter,
  membershipActionLabel,
  useApiList,
} from './ReferenceScreens'

export function MembershipScreen() {
  const categories = useApiList('/api/membership-categories/')

  return (
    <div className="rs-site">
     
      <main className="rs-section rs-tinted rs-membership-page">
        <div className="rs-section-heading">
          <div>
            <h1>Choose your membership</h1>
            <p>Annual fees are shown below. Apply to choose your YDAA chapter.</p>
          </div>
        </div>
        <ListStatus
          loading={categories.loading}
          error={categories.error}
          hasItems={categories.items.length > 0}
          empty="Membership options will appear here when they are available."
        />
        <div className="rs-card-grid">
          {categories.items.map((category) => (
            <article className="rs-card rs-membership-card" key={category.category_id}>
              <h2>{category.category_name}</h2>
              <strong className="rs-price">
                UGX {Number(category.fee).toLocaleString('en-UG', { maximumFractionDigits: 0 })} / yr
              </strong>
              <p>{category.description}</p>
              <Link
                className="rs-button rs-button-dark"
                to={`/membership/apply?category=${category.category_id}`}
                state={{ from: `/membership/apply?category=${category.category_id}` }}
              >
                {membershipActionLabel(category.category_name)}
              </Link>
            </article>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
