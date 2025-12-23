
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import NavigationControls from './components/NavigationControls';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import BookAppointment from './pages/BookAppointment';
import MedicalRecords from './pages/MedicalRecords';
import DoctorsList from './pages/DoctorsList';
import Contact from './pages/Contact';
import { HeartPulse } from 'lucide-react';

const PrivateRoute: React.FC<{ children: React.ReactNode, roles?: string[] }> = ({ children, roles }) => {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center text-teal-600 bg-slate-50">
      <HeartPulse className="animate-pulse mb-4" size={48} />
      <p className="font-black italic uppercase tracking-widest animate-pulse text-xs">Synchronizing Session...</p>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  
  return <>{children}</>;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return null;
  // Privacy Logic: Logged in users can never see the landing page, login, or register
  if (user) return <Navigate to="/dashboard" replace />;
  
  return <>{children}</>;
};

const AppContent: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <NavigationControls />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<PublicRoute><Home /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          
          <Route path="/contact" element={<Contact />} />
          
          <Route path="/dashboard" element={
            <PrivateRoute>
              {user?.role === 'patient' && <PatientDashboard />}
              {user?.role === 'doctor' && <DoctorDashboard />}
              {user?.role === 'admin' && <AdminDashboard />}
            </PrivateRoute>
          } />

          <Route path="/book" element={
            <PrivateRoute roles={['patient']}>
              <BookAppointment />
            </PrivateRoute>
          } />

          <Route path="/records" element={
            <PrivateRoute roles={['patient', 'doctor']}>
              <MedicalRecords />
            </PrivateRoute>
          } />

          <Route path="/doctors" element={
            <PrivateRoute roles={['patient']}>
              <DoctorsList />
            </PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
};

export default App;
