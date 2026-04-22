import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PatientsPage from './pages/PatientsPage';
import PatientDetailPage from './pages/PatientDetailPage';
import AppointmentPage from './pages/AppointmentPage';
import BillingPage from './pages/BillingPage';
import DoctorsPage from './pages/DoctorsPage';
import PrescriptionPage from './pages/PrescriptionPage';
import RegisterPage from './pages/RegisterPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { fontSize: '14px' },
            success: { iconTheme: { primary: '#2563eb', secondary: '#fff' } },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected — all authenticated users */}
          <Route element={<PrivateRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard"    element={<DashboardPage />} />
              <Route path="/patients"     element={<PatientsPage />} />
              <Route path="/patients/:id" element={<PatientDetailPage />} />
              <Route path="/appointments" element={<AppointmentPage />} />
              <Route path="/billing"      element={<BillingPage />} />
              <Route path="/prescriptions" element={<PrescriptionPage />} />

              {/* ADMIN only */}
              <Route element={<PrivateRoute allowedRoles={['ADMIN']} />}>
                <Route path="/doctors"   element={<DoctorsPage />} />
                <Route path="/register"  element={<RegisterPage />} />
              </Route>
            </Route>
          </Route>

          {/* Default redirects */}
          <Route path="/"   element={<Navigate to="/dashboard" replace />} />
          <Route path="/*"  element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
