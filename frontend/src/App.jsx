import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'

import Landing from './pages/Landing'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Unauthorized from './pages/Unauthorized'
import PublicDashboard from './pages/public/PublicDashboard'

import CitizenDashboard from './pages/citizen/CitizenDashboard'
import CreateComplaint from './pages/citizen/CreateComplaint'
import ComplaintHistory from './pages/citizen/ComplaintHistory'
import ComplaintDetails from './pages/citizen/ComplaintDetails'

import OfficerDashboard from './pages/officer/OfficerDashboard'
import AssignedComplaints from './pages/officer/AssignedComplaints'
import OfficerComplaintDetails from './pages/officer/OfficerComplaintDetails'

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminComplaints from './pages/admin/AdminComplaints'
import AdminComplaintDetails from './pages/admin/AdminComplaintDetails'
import DepartmentManagement from './pages/admin/DepartmentManagement'
import UserManagement from './pages/admin/UserManagement'
import AnalyticsPage from './pages/admin/AnalyticsPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/"                     element={<Landing />} />
          <Route path="/login"                element={<Login />} />
          <Route path="/register"             element={<Register />} />
          <Route path="/unauthorized"         element={<Unauthorized />} />
          <Route path="/public/dashboard"     element={<PublicDashboard />} />

          {/* Citizen */}
          <Route path="/citizen/dashboard"       element={<ProtectedRoute allowedRoles={['CITIZEN']}><CitizenDashboard /></ProtectedRoute>} />
          <Route path="/citizen/complaints/new"  element={<ProtectedRoute allowedRoles={['CITIZEN']}><CreateComplaint /></ProtectedRoute>} />
          <Route path="/citizen/complaints"      element={<ProtectedRoute allowedRoles={['CITIZEN']}><ComplaintHistory /></ProtectedRoute>} />
          <Route path="/citizen/complaints/:id"  element={<ProtectedRoute allowedRoles={['CITIZEN']}><ComplaintDetails /></ProtectedRoute>} />

          {/* Officer */}
          <Route path="/officer/dashboard"       element={<ProtectedRoute allowedRoles={['OFFICER']}><OfficerDashboard /></ProtectedRoute>} />
          <Route path="/officer/complaints"      element={<ProtectedRoute allowedRoles={['OFFICER']}><AssignedComplaints /></ProtectedRoute>} />
          <Route path="/officer/complaints/:id"  element={<ProtectedRoute allowedRoles={['OFFICER']}><OfficerComplaintDetails /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin/dashboard"    element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/complaints"   element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminComplaints /></ProtectedRoute>} />
          <Route path="/admin/complaints/:id" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminComplaintDetails /></ProtectedRoute>} />
          <Route path="/admin/analytics"    element={<ProtectedRoute allowedRoles={['ADMIN']}><AnalyticsPage /></ProtectedRoute>} />
          <Route path="/admin/departments"  element={<ProtectedRoute allowedRoles={['ADMIN']}><DepartmentManagement /></ProtectedRoute>} />
          <Route path="/admin/users"        element={<ProtectedRoute allowedRoles={['ADMIN']}><UserManagement /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
