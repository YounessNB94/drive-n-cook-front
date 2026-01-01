import React from 'react';
import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import ProfilePage from './pages/Profile/ProfilePage';
import FranchiseTermsPage from './pages/FranchiseTerms/FranchiseTermsPage';
import FranchiseApplicationsPage from './pages/FranchiseApplications/FranchiseApplicationsPage';
import WarehousesPage from './pages/Warehouses/WarehousesPage';
import SupplyOrdersPage from './pages/SupplyOrders/SupplyOrdersPage';
import AppointmentsPage from './pages/Appointments/AppointmentsPage';
import SalesHistoryPage from './pages/Sales/SalesHistoryPage';
import Header from './components/layout/Header';
import theme from './theme';
import './App.css';

type AppView =
  | 'landing'
  | 'dashboard'
  | 'profile'
  | 'franchiseTerms'
  | 'franchiseApplications'
  | 'warehouses'
  | 'supplyOrders'
  | 'appointments'
  | 'sales';

const App = (): React.ReactElement => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [view, setView] = React.useState<AppView>('landing');

  const handleLogin = (): void => {
    setIsAuthenticated(true);
    setView('dashboard');
  };

  const handleLogout = (): void => {
    setIsAuthenticated(false);
    setView('landing');
  };

  const handleNavigateToProfile = (): void => {
    setView('profile');
  };

  const handleNavigateToTerms = (): void => {
    setView('franchiseTerms');
  };

  const handleNavigateToApplications = (): void => {
    setView('franchiseApplications');
  };

  const handleNavigateToWarehouses = (): void => {
    setView('warehouses');
  };

  const handleNavigateToSupplyOrders = (): void => {
    setView('supplyOrders');
  };

  const handleNavigateToAppointments = (): void => {
    setView('appointments');
  };

  const handleNavigateToSales = (): void => {
    setView('sales');
  };

  const handleBackToDashboard = (): void => {
    setView('dashboard');
  };

  let content: React.ReactNode = <LandingPage />;
  if (isAuthenticated) {
    if (view === 'profile') {
      content = <ProfilePage onBack={handleBackToDashboard} />;
    } else if (view === 'franchiseTerms') {
      content = <FranchiseTermsPage onBack={handleBackToDashboard} />;
    } else if (view === 'franchiseApplications') {
      content = <FranchiseApplicationsPage onBack={handleBackToDashboard} />;
    } else if (view === 'warehouses') {
      content = <WarehousesPage onBack={handleBackToDashboard} />;
    } else if (view === 'supplyOrders') {
      content = <SupplyOrdersPage onBack={handleBackToDashboard} />;
    } else if (view === 'appointments') {
      content = <AppointmentsPage onBack={handleBackToDashboard} />;
    } else if (view === 'sales') {
      content = <SalesHistoryPage onBack={handleBackToDashboard} />;
    } else {
      content = (
        <DashboardPage
          onNavigateToProfile={handleNavigateToProfile}
          onNavigateToTerms={handleNavigateToTerms}
          onNavigateToApplications={handleNavigateToApplications}
          onNavigateToWarehouses={handleNavigateToWarehouses}
          onNavigateToSupplyOrders={handleNavigateToSupplyOrders}
          onNavigateToAppointments={handleNavigateToAppointments}
          onNavigateToSales={handleNavigateToSales}
        />
      );
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Header isAuthenticated={isAuthenticated} onLogin={handleLogin} onLogout={handleLogout} />
      <Box component="main">{content}</Box>
    </ThemeProvider>
  );
};

export default App;
