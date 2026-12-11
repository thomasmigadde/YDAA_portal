import './App.css'
import HomePage from './pages/homePage'
import MembershipPage from './pages/membershipPage'
import PortalPage from './pages/portalPage'
import AdminPage from './pages/adminPage'

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  if (path === '/admin') return <AdminPage />
  if (path === '/portal' || path === '/dashboard') return <PortalPage />
  if (path === '/membership') return <MembershipPage />

  return <HomePage />
}

export default App