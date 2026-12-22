import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { api } from './api/api'
import {
  AdminDashboard,
  EventRegistrationScreen,
  EventsNewsScreen,
  HomeScreen,
  MemberDashboard,
  MembershipApplicationScreen,
  MembershipScreen,
  OpportunityApplicationScreen,
  OpportunitiesScreen,
  ProgrammesScreen,
} from './pages/ReferenceScreens'

import NewsAdmin from './pages/NewsAdmin'
import MembershipsAdmin from './pages/MembershipsAdmin'

const Register = lazy(() => import('./components/layout/register'))

function RequireAdmin({ children }) {
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true
    api.get('/api/me/')
      .then((account) => {
        if (active) setStatus(account.is_admin ? 'authorized' : 'denied')
      })
      .catch(() => {
        if (active) setStatus('unauthenticated')
      })
    return () => {
      active = false
    }
  }, [])

  if (status === 'loading') return <main role="status">Loading administrator dashboard...</main>
  if (status === 'unauthenticated') return <Navigate to="/login" replace />
  if (status === 'denied') return <Navigate to="/portal" replace />
  return children
}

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
        <Route
  path="/admin/memberships"
  element={
    <RequireAdmin>
      <MembershipsAdmin />
    </RequireAdmin>
  }
/>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/opportunities" element={<OpportunitiesScreen />} />
        <Route path="/opportunities/:opportunityId/apply" element={<OpportunityApplicationScreen />} />
        <Route path="/programmes" element={<ProgrammesScreen />} />
        <Route path="/events" element={<EventsNewsScreen />} />
        <Route path="/events/:eventId/register" element={<EventRegistrationScreen />} />
        <Route path="/membership" element={<MembershipScreen />} />
        <Route path="/membership/apply" element={<MembershipApplicationScreen />} />
        <Route path="/portal" element={<MemberDashboard />} />
        <Route path="/portal/mobile" element={<MemberDashboard mobile />} />
        <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Register mode="login" />} />
        <Route path="*" element={<NotFound />} />
        <Route path = "/admin/news" element ={<RequireAdmin><NewsAdmin/></RequireAdmin>} />
      </Routes>
    </Suspense>
  )
}
