import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';

// Navigation & Layout Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';
import SOSButtonModal from './components/SOSButtonModal';

// Public & Auth Pages
import Home from './pages/Home';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Patient Portal Pages
import PatientDashboard from './pages/patient/PatientDashboard';
import AppointmentsPage from './pages/patient/AppointmentsPage';
import MedicalHistoryPage from './pages/patient/MedicalHistoryPage';
import AIConsultationPage from './pages/patient/AIConsultationPage';
import PharmacyShopPage from './pages/patient/PharmacyShopPage';
import ProfilePage from './pages/patient/ProfilePage';

// Ambulance Driver Pages
import AmbulanceDashboard from './pages/ambulance/AmbulanceDashboard';

// Hospital Staff Pages
import StaffDashboard from './pages/staff/StaffDashboard';
import SOSControlRoomPage from './pages/staff/SOSControlRoomPage';
import DoctorRosterPage from './pages/staff/DoctorRosterPage';
import AdmissionsPage from './pages/staff/AdmissionsPage';
import StaffAppointmentsPage from './pages/staff/StaffAppointmentsPage';
import PatientRecordsPage from './pages/staff/PatientRecordsPage';

// Pharmacy Shop Pages
import PharmacyDashboard from './pages/pharmacy/PharmacyDashboard';
import InventoryPage from './pages/pharmacy/InventoryPage';
import ProductCatalogPage from './pages/pharmacy/ProductCatalogPage';
import OrdersPage from './pages/pharmacy/OrdersPage';

// Admin Portal Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminSOSAlertsPage from './pages/admin/AdminSOSAlertsPage';
import AdminHospitalsPage from './pages/admin/AdminHospitalsPage';
import AdminDoctorsPage from './pages/admin/AdminDoctorsPage';
import AdminPatientsPage from './pages/admin/AdminPatientsPage';
import AdminShopsPage from './pages/admin/AdminShopsPage';

function App() {
  const [sosModalOpen, setSosModalOpen] = useState(false);

  return (
    <AuthProvider>
      <LanguageProvider>
        <Router>
          <div className="app-container">
            <Navbar onOpenSOS={() => setSosModalOpen(true)} />

            <main className="main-content">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home onOpenSOS={() => setSosModalOpen(true)} />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Patient Routes */}
                <Route path="/patient/dashboard" element={<PrivateRoute requiredRole="patient"><PatientDashboard onOpenSOS={() => setSosModalOpen(true)} /></PrivateRoute>} />
                <Route path="/patient/appointments" element={<PrivateRoute requiredRole="patient"><AppointmentsPage /></PrivateRoute>} />
                <Route path="/patient/history" element={<PrivateRoute requiredRole="patient"><MedicalHistoryPage /></PrivateRoute>} />
                <Route path="/patient/ai-consultation" element={<PrivateRoute requiredRole="patient"><AIConsultationPage /></PrivateRoute>} />
                <Route path="/patient/pharmacy" element={<PrivateRoute requiredRole="patient"><PharmacyShopPage /></PrivateRoute>} />
                <Route path="/patient/profile" element={<PrivateRoute requiredRole="patient"><ProfilePage /></PrivateRoute>} />

                {/* Ambulance Driver Routes */}
                <Route path="/ambulance/dashboard" element={<PrivateRoute requiredRole="ambulance"><AmbulanceDashboard /></PrivateRoute>} />

                {/* Hospital Staff Routes */}
                <Route path="/staff/dashboard" element={<PrivateRoute requiredRole="staff"><StaffDashboard /></PrivateRoute>} />
                <Route path="/staff/sos-control" element={<PrivateRoute requiredRole="staff"><SOSControlRoomPage /></PrivateRoute>} />
                <Route path="/staff/roster" element={<PrivateRoute requiredRole="staff"><DoctorRosterPage /></PrivateRoute>} />
                <Route path="/staff/admissions" element={<PrivateRoute requiredRole="staff"><AdmissionsPage /></PrivateRoute>} />
                <Route path="/staff/appointments" element={<PrivateRoute requiredRole="staff"><StaffAppointmentsPage /></PrivateRoute>} />
                <Route path="/staff/patient-records" element={<PrivateRoute requiredRole="staff"><PatientRecordsPage /></PrivateRoute>} />

                {/* Pharmacy Routes */}
                <Route path="/pharmacy/dashboard" element={<PrivateRoute requiredRole="pharmacy"><PharmacyDashboard /></PrivateRoute>} />
                <Route path="/pharmacy/inventory" element={<PrivateRoute requiredRole="pharmacy"><InventoryPage /></PrivateRoute>} />
                <Route path="/pharmacy/catalog" element={<PrivateRoute requiredRole="pharmacy"><ProductCatalogPage /></PrivateRoute>} />
                <Route path="/pharmacy/orders" element={<PrivateRoute requiredRole="pharmacy"><OrdersPage /></PrivateRoute>} />

                {/* Admin Routes */}
                <Route path="/admin/dashboard" element={<PrivateRoute requiredRole="admin"><AdminDashboard /></PrivateRoute>} />
                <Route path="/admin/sos-log" element={<PrivateRoute requiredRole="admin"><AdminSOSAlertsPage /></PrivateRoute>} />
                <Route path="/admin/hospitals" element={<PrivateRoute requiredRole="admin"><AdminHospitalsPage /></PrivateRoute>} />
                <Route path="/admin/doctors" element={<PrivateRoute requiredRole="admin"><AdminDoctorsPage /></PrivateRoute>} />
                <Route path="/admin/patients" element={<PrivateRoute requiredRole="admin"><AdminPatientsPage /></PrivateRoute>} />
                <Route path="/admin/shops" element={<PrivateRoute requiredRole="admin"><AdminShopsPage /></PrivateRoute>} />

                {/* Catch-all redirect */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            <Footer />

            {/* Global Emergency SOS Modal */}
            <SOSButtonModal isOpen={sosModalOpen} onClose={() => setSosModalOpen(false)} />
          </div>
        </Router>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
