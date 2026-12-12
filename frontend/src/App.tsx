import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { EmployeeAttendancePage } from './features/attendance/EmployeeAttendancePage';
import { AuthProvider } from './features/auth/AuthContext';
import { LoginPage } from './features/auth/LoginPage';
import { HrdEmployeesPage } from './features/hrd/HrdEmployeesPage';
import { HrdMonitoringPage } from './features/hrd/HrdMonitoringPage';
import { ProtectedRoute } from './routes/ProtectedRoute';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Route yang butuh login (EMPLOYEE & HRD) */}
          <Route element={<ProtectedRoute allowedRoles={['EMPLOYEE', 'HRD']} />}>
            <Route element={<AppLayout />}>
              <Route path="/attendance" element={<EmployeeAttendancePage />} />
            </Route>
          </Route>

          {/* Route khusus HRD */}
          <Route element={<ProtectedRoute allowedRoles={['HRD']} />}>
            <Route element={<AppLayout />}>
              <Route path="/hrd/monitoring" element={<HrdMonitoringPage />} />
              <Route path="/hrd/employees" element={<HrdEmployeesPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
