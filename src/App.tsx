import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import { AppLayout } from './components/layout/AppLayout';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { CertificateVerificationPage } from './pages/public/CertificateVerificationPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { StudentManagement } from './pages/admin/StudentManagement';
import { StaffManagement } from './pages/admin/StaffManagement';
import { AcademicManagement } from './pages/admin/AcademicManagement';
import { TimetableManagement } from './pages/admin/TimetableManagement';
import { FeesManagement } from './pages/admin/FeesManagement';
import { PlacementManagement } from './pages/admin/PlacementManagement';
import { LibraryManagement } from './pages/admin/LibraryManagement';
import { CertificateManager } from './pages/admin/CertificateManager';
import { AnnouncementsManager } from './pages/admin/AnnouncementsManager';
import { AuditLogsPage } from './pages/admin/AuditLogsPage';
import { SystemSettingsPage } from './pages/admin/SystemSettingsPage';

// Staff Pages
import { StaffDashboard } from './pages/staff/StaffDashboard';
import { AttendanceManager } from './pages/staff/AttendanceManager';
import { TestMarksManager } from './pages/staff/TestMarksManager';
import { AssignmentManager } from './pages/staff/AssignmentManager';
import { StudyMaterialsManager } from './pages/staff/StudyMaterialsManager';
import { StaffTimetable } from './pages/staff/StaffTimetable';
import { MyStudentsPage } from './pages/staff/MyStudentsPage';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentAttendance } from './pages/student/StudentAttendance';
import { StudentGrades } from './pages/student/StudentGrades';
import { StudentAssignments } from './pages/student/StudentAssignments';
import { StudentMaterials } from './pages/student/StudentMaterials';
import { StudentTimetable } from './pages/student/StudentTimetable';
import { StudentFees } from './pages/student/StudentFees';
import { StudentPlacements } from './pages/student/StudentPlacements';
import { StudentCertificates } from './pages/student/StudentCertificates';
import { StudentAITutor } from './pages/student/StudentAITutor';

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirect to user's respective portal if trying to access unauthorized role
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'STAFF') return <Navigate to="/staff" replace />;
    if (user.role === 'STUDENT') return <Navigate to="/student" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/verify/certificate/:certificateId" element={<CertificateVerificationPage />} />
            <Route path="/verify-certificate" element={<CertificateVerificationPage />} />
            <Route path="/verify-certificate/:certId" element={<CertificateVerificationPage />} />

            {/* Admin Portal */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="students" element={<StudentManagement />} />
              <Route path="staff" element={<StaffManagement />} />
              <Route path="academics" element={<AcademicManagement />} />
              <Route path="timetable" element={<TimetableManagement />} />
              <Route path="fees" element={<FeesManagement />} />
              <Route path="placements" element={<PlacementManagement />} />
              <Route path="library" element={<LibraryManagement />} />
              <Route path="certificates" element={<CertificateManager />} />
              <Route path="announcements" element={<AnnouncementsManager />} />
              <Route path="audit-logs" element={<AuditLogsPage />} />
              <Route path="settings" element={<SystemSettingsPage />} />
            </Route>

            {/* Staff / Faculty Portal */}
            <Route
              path="/staff"
              element={
                <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StaffDashboard />} />
              <Route path="attendance" element={<AttendanceManager />} />
              <Route path="tests" element={<TestMarksManager />} />
              <Route path="assignments" element={<AssignmentManager />} />
              <Route path="materials" element={<StudyMaterialsManager />} />
              <Route path="timetable" element={<StaffTimetable />} />
              <Route path="students" element={<MyStudentsPage />} />
            </Route>

            {/* Student Portal */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="attendance" element={<StudentAttendance />} />
              <Route path="grades" element={<StudentGrades />} />
              <Route path="assignments" element={<StudentAssignments />} />
              <Route path="materials" element={<StudentMaterials />} />
              <Route path="timetable" element={<StudentTimetable />} />
              <Route path="fees" element={<StudentFees />} />
              <Route path="placements" element={<StudentPlacements />} />
              <Route path="certificates" element={<StudentCertificates />} />
              <Route path="tutor" element={<StudentAITutor />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};
