import React from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  FormControlLabel,
  IconButton,
  Stack,
  Switch,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import logo from '../../assets/images/LogoDNC.svg';

const navLinks: Array<{ key: string; href: string }> = [
  { key: 'navigation.home', href: '#hero' },
  { key: 'navigation.presentation', href: '#presentation' },
  { key: 'navigation.purpose', href: '#purpose' },
  { key: 'navigation.steps', href: '#roadmap' },
  { key: 'navigation.testimonials', href: '#testimonials' },
];

interface HeaderProps {
  isAuthenticated: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onNavigateHome?: () => void;
  userLabel?: string;
  onNavigateProfile?: () => void;
  onNavigateSignup?: () => void;
  userAvatarUrl?: string;
  userAccentColor?: string;
}

const Header = ({
  isAuthenticated,
  onLogin,
  onLogout,
  onNavigateHome,
  userLabel,
  onNavigateProfile,
  onNavigateSignup,
  userAvatarUrl,
  userAccentColor,
}: HeaderProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const currentLang = i18n.language?.startsWith('en') ? 'en' : 'fr';
  const profileLabel = userLabel ?? t('navigation.accountLabel');

  const handleLanguageToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextLanguage = event.target.checked ? 'en' : 'fr';
    void i18n.changeLanguage(nextLanguage);
  };

  const handleDrawerToggle = () => {
    setMobileOpen((prev) => !prev);
  };

  const scrollToHash = (targetHash: string): void => {
    if (typeof document === 'undefined') {
      return;
    }
    const elementId = targetHash.startsWith('#') ? targetHash.substring(1) : targetHash;
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navigateToLandingAnchor = (hash: string, afterAction?: () => void): void => {
    const targetHash = hash.startsWith('#') ? hash : `#${hash}`;
    navigate({ pathname: '/', hash: targetHash });

    if (location.pathname === '/') {
      scrollToHash(targetHash);
    } else if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        scrollToHash(targetHash);
      }, 250);
    }

    if (afterAction) {
      afterAction();
    }
  };

  const renderNavButtons = (afterAction?: () => void) => (
    <Stack direction="row" spacing={1.5} alignItems="center" component="nav">
      {navLinks.map(({ key, href }) => (
        <Button key={key} sx={{ color: 'text.primary', fontWeight: 500 }} onClick={() => navigateToLandingAnchor(href, afterAction)}>
          {t(key)}
        </Button>
      ))}
    </Stack>
  );

  const handleNavigateDashboard = (): void => {
    if (onNavigateHome) {
      onNavigateHome();
    }
  };

  const handleNavigateProfile = (): void => {
    if (onNavigateProfile) {
      onNavigateProfile();
    }
  };

  const handleNavigateSignup = (): void => {
    if (onNavigateSignup) {
      onNavigateSignup();
    }
  };

  const avatarNode = userAvatarUrl ? (
    <Avatar
      src={userAvatarUrl}
      alt={profileLabel}
      sx={{ width: 32, height: 32 }}
    />
  ) : (
    <AccountCircleOutlinedIcon sx={{ color: userAccentColor ?? theme.palette.primary.main }} />
  );


  const languageSwitch = (
    <FormControlLabel
      control={
        <Switch
          color="secondary"
          checked={currentLang === 'en'}
          onChange={handleLanguageToggle}
          inputProps={{ 'aria-label': t('navigation.language') }}
        />
      }
      label={`${currentLang === 'en' ? 'EN' : 'FR'}`}
      labelPlacement="start"
      sx={{ ml: 2 }}
    />
  );

  const profileBadge = (
    <Button
      variant="text"
      color="primary"
      startIcon={avatarNode}
      onClick={handleNavigateProfile}
      disabled={!onNavigateProfile}
      sx={{
        fontWeight: 600,
        textTransform: 'none',
        border: '1px solid',
        borderColor: userAccentColor ?? theme.palette.primary.main,
        borderRadius: '999px',
        pl: 1.5,
        pr: 2,
        color: userAccentColor ?? theme.palette.primary.main,
      }}
    >
      {profileLabel}
    </Button>
  );

  const renderAuthButtons = (afterAction?: () => void) => {
    if (isAuthenticated) {
      return (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center">
          {profileBadge}
          <Button
            variant="contained"
            color="secondary"
            onClick={() => {
              onLogout();
              afterAction?.();
            }}
          >
            {t('navigation.logout')}
          </Button>
        </Stack>
      );
    }

    return (
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center">
        <Button
          variant="text"
          color="primary"
          onClick={() => {
            onLogin();
            afterAction?.();
          }}
        >
          {t('navigation.login')}
        </Button>
        <Button
          variant="contained"
          color="secondary"
          onClick={() => {
            handleNavigateSignup();
            afterAction?.();
          }}
        >
          {t('navigation.signup')}
        </Button>
      </Stack>
    );
  };

  return (
    <>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          borderBottom: '1px solid rgba(0,0,0,0.08)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', gap: 2 }}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Box
              component="img"
              src={logo}
              alt={t('brand.name')}
              sx={{ height: 64, width: 'auto' }}
            />
            <Box>
              <Typography variant="h6" color="text.primary" sx={{ lineHeight: 1 }}>
                {t('brand.name')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t('brand.tagline')}
              </Typography>
            </Box>
          </Box>

          {isDesktop ? (
            <Stack direction="row" spacing={3} alignItems="center">
              {!isAuthenticated && renderNavButtons()}
              {languageSwitch}
              {isAuthenticated && onNavigateHome && (
                <Button variant="outlined" color="primary" onClick={handleNavigateDashboard}>
                  {t('navigation.dashboard')}
                </Button>
              )}
              {renderAuthButtons()}
            </Stack>
          ) : (
            <IconButton color="primary" onClick={handleDrawerToggle} aria-label="open menu">
              <MenuIcon />
            </IconButton>
          )}
        </Toolbar>
      </AppBar>

      <Drawer anchor="right" open={mobileOpen} onClose={handleDrawerToggle} keepMounted>
        <Box sx={{ width: 280, p: 3 }} role="presentation">
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">{t('navigation.menu')}</Typography>
            <IconButton aria-label="close menu" onClick={handleDrawerToggle}>
              <CloseIcon />
            </IconButton>
          </Stack>
          <Stack spacing={1.5} mb={3}>
            {!isAuthenticated &&
              navLinks.map(({ key, href }) => (
                <Button
                  key={key}
                  onClick={() => navigateToLandingAnchor(href, handleDrawerToggle)}
                  sx={{ justifyContent: 'flex-start' }}
                >
                  {t(key)}
                </Button>
              ))}
            {isAuthenticated && onNavigateHome && (
              <Button
                variant="outlined"
                color="primary"
                onClick={() => {
                  handleNavigateDashboard();
                  handleDrawerToggle();
                }}
                sx={{ justifyContent: 'flex-start' }}
                fullWidth
              >
                {t('navigation.dashboard')}
              </Button>
            )}
          </Stack>
          <Divider sx={{ mb: 2 }} />
          {languageSwitch}
          <Divider sx={{ my: 2 }} />
          {renderAuthButtons(handleDrawerToggle)}
        </Box>
      </Drawer>
    </>
  );
};

export default Header;
