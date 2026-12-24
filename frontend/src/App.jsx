import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { api } from './api/api'


import { ProgrammeApplicationScreen } from './pages/programmeApplicationScreen'


import {HomeScreen} from './pages/homeScreen'
import { OpportunitiesScreen } from './pages/opportunitiesScreen'
import {OpportunityApplicationScreen} from './pages/opportunityApplicationScreen'
import {EventRegistrationScreen} from './pages/eventRegistrationScreen'

import {AdminDashboard} from './pages/adminDashboard'
import {MembershipApplicationScreen} from './pages/membershipApplicationScreen'
import {MembershipScreen} from './pages/membershipScreen'

import {MemberDashboard} from './pages/membershipDashaboard'
import {EventsNewsScreen} from './pages/eventsNewsScreen'
import NotFound from './pages/pageNotFound'
import {ProgrammesScreen} from './pages/programmeScreen'
import RequireMember from './pages/requireMember'


import NewsAdmin from './pages/NewsAdmin'
import MessagePage from './pages/MessagePage'
import NotificationsPage from './pages/NotificationsPage'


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



export default function App() {
  return (
    <Suspense fallback={<main role="status">Loading page...</main>}>
      <Routes>
          <Route path="/" element={<HomeScreen />} />

          {/* Public routes */}
          <Route path="/opportunities" element={<OpportunitiesScreen />} />
          <Route path="/programmes" element={<ProgrammesScreen />} />
          <Route path="/events" element={<EventsNewsScreen />} />

          {/* Member portal routes */}
          <Route path="/portal/opportunities" element={<RequireMember><OpportunitiesScreen /></RequireMember>} />
          <Route path="/portal/programmes" element={<RequireMember><ProgrammesScreen /></RequireMember>} />
          <Route path="/portal/events" element={<RequireMember><EventsNewsScreen /></RequireMember>} />


          

          {/* Portal detail routes */}
          <Route
            path="/portal/opportunities/:opportunityId/apply"
            element={<RequireMember><OpportunityApplicationScreen /></RequireMember>}
          />
          <Route
            path="/portal/events/:eventId/register"
            element={<RequireMember><EventRegistrationScreen /></RequireMember>}
          />
          <Route
            path="/portal/programmes/:programmeId/apply"
            element={<RequireMember><ProgrammeApplicationScreen /></RequireMember>}
          />

          <Route path="/membership" element={<MembershipScreen />} />
          <Route path="/membership/apply" element={<MembershipApplicationScreen />} />

          <Route path="/portal" element={<RequireMember><MemberDashboard /></RequireMember>} />
          <Route path="/portal/mobile" element={<RequireMember><MemberDashboard mobile /></RequireMember>} />

          {/* Existing routes */}
          <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Register mode="login" />} />
          <Route path="/messages" element={<MessagePage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/PageNotFound" element={<NotFound />} />
          <Route path="/admin/news" element={<RequireAdmin><NewsAdmin /></RequireAdmin>} />
        </Routes>
    </Suspense>
  )
}
