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
import CreateCustomerOrderPage from './pages/CustomerOrders/CreateCustomerOrderPage';
import LoyaltyCardsPage from './pages/LoyaltyCards/LoyaltyCardsPage';
import TruckMaintenancePage from './pages/Trucks/TruckMaintenancePage';
import IncidentDetailPage from './pages/Incidents/IncidentDetailPage';
import { Incident, ProfilePreferences, Truck } from './types/api';
import { useFranchiseeProfile, ProfileSubmitPayload } from './hooks/useFranchiseeProfile';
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
  | 'createCustomerOrder'
  | 'loyaltyCards'
  | 'truck'
  | 'incidentDetail';

const DEFAULT_ACCENT_COLOR = '#2F5D50';

const initialProfilePreferences: ProfilePreferences = {
  accentColor: DEFAULT_ACCENT_COLOR,
};

const App = (): React.ReactElement => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [view, setView] = React.useState<AppView>('landing');
  const [selectedIncident, setSelectedIncident] = React.useState<Incident | null>(null);
  const [selectedIncidentTruck, setSelectedIncidentTruck] = React.useState<Truck | null>(null);
  const [orderInCreationId, setOrderInCreationId] = React.useState<number | null>(null);

  const {
    franchisee,
    preferences,
    isLoading: isProfileLoading,
    error: profileError,
    loadFranchisee,
    submitProfile,
    reset: resetProfileState,
  } = useFranchiseeProfile({ initialPreferences: initialProfilePreferences });

  React.useEffect(() => {
    if (isAuthenticated) {
      loadFranchisee().catch(() => undefined);
    } else {
      resetProfileState();
    }
  }, [isAuthenticated, loadFranchisee, resetProfileState]);

  const franchiseeName = franchisee ? `${franchisee.firstName} ${franchisee.lastName}`.trim() : '';

  const handleLogin = (): void => {
    setIsAuthenticated(true);
    setView('dashboard');
  };

  const handleLogout = (): void => {
    setIsAuthenticated(false);
    setView('landing');
    setSelectedIncident(null);
    setSelectedIncidentTruck(null);
    resetProfileState();
  };

  const handleSubmitProfile = React.useCallback(
    (payload: ProfileSubmitPayload): Promise<void> => submitProfile(payload),
    [submitProfile],
  );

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

  const handleStartCreateCustomerOrder = (orderId: number): void => {
    setOrderInCreationId(orderId);
    setView('createCustomerOrder');
  };

  const handleCustomerOrderCreationFinished = (): void => {
    setOrderInCreationId(null);
    setView('customerOrders');
  };

  const handleNavigateToLoyaltyCards = (): void => {
    setView('loyaltyCards');
  };

  const handleNavigateToTruck = (): void => {
    setView('truck');
  };

  const handleOpenIncidentDetail = (incident: Incident, truck?: Truck | null): void => {
    setSelectedIncident(incident);
    setSelectedIncidentTruck(truck ?? null);
    setView('incidentDetail');
  };

  const handleBackToDashboard = (): void => {
    setView('dashboard');
  };

  let content: React.ReactNode = <LandingPage />;
  if (isAuthenticated) {
    if (view === 'landing') {
      content = <LandingPage />;
    } else if (view === 'profile') {
      content = (
        <ProfilePage
          franchisee={franchisee}
          preferences={preferences}
          isLoading={isProfileLoading}
          error={profileError}
          onBack={handleBackToDashboard}
          onSubmit={handleSubmitProfile}
        />
      );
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
      content = <CustomerOrdersPage onBack={handleBackToDashboard} onStartCreateOrder={handleStartCreateCustomerOrder} />;
    } else if (view === 'createCustomerOrder') {
      content = (
        <CreateCustomerOrderPage
          orderId={orderInCreationId}
          onBack={handleNavigateToCustomerOrders}
          onFinished={handleCustomerOrderCreationFinished}
        />
      );
    } else if (view === 'loyaltyCards') {
      content = <LoyaltyCardsPage onBack={handleBackToDashboard} />;
    } else if (view === 'truck') {
      content = (
        <TruckMaintenancePage onBack={handleBackToDashboard} onOpenIncidentDetail={handleOpenIncidentDetail} />
      );
    } else if (view === 'incidentDetail') {
      content = (
        <IncidentDetailPage
          incident={selectedIncident}
          truck={selectedIncidentTruck ?? undefined}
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
          franchisee={franchisee}
        />
      );
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Header
        isAuthenticated={isAuthenticated}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onNavigateHome={isAuthenticated ? handleBackToDashboard : undefined}
        onNavigateProfile={isAuthenticated ? handleNavigateToProfile : undefined}
        userLabel={isAuthenticated && franchisee ? franchiseeName : undefined}
        userAvatarUrl={isAuthenticated ? preferences.avatarDataUrl : undefined}
        userAccentColor={isAuthenticated ? preferences.accentColor : undefined}
      />
      <Box component="main">{content}</Box>
    </ThemeProvider>
  );
};

export default App;
