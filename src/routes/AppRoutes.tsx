import React from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import DashboardPage from '../pages/Dashboard/DashboardPage';
import ProfilePage from '../pages/Profile/ProfilePage';
import FranchiseTermsPage from '../pages/FranchiseTerms/FranchiseTermsPage';
import FranchiseApplicationsPage from '../pages/FranchiseApplications/FranchiseApplicationsPage';
import WarehousesPage from '../pages/Warehouses/WarehousesPage';
import SupplyOrdersPage from '../pages/SupplyOrders/SupplyOrdersPage';
import AppointmentsPage from '../pages/Appointments/AppointmentsPage';
import SalesHistoryPage from '../pages/Sales/SalesHistoryPage';
import ReportsPage from '../pages/Reports/ReportsPage';
import MenuPage from '../pages/Menu/MenuPage';
import CustomerOrdersPage from '../pages/CustomerOrders/CustomerOrdersPage';
import CreateCustomerOrderPage from '../pages/CustomerOrders/CreateCustomerOrderPage';
import LoyaltyCardsPage from '../pages/LoyaltyCards/LoyaltyCardsPage';
import TruckMaintenancePage from '../pages/Trucks/TruckMaintenancePage';
import IncidentDetailPage from '../pages/Incidents/IncidentDetailPage';
import SignupPage from '../pages/Auth/SignupPage';
import { Franchisee, Incident, ProfilePreferences, Truck } from '../types/api';
import { ProfileSubmitPayload } from '../hooks/useFranchiseeProfile';

interface AppRoutesProps {
  isAuthenticated: boolean;
  franchisee: Franchisee | null;
  preferences: ProfilePreferences;
  isProfileLoading: boolean;
  profileError: string | null;
  onSubmitProfile: (payload: ProfileSubmitPayload) => Promise<void>;
  onStartCreateOrder: (orderId: number) => void;
  orderInCreationId: number | null;
  onCustomerOrderFinished: () => void;
  selectedIncident: Incident | null;
  selectedIncidentTruck: Truck | null;
  onOpenIncidentDetail: (incident: Incident, truck?: Truck | null) => void;
}

interface RouteGuardProps {
  isAuthenticated: boolean;
  children: React.ReactElement;
}

const ProtectedRoute = ({ isAuthenticated, children }: RouteGuardProps): React.ReactElement => {
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const PublicRoute = ({ isAuthenticated, children }: RouteGuardProps): React.ReactElement => {
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

const AppRoutes = ({
  isAuthenticated,
  franchisee,
  preferences,
  isProfileLoading,
  profileError,
  onSubmitProfile,
  onStartCreateOrder,
  orderInCreationId,
  onCustomerOrderFinished,
  selectedIncident,
  selectedIncidentTruck,
  onOpenIncidentDetail,
}: AppRoutesProps): React.ReactElement => {
  const navigate = useNavigate();
  const goDashboard = (): void => navigate('/dashboard');

  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicRoute isAuthenticated={isAuthenticated}>
            <LandingPage />
          </PublicRoute>
        }
      />

      <Route
        path="/signup"
        element={
          <PublicRoute isAuthenticated={isAuthenticated}>
            <SignupPage />
          </PublicRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <DashboardPage
              onNavigateToProfile={() => navigate('/profile')}
              onNavigateToTerms={() => navigate('/franchise-terms')}
              onNavigateToApplications={() => navigate('/franchise-applications')}
              onNavigateToWarehouses={() => navigate('/warehouses')}
              onNavigateToSupplyOrders={() => navigate('/supply-orders')}
              onNavigateToAppointments={() => navigate('/appointments')}
              onNavigateToSales={() => navigate('/sales')}
              onNavigateToReports={() => navigate('/reports')}
              onNavigateToMenu={() => navigate('/menu')}
              onNavigateToCustomerOrders={() => navigate('/customer-orders')}
              onNavigateToLoyaltyCards={() => navigate('/loyalty-cards')}
              onNavigateToTruck={() => navigate('/truck')}
              franchisee={franchisee}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <ProfilePage
              franchisee={franchisee}
              preferences={preferences}
              isLoading={isProfileLoading}
              error={profileError}
              onBack={goDashboard}
              onSubmit={onSubmitProfile}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/franchise-terms"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <FranchiseTermsPage onBack={goDashboard} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/franchise-applications"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <FranchiseApplicationsPage onBack={goDashboard} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/warehouses"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <WarehousesPage onBack={goDashboard} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/supply-orders"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <SupplyOrdersPage onBack={goDashboard} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/appointments"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <AppointmentsPage onBack={goDashboard} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/sales"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <SalesHistoryPage onBack={goDashboard} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/reports"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <ReportsPage onBack={goDashboard} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/menu"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <MenuPage onBack={goDashboard} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer-orders"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <CustomerOrdersPage
              onBack={goDashboard}
              onStartCreateOrder={(orderId) => {
                onStartCreateOrder(orderId);
                navigate('/customer-orders/create');
              }}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer-orders/create"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <CreateCustomerOrderPage
              orderId={orderInCreationId}
              onBack={() => navigate('/customer-orders')}
              onFinished={() => {
                onCustomerOrderFinished();
                navigate('/customer-orders');
              }}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/loyalty-cards"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <LoyaltyCardsPage onBack={goDashboard} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/truck"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <TruckMaintenancePage
              onBack={goDashboard}
              onOpenIncidentDetail={(incident, truck) => {
                onOpenIncidentDetail(incident, truck);
                navigate('/incidents/detail');
              }}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/incidents/detail"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            {selectedIncident ? (
              <IncidentDetailPage
                incident={selectedIncident}
                truck={selectedIncidentTruck ?? undefined}
                onBack={() => navigate('/truck')}
                onOpenTruck={() => navigate('/truck')}
              />
            ) : (
              <Navigate to="/truck" replace />
            )}
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/'} replace />} />
    </Routes>
  );
};

export default AppRoutes;
