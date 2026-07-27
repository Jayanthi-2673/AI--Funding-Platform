import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Startup Pages
import StartupDashboard from './pages/startup/Dashboard';
import IdeaSubmission from './pages/startup/IdeaSubmission';
import Evaluation from './pages/ai/Evaluation';
import SWOT from './pages/ai/SWOT';
import ProposalImprover from './pages/ai/ProposalImprover';
import FundingMatches from './pages/startup/FundingMatches';

// Investor Pages
import InvestorDashboard from './pages/investor/Dashboard';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';

// Root routing redirect assistant
const RootRedirect = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect based on role
  if (user.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  } else if (user.role === 'investor') {
    return <Navigate to="/investor/dashboard" replace />;
  } else {
    return <Navigate to="/startup/dashboard" replace />;
  }
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Startup Routes */}
          <Route
            path="/startup/dashboard"
            element={
              <ProtectedRoute allowedRoles={['startup']}>
                <StartupDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/startup/submit-idea"
            element={
              <ProtectedRoute allowedRoles={['startup']}>
                <IdeaSubmission />
              </ProtectedRoute>
            }
          />
          <Route
            path="/startup/evaluation"
            element={
              <ProtectedRoute allowedRoles={['startup']}>
                <Evaluation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/startup/swot"
            element={
              <ProtectedRoute allowedRoles={['startup']}>
                <SWOT />
              </ProtectedRoute>
            }
          />
          <Route
            path="/startup/proposal-builder"
            element={
              <ProtectedRoute allowedRoles={['startup']}>
                <ProposalImprover />
              </ProtectedRoute>
            }
          />
          <Route
            path="/startup/matches"
            element={
              <ProtectedRoute allowedRoles={['startup']}>
                <FundingMatches />
              </ProtectedRoute>
            }
          />

          {/* Investor Routes */}
          <Route
            path="/investor/dashboard"
            element={
              <ProtectedRoute allowedRoles={['investor']}>
                <InvestorDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Root Redirect handler */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
