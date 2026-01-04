import React from 'react';
import {
  Alert,
  AlertColor,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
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
  Appointment,
  AppointmentPatch,
  AppointmentStatus,
  AppointmentType,
  SupplyOrder,
  Truck,
  Warehouse,
} from '../../types/api';
import { appointmentsApi, supplyOrdersApi, trucksApi, warehousesApi } from '../../services/api';

type SupplyOrderWithCode = SupplyOrder & { code?: string };

interface AppointmentsPageProps {
  onBack: () => void;
}

interface SnackbarState {
  open: boolean;
  message: string;
  severity?: AlertColor;
}

interface CreateFormState {
  type: AppointmentType;
  warehouseId?: number;
  supplyOrderId?: number;
  truckId?: number;
  datetime: string;
}

interface CreateFormErrors {
  type?: string;
  warehouseId?: string;
  supplyOrderId?: string;
  truckId?: string;
  datetime?: string;
}

interface EditDialogState {
  open: boolean;
  appointment: Appointment | null;
  form: {
    datetime: string;
    status: AppointmentStatus;
  };
}

const defaultDatetime = (): string => new Date().toISOString().slice(0, 16);

const AppointmentsPage = ({ onBack }: AppointmentsPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [warehouses, setWarehouses] = React.useState<Warehouse[]>([]);
  const [supplyOrders, setSupplyOrders] = React.useState<SupplyOrder[]>([]);
  const [trucks, setTrucks] = React.useState<Truck[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [dataError, setDataError] = React.useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [createForm, setCreateForm] = React.useState<CreateFormState>({ type: 'SUPPLY_PICKUP', datetime: defaultDatetime() });
  const [createErrors, setCreateErrors] = React.useState<CreateFormErrors>({});
  const [createSubmitting, setCreateSubmitting] = React.useState(false);
  const [editDialog, setEditDialog] = React.useState<EditDialogState>({
    open: false,
    appointment: null,
    form: { datetime: defaultDatetime(), status: 'SCHEDULED' },
  });
  const [editSubmitting, setEditSubmitting] = React.useState(false);
  const [snackbarState, setSnackbarState] = React.useState<SnackbarState>({ open: false, message: '' });

  const warehouseMap = React.useMemo(() => {
    const map = new Map<number, string>();
    warehouses.forEach((warehouse) => map.set(warehouse.id, warehouse.name));
    return map;
  }, [warehouses]);

  const supplyOrderMap = React.useMemo(() => {
    const map = new Map<number, SupplyOrderWithCode>();
    supplyOrders.forEach((order) => map.set(order.id, order as SupplyOrderWithCode));
    return map;
  }, [supplyOrders]);

  const truckMap = React.useMemo(() => {
    const map = new Map<number, Truck>();
    trucks.forEach((truck) => map.set(truck.id, truck));
    return map;
  }, [trucks]);

  const statusOptions: AppointmentStatus[] = ['SCHEDULED', 'COMPLETED', 'CANCELLED'];
  const typeOptions: AppointmentType[] = ['SUPPLY_PICKUP', 'TRUCK_PICKUP'];

  const formatDateTime = (isoDate: string): string => {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate));
  };

  const localValueFromIso = (isoDate: string): string => {
    if (!isoDate) {
      return defaultDatetime();
    }
    const date = new Date(isoDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const isoFromLocalValue = (value: string): string => new Date(value).toISOString();

  const loadData = React.useCallback(async () => {
    setLoading(true);
    setDataError(null);
    try {
      const [appointmentsResponse, warehousesResponse, supplyOrdersResponse] = await Promise.all([
        appointmentsApi.list(),
        warehousesApi.list(),
        supplyOrdersApi.list(),
      ]);
      setAppointments(appointmentsResponse);
      setWarehouses(warehousesResponse);
      setSupplyOrders(supplyOrdersResponse);
    } catch (error) {
      console.error(error);
      setAppointments([]);
      setDataError(t('appointments.messages.fetchError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  const fetchTruck = React.useCallback(async () => {
    try {
      const mine = await trucksApi.getMine();
      setTrucks(mine ? [mine] : []);
    } catch (error) {
      console.error(error);
      setTrucks([]);
    }
  }, []);

  React.useEffect(() => {
    void loadData();
    void fetchTruck();
  }, [loadData, fetchTruck]);

  const handleRefresh = (): void => {
    void loadData();
    void fetchTruck();
  };

  const validateCreateForm = (): boolean => {
    const errors: CreateFormErrors = {};
    if (!createForm.type) {
      errors.type = t('appointments.create.validation.typeRequired');
    }
    if (!createForm.warehouseId) {
      errors.warehouseId = t('appointments.create.validation.warehouseRequired');
    }
    if (!createForm.datetime) {
      errors.datetime = t('appointments.create.validation.datetimeRequired');
    }
    if (createForm.type === 'SUPPLY_PICKUP' && !createForm.supplyOrderId) {
      errors.supplyOrderId = t('appointments.create.validation.supplyOrderRequired');
    }
    if (createForm.type === 'TRUCK_PICKUP' && !createForm.truckId) {
      errors.truckId = t('appointments.create.validation.truckRequired');
    }
    setCreateErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateSubmit = async (): Promise<void> => {
    if (!validateCreateForm()) {
      return;
    }

    const payload = {
      type: createForm.type,
      warehouseId: createForm.warehouseId!,
      datetime: isoFromLocalValue(createForm.datetime),
      ...(createForm.type === 'SUPPLY_PICKUP' ? { supplyOrderId: createForm.supplyOrderId } : {}),
      ...(createForm.type === 'TRUCK_PICKUP' ? { truckId: createForm.truckId } : {}),
    };

    setCreateSubmitting(true);
    try {
      const created = await appointmentsApi.create(payload);
      setAppointments((prev) => [created, ...prev]);
      setCreateForm({ type: 'SUPPLY_PICKUP', datetime: defaultDatetime() });
      setCreateErrors({});
      setCreateDialogOpen(false);
      setSnackbarState({ open: true, message: t('appointments.messages.created'), severity: 'success' });
    } catch (error) {
      console.error(error);
      setSnackbarState({ open: true, message: t('appointments.messages.createError'), severity: 'error' });
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleOpenEditDialog = (appointment: Appointment): void => {
    setEditDialog({
      open: true,
      appointment,
      form: {
        datetime: localValueFromIso(appointment.datetime),
        status: appointment.status,
      },
    });
  };

  const handleEditSubmit = async (): Promise<void> => {
    if (!editDialog.appointment) {
      return;
    }

    if (!editDialog.form.datetime) {
      return;
    }

    setEditSubmitting(true);
    try {
      const payload: AppointmentPatch = {
        datetime: isoFromLocalValue(editDialog.form.datetime),
        status: editDialog.form.status,
      };
      const updated = await appointmentsApi.update(editDialog.appointment.id, payload);
      setAppointments((prev) => prev.map((appointment) => (appointment.id === updated.id ? updated : appointment)));
      setEditDialog({ open: false, appointment: null, form: { datetime: defaultDatetime(), status: 'SCHEDULED' } });
      setSnackbarState({ open: true, message: t('appointments.messages.updated'), severity: 'success' });
    } catch (error) {
      console.error(error);
      setSnackbarState({ open: true, message: t('appointments.messages.updateError'), severity: 'error' });
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleCloseDialogs = (): void => {
    setCreateDialogOpen(false);
    setCreateErrors({});
    setEditDialog({ open: false, appointment: null, form: { datetime: defaultDatetime(), status: 'SCHEDULED' } });
  };

  const handleCloseSnackbar = (): void => setSnackbarState((prev) => ({ ...prev, open: false }));

  const getWarehouseName = (warehouseId?: number): string => {
    if (!warehouseId) {
      return '—';
    }
    return warehouseMap.get(warehouseId) ?? '—';
  };

  const renderLinkCell = (appointment: Appointment): string => {
    if (appointment.type === 'SUPPLY_PICKUP' && appointment.supplyOrderId) {
      const order = supplyOrderMap.get(appointment.supplyOrderId);
      if (order) {
        return order.code ?? t('appointments.messages.supplyOrderFallback', { id: order.id });
      }
    }
    if (appointment.type === 'TRUCK_PICKUP' && appointment.truckId) {
      const truck = truckMap.get(appointment.truckId);
      if (truck?.plateNumber) {
        return truck.plateNumber;
      }
      return t('appointments.messages.truckFallback', { id: appointment.truckId });
    }
    return '—';
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('appointments.title')}
          subtitle={t('appointments.subtitle')}
          backLabel={t('appointments.cta.back')}
          onBack={onBack}
        />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
          <Button
            variant="contained"
            onClick={() => setCreateDialogOpen(true)}
            disabled={warehouses.length === 0}
          >
            {t('appointments.cta.new')}
          </Button>
          <Button variant="outlined" onClick={handleRefresh} disabled={loading}>
            {t('appointments.cta.refresh')}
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
            ) : appointments.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t('appointments.messages.empty')}
              </Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('appointments.table.headers.type')}</TableCell>
                      <TableCell>{t('appointments.table.headers.warehouse')}</TableCell>
                      <TableCell>{t('appointments.table.headers.link')}</TableCell>
                      <TableCell>{t('appointments.table.headers.datetime')}</TableCell>
                      <TableCell>{t('appointments.table.headers.status')}</TableCell>
                      <TableCell>{t('appointments.table.headers.actions')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {appointments.map((appointment) => (
                      <TableRow key={appointment.id} hover>
                        <TableCell>{t(`appointments.typeOptions.${appointment.type}`)}</TableCell>
                        <TableCell>{getWarehouseName(appointment.warehouseId)}</TableCell>
                        <TableCell>{renderLinkCell(appointment)}</TableCell>
                        <TableCell>{formatDateTime(appointment.datetime)}</TableCell>
                        <TableCell>{t(`appointments.statusOptions.${appointment.status}`)}</TableCell>
                        <TableCell>
                          <Button size="small" variant="outlined" onClick={() => handleOpenEditDialog(appointment)}>
                            {t('appointments.cta.edit')}
                          </Button>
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
        <DialogTitle>{t('appointments.create.title')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} py={1}>
            <FormControl fullWidth error={Boolean(createErrors.type)}>
              <InputLabel id="appointment-type-label">{t('appointments.create.typeLabel')}</InputLabel>
              <Select
                labelId="appointment-type-label"
                label={t('appointments.create.typeLabel')}
                value={createForm.type}
                onChange={(event) =>
                  setCreateForm((prev) => ({
                    ...prev,
                    type: event.target.value as AppointmentType,
                    supplyOrderId: undefined,
                    truckId: undefined,
                  }))
                }
              >
                {typeOptions.map((type) => (
                  <MenuItem key={type} value={type}>
                    {t(`appointments.typeOptions.${type}`)}
                  </MenuItem>
                ))}
              </Select>
              {createErrors.type && <Typography color="error" variant="caption">{createErrors.type}</Typography>}
            </FormControl>

            <FormControl fullWidth error={Boolean(createErrors.warehouseId)}>
              <InputLabel id="appointment-warehouse-label">{t('appointments.create.warehouseLabel')}</InputLabel>
              <Select
                labelId="appointment-warehouse-label"
                label={t('appointments.create.warehouseLabel')}
                value={createForm.warehouseId ?? ''}
                onChange={(event) =>
                  setCreateForm((prev) => ({ ...prev, warehouseId: Number(event.target.value) || undefined }))
                }
                disabled={warehouses.length === 0}
              >
                <MenuItem value="">{t('appointments.create.warehousePlaceholder')}</MenuItem>
                {warehouses.map((warehouse) => (
                  <MenuItem key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </MenuItem>
                ))}
              </Select>
              {createErrors.warehouseId && <Typography color="error" variant="caption">{createErrors.warehouseId}</Typography>}
            </FormControl>

            {createForm.type === 'SUPPLY_PICKUP' && (
              <FormControl fullWidth error={Boolean(createErrors.supplyOrderId)}>
                <InputLabel id="appointment-supply-order-label">
                  {t('appointments.create.supplyOrderLabel')}
                </InputLabel>
                <Select
                  labelId="appointment-supply-order-label"
                  label={t('appointments.create.supplyOrderLabel')}
                  value={createForm.supplyOrderId ?? ''}
                  onChange={(event) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      supplyOrderId: Number(event.target.value) || undefined,
                    }))
                  }
                >
                  <MenuItem value="">{t('appointments.create.supplyOrderPlaceholder')}</MenuItem>
                  {supplyOrders.map((order) => (
                    <MenuItem key={order.id} value={order.id}>
                      {(order as SupplyOrderWithCode).code ?? t('appointments.messages.supplyOrderFallback', { id: order.id })}
                    </MenuItem>
                  ))}
                </Select>
                {createErrors.supplyOrderId && (
                  <Typography color="error" variant="caption">{createErrors.supplyOrderId}</Typography>
                )}
              </FormControl>
            )}

            {createForm.type === 'TRUCK_PICKUP' && (
              <FormControl fullWidth error={Boolean(createErrors.truckId)}>
                <InputLabel id="appointment-truck-label">{t('appointments.create.truckLabel')}</InputLabel>
                <Select
                  labelId="appointment-truck-label"
                  label={t('appointments.create.truckLabel')}
                  value={createForm.truckId ?? ''}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, truckId: Number(event.target.value) || undefined }))
                  }
                  disabled={trucks.length === 0}
                >
                  <MenuItem value="">{t('appointments.create.truckPlaceholder')}</MenuItem>
                  {trucks.map((truck) => (
                    <MenuItem key={truck.id} value={truck.id}>
                      {truck.plateNumber}
                    </MenuItem>
                  ))}
                </Select>
                {createErrors.truckId && <Typography color="error" variant="caption">{createErrors.truckId}</Typography>}
              </FormControl>
            )}

            <TextField
              type="datetime-local"
              label={t('appointments.create.datetimeLabel')}
              value={createForm.datetime}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, datetime: event.target.value }))}
              error={Boolean(createErrors.datetime)}
              helperText={createErrors.datetime}
              InputLabelProps={{ shrink: true }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs}>{t('appointments.create.cancel')}</Button>
          <Button variant="contained" onClick={handleCreateSubmit} disabled={createSubmitting}>
            {t('appointments.create.submit')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={editDialog.open} onClose={handleCloseDialogs} fullWidth maxWidth="sm">
        <DialogTitle>{t('appointments.edit.title')}</DialogTitle>
        <DialogContent>
          {editDialog.appointment && (
            <Stack spacing={2} py={1}>
              <TextField
                type="datetime-local"
                label={t('appointments.edit.datetimeLabel')}
                value={editDialog.form.datetime}
                onChange={(event) =>
                  setEditDialog((prev) => ({
                    ...prev,
                    form: { ...prev.form, datetime: event.target.value },
                  }))
                }
                InputLabelProps={{ shrink: true }}
              />
              <FormControl fullWidth>
                <InputLabel id="appointment-status-label">{t('appointments.edit.statusLabel')}</InputLabel>
                <Select
                  labelId="appointment-status-label"
                  label={t('appointments.edit.statusLabel')}
                  value={editDialog.form.status}
                  onChange={(event) =>
                    setEditDialog((prev) => ({
                      ...prev,
                      form: { ...prev.form, status: event.target.value as AppointmentStatus },
                    }))
                  }
                >
                  {statusOptions.map((status) => (
                    <MenuItem key={status} value={status}>
                      {t(`appointments.statusOptions.${status}`)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs}>{t('appointments.edit.cancel')}</Button>
          <Button variant="contained" onClick={handleEditSubmit} disabled={editSubmitting}>
            {t('appointments.edit.submit')}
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

export default AppointmentsPage;
