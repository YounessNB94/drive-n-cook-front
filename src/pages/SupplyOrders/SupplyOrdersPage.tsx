import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  PaymentMethod,
  SupplyOrder,
  SupplyOrderItem,
  SupplyOrderStatus,
  mockInventoryByWarehouse,
  mockSupplyOrderItemsByOrderId,
  mockSupplyOrders,
  mockWarehouses,
} from '../../mocks/dashboardData';

interface SupplyOrdersPageProps {
  onBack: () => void;
}

interface SnackbarState {
  open: boolean;
  message: string;
}

interface CreateOrderForm {
  pickupWarehouseId?: number;
  note?: string;
}

interface ItemsDialogState {
  open: boolean;
  order: SupplyOrder | null;
  addItem: {
    inventoryItemId?: number;
    quantity: number;
    error?: string;
  };
}

interface MetadataDialogState {
  open: boolean;
  order: SupplyOrder | null;
  paymentError?: string;
  warehouseError?: string;
  form: {
    status?: SupplyOrderStatus;
    pickupWarehouseId?: number;
    paid?: boolean;
    paymentMethod?: PaymentMethod;
    paymentRef?: string;
  };
}

const SupplyOrdersPage = ({ onBack }: SupplyOrdersPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const [orders, setOrders] = React.useState<SupplyOrder[]>(() => [...mockSupplyOrders]);
  const [orderItems, setOrderItems] = React.useState<Record<number, SupplyOrderItem[]>>(() => {
    const clone: Record<number, SupplyOrderItem[]> = {};
    Object.entries(mockSupplyOrderItemsByOrderId).forEach(([orderId, items]) => {
      clone[Number(orderId)] = items.map((item) => ({ ...item }));
    });
    return clone;
  });
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [createForm, setCreateForm] = React.useState<CreateOrderForm>({});
  const [createError, setCreateError] = React.useState<string | null>(null);
  const [itemsDialog, setItemsDialog] = React.useState<ItemsDialogState>({
    open: false,
    order: null,
    addItem: { quantity: 1 },
  });
  const [metadataDialog, setMetadataDialog] = React.useState<MetadataDialogState>({
    open: false,
    order: null,
    form: {},
  });
  const [snackbarState, setSnackbarState] = React.useState<SnackbarState>({ open: false, message: '' });

  const warehouseMap = React.useMemo(() => {
    const map = new Map<number, string>();
    mockWarehouses.forEach((warehouse) => map.set(warehouse.id, warehouse.name));
    return map;
  }, []);

  const inventoryOptions = React.useMemo(() => {
    const collection = new Map<number, { label: string; unit: string }>();
    Object.values(mockInventoryByWarehouse).forEach((items) => {
      items.forEach((item) => {
        collection.set(item.id, { label: item.name, unit: item.unit });
      });
    });
    return Array.from(collection.entries()).map(([id, value]) => ({ id, ...value }));
  }, []);

  const statusOptions: SupplyOrderStatus[] = ['DRAFT', 'CONFIRMED', 'READY', 'COLLECTED'];
  const paymentMethods: PaymentMethod[] = ['CASH', 'CARD', 'BANK_TRANSFER'];

  const formatDate = (isoDate: string): string => {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate));
  };

  const handleRefresh = (): void => {
    setOrders([...mockSupplyOrders]);
    const clone: Record<number, SupplyOrderItem[]> = {};
    Object.entries(mockSupplyOrderItemsByOrderId).forEach(([orderId, items]) => {
      clone[Number(orderId)] = items.map((item) => ({ ...item }));
    });
    setOrderItems(clone);
  };

  const handleCreateSubmit = (): void => {
    if (!createForm.pickupWarehouseId) {
      setCreateError(t('supplyOrders.create.validation.warehouseRequired'));
      return;
    }

    const nextId = orders.reduce((max, order) => Math.max(max, order.id), 0) + 1;
    const nowIso = new Date().toISOString();
    const warehouseName = warehouseMap.get(createForm.pickupWarehouseId);

    const newOrder: SupplyOrder = {
      id: nextId,
      code: `SO-${nextId}`,
      status: 'DRAFT',
      pickupWarehouseId: createForm.pickupWarehouseId,
      pickupWarehouseName: warehouseName,
      paid: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setOrderItems((prev) => ({ ...prev, [nextId]: [] }));
    setCreateForm({});
    setCreateDialogOpen(false);
    setSnackbarState({ open: true, message: t('supplyOrders.create.success') });
  };

  const handleOpenItemsDialog = (order: SupplyOrder): void => {
    setItemsDialog({
      open: true,
      order,
      addItem: { quantity: 1 },
    });
  };

  const handleAddItem = (): void => {
    if (!itemsDialog.order) {
      return;
    }
    const { inventoryItemId, quantity } = itemsDialog.addItem;
    if (!inventoryItemId) {
      setItemsDialog((prev) => ({
        ...prev,
        addItem: { ...prev.addItem, error: t('supplyOrders.items.add.validation.inventoryRequired') },
      }));
      return;
    }
    if (quantity <= 0) {
      setItemsDialog((prev) => ({
        ...prev,
        addItem: { ...prev.addItem, error: t('supplyOrders.items.add.validation.quantityPositive') },
      }));
      return;
    }

    const option = inventoryOptions.find((item) => item.id === inventoryItemId);
    if (!option) {
      return;
    }

    const nextItemId = Object.values(orderItems)
      .flat()
      .reduce((max, item) => Math.max(max, item.id), 0) + 1;

    const newItem: SupplyOrderItem = {
      id: nextItemId,
      supplyOrderId: itemsDialog.order.id,
      inventoryItemId,
      inventoryItemName: option.label,
      unit: option.unit,
      quantity,
    };

    setOrderItems((prev) => ({
      ...prev,
      [itemsDialog.order!.id]: [...(prev[itemsDialog.order!.id] ?? []), newItem],
    }));
    setItemsDialog((prev) => ({
      ...prev,
      addItem: { quantity: 1 },
    }));
    setSnackbarState({ open: true, message: t('supplyOrders.items.success') });
  };

  const handleItemQuantityChange = (orderId: number, itemId: number, nextQuantity: number): void => {
    if (Number.isNaN(nextQuantity) || nextQuantity <= 0) {
      return;
    }
    setOrderItems((prev) => ({
      ...prev,
      [orderId]: (prev[orderId] ?? []).map((item) =>
        item.id === itemId
          ? {
              ...item,
              quantity: nextQuantity,
            }
          : item,
      ),
    }));
  };

  const handleOpenMetadataDialog = (order: SupplyOrder): void => {
    setMetadataDialog({
      open: true,
      order,
      form: {
        status: order.status,
        pickupWarehouseId: order.pickupWarehouseId,
        paid: order.paid,
        paymentMethod: order.paymentMethod,
        paymentRef: order.paymentRef,
      },
    });
  };

  const handleMetadataSubmit = (): void => {
    if (!metadataDialog.order) {
      return;
    }

    const { form } = metadataDialog;
    if (!form.pickupWarehouseId) {
      setMetadataDialog((prev) => ({ ...prev, warehouseError: t('supplyOrders.metadata.validation.warehouseRequired') }));
      return;
    }

    if (form.paid && !form.paymentMethod) {
      setMetadataDialog((prev) => ({
        ...prev,
        paymentError: t('supplyOrders.metadata.validation.paymentMethodRequired'),
      }));
      return;
    }

    const warehouseName = warehouseMap.get(form.pickupWarehouseId);

    setOrders((prev) =>
      prev.map((order) =>
        order.id === metadataDialog.order!.id
          ? {
              ...order,
              status: form.status ?? order.status,
              pickupWarehouseId: form.pickupWarehouseId,
              pickupWarehouseName: warehouseName,
              paid: Boolean(form.paid),
              paymentMethod: form.paid ? form.paymentMethod : undefined,
              paymentRef: form.paid ? form.paymentRef?.trim() || undefined : undefined,
              updatedAt: new Date().toISOString(),
            }
          : order,
      ),
    );

    setMetadataDialog({ open: false, order: null, form: {} });
    setSnackbarState({ open: true, message: t('supplyOrders.metadata.success') });
  };

  const handleCloseDialogs = (): void => {
    setCreateDialogOpen(false);
    setCreateForm({});
    setItemsDialog({ open: false, order: null, addItem: { quantity: 1 } });
    setMetadataDialog({ open: false, order: null, form: {} });
  };

  const handleCloseSnackbar = (): void => setSnackbarState({ open: false, message: '' });

  const renderStatusChip = (status: SupplyOrderStatus): React.ReactElement => {
    const colorMap: Record<SupplyOrderStatus, 'default' | 'warning' | 'info' | 'success'> = {
      DRAFT: 'default',
      CONFIRMED: 'warning',
      READY: 'info',
      COLLECTED: 'success',
    };
    return (
      <Chip
        size="small"
        color={colorMap[status]}
        label={t(`supplyOrders.statuses.${status}`)}
      />
    );
  };

  const renderPaidChip = (paid: boolean): React.ReactElement => (
    <Chip
      size="small"
      color={paid ? 'success' : 'default'}
      label={paid ? t('supplyOrders.payment.paid') : t('supplyOrders.payment.unpaid')}
    />
  );

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Grid container spacing={3} mb={3} alignItems="center">
          <Grid item xs>
            <Typography variant="h4">{t('supplyOrders.title')}</Typography>
            <Typography variant="body1" color="text.secondary">
              {t('supplyOrders.subtitle')}
            </Typography>
          </Grid>
          <Grid item>
            <Button variant="text" color="secondary" onClick={onBack}>
              {t('supplyOrders.cta.back')}
            </Button>
          </Grid>
        </Grid>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
          <Button variant="contained" onClick={() => setCreateDialogOpen(true)}>
            {t('supplyOrders.cta.new')}
          </Button>
          <Button variant="outlined" onClick={handleRefresh}>
            {t('supplyOrders.cta.refresh')}
          </Button>
        </Stack>

        <Card>
          <CardContent>
            {orders.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                —
              </Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('supplyOrders.table.headers.code')}</TableCell>
                      <TableCell>{t('supplyOrders.table.headers.status')}</TableCell>
                      <TableCell>{t('supplyOrders.table.headers.warehouse')}</TableCell>
                      <TableCell>{t('supplyOrders.table.headers.paid')}</TableCell>
                      <TableCell>{t('supplyOrders.table.headers.updatedAt')}</TableCell>
                      <TableCell>{t('supplyOrders.table.headers.actions')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id} hover>
                        <TableCell>{order.code}</TableCell>
                        <TableCell>{renderStatusChip(order.status)}</TableCell>
                        <TableCell>{order.pickupWarehouseName ?? '—'}</TableCell>
                        <TableCell>
                          {renderPaidChip(order.paid)}
                          {order.paymentMethod && (
                            <Typography variant="caption" display="block">
                              {t(`franchiseApplications.paymentMethods.${order.paymentMethod}`)}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>{formatDate(order.updatedAt)}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <Button size="small" variant="outlined" onClick={() => handleOpenItemsDialog(order)}>
                              {t('supplyOrders.cta.manageItems')}
                            </Button>
                            <Button size="small" variant="text" onClick={() => handleOpenMetadataDialog(order)}>
                              {t('supplyOrders.cta.updateMeta')}
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </Container>

      <Dialog open={createDialogOpen} onClose={handleCloseDialogs} fullWidth maxWidth="sm">
        <DialogTitle>{t('supplyOrders.create.title')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} py={1}>
            <FormControl fullWidth error={Boolean(createError)}>
              <InputLabel id="create-warehouse-label">{t('supplyOrders.create.warehouseLabel')}</InputLabel>
              <Select
                labelId="create-warehouse-label"
                label={t('supplyOrders.create.warehouseLabel')}
                value={createForm.pickupWarehouseId ?? ''}
                onChange={(event) => {
                  setCreateForm({ ...createForm, pickupWarehouseId: Number(event.target.value) });
                  setCreateError(null);
                }}
              >
                <MenuItem value="">{t('supplyOrders.create.warehousePlaceholder')}</MenuItem>
                {mockWarehouses.map((warehouse) => (
                  <MenuItem key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {createError && <Alert severity="warning">{createError}</Alert>}
            <TextField
              label={t('supplyOrders.create.noteLabel')}
              value={createForm.note ?? ''}
              onChange={(event) => setCreateForm({ ...createForm, note: event.target.value })}
              multiline
              minRows={3}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs}>{t('supplyOrders.create.cancel')}</Button>
          <Button variant="contained" onClick={handleCreateSubmit}>
            {t('supplyOrders.create.submit')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={itemsDialog.open} onClose={handleCloseDialogs} fullWidth maxWidth="md">
        <DialogTitle>{t('supplyOrders.items.title')}</DialogTitle>
        <DialogContent>
          {!itemsDialog.order ? (
            <Typography variant="body2" color="text.secondary">
              —
            </Typography>
          ) : (
            <Stack spacing={3} py={1}>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('supplyOrders.items.headers.name')}</TableCell>
                      <TableCell>{t('supplyOrders.items.headers.unit')}</TableCell>
                      <TableCell>{t('supplyOrders.items.headers.quantity')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(orderItems[itemsDialog.order.id] ?? []).length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3}>{t('supplyOrders.items.empty')}</TableCell>
                      </TableRow>
                    ) : (
                      (orderItems[itemsDialog.order.id] ?? []).map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.inventoryItemName}</TableCell>
                          <TableCell>{item.unit}</TableCell>
                          <TableCell>
                            <TextField
                              type="number"
                              size="small"
                              value={item.quantity}
                              onChange={(event) =>
                                handleItemQuantityChange(
                                  itemsDialog.order!.id,
                                  item.id,
                                  Number(event.target.value),
                                )
                              }
                              inputProps={{ min: 1 }}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'flex-end' }}>
                <FormControl fullWidth>
                  <InputLabel id="inventory-select-label">
                    {t('supplyOrders.items.add.inventoryLabel')}
                  </InputLabel>
                  <Select
                    labelId="inventory-select-label"
                    label={t('supplyOrders.items.add.inventoryLabel')}
                    value={itemsDialog.addItem.inventoryItemId ?? ''}
                    onChange={(event) =>
                      setItemsDialog((prev) => ({
                        ...prev,
                        addItem: { ...prev.addItem, inventoryItemId: Number(event.target.value), error: undefined },
                      }))
                    }
                  >
                    <MenuItem value="">{t('supplyOrders.items.add.inventoryPlaceholder')}</MenuItem>
                    {inventoryOptions.map((option) => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  type="number"
                  label={t('supplyOrders.items.add.quantityLabel')}
                  value={itemsDialog.addItem.quantity}
                  onChange={(event) =>
                    setItemsDialog((prev) => ({
                      ...prev,
                      addItem: { ...prev.addItem, quantity: Number(event.target.value), error: undefined },
                    }))
                  }
                  inputProps={{ min: 1 }}
                />
                <Button variant="contained" onClick={handleAddItem}>
                  {t('supplyOrders.items.add.submit')}
                </Button>
              </Stack>
              {itemsDialog.addItem.error && <Alert severity="warning">{itemsDialog.addItem.error}</Alert>}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs}>{t('warehouses.cta.close')}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={metadataDialog.open} onClose={handleCloseDialogs} fullWidth maxWidth="sm">
        <DialogTitle>{t('supplyOrders.metadata.title')}</DialogTitle>
        <DialogContent>
          {metadataDialog.order && (
            <Stack spacing={2} py={1}>
              <FormControl fullWidth>
                <InputLabel id="status-label">{t('supplyOrders.metadata.statusLabel')}</InputLabel>
                <Select
                  labelId="status-label"
                  label={t('supplyOrders.metadata.statusLabel')}
                  value={metadataDialog.form.status ?? metadataDialog.order.status}
                  onChange={(event) =>
                    setMetadataDialog((prev) => ({
                      ...prev,
                      form: { ...prev.form, status: event.target.value as SupplyOrderStatus },
                    }))
                  }
                >
                  {statusOptions.map((status) => (
                    <MenuItem key={status} value={status}>
                      {t(`supplyOrders.statuses.${status}`)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth error={Boolean(metadataDialog.warehouseError)}>
                <InputLabel id="metadata-warehouse-label">{t('supplyOrders.metadata.warehouseLabel')}</InputLabel>
                <Select
                  labelId="metadata-warehouse-label"
                  label={t('supplyOrders.metadata.warehouseLabel')}
                  value={metadataDialog.form.pickupWarehouseId ?? metadataDialog.order.pickupWarehouseId ?? ''}
                  onChange={(event) =>
                    setMetadataDialog((prev) => ({
                      ...prev,
                      warehouseError: undefined,
                      form: { ...prev.form, pickupWarehouseId: Number(event.target.value) },
                    }))
                  }
                >
                  <MenuItem value="">
                    {t('supplyOrders.create.warehousePlaceholder')}
                  </MenuItem>
                  {mockWarehouses.map((warehouse) => (
                    <MenuItem key={warehouse.id} value={warehouse.id}>
                      {warehouse.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {metadataDialog.warehouseError && <Alert severity="warning">{metadataDialog.warehouseError}</Alert>}

              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(metadataDialog.form.paid)}
                    onChange={(event) =>
                      setMetadataDialog((prev) => ({
                        ...prev,
                        paymentError: undefined,
                        form: { ...prev.form, paid: event.target.checked },
                      }))
                    }
                  />
                }
                label={t('supplyOrders.metadata.paymentSwitch')}
              />

              <FormControl fullWidth disabled={!metadataDialog.form.paid} error={Boolean(metadataDialog.paymentError)}>
                <InputLabel id="payment-method-label">
                  {t('supplyOrders.metadata.paymentMethodLabel')}
                </InputLabel>
                <Select
                  labelId="payment-method-label"
                  label={t('supplyOrders.metadata.paymentMethodLabel')}
                  value={metadataDialog.form.paymentMethod ?? ''}
                  onChange={(event) =>
                    setMetadataDialog((prev) => ({
                      ...prev,
                      paymentError: undefined,
                      form: { ...prev.form, paymentMethod: event.target.value as PaymentMethod },
                    }))
                  }
                >
                  <MenuItem value="">{t('franchiseApplications.payment.methodPlaceholder')}</MenuItem>
                  {paymentMethods.map((method) => (
                    <MenuItem key={method} value={method}>
                      {t(`franchiseApplications.paymentMethods.${method}`)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {metadataDialog.paymentError && <Alert severity="warning">{metadataDialog.paymentError}</Alert>}

              <TextField
                label={t('supplyOrders.metadata.paymentRefLabel')}
                value={metadataDialog.form.paymentRef ?? ''}
                onChange={(event) =>
                  setMetadataDialog((prev) => ({
                    ...prev,
                    form: { ...prev.form, paymentRef: event.target.value },
                  }))
                }
                disabled={!metadataDialog.form.paid}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs}>{t('supplyOrders.metadata.cancel')}</Button>
          <Button variant="contained" onClick={handleMetadataSubmit}>
            {t('supplyOrders.metadata.submit')}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbarState.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={handleCloseSnackbar} sx={{ width: '100%' }}>
          {snackbarState.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SupplyOrdersPage;
