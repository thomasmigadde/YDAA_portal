import { Route, Routes } from 'react-router-dom'
import Register from './components/layout/register'
import {
  AdminDashboard,
  EventsNewsScreen,
  HomeScreen,
  MemberDashboard,
  MembershipScreen,
  OpportunitiesScreen,
} from './pages/ReferenceScreens'

function NotFound() {
  return (
    <main style={{ padding: '2rem', fontFamily: 'Arial, sans-serif' }}>
      <h1>Page not found</h1>
      <a href="/">Return to YDAA home</a>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeScreen />} />
      <Route path="/opportunities" element={<OpportunitiesScreen />} />
      <Route path="/events" element={<EventsNewsScreen />} />
      <Route path="/membership" element={<MembershipScreen />} />
      <Route path="/portal" element={<MemberDashboard />} />
      <Route path="/portal/mobile" element={<MemberDashboard mobile />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
