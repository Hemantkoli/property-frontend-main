import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import PlotManagement from './pages/PlotManagement';
import AgentCommission from './pages/AgentCommission';
import EmployeeModule from './pages/EmployeeModule';
import ConstructionManagement from './pages/ConstructionManagement';
import DevelopmentSiteControl from './pages/DevelopmentSiteControl';
import GSTBilling from './pages/GSTBilling';
import Reminders from './pages/Reminders';
import InvestorMessages from './pages/InvestorMessages';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import DocumentVault from './pages/DocumentVault';
import AdvanceBookingMemo from './pages/AdvanceBookingMemo';
import AdvanceAgreementMemo from './pages/AdvanceAgreementMemo';
import AutomaticMessages from './pages/AutomaticMessages';
import AgentDashboard from './pages/AgentDashboard';
import AccountantDashboard from './pages/AccountantDashboard';
import EngineerDashboard from './pages/EngineerDashboard';

const AppContent = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Public Route - Login */}
      <Route 
        path="/login" 
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
        } 
      />
      
      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/plot-management"
        element={
          <ProtectedRoute>
            <Layout>
              <PlotManagement />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent-commission"
        element={
          <ProtectedRoute>
            <Layout>
              <AgentCommission />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee-module"
        element={
          <ProtectedRoute>
            <Layout>
              <EmployeeModule />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/construction-management/expenses"
        element={
          <ProtectedRoute>
            <Layout>
              <ConstructionManagement activeSection="expenses" />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/construction-management/income"
        element={
          <ProtectedRoute>
            <Layout>
              <ConstructionManagement activeSection="income" />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/construction-management/reports"
        element={
          <ProtectedRoute>
            <Layout>
              <ConstructionManagement activeSection="reports" />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/development-site-control"
        element={
          <ProtectedRoute>
            <Layout>
              <DevelopmentSiteControl />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/gst-billing"
        element={
          <ProtectedRoute>
            <Layout>
              <GSTBilling />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reminders"
        element={
          <ProtectedRoute>
            <Layout>
              <Reminders />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/investor-messages"
        element={
          <ProtectedRoute>
            <Layout>
              <InvestorMessages />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <Layout>
              <Reports />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Layout>
              <Settings />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/advance-booking-memo"
        element={
          <ProtectedRoute>
            <Layout>
              <AdvanceBookingMemo />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/advance-agreement-memo"
        element={
          <ProtectedRoute>
            <Layout>
              <AdvanceAgreementMemo />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/document-vault"
        element={
          <ProtectedRoute>
            <Layout>
              <DocumentVault />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/automatic-messages"
        element={
          <ProtectedRoute>
            <Layout>
              <AutomaticMessages />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent-dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <AgentDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/accountant-dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <AccountantDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/engineer-dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <EngineerDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

const App = () => {
  React.useEffect(() => {
    // Set light mode as default
    const root = document.documentElement;
    root.classList.add('light');
    root.classList.remove('dark');
  }, []);

  return (
    <Router>
      <AuthProvider>
        <LanguageProvider>
          <AppContent />
        </LanguageProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
