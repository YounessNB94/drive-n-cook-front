import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  mockAppointments,
  mockApplications,
  mockFranchisee,
  mockSalesSnapshot,
  mockSupplyOrders,
} from '../../mocks/dashboardData';

interface DashboardPageProps {
  onNavigateToProfile: () => void;
  onNavigateToTerms: () => void;
  onNavigateToApplications: () => void;
  onNavigateToWarehouses: () => void;
  onNavigateToSupplyOrders: () => void;
  onNavigateToAppointments: () => void;
  onNavigateToSales: () => void;
  onNavigateToRevenues: () => void;
  onNavigateToReports: () => void;
  onNavigateToMenu: () => void;
  onNavigateToCustomerOrders: () => void;
  onNavigateToLoyaltyCards: () => void;
  onNavigateToTruck: () => void;
}

const DashboardPage = ({
  onNavigateToProfile,
  onNavigateToTerms,
  onNavigateToApplications,
  onNavigateToWarehouses,
  onNavigateToSupplyOrders,
  onNavigateToAppointments,
  onNavigateToSales,
  onNavigateToRevenues,
  onNavigateToReports,
  onNavigateToMenu,
  onNavigateToCustomerOrders,
  onNavigateToLoyaltyCards,
  onNavigateToTruck,
}: DashboardPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const formatDate = (isoDate?: string, withTime = false): string => {
    if (!isoDate) {
      return '—';
    }
    const date = new Date(isoDate);
    const options: Intl.DateTimeFormatOptions = withTime
      ? { dateStyle: 'medium', timeStyle: 'short' }
      : { dateStyle: 'medium' };
    return new Intl.DateTimeFormat(locale, options).format(date);
  };

  const pendingApplications = mockApplications.filter((application) => application.status === 'PENDING');
  const latestApplication = mockApplications[0];
  const nextSupplyOrder = mockSupplyOrders[0];
  const upcomingAppointment = mockAppointments[0];

  const summaryCards: Array<{
    key: string;
    title: string;
    value: string;
    helper: string;
    actionLabel: string;
    onClick?: () => void;
  }> = [
    {
      key: 'applications',
      title: t('dashboard.summary.applications.title'),
      value: t('dashboard.summary.applications.value', { count: pendingApplications.length }),
      helper: latestApplication
        ? t('dashboard.summary.applications.status', {
            status: t(`dashboard.statuses.${latestApplication.status}`),
          })
        : t('dashboard.upcoming.empty'),
      actionLabel: t('dashboard.cta.viewApplications'),
      onClick: onNavigateToApplications,
    },
    {
      key: 'supply',
      title: t('dashboard.summary.supply.title'),
      value: nextSupplyOrder
        ? t('dashboard.summary.supply.value', { date: formatDate(nextSupplyOrder.plannedDate) })
        : t('dashboard.upcoming.empty'),
      helper: nextSupplyOrder
        ? t('dashboard.summary.supply.status', {
            warehouse: nextSupplyOrder.pickupWarehouseName ?? '—',
          })
        : '',
      actionLabel: t('dashboard.cta.manageSupply'),
      onClick: onNavigateToSupplyOrders,
    },
    {
      key: 'sales',
      title: t('dashboard.summary.sales.title'),
      value: t('dashboard.summary.sales.value', {
        amount: mockSalesSnapshot.todayAmount.toLocaleString(locale, {
          minimumFractionDigits: 0,
        }),
      }),
      helper: t('dashboard.summary.sales.status', {
        trend: mockSalesSnapshot.trendVsYesterday,
      }),
      actionLabel: t('dashboard.cta.seeSales'),
      onClick: onNavigateToSales,
    },
  ];

  const upcomingItems: Array<{ key: string; title: string; description: string }> = [];

  if (upcomingAppointment) {
    upcomingItems.push({
      key: `appointment-${upcomingAppointment.id}`,
      title: t('dashboard.upcoming.appointment', {
        type: t(`dashboard.appointmentTypes.${upcomingAppointment.type}`),
        warehouse: upcomingAppointment.warehouseName,
      }),
      description: formatDate(upcomingAppointment.datetime, true),
    });
  }

  if (nextSupplyOrder) {
    upcomingItems.push({
      key: `supply-${nextSupplyOrder.id}`,
      title: t('dashboard.upcoming.supply', {
        code: nextSupplyOrder.code,
        status: t(`dashboard.statuses.${nextSupplyOrder.status}`),
      }),
      description: formatDate(nextSupplyOrder.plannedDate, true),
    });
  }

  const quickLinks = [
    { key: 'profile', label: t('dashboard.quickLinks.profile'), onClick: onNavigateToProfile },
    { key: 'terms', label: t('franchiseTerms.title'), onClick: onNavigateToTerms },
    { key: 'applications', label: t('dashboard.quickLinks.applications'), onClick: onNavigateToApplications },
    { key: 'appointments', label: t('dashboard.quickLinks.appointments'), onClick: onNavigateToAppointments },
    { key: 'supply', label: t('dashboard.quickLinks.supplyOrders'), onClick: onNavigateToSupplyOrders },
    { key: 'warehouses', label: t('dashboard.quickLinks.warehouses'), onClick: onNavigateToWarehouses },
    { key: 'menu', label: t('dashboard.quickLinks.menu'), onClick: onNavigateToMenu },
    { key: 'customerOrders', label: t('dashboard.quickLinks.customerOrders'), onClick: onNavigateToCustomerOrders },
    { key: 'truck', label: t('dashboard.quickLinks.truck'), onClick: onNavigateToTruck },
    { key: 'loyaltyCards', label: t('dashboard.quickLinks.loyaltyCards'), onClick: onNavigateToLoyaltyCards },
    { key: 'sales', label: t('dashboard.quickLinks.sales'), onClick: onNavigateToSales },
    { key: 'revenues', label: t('dashboard.quickLinks.revenues'), onClick: onNavigateToRevenues },
    { key: 'reports', label: t('dashboard.quickLinks.reports'), onClick: onNavigateToReports },
  ];

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Stack spacing={1} mb={4}>
          <Typography variant="h4">{t('dashboard.welcome.title')}</Typography>
          <Typography variant="body1" color="text.secondary">
            {t('dashboard.welcome.subtitle')}
          </Typography>
          <Typography variant="subtitle2" color="text.secondary">
            {mockFranchisee.companyName}
          </Typography>
        </Stack>

        <Typography variant="h5" gutterBottom>
          {t('dashboard.summary.title')}
        </Typography>
        <Grid container spacing={3} mb={4}>
          {summaryCards.map((card) => (
            <Grid key={card.key} item xs={12} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Stack spacing={1.5}>
                    <Typography variant="overline" color="text.secondary">
                      {card.title}
                    </Typography>
                    <Typography variant="h3">{card.value}</Typography>
                    {card.helper && (
                      <Typography variant="body2" color="text.secondary">
                        {card.helper}
                      </Typography>
                    )}
                    <Button
                      variant="text"
                      color="secondary"
                      sx={{ alignSelf: 'flex-start' }}
                      onClick={card.onClick}
                      disabled={!card.onClick}
                    >
                      {card.actionLabel}
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h6">{t('dashboard.upcoming.title')}</Typography>
                  <Divider />
                  {upcomingItems.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      {t('dashboard.upcoming.empty')}
                    </Typography>
                  )}
                  {upcomingItems.map((item) => (
                    <Box key={item.key}>
                      <Typography variant="subtitle1">{item.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.description}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h6">{t('dashboard.quickLinks.title')}</Typography>
                  {quickLinks.map((link) => (
                    <Button
                      key={link.key}
                      variant="outlined"
                      color="primary"
                      fullWidth
                      onClick={link.onClick}
                      disabled={!link.onClick}
                    >
                      {link.label}
                    </Button>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default DashboardPage;
