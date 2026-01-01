import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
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
import {
  Appointment,
  AppointmentStatus,
  AppointmentType,
  mockAppointments,
  mockSupplyOrders,
  mockTrucks,
  mockWarehouses,
} from '../../mocks/dashboardData';

interface AppointmentsPageProps {
  onBack: () => void;
}

interface SnackbarState {
  open: boolean;
  message: string;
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

  const [appointments, setAppointments] = React.useState<Appointment[]>(() => [...mockAppointments]);
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [createForm, setCreateForm] = React.useState<CreateFormState>({ type: 'SUPPLY_PICKUP', datetime: defaultDatetime() });
  const [createErrors, setCreateErrors] = React.useState<CreateFormErrors>({});
  const [editDialog, setEditDialog] = React.useState<EditDialogState>({
    open: false,
    appointment: null,
    form: { datetime: defaultDatetime(), status: 'SCHEDULED' },
  });
  const [snackbarState, setSnackbarState] = React.useState<SnackbarState>({ open: false, message: '' });

  const warehouseMap = React.useMemo(() => {
    const map = new Map<number, string>();
    mockWarehouses.forEach((warehouse) => map.set(warehouse.id, warehouse.name));
    return map;
  }, []);

  const supplyOrderMap = React.useMemo(() => {
    const map = new Map<number, { code: string; warehouseId?: number }>();
    mockSupplyOrders.forEach((order) => map.set(order.id, { code: order.code, warehouseId: order.pickupWarehouseId }));
    return map;
  }, []);

  const truckMap = React.useMemo(() => {
    const map = new Map<number, string>();
    mockTrucks.forEach((truck) => map.set(truck.id, `${truck.name} (${truck.plateNumber})`));
    return map;
  }, []);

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

  const handleRefresh = (): void => {
    setAppointments([...mockAppointments]);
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

  const handleCreateSubmit = (): void => {
    if (!validateCreateForm()) {
      return;
    }

    const nextId = appointments.reduce((max, appointment) => Math.max(max, appointment.id), 0) + 1;
    const nowIso = new Date().toISOString();
    const warehouseName = createForm.warehouseId ? warehouseMap.get(createForm.warehouseId) : undefined;
    const supplyOrder = createForm.supplyOrderId ? supplyOrderMap.get(createForm.supplyOrderId) : undefined;
    const truckName = createForm.truckId ? truckMap.get(createForm.truckId) : undefined;

    const newAppointment: Appointment = {
      id: nextId,
      type: createForm.type,
      warehouseId: createForm.warehouseId!,
      warehouseName: warehouseName ?? '—',
      supplyOrderId: createForm.type === 'SUPPLY_PICKUP' ? createForm.supplyOrderId : undefined,
      supplyOrderCode: createForm.type === 'SUPPLY_PICKUP' ? supplyOrder?.code : undefined,
      truckId: createForm.type === 'TRUCK_PICKUP' ? createForm.truckId : undefined,
      truckName: createForm.type === 'TRUCK_PICKUP' ? truckName : undefined,
      datetime: isoFromLocalValue(createForm.datetime),
      status: 'SCHEDULED',
    };

    setAppointments((prev) => [newAppointment, ...prev]);
    setCreateForm({ type: 'SUPPLY_PICKUP', datetime: defaultDatetime() });
    setCreateErrors({});
    setCreateDialogOpen(false);
    setSnackbarState({ open: true, message: t('appointments.messages.created') });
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

  const handleEditSubmit = (): void => {
    if (!editDialog.appointment) {
      return;
    }

    if (!editDialog.form.datetime) {
      return;
    }

    setAppointments((prev) =>
      prev.map((appointment) =>
        appointment.id === editDialog.appointment!.id
          ? {
              ...appointment,
              datetime: isoFromLocalValue(editDialog.form.datetime),
              status: editDialog.form.status,
            }
          : appointment,
      ),
    );

    setEditDialog({ open: false, appointment: null, form: { datetime: defaultDatetime(), status: 'SCHEDULED' } });
    setSnackbarState({ open: true, message: t('appointments.messages.updated') });
  };

  const handleCloseDialogs = (): void => {
    setCreateDialogOpen(false);
    setCreateErrors({});
    setEditDialog({ open: false, appointment: null, form: { datetime: defaultDatetime(), status: 'SCHEDULED' } });
  };

  const handleCloseSnackbar = (): void => setSnackbarState({ open: false, message: '' });

  const renderLinkCell = (appointment: Appointment): string => {
    if (appointment.type === 'SUPPLY_PICKUP' && appointment.supplyOrderCode) {
      return appointment.supplyOrderCode;
    }
    if (appointment.type === 'TRUCK_PICKUP' && appointment.truckName) {
      return appointment.truckName;
    }
    return '—';
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Grid container spacing={3} mb={3} alignItems="center">
          <Grid item xs>
            <Typography variant="h4">{t('appointments.title')}</Typography>
            <Typography variant="body1" color="text.secondary">
              {t('appointments.subtitle')}
            </Typography>
          </Grid>
          <Grid item>
            <Button variant="text" color="secondary" onClick={onBack}>
              {t('appointments.cta.back')}
            </Button>
          </Grid>
        </Grid>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
          <Button variant="contained" onClick={() => setCreateDialogOpen(true)}>
            {t('appointments.cta.new')}
          </Button>
          <Button variant="outlined" onClick={handleRefresh}>
            {t('appointments.cta.refresh')}
          </Button>
        </Stack>

        <Card>
          <CardContent>
            {appointments.length === 0 ? (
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
                        <TableCell>{appointment.warehouseName}</TableCell>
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
              >
                <MenuItem value="">{t('appointments.create.warehousePlaceholder')}</MenuItem>
                {mockWarehouses.map((warehouse) => (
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
                  {mockSupplyOrders.map((order) => (
                    <MenuItem key={order.id} value={order.id}>
                      {order.code}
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
                >
                  <MenuItem value="">{t('appointments.create.truckPlaceholder')}</MenuItem>
                  {mockTrucks.map((truck) => (
                    <MenuItem key={truck.id} value={truck.id}>
                      {truck.name} ({truck.plateNumber})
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
          <Button variant="contained" onClick={handleCreateSubmit}>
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
          <Button variant="contained" onClick={handleEditSubmit}>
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
        <Alert severity="success" onClose={handleCloseSnackbar} sx={{ width: '100%' }}>
          {snackbarState.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AppointmentsPage;
