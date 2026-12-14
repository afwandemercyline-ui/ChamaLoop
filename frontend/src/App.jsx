
import { Routes, Route, Navigate } from 'react-router-dom'

import Home from './pages/Home'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import MySavings from './pages/MySavings'
import AddContribution from './pages/AddContribution'
import ContributionHistory from './pages/ContributionHistory'
import Loans from './pages/Loans'
import AdminDashboard from './pages/AdminDashboard'
import Members from './pages/Members'
import MaryGoRound from './pages/MaryGoRound'
import TableBanking from './pages/TableBanking'
import Reports from './pages/Reports'
import CreateChama from './pages/CreateChama'
import AddMember from './pages/AddMember'

// Protect pages that require a logged-in user
function ProtectedRoute({ children, adminOnly = false }) {
  const token = localStorage.getItem('chamaToken')

  const isAdmin =
    localStorage.getItem('chamaIsStaff') === 'true' ||
    localStorage.getItem('chamaIsSuperuser') === 'true'

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* Member pages */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/savings"
        element={
          <ProtectedRoute>
            <MySavings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/add-contribution"
        element={
          <ProtectedRoute>
            <AddContribution />
          </ProtectedRoute>
        }
      />

      <Route
        path="/contribution-history"
        element={
          <ProtectedRoute>
            <ContributionHistory />
          </ProtectedRoute>
        }
      />

      {/* Member loan page */}
      <Route
        path="/loans"
        element={
          <ProtectedRoute>
            <Loans />
          </ProtectedRoute>
        }
      />

      {/* Admin pages */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin loan applications */}
      <Route
        path="/admin/loans"
        element={
          <ProtectedRoute adminOnly>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/members"
        element={
          <ProtectedRoute adminOnly>
            <Members />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mary-go-round"
        element={
          <ProtectedRoute>
            <MaryGoRound />
          </ProtectedRoute>
        }
      />

      <Route
        path="/table-banking"
        element={
          <ProtectedRoute>
            <TableBanking />
          </ProtectedRoute>
        }
      />

      <Route
        path="/reports"
        element={
          <ProtectedRoute adminOnly>
            <Reports />
          </ProtectedRoute>
        }
      />

      <Route
        path="/create-chama"
        element={
          <ProtectedRoute>
            <CreateChama />
          </ProtectedRoute>
        }
      />

      <Route
        path="/add-member"
        element={
          <ProtectedRoute>
            <AddMember />
          </ProtectedRoute>
        }
      />

      {/* Redirect unknown URLs to homepage */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
