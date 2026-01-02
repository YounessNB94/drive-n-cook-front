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
import RevenueOverviewPage from './pages/Revenues/RevenueOverviewPage';
import ReportsPage from './pages/Reports/ReportsPage';
import MenuPage from './pages/Menu/MenuPage';
import CustomerOrdersPage from './pages/CustomerOrders/CustomerOrdersPage';
import LoyaltyCardsPage from './pages/LoyaltyCards/LoyaltyCardsPage';
import TruckMaintenancePage from './pages/Trucks/TruckMaintenancePage';
import IncidentDetailPage from './pages/Incidents/IncidentDetailPage';
import { mockFocusedIncidentId } from './mocks/dashboardData';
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
  | 'sales'
  | 'revenues'
  | 'reports'
  | 'menu'
  | 'customerOrders'
  | 'loyaltyCards'
  | 'truck'
  | 'incidentDetail';

const App = (): React.ReactElement => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [view, setView] = React.useState<AppView>('landing');
  const [selectedIncidentId, setSelectedIncidentId] = React.useState<number | null>(mockFocusedIncidentId);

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

  const handleNavigateToRevenues = (): void => {
    setView('revenues');
  };

  const handleNavigateToReports = (): void => {
    setView('reports');
  };

  const handleNavigateToMenu = (): void => {
    setView('menu');
  };

  const handleNavigateToCustomerOrders = (): void => {
    setView('customerOrders');
  };

  const handleNavigateToLoyaltyCards = (): void => {
    setView('loyaltyCards');
  };

  const handleNavigateToTruck = (): void => {
    setView('truck');
  };

  const handleOpenIncidentDetail = (incidentId: number): void => {
    setSelectedIncidentId(incidentId);
    setView('incidentDetail');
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
    } else if (view === 'revenues') {
      content = <RevenueOverviewPage onBack={handleBackToDashboard} />;
    } else if (view === 'reports') {
      content = <ReportsPage onBack={handleBackToDashboard} />;
    } else if (view === 'menu') {
      content = <MenuPage onBack={handleBackToDashboard} />;
    } else if (view === 'customerOrders') {
      content = <CustomerOrdersPage onBack={handleBackToDashboard} />;
    } else if (view === 'loyaltyCards') {
      content = <LoyaltyCardsPage onBack={handleBackToDashboard} />;
    } else if (view === 'truck') {
      content = <TruckMaintenancePage onBack={handleBackToDashboard} onOpenIncidentDetail={handleOpenIncidentDetail} />;
    } else if (view === 'incidentDetail') {
      content = (
        <IncidentDetailPage
          incidentId={selectedIncidentId}
          onBack={handleNavigateToTruck}
          onOpenTruck={handleNavigateToTruck}
        />
      );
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
          onNavigateToRevenues={handleNavigateToRevenues}
          onNavigateToReports={handleNavigateToReports}
          onNavigateToMenu={handleNavigateToMenu}
          onNavigateToCustomerOrders={handleNavigateToCustomerOrders}
          onNavigateToLoyaltyCards={handleNavigateToLoyaltyCards}
          onNavigateToTruck={handleNavigateToTruck}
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
