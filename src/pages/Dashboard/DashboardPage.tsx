import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { appointmentsApi, franchiseApplicationsApi, salesApi, supplyOrdersApi, warehousesApi } from '../../services/api';
import { Appointment, FranchiseApplication, Franchisee, Sale, SupplyOrder, Warehouse } from '../../types/api';

interface DashboardPageProps {
  onNavigateToProfile: () => void;
  onNavigateToTerms: () => void;
  onNavigateToApplications: () => void;
  onNavigateToWarehouses: () => void;
  onNavigateToSupplyOrders: () => void;
  onNavigateToAppointments: () => void;
  onNavigateToSales: () => void;
  onNavigateToReports: () => void;
  onNavigateToMenu: () => void;
  onNavigateToCustomerOrders: () => void;
  onNavigateToLoyaltyCards: () => void;
  onNavigateToTruck: () => void;
  franchisee?: Franchisee | null;
}

const DashboardPage = ({
  onNavigateToProfile,
  onNavigateToTerms,
  onNavigateToApplications,
  onNavigateToWarehouses,
  onNavigateToSupplyOrders,
  onNavigateToAppointments,
  onNavigateToSales,
  onNavigateToReports,
  onNavigateToMenu,
  onNavigateToCustomerOrders,
  onNavigateToLoyaltyCards,
  onNavigateToTruck,
  franchisee,
}: DashboardPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const [applications, setApplications] = React.useState<FranchiseApplication[]>([]);
  const [supplyOrders, setSupplyOrders] = React.useState<SupplyOrder[]>([]);
  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [sales, setSales] = React.useState<Sale[]>([]);
  const [warehouses, setWarehouses] = React.useState<Warehouse[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadDashboardData = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [fetchedApplications, fetchedOrders, fetchedAppointments, fetchedSales, fetchedWarehouses] = await Promise.all([
        franchiseApplicationsApi.list(),
        supplyOrdersApi.list(),
        appointmentsApi.list(),
        salesApi.list({}),
        warehousesApi.list().catch(() => []),
      ]);
      setApplications(fetchedApplications);
      setSupplyOrders(fetchedOrders);
      setAppointments(fetchedAppointments);
      setSales(fetchedSales);
      setWarehouses(fetchedWarehouses);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : String(loadError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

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

  const pendingApplications = React.useMemo(
    () => applications.filter((application) => application.status === 'PENDING'),
    [applications],
  );

  const latestApplication = applications[0];
  const nextSupplyOrder = supplyOrders[0];
  const upcomingAppointment = appointments[0];

  const salesSnapshot = React.useMemo(() => {
    if (sales.length === 0) {
      return { todayAmount: 0, trendVsYesterday: 0 };
    }
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const yesterdayKey = yesterday.toISOString().slice(0, 10);

    let todayAmount = 0;
    let yesterdayAmount = 0;

    sales.forEach((sale) => {
      const saleDateKey = sale.date.slice(0, 10);
      if (saleDateKey === todayKey) {
        todayAmount += sale.totalAmount;
      } else if (saleDateKey === yesterdayKey) {
        yesterdayAmount += sale.totalAmount;
      }
    });

    const trend = yesterdayAmount === 0 ? todayAmount : ((todayAmount - yesterdayAmount) / Math.max(yesterdayAmount, 1)) * 100;
    return {
      todayAmount,
      trendVsYesterday: Math.round(trend),
    };
  }, [sales]);

  const formatSupplyOrderCode = (order?: SupplyOrder): string => {
    if (!order) {
      return '—';
    }
    return `#${order.id}`;
  };

  const warehouseNameById = React.useMemo(() => {
    const map = new Map<number, string>();
    warehouses.forEach((warehouse) => {
      map.set(warehouse.id, warehouse.name);
    });
    return map;
  }, [warehouses]);

  const formatWarehouseLabel = (warehouseId?: number): string => {
    if (!warehouseId) {
      return '—';
    }
    return warehouseNameById.get(warehouseId) ?? `#${warehouseId}`;
  };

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
        ? t('dashboard.summary.supply.value', {
            date: formatDate(nextSupplyOrder.updatedAt ?? nextSupplyOrder.createdAt ?? ''),
          })
        : t('dashboard.upcoming.empty'),
      helper: nextSupplyOrder
        ? t('dashboard.summary.supply.status', {
            warehouse: formatWarehouseLabel(nextSupplyOrder.pickupWarehouseId),
          })
        : '',
      actionLabel: t('dashboard.cta.manageSupply'),
      onClick: onNavigateToSupplyOrders,
    },
    {
      key: 'sales',
      title: t('dashboard.summary.sales.title'),
      value: t('dashboard.summary.sales.value', {
        amount: salesSnapshot.todayAmount.toLocaleString(locale, {
          minimumFractionDigits: 0,
        }),
      }),
      helper: t('dashboard.summary.sales.status', {
        trend: salesSnapshot.trendVsYesterday,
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
        warehouse: formatWarehouseLabel(upcomingAppointment.warehouseId),
      }),
      description: formatDate(upcomingAppointment.datetime, true),
    });
  }

  if (nextSupplyOrder) {
    upcomingItems.push({
      key: `supply-${nextSupplyOrder.id}`,
      title: t('dashboard.upcoming.supply', {
        code: formatSupplyOrderCode(nextSupplyOrder),
        status: t(`dashboard.statuses.${nextSupplyOrder.status}`),
      }),
      description: formatDate(nextSupplyOrder.updatedAt ?? nextSupplyOrder.createdAt ?? '', true),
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
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>

        <Typography variant="h5" gutterBottom>
          {t('dashboard.summary.title')}
        </Typography>
        {isLoading && (
          <Stack direction="row" spacing={1} alignItems="center" mb={3}>
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              {t('profile.loading')}
            </Typography>
          </Stack>
        )}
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

        <Card sx={{ mb: 4 }}>
          <CardContent sx={{ px: { xs: 2, md: 3 }, py: { xs: 3, md: 4 } }}>
            <Stack spacing={2}>
              <Typography variant="h6">{t('dashboard.quickLinks.title')}</Typography>
              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    md: 'repeat(3, minmax(0, 1fr))',
                  },
                }}
              >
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
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Card>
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
      </Container>
    </Box>
  );
};

export default DashboardPage;
