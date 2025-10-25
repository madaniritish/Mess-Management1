import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import  ProtectedRoute  from './components/ProtectedRoute';
import RoleBasedRoute from './components/RoleBasedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import QRScanner from './pages/QRScanner';
import Attendance from './pages/Attendance';
import Users from './pages/Users';
import MenuManagement from './pages/MenuManagement';
import Menu from './pages/Menu';
import Announcements from './pages/Announcements';
import FeedbackManagement from './pages/FeedbackManagement';
import StudentFeedback from './pages/StudentFeedback';
import Layout from './components/Layout';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Toaster position="top-right" />
          <Routes>
            {/* Public route */}
            <Route path="/login" element={<Login />} />

            {/* Protected routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="scanner" element={<QRScanner />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="users" element={
                <RoleBasedRoute allowedRoles={['admin', 'staff']}>
                  <Users />
                </RoleBasedRoute>
              } />
              <Route path="menu" element={
                <RoleBasedRoute allowedRoles={['admin', 'staff']}>
                  <MenuManagement />
                </RoleBasedRoute>
              } />
              <Route path="menu-view" element={<Menu />} />
              <Route path="announcements" element={<Announcements />} />
              <Route path="feedback-management" element={
                <RoleBasedRoute allowedRoles={['admin', 'staff']}>
                  <FeedbackManagement />
                </RoleBasedRoute>
              } />
              <Route path="feedback" element={
                <RoleBasedRoute allowedRoles={['student']}>
                  <StudentFeedback />
                </RoleBasedRoute>
              } />
            </Route>

            {/* 404 fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
