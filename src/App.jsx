import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ProtectedRoute } from './components/portal/ProtectedRoute';
import { PublicHome } from './pages/PublicHome';
import { LoginPage } from './pages/LoginPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { DomainBrowserPage } from './pages/student/DomainBrowserPage';
import { SearchPage } from './pages/student/SearchPage';
import { StudentQueriesPage } from './pages/student/StudentQueriesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminDomainsPage } from './pages/admin/AdminDomainsPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminStudentsPage } from './pages/admin/AdminStudentsPage';
import { AdminQueriesPage } from './pages/admin/AdminQueriesPage';
import { AdminBroadcastPage } from './pages/admin/AdminBroadcastPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            {/* Public Website */}
            <Route path="/" element={<PublicHome />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Authenticated Any Role */}
            <Route element={<ProtectedRoute />}>
              <Route path="/change-password" element={<ChangePasswordPage />} />
            </Route>

            {/* Student Learning Portal */}
            <Route element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']} />}>
              <Route path="/portal" element={<StudentDashboardPage />} />
              <Route path="/portal/domains/:domainId" element={<DomainBrowserPage />} />
              <Route path="/portal/search" element={<SearchPage />} />
              <Route path="/portal/queries" element={<StudentQueriesPage />} />
            </Route>

            {/* Admin Management Console */}
            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/domains" element={<AdminDomainsPage />} />
              <Route path="/admin/content" element={<AdminContentPage />} />
              <Route path="/admin/students" element={<AdminStudentsPage />} />
              <Route path="/admin/queries" element={<AdminQueriesPage />} />
              <Route path="/admin/announcements" element={<AdminBroadcastPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
