import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import {
  AdminDashboard,
  EventsNewsScreen,
  HomeScreen,
  MemberDashboard,
  MembershipApplicationScreen,
  MembershipScreen,
  OpportunitiesScreen,
  ProgrammesScreen,
} from './pages/ReferenceScreens'

const Register = lazy(() => import('./components/layout/register'))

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
    <Suspense fallback={<main role="status">Loading page...</main>}>
      <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/opportunities" element={<OpportunitiesScreen />} />
        <Route path="/programmes" element={<ProgrammesScreen />} />
        <Route path="/events" element={<EventsNewsScreen />} />
        <Route path="/membership" element={<MembershipScreen />} />
        <Route path="/membership/apply" element={<MembershipApplicationScreen />} />
        <Route path="/portal" element={<MemberDashboard />} />
        <Route path="/portal/mobile" element={<MemberDashboard mobile />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Register mode="login" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
