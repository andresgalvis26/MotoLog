import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './components/Home';
import LoginPage from './components/Auth/LoginPage';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';

// Motorcycle Components
import MotorcycleList from './components/Motorcycles/MotorcycleList';
import MotorcycleForm from './components/Motorcycles/MotorcycleForm';
import MotorcycleHistory from './components/Motorcycles/MotorcycleHistory';

// SOAT Components
import SOATHistory from './components/SOAT/SOATHistory';
import SOATForm from './components/SOAT/SOATForm';

// Technical Review Components
import TechnicalReviewHistory from './components/TechnicalReview/TechnicalReviewHistory';
import TechnicalReviewForm from './components/TechnicalReview/TechnicalReviewForm';

// Maintenance Components
import MaintenanceHistory from './components/Maintenance/MaintenanceHistory';
import MaintenanceForm from './components/Maintenance/MaintenanceForm';

// Tax Components
import TaxHistory from './components/Taxes/TaxHistory';
import TaxForm from './components/Taxes/TaxForm';

function AppShell() {
  return (
    <div className="app-shell">
      <Navbar />
      <div className="app-main">
        <main className="app-content">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/" element={<Home />} />

              <Route path="/motorcycles" element={<MotorcycleList />} />
              <Route path="/motorcycles/new" element={<MotorcycleForm />} />
              <Route path="/motorcycles/edit/:plate" element={<MotorcycleForm />} />
              <Route path="/motorcycles/:plate/history" element={<MotorcycleHistory />} />

              <Route path="/soat" element={<SOATHistory />} />
              <Route path="/soat/new" element={<SOATForm />} />
              <Route path="/soat/edit/:id" element={<SOATForm />} />

              <Route path="/technical-review" element={<TechnicalReviewHistory />} />
              <Route path="/technical-review/new" element={<TechnicalReviewForm />} />
              <Route path="/technical-review/edit/:id" element={<TechnicalReviewForm />} />

              <Route path="/maintenance" element={<MaintenanceHistory />} />
              <Route path="/maintenance/new" element={<MaintenanceForm />} />
              <Route path="/maintenance/edit/:id" element={<MaintenanceForm />} />

              <Route path="/taxes" element={<TaxHistory />} />
              <Route path="/taxes/new" element={<TaxForm />} />
              <Route path="/taxes/edit/:id" element={<TaxForm />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
