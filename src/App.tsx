import React from 'react';
import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { Incident, ProfilePreferences, Truck } from './types/api';
import { useFranchiseeProfile, ProfileSubmitPayload } from './hooks/useFranchiseeProfile';
import Header from './components/layout/Header';
import theme from './theme';
import AppRoutes from './routes/AppRoutes';
import './App.css';

const DEFAULT_ACCENT_COLOR = '#2F5D50';
const AUTH_STORAGE_KEY = 'drivncook:isAuthenticated';

const initialProfilePreferences: ProfilePreferences = {
  accentColor: DEFAULT_ACCENT_COLOR,
};

const readInitialAuthState = (): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }
  return window.localStorage.getItem(AUTH_STORAGE_KEY) === 'true';
};

const AppContent = (): React.ReactElement => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = React.useState(readInitialAuthState);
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

  React.useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    if (isAuthenticated) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, 'true');
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [isAuthenticated]);

  const franchiseeName = franchisee ? `${franchisee.firstName} ${franchisee.lastName}`.trim() : '';

  const handleLogin = (): void => {
    setIsAuthenticated(true);
    navigate('/dashboard');
  };

  const handleLogout = (): void => {
    setIsAuthenticated(false);
    setSelectedIncident(null);
    setSelectedIncidentTruck(null);
    setOrderInCreationId(null);
    resetProfileState();
    navigate('/');
  };

  const handleSubmitProfile = React.useCallback(
    (payload: ProfileSubmitPayload): Promise<void> => submitProfile(payload),
    [submitProfile],
  );

  const handleStartCreateCustomerOrder = (orderId: number): void => {
    setOrderInCreationId(orderId);
  };

  const handleCustomerOrderCreationFinished = (): void => {
    setOrderInCreationId(null);
  };

  const handleOpenIncidentDetail = (incident: Incident, truck?: Truck | null): void => {
    setSelectedIncident(incident);
    setSelectedIncidentTruck(truck ?? null);
  };
  return (
    <>
      <Header
        isAuthenticated={isAuthenticated}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onNavigateHome={isAuthenticated ? () => navigate('/dashboard') : undefined}
        onNavigateProfile={isAuthenticated ? () => navigate('/profile') : undefined}
        onNavigateSignup={!isAuthenticated ? () => navigate('/signup') : undefined}
        userLabel={isAuthenticated && franchisee ? franchiseeName : undefined}
        userAvatarUrl={isAuthenticated ? preferences.avatarDataUrl : undefined}
        userAccentColor={isAuthenticated ? preferences.accentColor : undefined}
      />
      <Box component="main">
        <AppRoutes
          isAuthenticated={isAuthenticated}
          franchisee={franchisee}
          preferences={preferences}
          isProfileLoading={isProfileLoading}
          profileError={profileError}
          onSubmitProfile={handleSubmitProfile}
          onStartCreateOrder={handleStartCreateCustomerOrder}
          orderInCreationId={orderInCreationId}
          onCustomerOrderFinished={handleCustomerOrderCreationFinished}
          selectedIncident={selectedIncident}
          selectedIncidentTruck={selectedIncidentTruck}
          onOpenIncidentDetail={handleOpenIncidentDetail}
        />
      </Box>
    </>
  );
};

const App = (): React.ReactElement => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  </ThemeProvider>
);

export default App;
