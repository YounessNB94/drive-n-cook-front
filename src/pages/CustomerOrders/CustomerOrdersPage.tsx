import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Container,
  FormControl,
  InputLabel,
  MenuItem as MuiMenuItem,
  Select,
  SelectChangeEvent,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import PageHeader from '../../components/common/PageHeader';
import type { CustomerOrder, CustomerOrderPatch, CustomerOrderStatus, LoyaltyCard } from '../../types/api';
import { customerOrdersApi, loyaltyCardsApi } from '../../services/api';

interface CustomerOrdersPageProps {
  onBack: () => void;
  onStartCreateOrder: (orderId: number) => void;
}

interface StatusFormState {
  paid: boolean;
  paymentMethod: '' | 'CASH' | 'POINTS';
}

const orderPaymentMethods: Array<'CASH' | 'POINTS'> = ['CASH', 'POINTS'];

const CustomerOrdersPage = ({ onBack, onStartCreateOrder }: CustomerOrdersPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('fr') ? 'fr-FR' : 'en-US';

  const [orders, setOrders] = React.useState<CustomerOrder[]>([]);
  const [loyaltyCards, setLoyaltyCards] = React.useState<LoyaltyCard[]>([]);
  const [selectedOrderId, setSelectedOrderId] = React.useState<number | null>(null);
  const [statusForm, setStatusForm] = React.useState<StatusFormState>({ paid: false, paymentMethod: '' });
  const [paymentErrors, setPaymentErrors] = React.useState<{ paymentMethod?: string }>({});
  const [snackbar, setSnackbar] = React.useState<{ open: boolean; message: string }>({ open: false, message: '' });
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [newOrderLoading, setNewOrderLoading] = React.useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = React.useState(false);
  const [readySubmitting, setReadySubmitting] = React.useState(false);

  const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? null;

  const loyaltyCardsMap = React.useMemo(
    () => new Map<number, LoyaltyCard>(loyaltyCards.map((card) => [card.id, card])),
    [loyaltyCards],
  );

  const currencyFormatter = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'EUR',
      }),
    [locale],
  );

  const formatCurrency = React.useCallback((value: number): string => currencyFormatter.format(value), [currencyFormatter]);
  const formatPoints = (points?: number | null): string => `${(points ?? 0).toLocaleString(locale)} pts`;
  const formatDate = (isoDate: string): string =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate));

  const notify = React.useCallback(
    (messageKey: string) => setSnackbar({ open: true, message: t(messageKey) }),
    [t],
  );

  const upsertOrder = React.useCallback((order: CustomerOrder) => {
    setOrders((prev) => {
      const index = prev.findIndex((item) => item.id === order.id);
      if (index === -1) {
        return [order, ...prev];
      }
      const next = [...prev];
      next[index] = order;
      return next;
    });
  }, []);

  const loadAllData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const [ordersResponse, loyaltyCardsResponse] = await Promise.all([
        customerOrdersApi.list(),
        loyaltyCardsApi.list(),
      ]);
      setOrders(ordersResponse);
      setLoyaltyCards(loyaltyCardsResponse);
      setSelectedOrderId((prev) => (prev && ordersResponse.some((order) => order.id === prev) ? prev : null));
      return true;
    } catch (error) {
      console.error(error);
      notify('customerOrders.messages.loadError');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [notify]);

  React.useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  const toFormPaymentMethod = (method?: string | null): '' | 'CASH' | 'POINTS' =>
    method === 'CASH' || method === 'POINTS' ? method : '';

  React.useEffect(() => {
    if (selectedOrder) {
      setStatusForm({
        paid: selectedOrder.paid,
        paymentMethod: toFormPaymentMethod(selectedOrder.paymentMethod),
      });
    } else {
      setStatusForm({ paid: false, paymentMethod: '' });
    }
    setPaymentErrors({});
  }, [selectedOrder]);

  React.useEffect(() => {
    if (!selectedOrder && statusDialogOpen) {
      setStatusDialogOpen(false);
    }
  }, [selectedOrder, statusDialogOpen]);

  const handleSnackbarClose = (): void => {
    setSnackbar({ open: false, message: '' });
  };

  const handleRefresh = async (): Promise<void> => {
    const success = await loadAllData();
    if (success) {
      notify('customerOrders.messages.refresh');
    }
  };

  const handleStartNewOrder = async (): Promise<void> => {
    setNewOrderLoading(true);
    try {
      const createdOrder = await customerOrdersApi.create({ type: 'ON_SITE' });
      upsertOrder(createdOrder);
      notify('customerOrders.messages.created');
      onStartCreateOrder(createdOrder.id);
    } catch (error) {
      console.error(error);
      notify('customerOrders.messages.error');
    } finally {
      setNewOrderLoading(false);
    }
  };

  const handleManageOrder = (orderId: number): void => {
    setSelectedOrderId(orderId);
    setStatusDialogOpen(true);
  };

  const handleStatusDialogClose = (): void => {
    setStatusDialogOpen(false);
    setSelectedOrderId(null);
    setPaymentErrors({});
  };

  const handlePaidToggle = (checked: boolean): void => {
    if (!selectedOrder) {
      return;
    }
    if (checked && !statusForm.paymentMethod) {
      setPaymentErrors({ paymentMethod: t('customerOrders.status.validation.paymentMethod') });
      return;
    }
    setStatusForm((prev) => ({ ...prev, paid: checked }));
    if (!checked) {
      setPaymentErrors({});
    }
  };

  const handleMarkReady = async (): Promise<void> => {
    if (!selectedOrderId) {
      notify('customerOrders.messages.selectOrder');
      return;
    }
    if (!statusForm.paid) {
      return;
    }
    if (!statusForm.paymentMethod) {
      setPaymentErrors({ paymentMethod: t('customerOrders.status.validation.paymentMethod') });
      return;
    }

    setReadySubmitting(true);
    try {
      const payload: CustomerOrderPatch = {
        status: 'READY',
        paid: statusForm.paid,
        paymentMethod: statusForm.paymentMethod,
      };
      const updatedOrder = await customerOrdersApi.update(selectedOrderId, payload);
      upsertOrder(updatedOrder);
      notify('customerOrders.messages.statusUpdated');
      handleStatusDialogClose();
    } catch (error) {
      console.error(error);
      notify('customerOrders.messages.error');
    } finally {
      setReadySubmitting(false);
    }
  };

  const getLoyaltyLabel = (cardId?: number): string => {
    if (!cardId) {
      return '—';
    }
    const card = loyaltyCardsMap.get(cardId);
    return card ? `${card.customerRef}` : `#${cardId}`;
  };

  const getStatusColor = (
    status: CustomerOrderStatus,
  ): 'default' | 'primary' | 'success' | 'warning' | 'info' | 'error' => {
    switch (status) {
      case 'READY':
        return 'info';
      case 'COMPLETED':
        return 'success';
      case 'PREPARING':
        return 'warning';
      case 'CANCELLED':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('customerOrders.title')}
          subtitle={t('customerOrders.subtitle')}
          backLabel={t('customerOrders.cta.back')}
          onBack={onBack}
          actions={
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => void handleStartNewOrder()}
                disabled={newOrderLoading}
              >
                {t('customerOrders.cta.newOrder')}
              </Button>
              <Button variant="outlined" color="secondary" onClick={() => void handleRefresh()} disabled={isLoading}>
                {t('customerOrders.cta.refresh')}
              </Button>
            </Stack>
          }
        />
        <Card>
          <CardHeader title={t('customerOrders.table.title')} />
          <CardContent>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t('customerOrders.table.headers.id')}</TableCell>
                  <TableCell>{t('customerOrders.table.headers.type')}</TableCell>
                  <TableCell>{t('customerOrders.table.headers.status')}</TableCell>
                  <TableCell>{t('customerOrders.table.headers.loyalty')}</TableCell>
                  <TableCell>{t('customerOrders.table.headers.paid')}</TableCell>
                  <TableCell>{t('customerOrders.table.headers.totals')}</TableCell>
                  <TableCell>{t('customerOrders.table.headers.updatedAt')}</TableCell>
                  <TableCell>{t('customerOrders.table.headers.actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8}>
                      <Stack direction="row" justifyContent="center" py={3}>
                        <CircularProgress size={24} />
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8}>
                      <Typography variant="body2" color="text.secondary">
                        {t('customerOrders.table.empty')}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.map((order) => (
                    <TableRow key={order.id} selected={statusDialogOpen && order.id === selectedOrderId}>
                      <TableCell>{order.id}</TableCell>
                      <TableCell>{t(`customerOrders.types.${order.type}`)}</TableCell>
                      <TableCell>
                        <Chip label={t(`customerOrders.statuses.${order.status}`)} color={getStatusColor(order.status)} size="small" />
                      </TableCell>
                      <TableCell>{getLoyaltyLabel(order.loyaltyCardId)}</TableCell>
                      <TableCell>
                        <Chip
                          label={order.paid ? t('franchiseApplications.badges.paid') : t('franchiseApplications.badges.unpaid')}
                          color={order.paid ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.5}>
                          <Typography variant="body2">{formatCurrency(order.totalCash)}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatPoints(order.totalPoints)}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>{formatDate(order.updatedAt)}</TableCell>
                      <TableCell>
                        <Button variant="contained" size="small" onClick={() => handleManageOrder(order.id)}>
                          {t('customerOrders.cta.select')}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </Container>

      <Dialog open={statusDialogOpen} onClose={handleStatusDialogClose} fullWidth maxWidth="sm">
        <Box>
          <DialogTitle>{t('customerOrders.status.title')}</DialogTitle>
          <DialogContent dividers>
            {selectedOrder ? (
              <Stack spacing={3} pt={1}>
                <Stack spacing={0.5}>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('customerOrders.dialog.currentStatus')}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip
                      label={t(`customerOrders.statuses.${selectedOrder.status}`)}
                      color={getStatusColor(selectedOrder.status)}
                      size="small"
                    />
                    <Typography variant="caption" color="text.secondary">
                      {t('customerOrders.table.headers.id')}: {selectedOrder.id}
                    </Typography>
                  </Stack>
                </Stack>

                <Typography variant="body2" color="text.secondary">
                  {t('customerOrders.status.description')}
                </Typography>

                <Stack spacing={2}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Switch
                      disabled={!selectedOrder || readySubmitting}
                      checked={statusForm.paid}
                      onChange={(event) => handlePaidToggle(event.target.checked)}
                    />
                    <Typography variant="body2">{t('customerOrders.status.paidLabel')}</Typography>
                  </Stack>
                  <FormControl fullWidth error={Boolean(paymentErrors.paymentMethod)} disabled={!selectedOrder || readySubmitting}>
                    <InputLabel id="customer-orders-payment-label">{t('customerOrders.status.paymentMethodLabel')}</InputLabel>
                    <Select
                      labelId="customer-orders-payment-label"
                      label={t('customerOrders.status.paymentMethodLabel')}
                      value={statusForm.paymentMethod}
                      onChange={(event: SelectChangeEvent<'CASH' | 'POINTS' | ''>) => {
                        const nextMethod = event.target.value as 'CASH' | 'POINTS' | '';
                        setStatusForm((prev) => ({
                          ...prev,
                          paymentMethod: nextMethod,
                          paid: nextMethod ? prev.paid : false,
                        }));
                        if (nextMethod) {
                          setPaymentErrors({});
                        }
                      }}
                    >
                      {orderPaymentMethods.map((method) => (
                        <MuiMenuItem key={method} value={method}>
                          {t(`customerOrders.paymentMethods.${method}`)}
                        </MuiMenuItem>
                      ))}
                    </Select>
                    {paymentErrors.paymentMethod && (
                      <Typography variant="caption" color="error">
                        {paymentErrors.paymentMethod}
                      </Typography>
                    )}
                  </FormControl>
                  {!statusForm.paid && (
                    <Alert severity="info" variant="outlined">
                      {t('customerOrders.dialog.unpaidHelper')}
                    </Alert>
                  )}
                </Stack>
              </Stack>
            ) : (
              <Alert severity="info">{t('customerOrders.items.helper')}</Alert>
            )}
          </DialogContent>
          <DialogActions
            sx={{
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: 1,
              px: 3,
              py: 2,
            }}
          >
            <Button onClick={handleStatusDialogClose} color="secondary">
              {t('customerOrders.cta.cancel')}
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={() => void handleMarkReady()}
              disabled={!selectedOrder || !statusForm.paid || readySubmitting}
            >
              {t('customerOrders.cta.markReady')}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={handleSnackbarClose}
        message={snackbar.message}
      />
    </Box>
  );
};

export default CustomerOrdersPage;
