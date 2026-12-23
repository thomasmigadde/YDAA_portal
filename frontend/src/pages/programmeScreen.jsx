import { Link } from 'react-router-dom'
import {
  ListStatus,
  ProgrammeCards,
  PublicFooter,
  PublicHeader,
  useApiList,
} from './ReferenceScreens'

export function ProgrammesScreen() {
  const programmes = useApiList('/api/programmes/')

  return (
    <div className="rs-site">
      <PublicHeader />
      <main className="rs-section rs-tinted">
        <div className="rs-section-heading">
          <h1>Programmes</h1>
          <Link to="/membership">Become a member</Link>
        </div>
        <p>Explore current YDAA programmes and apply through your member portal.</p>
        <ListStatus
          loading={programmes.loading}
          error={programmes.error}
          hasItems={programmes.items.length > 0}
          empty="There are no current programmes."
        />
        <ProgrammeCards items={programmes.items} />
      </main>
      <PublicFooter />
    </div>
  )
}