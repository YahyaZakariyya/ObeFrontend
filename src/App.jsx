import { Routes, Route, Navigate } from 'react-router-dom'
import useAuth from './hooks/useAuth'
import PublicLayout from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'
import LoadingSpinner from './components/common/LoadingSpinner'

// Public pages
import Home from './pages/public/Home'
import About from './pages/public/About'
import HowItWorks from './pages/public/HowItWorks'
import Login from './pages/public/Login'

// Dashboard pages
import AdminDashboard from './pages/dashboard/AdminDashboard'
import FacultyDashboard from './pages/dashboard/FacultyDashboard'
import StudentDashboard from './pages/dashboard/StudentDashboard'

// Section pages
import SectionList from './pages/sections/SectionList'
import SectionDetail from './pages/sections/SectionDetail'

// Assessment pages
import AssessmentList from './pages/assessments/AssessmentList'
import AssessmentForm from './pages/assessments/AssessmentForm'
import MarksEntry from './pages/assessments/MarksEntry'
import ViewMarks from './pages/assessments/ViewMarks'

// Outcome pages
import CLOManager from './pages/outcomes/CLOManager'
import PLOManager from './pages/outcomes/PLOManager'
import MappingManager from './pages/outcomes/MappingManager'

// Result pages
import TraditionalResult from './pages/results/TraditionalResult'
import OBEResult from './pages/results/OBEResult'

// Admin pages
import ProgramManager from './pages/admin/ProgramManager'
import CourseManager from './pages/admin/CourseManager'
import UserManager from './pages/admin/UserManager'

function DashboardRedirect() {
  const { user } = useAuth()
  if (!user) return <LoadingSpinner />
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />
  if (user.role === 'faculty') return <Navigate to="/faculty/dashboard" replace />
  return <Navigate to="/student/dashboard" replace />
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* Dashboard redirect */}
          <Route path="/dashboard" element={<DashboardRedirect />} />

          {/* Admin dashboard */}
          <Route path="/admin/dashboard" element={
            <RoleRoute roles={['admin']}>
              <AdminDashboard />
            </RoleRoute>
          } />

          {/* Faculty dashboard */}
          <Route path="/faculty/dashboard" element={
            <RoleRoute roles={['faculty']}>
              <FacultyDashboard />
            </RoleRoute>
          } />

          {/* Student dashboard */}
          <Route path="/student/dashboard" element={
            <RoleRoute roles={['student']}>
              <StudentDashboard />
            </RoleRoute>
          } />

          {/* Sections */}
          <Route path="/sections" element={<SectionList />} />
          <Route path="/sections/:id" element={<SectionDetail />} />

          {/* Assessments */}
          <Route path="/sections/:id/assessments" element={<AssessmentList />} />
          <Route path="/sections/:id/assessments/new" element={
            <RoleRoute roles={['admin', 'faculty']}>
              <AssessmentForm />
            </RoleRoute>
          } />
          <Route path="/sections/:id/assessments/:aid/edit" element={
            <RoleRoute roles={['admin', 'faculty']}>
              <AssessmentForm />
            </RoleRoute>
          } />
          <Route path="/sections/:id/assessments/:aid/marks" element={<MarksEntry />} />
          <Route path="/sections/:id/assessments/:aid/view-marks" element={<ViewMarks />} />

          {/* Assessment Breakdown */}
          <Route path="/sections/:id/breakdown" element={<SectionDetail />} />

          {/* Results */}
          <Route path="/sections/:id/results" element={<TraditionalResult />} />
          <Route path="/sections/:id/obe-results" element={<OBEResult />} />

          {/* Outcomes */}
          <Route path="/courses/:id/clos" element={<CLOManager />} />
          <Route path="/programs/:id/plos" element={<PLOManager />} />
          <Route path="/programs/:id/mappings" element={<MappingManager />} />

          {/* Admin pages */}
          <Route path="/admin/programs" element={
            <RoleRoute roles={['admin']}>
              <ProgramManager />
            </RoleRoute>
          } />
          <Route path="/admin/courses" element={
            <RoleRoute roles={['admin']}>
              <CourseManager />
            </RoleRoute>
          } />
          <Route path="/admin/users" element={
            <RoleRoute roles={['admin']}>
              <UserManager />
            </RoleRoute>
          } />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
