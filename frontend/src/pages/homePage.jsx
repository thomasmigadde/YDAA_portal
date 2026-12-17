import PublicHeader from '../components/layout/publicLayout'
import SiteFooter from '../components/layout/siteFooter'

import {useNavigation} from './useNavigation.jsx';
import PortalHeader from '../components/layout/portalHeader';



export default function HomePage() {

  const {register} = useNavigation()
 
  return (
    <div className="public-site">
      

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="hero-badge">Youth Diplomacy Academy of Africa</span>
            <h1>Developing Africa’s next generation of leaders</h1>
            <p>
              Explore programmes, opportunities, events and resources for young
              African leaders.
            </p>
            <div className="hero-actions">
              <button className="button button-gold"  onClick = {register} >
                Become a member
              </button>
              <button className="button button-outline" onClick = {register}>
                Member sign in
              </button>
            </div>
          </div>
        </section>
      </main>
     

      <SiteFooter />
    </div>
  )
}