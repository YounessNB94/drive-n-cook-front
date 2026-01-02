import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Container,
  Divider,
  FormControl,
  Grid,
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
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  CustomerOrder,
  CustomerOrderItem,
  CustomerOrderStatus,
  CustomerOrderType,
  LoyaltyCard,
  MenuItem,
  mockCustomerOrderItemsByOrderId,
  mockCustomerOrders,
  mockLoyaltyCards,
  mockMenuItems,
} from '../../mocks/dashboardData';

interface CustomerOrdersPageProps {
  onBack: () => void;
}

interface CreationFormState {
  type: CustomerOrderType;
  loyaltyCardId: string;
}

interface ItemsFormState {
  menuItemId: string;
  quantity: string;
}

interface StatusFormState {
  status: CustomerOrderStatus | '';
  paid: boolean;
  paymentMethod: '' | 'CASH' | 'POINTS';
}

const orderTypes: CustomerOrderType[] = ['ON_SITE', 'RESERVATION'];
const orderStatuses: CustomerOrderStatus[] = ['CREATED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'];
const orderPaymentMethods: Array<'CASH' | 'POINTS'> = ['CASH', 'POINTS'];

const CustomerOrdersPage = ({ onBack }: CustomerOrdersPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('fr') ? 'fr-FR' : 'en-US';

  const [orders, setOrders] = React.useState<CustomerOrder[]>(mockCustomerOrders);
  const [itemsByOrderId, setItemsByOrderId] = React.useState<Record<number, CustomerOrderItem[]>>(
    mockCustomerOrderItemsByOrderId,
  );
  const [selectedOrderId, setSelectedOrderId] = React.useState<number | null>(null);
  const [creationForm, setCreationForm] = React.useState<CreationFormState>({ type: 'ON_SITE', loyaltyCardId: '' });
  const [creationErrors, setCreationErrors] = React.useState<{ type?: string }>({});
  const [itemsForm, setItemsForm] = React.useState<ItemsFormState>({ menuItemId: '', quantity: '' });
  const [itemsErrors, setItemsErrors] = React.useState<{ menuItemId?: string; quantity?: string }>({});
  const [statusForm, setStatusForm] = React.useState<StatusFormState>({ status: '', paid: false, paymentMethod: '' });
  const [statusErrors, setStatusErrors] = React.useState<{ status?: string; paymentMethod?: string }>({});
  const [snackbar, setSnackbar] = React.useState<{ open: boolean; message: string }>({ open: false, message: '' });

  const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? null;

  const menuItemsMap = React.useMemo(() => new Map<number, MenuItem>(mockMenuItems.map((item) => [item.id, item])), []);
  const loyaltyCardsMap = React.useMemo(() => new Map<number, LoyaltyCard>(mockLoyaltyCards.map((card) => [card.id, card])), []);

  const currencyFormatter = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'EUR',
      }),
    [locale],
  );

  const formatCurrency = React.useCallback((value: number): string => currencyFormatter.format(value), [currencyFormatter]);
  const formatPoints = (points: number): string => `${points.toLocaleString(locale)} pts`;

  const formatDate = (isoDate: string): string => {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate));
  };

  const updateOrderTotals = React.useCallback(
    (orderId: number, items: CustomerOrderItem[]): void => {
      const totals = items.reduce(
        (acc, item) => {
          const menuItem = menuItemsMap.get(item.menuItemId);
          return {
            cash: acc.cash + (menuItem?.priceCash ?? 0) * item.quantity,
            points: acc.points + (menuItem?.pointsPrice ?? 0) * item.quantity,
          };
        },
        { cash: 0, points: 0 },
      );

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                totalCash: Math.round(totals.cash * 100) / 100,
                totalPoints: Math.round(totals.points),
                updatedAt: new Date().toISOString(),
              }
            : order,
        ),
      );
    },
    [menuItemsMap],
  );

  React.useEffect(() => {
    if (selectedOrder) {
      setStatusForm({
        status: selectedOrder.status,
        paid: selectedOrder.paid,
        paymentMethod: selectedOrder.paymentMethod ?? '',
      });
    } else {
      setStatusForm({ status: '', paid: false, paymentMethod: '' });
    }
    setStatusErrors({});
  }, [selectedOrder]);

  const handleSnackbarClose = (): void => {
    setSnackbar({ open: false, message: '' });
  };

  const handleRefresh = (): void => {
    setSnackbar({ open: true, message: t('customerOrders.messages.refresh') });
  };

  const handleCreateOrder = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const errors: { type?: string } = {};
    if (!creationForm.type) {
      errors.type = t('customerOrders.creation.validation.type');
    }

    setCreationErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const nowIso = new Date().toISOString();
    const newId = Date.now();
    const newOrder: CustomerOrder = {
      id: newId,
      type: creationForm.type,
      status: 'CREATED',
      loyaltyCardId: creationForm.loyaltyCardId ? Number(creationForm.loyaltyCardId) : undefined,
      paid: false,
      totalCash: 0,
      totalPoints: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setItemsByOrderId((prev) => ({ ...prev, [newId]: [] }));
    setCreationForm({ type: 'ON_SITE', loyaltyCardId: '' });
    setSnackbar({ open: true, message: t('customerOrders.messages.created') });
  };

  const handleAddItem = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!selectedOrderId) {
      setSnackbar({ open: true, message: t('customerOrders.messages.selectOrder') });
      return;
    }

    const errors: { menuItemId?: string; quantity?: string } = {};
    if (!itemsForm.menuItemId) {
      errors.menuItemId = t('customerOrders.items.validation.menuItem');
    }
    const quantityValue = Number(itemsForm.quantity);
    if (!quantityValue || quantityValue <= 0) {
      errors.quantity = t('customerOrders.items.validation.quantity');
    }

    setItemsErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const menuItemId = Number(itemsForm.menuItemId);
    const newItem: CustomerOrderItem = {
      id: Date.now(),
      customerOrderId: selectedOrderId,
      menuItemId,
      quantity: quantityValue,
    };

    setItemsByOrderId((prev) => {
      const existingItems = prev[selectedOrderId] ?? [];
      const updatedItems = [...existingItems, newItem];
      updateOrderTotals(selectedOrderId, updatedItems);
      return { ...prev, [selectedOrderId]: updatedItems };
    });

    setItemsForm({ menuItemId: '', quantity: '' });
    setItemsErrors({});
    setSnackbar({ open: true, message: t('customerOrders.messages.items') });
  };

  const handleRemoveItem = (orderId: number, itemId: number): void => {
    setItemsByOrderId((prev) => {
      const existingItems = prev[orderId] ?? [];
      const updatedItems = existingItems.filter((item) => item.id !== itemId);
      updateOrderTotals(orderId, updatedItems);
      return { ...prev, [orderId]: updatedItems };
    });
    setSnackbar({ open: true, message: t('customerOrders.messages.itemRemoved') });
  };

  const handleStatusSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!selectedOrderId) {
      setSnackbar({ open: true, message: t('customerOrders.messages.selectOrder') });
      return;
    }

    const errors: { status?: string; paymentMethod?: string } = {};
    if (!statusForm.status) {
      errors.status = t('customerOrders.status.validation.status');
    }
    if (statusForm.paid && !statusForm.paymentMethod) {
      errors.paymentMethod = t('customerOrders.status.validation.paymentMethod');
    }
    setStatusErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const nextPaymentMethod: 'CASH' | 'POINTS' | undefined =
      statusForm.paid && statusForm.paymentMethod ? statusForm.paymentMethod : undefined;

    setOrders((prev) =>
      prev.map((order) =>
        order.id === selectedOrderId
          ? {
              ...order,
              status: statusForm.status as CustomerOrderStatus,
              paid: statusForm.paid,
              paymentMethod: nextPaymentMethod,
              updatedAt: new Date().toISOString(),
            }
          : order,
      ),
    );
    setSnackbar({ open: true, message: t('customerOrders.messages.statusUpdated') });
  };

  const getLoyaltyLabel = (cardId?: number): string => {
    if (!cardId) {
      return '—';
    }
    const card = loyaltyCardsMap.get(cardId);
    return card ? `${card.customerRef}` : '—';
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

  const selectedOrderItems = selectedOrderId ? itemsByOrderId[selectedOrderId] ?? [] : [];

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Stack spacing={1} mb={4}>
          <Typography variant="h4">{t('customerOrders.title')}</Typography>
          <Typography variant="body1" color="text.secondary">
            {t('customerOrders.subtitle')}
          </Typography>
          <Stack direction="row" spacing={2} mt={2} flexWrap="wrap">
            <Button variant="text" onClick={onBack}>
              {t('customerOrders.cta.back')}
            </Button>
            <Button variant="outlined" color="secondary" onClick={handleRefresh}>
              {t('customerOrders.cta.refresh')}
            </Button>
          </Stack>
        </Stack>

        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={6}>
            <Card component="form" onSubmit={handleCreateOrder}>
              <CardHeader title={t('customerOrders.creation.title')} subheader={t('customerOrders.creation.description')} />
              <CardContent>
                <Stack spacing={2}>
                  <FormControl fullWidth error={Boolean(creationErrors.type)}>
                    <InputLabel id="customer-orders-type-label">{t('customerOrders.creation.typeLabel')}</InputLabel>
                    <Select
                      labelId="customer-orders-type-label"
                      label={t('customerOrders.creation.typeLabel')}
                      value={creationForm.type}
                      onChange={(event: SelectChangeEvent<CustomerOrderType>) =>
                        setCreationForm((prev) => ({ ...prev, type: event.target.value as CustomerOrderType }))
                      }
                    >
                      {orderTypes.map((type) => (
                        <MuiMenuItem key={type} value={type}>
                          {t(`customerOrders.types.${type}`)}
                        </MuiMenuItem>
                      ))}
                    </Select>
                    {creationErrors.type && (
                      <Typography variant="caption" color="error">
                        {creationErrors.type}
                      </Typography>
                    )}
                  </FormControl>
                  <FormControl fullWidth>
                    <InputLabel id="customer-orders-loyalty-label">{t('customerOrders.creation.loyaltyLabel')}</InputLabel>
                    <Select
                      labelId="customer-orders-loyalty-label"
                      label={t('customerOrders.creation.loyaltyLabel')}
                      value={creationForm.loyaltyCardId}
                      onChange={(event) =>
                        setCreationForm((prev) => ({ ...prev, loyaltyCardId: event.target.value }))
                      }
                      displayEmpty
                    >
                      <MuiMenuItem value="">{t('customerOrders.creation.loyaltyPlaceholder')}</MuiMenuItem>
                      {mockLoyaltyCards.map((card) => (
                        <MuiMenuItem key={card.id} value={card.id.toString()}>
                          {card.customerRef}
                        </MuiMenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Button type="submit" variant="contained" color="primary">
                    {t('customerOrders.creation.submit')}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Stack spacing={3}>
              <Card>
                <CardHeader title={t('customerOrders.totals.title')} />
                <CardContent>
                  {selectedOrder ? (
                    <Stack spacing={1}>
                      <Typography variant="subtitle1">
                        {formatCurrency(selectedOrder.totalCash)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatPoints(selectedOrder.totalPoints)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {t('customerOrders.table.headers.id')}: {selectedOrder.id}
                      </Typography>
                      <Button variant="text" onClick={() => setSelectedOrderId(null)}>
                        {t('customerOrders.cta.clear')}
                      </Button>
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      {t('customerOrders.items.helper')}
                    </Typography>
                  )}
                </CardContent>
              </Card>

              <Card component="form" onSubmit={handleStatusSubmit}>
                <CardHeader title={t('customerOrders.status.title')} subheader={t('customerOrders.status.description')} />
                <CardContent>
                  {!selectedOrder && (
                    <Alert severity="info" sx={{ mb: 2 }}>
                      {t('customerOrders.items.helper')}
                    </Alert>
                  )}
                  <Stack spacing={2}>
                    <FormControl fullWidth error={Boolean(statusErrors.status)} disabled={!selectedOrder}>
                      <InputLabel id="customer-orders-status-label">{t('customerOrders.status.statusLabel')}</InputLabel>
                      <Select
                        labelId="customer-orders-status-label"
                        label={t('customerOrders.status.statusLabel')}
                        value={statusForm.status}
                        onChange={(event: SelectChangeEvent<CustomerOrderStatus | ''>) =>
                          setStatusForm((prev) => ({ ...prev, status: event.target.value as CustomerOrderStatus | '' }))
                        }
                      >
                        {orderStatuses.map((status) => (
                          <MuiMenuItem key={status} value={status}>
                            {t(`customerOrders.statuses.${status}`)}
                          </MuiMenuItem>
                        ))}
                      </Select>
                      {statusErrors.status && (
                        <Typography variant="caption" color="error">
                          {statusErrors.status}
                        </Typography>
                      )}
                    </FormControl>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Switch
                        disabled={!selectedOrder}
                        checked={statusForm.paid}
                        onChange={(event) => setStatusForm((prev) => ({ ...prev, paid: event.target.checked }))}
                      />
                      <Typography variant="body2">{t('customerOrders.status.paidLabel')}</Typography>
                    </Stack>
                    <FormControl fullWidth error={Boolean(statusErrors.paymentMethod)} disabled={!selectedOrder || !statusForm.paid}>
                      <InputLabel id="customer-orders-payment-label">{t('customerOrders.status.paymentMethodLabel')}</InputLabel>
                      <Select
                        labelId="customer-orders-payment-label"
                        label={t('customerOrders.status.paymentMethodLabel')}
                        value={statusForm.paymentMethod}
                        onChange={(event: SelectChangeEvent<'CASH' | 'POINTS' | ''>) =>
                          setStatusForm((prev) => ({ ...prev, paymentMethod: event.target.value as 'CASH' | 'POINTS' | '' }))
                        }
                      >
                        {orderPaymentMethods.map((method) => (
                          <MuiMenuItem key={method} value={method}>
                            {t(`customerOrders.paymentMethods.${method}`)}
                          </MuiMenuItem>
                        ))}
                      </Select>
                      {statusErrors.paymentMethod && (
                        <Typography variant="caption" color="error">
                          {statusErrors.paymentMethod}
                        </Typography>
                      )}
                    </FormControl>
                    <Button type="submit" variant="contained" color="secondary" disabled={!selectedOrder}>
                      {t('customerOrders.cta.updateStatus')}
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>

        <Card sx={{ mb: 3 }}>
          <CardHeader title={t('customerOrders.items.title')} subheader={t('customerOrders.items.description')} />
          <CardContent>
            {!selectedOrder && (
              <Alert severity="info" sx={{ mb: 2 }}>
                {t('customerOrders.items.helper')}
              </Alert>
            )}
            <Stack component="form" onSubmit={handleAddItem} spacing={2} direction={{ xs: 'column', md: 'row' }} mb={3}>
              <FormControl fullWidth error={Boolean(itemsErrors.menuItemId)} disabled={!selectedOrder}>
                <InputLabel id="customer-orders-menu-item-label">{t('customerOrders.items.menuItemLabel')}</InputLabel>
                <Select
                  labelId="customer-orders-menu-item-label"
                  label={t('customerOrders.items.menuItemLabel')}
                  value={itemsForm.menuItemId}
                  onChange={(event) => setItemsForm((prev) => ({ ...prev, menuItemId: event.target.value }))}
                >
                  {mockMenuItems.map((menuItem) => (
                    <MuiMenuItem key={menuItem.id} value={menuItem.id.toString()}>
                      {menuItem.name}
                    </MuiMenuItem>
                  ))}
                </Select>
                {itemsErrors.menuItemId && (
                  <Typography variant="caption" color="error">
                    {itemsErrors.menuItemId}
                  </Typography>
                )}
              </FormControl>
              <TextField
                fullWidth
                type="number"
                label={t('customerOrders.items.quantityLabel')}
                value={itemsForm.quantity}
                onChange={(event) => setItemsForm((prev) => ({ ...prev, quantity: event.target.value }))}
                error={Boolean(itemsErrors.quantity)}
                helperText={itemsErrors.quantity}
                disabled={!selectedOrder}
                inputProps={{ min: 1 }}
              />
              <Button type="submit" variant="contained" color="primary" disabled={!selectedOrder}>
                {t('customerOrders.items.submit')}
              </Button>
            </Stack>

            <Divider sx={{ mb: 2 }} />
            <Typography variant="subtitle1" gutterBottom>
              {t('customerOrders.items.table.title')}
            </Typography>
            {selectedOrderItems.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t('customerOrders.items.table.empty')}
              </Typography>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t('customerOrders.items.table.headers.item')}</TableCell>
                    <TableCell>{t('customerOrders.items.table.headers.quantity')}</TableCell>
                    <TableCell>{t('customerOrders.items.table.headers.total')}</TableCell>
                    <TableCell>{t('customerOrders.items.table.headers.actions')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedOrderItems.map((item) => {
                    const menuItem = menuItemsMap.get(item.menuItemId);
                    const lineAmount = (menuItem?.priceCash ?? 0) * item.quantity;
                    return (
                      <TableRow key={item.id}>
                        <TableCell>{menuItem?.name ?? '—'}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{formatCurrency(lineAmount)}</TableCell>
                        <TableCell>
                          <Button
                            variant="text"
                            color="error"
                            size="small"
                            onClick={() => handleRemoveItem(item.customerOrderId, item.id)}
                          >
                            {t('customerOrders.cta.removeItem')}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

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
                {orders.map((order) => (
                  <TableRow key={order.id} selected={order.id === selectedOrderId}>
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
                      <Button
                        variant={order.id === selectedOrderId ? 'contained' : 'outlined'}
                        size="small"
                        onClick={() => setSelectedOrderId(order.id === selectedOrderId ? null : order.id)}
                      >
                        {order.id === selectedOrderId
                          ? t('customerOrders.cta.clear')
                          : t('customerOrders.cta.select')}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </Container>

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
