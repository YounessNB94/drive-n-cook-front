import React from 'react';
import {
  Alert,
  AlertColor,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormHelperText,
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
import PageHeader from '../../components/common/PageHeader';
import {
  InventoryItem,
  PaymentMethod,
  SupplyOrder,
  SupplyOrderItem,
  SupplyOrderStatus,
  SupplyOrderPatch,
  Warehouse,
  WarehouseAvailability,
} from '../../types/api';
import { supplyOrdersApi, warehousesApi } from '../../services/api';

interface SupplyOrdersPageProps {
  onBack: () => void;
}

type SupplyOrderWithMetadata = SupplyOrder & { code?: string; pickupWarehouseName?: string };

interface SnackbarState {
  open: boolean;
  message: string;
  severity?: AlertColor;
}

interface ItemsDialogState {
  open: boolean;
  order: SupplyOrderWithMetadata | null;
  loading: boolean;
  submitting: boolean;
  error?: string;
  addItem: {
    inventoryItemId?: number;
    quantity: number;
    error?: string;
  };
}

interface MetadataDialogState {
  open: boolean;
  order: SupplyOrderWithMetadata | null;
  submitting: boolean;
  paymentError?: string;
  warehouseError?: string;
  availabilityError?: string;
  availability: WarehouseAvailability[];
  availabilityLoading: boolean;
  form: {
    status?: SupplyOrderStatus;
    pickupWarehouseId?: number;
    paid?: boolean;
    paymentMethod?: PaymentMethod;
    paymentRef?: string;
  };
}

const initialItemsDialogState: ItemsDialogState = {
  open: false,
  order: null,
  loading: false,
  submitting: false,
  error: undefined,
  addItem: { quantity: 1 },
};

const initialMetadataDialogState: MetadataDialogState = {
  open: false,
  order: null,
  submitting: false,
  paymentError: undefined,
  warehouseError: undefined,
  availabilityError: undefined,
  availability: [],
  availabilityLoading: false,
  form: {},
};

const SupplyOrdersPage = ({ onBack }: SupplyOrdersPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const [orders, setOrders] = React.useState<SupplyOrderWithMetadata[]>([]);
  const [warehouses, setWarehouses] = React.useState<Warehouse[]>([]);
  const [inventoryCatalog, setInventoryCatalog] = React.useState<InventoryItem[]>([]);
  const [inventoryLoading, setInventoryLoading] = React.useState(false);
  const [inventoryError, setInventoryError] = React.useState<string | null>(null);
  const [orderItems, setOrderItems] = React.useState<Record<number, SupplyOrderItem[]>>({});
  const [loading, setLoading] = React.useState(true);
  const [dataError, setDataError] = React.useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [createSubmitting, setCreateSubmitting] = React.useState(false);
  const [itemsDialog, setItemsDialog] = React.useState<ItemsDialogState>(initialItemsDialogState);
  const [metadataDialog, setMetadataDialog] = React.useState<MetadataDialogState>(initialMetadataDialogState);
  const [snackbarState, setSnackbarState] = React.useState<SnackbarState>({ open: false, message: '' });
  const [itemUpdatingId, setItemUpdatingId] = React.useState<number | null>(null);

  const warehouseMap = React.useMemo(() => {
    const map = new Map<number, string>();
    warehouses.forEach((warehouse) => map.set(warehouse.id, warehouse.name));
    return map;
  }, [warehouses]);

  const statusOptions: SupplyOrderStatus[] = ['DRAFT', 'CONFIRMED', 'READY', 'COLLECTED'];
  const paymentMethods: PaymentMethod[] = ['CASH', 'CARD', 'BANK_TRANSFER'];

  const formatDate = (isoDate: string): string => {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate));
  };

  const getWarehouseName = (warehouseId?: number): string => {
    if (!warehouseId) {
      return '—';
    }
    return warehouseMap.get(warehouseId) ?? '—';
  };

  const loadInventoryCatalog = React.useCallback(
    async (warehouseList: Warehouse[]) => {
      if (warehouseList.length === 0) {
        setInventoryCatalog([]);
        return;
      }
      setInventoryLoading(true);
      setInventoryError(null);
      try {
        const responses = await Promise.all(
          warehouseList.map((warehouse) =>
            warehousesApi
              .inventory(warehouse.id)
              .catch((error) => {
                console.error(error);
                return [] as InventoryItem[];
              }),
          ),
        );
        const catalogMap = new Map<number, InventoryItem>();
        responses.forEach((items) => {
          items.forEach((item) => {
            if (!catalogMap.has(item.id)) {
              catalogMap.set(item.id, item);
            }
          });
        });
        setInventoryCatalog(Array.from(catalogMap.values()));
      } catch (error) {
        console.error(error);
        setInventoryCatalog([]);
        setInventoryError(t('supplyOrders.items.catalogError'));
      } finally {
        setInventoryLoading(false);
      }
    },
    [t],
  );

  const loadData = React.useCallback(async () => {
    setLoading(true);
    setDataError(null);
    try {
      const [ordersResponse, warehousesResponse] = await Promise.all([supplyOrdersApi.list(), warehousesApi.list()]);
      setOrders(ordersResponse);
      setWarehouses(warehousesResponse);
      setOrderItems({});
      void loadInventoryCatalog(warehousesResponse);
    } catch (error) {
      console.error(error);
      setOrders([]);
      setDataError(t('supplyOrders.messages.fetchError'));
    } finally {
      setLoading(false);
    }
  }, [loadInventoryCatalog, t]);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRefresh = (): void => {
    void loadData();
  };

  const fetchWarehouseAvailability = React.useCallback(
    async (orderId: number) => {
      setMetadataDialog((prev) => ({
        ...prev,
        availabilityLoading: true,
        availabilityError: undefined,
      }));
      try {
        const availability = await warehousesApi.availability(orderId);
        setMetadataDialog((prev) => ({
          ...prev,
          availabilityLoading: false,
          availability,
        }));
      } catch (error) {
        console.error(error);
        setMetadataDialog((prev) => ({
          ...prev,
          availabilityLoading: false,
          availability: [],
          availabilityError: t('supplyOrders.metadata.availability.fetchError'),
        }));
      }
    },
    [t],
  );

  const handleCreateSubmit = async (): Promise<void> => {
    setCreateSubmitting(true);
    try {
      const created = await supplyOrdersApi.create({});
      setOrders((prev) => [created, ...prev]);
      setCreateDialogOpen(false);
      setSnackbarState({ open: true, message: t('supplyOrders.create.success'), severity: 'success' });
      setTimeout(() => {
        handleOpenItemsDialog(created);
      }, 0);
    } catch (error) {
      console.error(error);
      setSnackbarState({ open: true, message: t('supplyOrders.messages.actionError'), severity: 'error' });
    } finally {
      setCreateSubmitting(false);
    }
  };

  const fetchOrderItems = async (order: SupplyOrderWithMetadata): Promise<void> => {
    setItemsDialog((prev) => ({ ...prev, loading: true, error: undefined }));
    try {
      const itemsResponse = await supplyOrdersApi.items(order.id);
      setOrderItems((prev) => ({ ...prev, [order.id]: itemsResponse }));
      setItemsDialog((prev) => ({ ...prev, loading: false }));
    } catch (error) {
      console.error(error);
      setItemsDialog((prev) => ({ ...prev, loading: false, error: t('supplyOrders.items.loadError') }));
    }
  };

  const handleOpenItemsDialog = (order: SupplyOrderWithMetadata): void => {
    setItemsDialog({
      ...initialItemsDialogState,
      open: true,
      order,
      loading: true,
    });
    void fetchOrderItems(order);
  };

  const handleAddItem = async (): Promise<void> => {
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
    setItemsDialog((prev) => ({ ...prev, submitting: true, addItem: { ...prev.addItem, error: undefined } }));
    try {
      const created = await supplyOrdersApi.addItem(itemsDialog.order.id, { inventoryItemId, quantity });
      setOrderItems((prev) => ({
        ...prev,
        [itemsDialog.order!.id]: [...(prev[itemsDialog.order!.id] ?? []), created],
      }));
      setItemsDialog((prev) => ({
        ...prev,
        submitting: false,
        addItem: { quantity: 1 },
      }));
      setSnackbarState({ open: true, message: t('supplyOrders.items.success'), severity: 'success' });
    } catch (error) {
      console.error(error);
      setItemsDialog((prev) => ({
        ...prev,
        submitting: false,
        addItem: { ...prev.addItem, error: t('supplyOrders.messages.actionError') },
      }));
    }
  };

  const handleItemQuantityChange = async (orderId: number, itemId: number, nextQuantity: number): Promise<void> => {
    if (Number.isNaN(nextQuantity) || nextQuantity <= 0) {
      return;
    }
    setItemUpdatingId(itemId);
    try {
      const updated = await supplyOrdersApi.updateItem(orderId, itemId, { quantity: nextQuantity });
      setOrderItems((prev) => ({
        ...prev,
        [orderId]: (prev[orderId] ?? []).map((item) => (item.id === itemId ? updated : item)),
      }));
    } catch (error) {
      console.error(error);
      setSnackbarState({ open: true, message: t('supplyOrders.messages.actionError'), severity: 'error' });
    } finally {
      setItemUpdatingId(null);
    }
  };

  const handleOpenMetadataDialog = (order: SupplyOrderWithMetadata): void => {
    setMetadataDialog({
      ...initialMetadataDialogState,
      open: true,
      order,
      availabilityLoading: true,
      form: {
        status: order.status,
        pickupWarehouseId: order.pickupWarehouseId,
        paid: order.paid,
        paymentMethod: order.paymentMethod,
        paymentRef: order.paymentRef,
      },
    });
    void fetchWarehouseAvailability(order.id);
  };

  const handleMetadataSubmit = async (): Promise<void> => {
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

    const payload: SupplyOrderPatch = {
      pickupWarehouseId: form.pickupWarehouseId,
      status: form.status,
      paid: Boolean(form.paid),
      paymentMethod: form.paid ? form.paymentMethod : undefined,
      paymentRef: form.paid ? form.paymentRef?.trim() || undefined : undefined,
    };

    setMetadataDialog((prev) => ({ ...prev, submitting: true }));
    try {
      const updated = await supplyOrdersApi.update(metadataDialog.order.id, payload);
      setOrders((prev) => prev.map((order) => (order.id === updated.id ? updated : order)));
      setItemsDialog((prev) => (prev.order?.id === updated.id ? { ...prev, order: updated } : prev));
      setMetadataDialog({ ...initialMetadataDialogState });
      setSnackbarState({ open: true, message: t('supplyOrders.metadata.success'), severity: 'success' });
    } catch (error) {
      console.error(error);
      setMetadataDialog((prev) => ({ ...prev, submitting: false }));
      setSnackbarState({ open: true, message: t('supplyOrders.messages.actionError'), severity: 'error' });
    }
  };

  const handleCloseDialogs = (): void => {
    setCreateDialogOpen(false);
    setItemsDialog({ ...initialItemsDialogState });
    setMetadataDialog({ ...initialMetadataDialogState });
  };

  const handleCloseSnackbar = (): void =>
    setSnackbarState((prev) => ({
      ...prev,
      open: false,
    }));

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

  const currentOrderItems = itemsDialog.order ? orderItems[itemsDialog.order.id] ?? [] : [];

  const currentInventoryOptions = React.useMemo(() => inventoryCatalog, [inventoryCatalog]);

  const inventoryLookup = React.useMemo(() => {
    const map = new Map<number, InventoryItem>();
    currentInventoryOptions.forEach((item: InventoryItem) => map.set(item.id, item));
    return map;
  }, [currentInventoryOptions]);

  const warehouseAvailabilityMap = React.useMemo(() => {
    const map = new Map<number, WarehouseAvailability>();
    metadataDialog.availability.forEach((item) => map.set(item.warehouseId, item));
    return map;
  }, [metadataDialog.availability]);

  const hasSufficientWarehouse = React.useMemo(
    () => metadataDialog.availability.some((item) => item.sufficient),
    [metadataDialog.availability],
  );

  const getWarehouseAvailabilityInfo = React.useCallback(
    (warehouseId: number) => {
      const info = warehouseAvailabilityMap.get(warehouseId);
      if (!info) {
        return {
          label: t('supplyOrders.metadata.availability.unavailable'),
          selectable: false,
          color: 'text.secondary' as const,
        };
      }
      if (info.sufficient) {
        return {
          label: t('supplyOrders.metadata.availability.sufficient'),
          selectable: true,
          color: 'success.main' as const,
        };
      }
      return {
        label: t('supplyOrders.metadata.availability.insufficient'),
        selectable: false,
        color: 'warning.main' as const,
      };
    },
    [t, warehouseAvailabilityMap],
  );

  const resolveInventoryInfo = React.useCallback(
    (item: SupplyOrderItem) => {
      const info = inventoryLookup.get(item.inventoryItemId);
      return {
        name: info?.name ?? t('supplyOrders.items.inventoryFallback', { id: item.inventoryItemId }),
        unit: info?.unit ?? '—',
      };
    },
    [inventoryLookup, t],
  );

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('supplyOrders.title')}
          subtitle={t('supplyOrders.subtitle')}
          backLabel={t('supplyOrders.cta.back')}
          onBack={onBack}
        />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
          <Button
            variant="contained"
            onClick={() => setCreateDialogOpen(true)}
            disabled={warehouses.length === 0}
          >
            {t('supplyOrders.cta.new')}
          </Button>
          <Button variant="outlined" onClick={handleRefresh} disabled={loading}>
            {t('supplyOrders.cta.refresh')}
          </Button>
        </Stack>

        <Card>
          <CardContent>
            {dataError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {dataError}
              </Alert>
            )}
            {loading ? (
              <Box display="flex" justifyContent="center" py={4}>
                <CircularProgress />
              </Box>
            ) : orders.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t('supplyOrders.messages.empty')}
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
                        <TableCell>{order.code ?? `#${order.id}`}</TableCell>
                        <TableCell>{renderStatusChip(order.status)}</TableCell>
                        <TableCell>{getWarehouseName(order.pickupWarehouseId)}</TableCell>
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
          <Typography variant="body2" color="text.secondary" py={1}>
            {t('supplyOrders.create.confirmationHelper')}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs} disabled={createSubmitting}>
            {t('supplyOrders.create.cancel')}
          </Button>
          <Button variant="contained" onClick={() => void handleCreateSubmit()} disabled={createSubmitting}>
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
          ) : itemsDialog.loading ? (
            <Box display="flex" justifyContent="center" py={3}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <Stack spacing={3} py={1}>
              {itemsDialog.error && <Alert severity="error">{itemsDialog.error}</Alert>}
              {!itemsDialog.order.pickupWarehouseId && (
                <Alert severity="info">{t('supplyOrders.items.noWarehouse')}</Alert>
              )}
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
                    {currentOrderItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3}>{t('supplyOrders.items.empty')}</TableCell>
                      </TableRow>
                    ) : (
                      currentOrderItems.map((item) => {
                        const info = resolveInventoryInfo(item);
                        return (
                          <TableRow key={item.id}>
                            <TableCell>{info.name}</TableCell>
                            <TableCell>{info.unit}</TableCell>
                            <TableCell>
                              <TextField
                                type="number"
                                size="small"
                                value={item.quantity}
                                onChange={(event) => {
                                  const { value } = event.target;
                                  if (value === '') {
                                    return;
                                  }
                                  const parsed = Number(value);
                                  if (Number.isNaN(parsed)) {
                                    return;
                                  }
                                  void handleItemQuantityChange(itemsDialog.order!.id, item.id, parsed);
                                }}
                                inputProps={{ min: 1 }}
                                disabled={itemUpdatingId === item.id}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })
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
                        addItem: {
                          ...prev.addItem,
                          inventoryItemId: event.target.value === '' ? undefined : Number(event.target.value),
                          error: undefined,
                        },
                      }))
                    }
                    disabled={
                      inventoryLoading || currentInventoryOptions.length === 0 || itemsDialog.submitting
                    }
                  >
                    <MenuItem value="">{t('supplyOrders.items.add.inventoryPlaceholder')}</MenuItem>
                    {currentInventoryOptions.map((option: InventoryItem) => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name} · {option.unit}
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
                  disabled={itemsDialog.submitting}
                />
                <Button
                  variant="contained"
                  onClick={() => void handleAddItem()}
                  disabled={itemsDialog.submitting || currentInventoryOptions.length === 0 || inventoryLoading}
                >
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
                  disabled={metadataDialog.submitting}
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
                      form: {
                        ...prev.form,
                        pickupWarehouseId: event.target.value === '' ? undefined : Number(event.target.value),
                      },
                    }))
                  }
                  disabled={metadataDialog.submitting || metadataDialog.availabilityLoading}
                >
                  <MenuItem value="">
                    {t('supplyOrders.create.warehousePlaceholder')}
                  </MenuItem>
                  {warehouses.map((warehouse) => {
                    const availabilityInfo = getWarehouseAvailabilityInfo(warehouse.id);
                    return (
                      <MenuItem
                        key={warehouse.id}
                        value={warehouse.id}
                        disabled={!availabilityInfo.selectable}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" width="100%">
                          <Typography variant="body2">{warehouse.name}</Typography>
                          <Typography variant="caption" color={availabilityInfo.color} sx={{ ml: 2 }}>
                            {availabilityInfo.label}
                          </Typography>
                        </Stack>
                      </MenuItem>
                    );
                  })}
                </Select>
                {!metadataDialog.availabilityLoading && (
                  <FormHelperText>{t('supplyOrders.metadata.availability.helper')}</FormHelperText>
                )}
              </FormControl>
              {metadataDialog.availabilityLoading && (
                <Stack direction="row" spacing={1} alignItems="center">
                  <CircularProgress size={16} />
                  <Typography variant="caption" color="text.secondary">
                    {t('supplyOrders.metadata.availability.loading')}
                  </Typography>
                </Stack>
              )}
              {metadataDialog.availabilityError && <Alert severity="error">{metadataDialog.availabilityError}</Alert>}
              {!metadataDialog.availabilityLoading && !metadataDialog.availabilityError && !hasSufficientWarehouse && (
                <Alert severity="warning">{t('supplyOrders.metadata.availability.none')}</Alert>
              )}
              {metadataDialog.warehouseError && <Alert severity="warning">{metadataDialog.warehouseError}</Alert>}

              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(metadataDialog.form.paid)}
                    onChange={(event) =>
                      setMetadataDialog((prev) => ({
                        ...prev,
                        paymentError: undefined,
                        form: {
                          ...prev.form,
                          paid: event.target.checked,
                          ...(event.target.checked
                            ? {}
                            : { paymentMethod: undefined, paymentRef: undefined }),
                        },
                      }))
                    }
                    disabled={metadataDialog.submitting}
                  />
                }
                label={t('supplyOrders.metadata.paymentSwitch')}
              />

              <FormControl
                fullWidth
                disabled={!metadataDialog.form.paid || metadataDialog.submitting}
                error={Boolean(metadataDialog.paymentError)}
              >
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
                disabled={!metadataDialog.form.paid || metadataDialog.submitting}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs} disabled={metadataDialog.submitting}>
            {t('supplyOrders.metadata.cancel')}
          </Button>
          <Button variant="contained" onClick={() => void handleMetadataSubmit()} disabled={metadataDialog.submitting}>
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
        <Alert severity={snackbarState.severity ?? 'success'} onClose={handleCloseSnackbar} sx={{ width: '100%' }}>
          {snackbarState.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SupplyOrdersPage;
