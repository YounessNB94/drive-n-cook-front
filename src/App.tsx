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
import {
  Franchisee,
  Incident,
  IncidentSeverity,
  mockFocusedIncidentId,
  mockTruckIncidents,
  mockTrucks,
  mockFranchisee,
} from './mocks/dashboardData';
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
  const [incidents, setIncidents] = React.useState<Incident[]>(mockTruckIncidents);
  const [franchiseeProfile, setFranchiseeProfile] = React.useState<Franchisee>(mockFranchisee);

  const assignedTruck = mockTrucks[0];

  const filteredIncidents = React.useMemo(() => {
    if (!assignedTruck) {
      return [] as Incident[];
    }
    return incidents.filter((incident) => incident.truckId === assignedTruck.id);
  }, [assignedTruck, incidents]);

  const selectedIncident = React.useMemo(() => {
    if (!selectedIncidentId) {
      return undefined;
    }
    return incidents.find((incident) => incident.id === selectedIncidentId);
  }, [incidents, selectedIncidentId]);

  const selectedIncidentTruck = React.useMemo(() => {
    if (!selectedIncident) {
      return undefined;
    }
    return mockTrucks.find((truck) => truck.id === selectedIncident.truckId) ?? assignedTruck;
  }, [assignedTruck, selectedIncident]);

  const franchiseeName = `${franchiseeProfile.firstName} ${franchiseeProfile.lastName}`.trim();

  const handleCreateIncident = (
    payload: { description: string; severity: IncidentSeverity },
  ): Incident | null => {
    if (!assignedTruck) {
      return null;
    }

    const newIncident: Incident = {
      id: Date.now(),
      truckId: assignedTruck.id,
      description: payload.description,
      severity: payload.severity,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };

    setIncidents((previous) => [newIncident, ...previous]);
    return newIncident;
  };

  const handleLogin = (): void => {
    setIsAuthenticated(true);
    setView('dashboard');
  };

  const handleLogout = (): void => {
    setIsAuthenticated(false);
    setView('landing');
  };

  const handleUpdateFranchisee = (updatedProfile: Franchisee): void => {
    setFranchiseeProfile(updatedProfile);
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
    if (view === 'landing') {
      content = <LandingPage />;
    } else if (view === 'profile') {
      content = (
        <ProfilePage franchisee={franchiseeProfile} onBack={handleBackToDashboard} onUpdate={handleUpdateFranchisee} />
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
      content = <CustomerOrdersPage onBack={handleBackToDashboard} />;
    } else if (view === 'loyaltyCards') {
      content = <LoyaltyCardsPage onBack={handleBackToDashboard} />;
    } else if (view === 'truck') {
      content = (
        <TruckMaintenancePage
          truck={assignedTruck}
          incidents={filteredIncidents}
          onBack={handleBackToDashboard}
          onOpenIncidentDetail={handleOpenIncidentDetail}
          onCreateIncident={handleCreateIncident}
        />
      );
    } else if (view === 'incidentDetail') {
      content = (
        <IncidentDetailPage
          incident={selectedIncident}
          truck={selectedIncidentTruck}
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
      <Header
        isAuthenticated={isAuthenticated}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onNavigateHome={isAuthenticated ? handleBackToDashboard : undefined}
        onNavigateProfile={isAuthenticated ? handleNavigateToProfile : undefined}
        userLabel={isAuthenticated ? franchiseeName : undefined}
        userAvatarUrl={isAuthenticated ? franchiseeProfile.avatarUrl : undefined}
        userAccentColor={isAuthenticated ? franchiseeProfile.accentColor : undefined}
      />
      <Box component="main">{content}</Box>
    </ThemeProvider>
  );
};

export default App;
