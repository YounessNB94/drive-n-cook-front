import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  InputLabel,
  MenuItem as MuiMenuItem,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import PageHeader from '../../components/common/PageHeader';
import { customerOrdersApi, loyaltyCardsApi, menuApi } from '../../services/api';
import { CustomerOrder, CustomerOrderItem, LoyaltyCard, MenuItem } from '../../types/api';

interface CreateCustomerOrderPageProps {
  orderId: number | null;
  onBack: () => void;
  onFinished: () => void;
}

interface ItemsFormState {
  menuItemId: string;
  quantity: string;
}

const CreateCustomerOrderPage = ({ orderId, onBack, onFinished }: CreateCustomerOrderPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('fr') ? 'fr-FR' : 'en-US';

  const [order, setOrder] = React.useState<CustomerOrder | null>(null);
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([]);
  const [orderItems, setOrderItems] = React.useState<CustomerOrderItem[]>([]);
  const [loyaltyCards, setLoyaltyCards] = React.useState<LoyaltyCard[]>([]);
  const [itemsForm, setItemsForm] = React.useState<ItemsFormState>({ menuItemId: '', quantity: '' });
  const [itemsErrors, setItemsErrors] = React.useState<{ menuItemId?: string; quantity?: string }>({});
  const [isLoading, setIsLoading] = React.useState(true);
  const [itemsSubmitting, setItemsSubmitting] = React.useState(false);
  const [finishLoading, setFinishLoading] = React.useState(false);
  const [snackbar, setSnackbar] = React.useState<{ open: boolean; message: string }>({ open: false, message: '' });

  const menuItemsMap = React.useMemo(() => new Map<number, MenuItem>(menuItems.map((item) => [item.id, item])), [menuItems]);
  const loyaltyCardsMap = React.useMemo(
    () => new Map<number, LoyaltyCard>(loyaltyCards.map((card) => [card.id, card])),
    [loyaltyCards],
  );

  const formatCurrency = React.useCallback(
    (value: number): string =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'EUR',
      }).format(value),
    [locale],
  );

  const formatPoints = (points?: number | null): string => `${(points ?? 0).toLocaleString(locale)} pts`;
  const formatDate = (isoDate: string): string =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate));

  const showMessage = React.useCallback(
    (key: string) => setSnackbar({ open: true, message: t(key) }),
    [t],
  );

  const handleSnackbarClose = (): void => {
    setSnackbar({ open: false, message: '' });
  };

  const loadData = React.useCallback(async () => {
    if (!orderId) {
      return;
    }
    setIsLoading(true);
    try {
      const [orderResponse, menuItemsResponse, loyaltyCardsResponse, orderItemsResponse] = await Promise.all([
        customerOrdersApi.get(orderId),
        menuApi.listItems(),
        loyaltyCardsApi.list(),
        customerOrdersApi.items(orderId),
      ]);
      setOrder(orderResponse);
      setMenuItems(menuItemsResponse);
      setLoyaltyCards(loyaltyCardsResponse);
      setOrderItems(orderItemsResponse);
    } catch (error) {
      console.error(error);
      showMessage('customerOrders.messages.error');
    } finally {
      setIsLoading(false);
    }
  }, [orderId, showMessage]);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleAddItem = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!orderId) {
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

    setItemsSubmitting(true);
    try {
      await customerOrdersApi.addItem(orderId, {
        menuItemId: Number(itemsForm.menuItemId),
        quantity: quantityValue,
      });
      await loadData();
      setItemsForm({ menuItemId: '', quantity: '' });
      setItemsErrors({});
      showMessage('customerOrders.messages.items');
    } catch (error) {
      console.error(error);
      showMessage('customerOrders.messages.error');
    } finally {
      setItemsSubmitting(false);
    }
  };

  const handleRemoveItem = async (itemId: number): Promise<void> => {
    if (!orderId) {
      return;
    }
    setItemsSubmitting(true);
    try {
      await customerOrdersApi.removeItem(orderId, itemId);
      await loadData();
      showMessage('customerOrders.messages.itemRemoved');
    } catch (error) {
      console.error(error);
      showMessage('customerOrders.messages.error');
    } finally {
      setItemsSubmitting(false);
    }
  };

  const handleFinishOrder = async (): Promise<void> => {
    if (!orderId) {
      return;
    }
    setFinishLoading(true);
    try {
      await customerOrdersApi.update(orderId, { status: 'PREPARING' });
      showMessage('customerOrders.createPage.messages.ready');
      onFinished();
    } catch (error) {
      console.error(error);
      showMessage('customerOrders.messages.error');
    } finally {
      setFinishLoading(false);
    }
  };

  const getLoyaltyLabel = (cardId?: number): string => {
    if (!cardId) {
      return '—';
    }
    const card = loyaltyCardsMap.get(cardId);
    return card ? card.customerRef : `#${cardId}`;
  };

  if (!orderId) {
    return (
      <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="md">
          <PageHeader
            title={t('customerOrders.createPage.title')}
            subtitle={t('customerOrders.createPage.subtitle')}
            backLabel={t('customerOrders.createPage.cta.back')}
            onBack={onBack}
          />
          <Alert severity="warning">{t('customerOrders.createPage.messages.missingOrder')}</Alert>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('customerOrders.createPage.title')}
          subtitle={t('customerOrders.createPage.subtitle')}
          backLabel={t('customerOrders.createPage.cta.back')}
          onBack={onBack}
          actions={
            <Button variant="outlined" onClick={() => void loadData()} disabled={isLoading}>
              {t('customerOrders.cta.refresh')}
            </Button>
          }
        />

        {isLoading ? (
          <Stack alignItems="center" spacing={2} py={5}>
            <CircularProgress />
            <Typography variant="body2" color="text.secondary">
              {t('profile.loading')}
            </Typography>
          </Stack>
        ) : order ? (
          <Stack spacing={3}>
            <Card>
              <CardHeader title={t('customerOrders.createPage.info.title')} />
              <CardContent>
                <Stack spacing={1.5}>
                  <Typography variant="subtitle1">
                    {t('customerOrders.table.headers.id')}: {order.id}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('customerOrders.status.statusLabel')}: {t(`customerOrders.statuses.${order.status}`)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('customerOrders.creation.typeLabel')}: {t(`customerOrders.types.${order.type}`)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('customerOrders.table.headers.loyalty')}: {getLoyaltyLabel(order.loyaltyCardId)}
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="h6">{formatCurrency(order.totalCash)}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatPoints(order.totalPoints)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t('customerOrders.table.headers.updatedAt')}: {formatDate(order.updatedAt)}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardHeader title={t('customerOrders.items.title')} subheader={t('customerOrders.items.description')} />
              <CardContent>
                <Stack component="form" onSubmit={handleAddItem} spacing={2} direction={{ xs: 'column', md: 'row' }} mb={3}>
                  <FormControl fullWidth error={Boolean(itemsErrors.menuItemId)} disabled={itemsSubmitting}>
                    <InputLabel id="create-order-menu-item-label">{t('customerOrders.items.menuItemLabel')}</InputLabel>
                    <Select
                      labelId="create-order-menu-item-label"
                      label={t('customerOrders.items.menuItemLabel')}
                      value={itemsForm.menuItemId}
                      onChange={(event) => setItemsForm((prev) => ({ ...prev, menuItemId: event.target.value }))}
                      displayEmpty
                    >
                      <MuiMenuItem value="">{t('customerOrders.items.menuItemPlaceholder')}</MuiMenuItem>
                      {menuItems.map((menuItem) => (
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
                    disabled={itemsSubmitting}
                    inputProps={{ min: 1 }}
                  />
                  <Button type="submit" variant="contained" disabled={itemsSubmitting}>
                    {t('customerOrders.items.submit')}
                  </Button>
                </Stack>

                {orderItems.length === 0 ? (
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
                      {orderItems.map((item) => {
                        const menuItem = menuItemsMap.get(item.menuItemId);
                        const lineAmount = item.lineCashTotal ?? (menuItem?.priceCash ?? 0) * item.quantity;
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
                                disabled={itemsSubmitting}
                                onClick={() => void handleRemoveItem(item.id)}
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

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="flex-end">
              <Button variant="outlined" color="secondary" onClick={onBack} disabled={finishLoading}>
                {t('customerOrders.createPage.cta.back')}
              </Button>
              <Button variant="contained" onClick={() => void handleFinishOrder()} disabled={finishLoading || orderItems.length === 0}>
                {t('customerOrders.createPage.cta.finish')}
              </Button>
            </Stack>
          </Stack>
        ) : (
          <Alert severity="error">{t('customerOrders.createPage.messages.missingOrder')}</Alert>
        )}
      </Container>

      <Snackbar open={snackbar.open} autoHideDuration={3500} onClose={handleSnackbarClose} message={snackbar.message} />
    </Box>
  );
};

export default CreateCustomerOrderPage;
