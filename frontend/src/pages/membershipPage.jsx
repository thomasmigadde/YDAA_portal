import PublicHeader from '../components/layout/publicLayout'
import SiteFooter from '../components/layout/siteFooter'
import MembershipCard from '../components/ui/membershipCard'

export default function MembershipPage() {
  return (
    <div className="public-site">
      <PublicHeader />

      <main className="membership-page-content">
        <section className="membership-grid">
          <MembershipCard
            title="Youth Member"
            price="Membership"
            copy="Join YDAA and access programmes, events and opportunities."
            label="Continue"
          />
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}