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
  Grid,
  MenuItem,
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
import {
  Incident,
  IncidentSeverity,
  IncidentStatus,
  MaintenanceRecord,
  Truck,
  TruckStatus,
  mockTruckIncidents,
  mockTruckMaintenanceRecords,
  mockTrucks,
} from '../../mocks/dashboardData';

interface TruckMaintenancePageProps {
  onBack: () => void;
  onOpenIncidentDetail: (incidentId: number) => void;
}

const severityOptions: IncidentSeverity[] = ['LOW', 'MEDIUM', 'HIGH'];

const severityColorMap: Record<IncidentSeverity, 'default' | 'info' | 'warning' | 'error'> = {
  LOW: 'info',
  MEDIUM: 'warning',
  HIGH: 'error',
};

const statusColorMap: Record<IncidentStatus, 'default' | 'warning' | 'success' | 'info'> = {
  OPEN: 'default',
  IN_PROGRESS: 'warning',
  RESOLVED: 'success',
};

const truckStatusColorMap: Record<TruckStatus, 'default' | 'success' | 'warning' | 'error'> = {
  ASSIGNED: 'default',
  IN_SERVICE: 'success',
  IN_REPAIR: 'error',
};

const TruckMaintenancePage = ({ onBack, onOpenIncidentDetail }: TruckMaintenancePageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('fr') ? 'fr-FR' : 'en-US';

  const assignedTruck: Truck | undefined = mockTrucks[0];
  const [incidents, setIncidents] = React.useState<Incident[]>(mockTruckIncidents);
  const [description, setDescription] = React.useState('');
  const [severity, setSeverity] = React.useState<IncidentSeverity | ''>('');
  const [descriptionError, setDescriptionError] = React.useState('');
  const [severityError, setSeverityError] = React.useState('');
  const [snackbar, setSnackbar] = React.useState<{ open: boolean; message: string }>({
    open: false,
    message: '',
  });

  const maintenanceRecords = React.useMemo(() => {
    if (!assignedTruck) {
      return [] as MaintenanceRecord[];
    }
    return [...mockTruckMaintenanceRecords]
      .filter((record) => record.truckId === assignedTruck.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [assignedTruck]);

  const formatDate = (value: string | undefined): string => {
    if (!value) {
      return '—';
    }
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  };

  const handleSnackbarClose = (): void => {
    setSnackbar({ open: false, message: '' });
  };

  const handleRefresh = (): void => {
    setSnackbar({ open: true, message: t('truck.messages.refresh') });
  };

  const handleIncidentSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = description.trim();
    let hasError = false;

    if (!trimmed) {
      setDescriptionError(t('truck.validation.description'));
      hasError = true;
    } else {
      setDescriptionError('');
    }

    if (!severity) {
      setSeverityError(t('truck.validation.severity'));
      hasError = true;
    } else {
      setSeverityError('');
    }

    if (hasError || !assignedTruck) {
      return;
    }

    const newIncident: Incident = {
      id: Date.now(),
      truckId: assignedTruck.id,
      description: trimmed,
      severity: severity as IncidentSeverity,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };

    setIncidents((prev) => [newIncident, ...prev]);
    setDescription('');
    setSeverity('');
    setSnackbar({ open: true, message: t('truck.messages.incidentCreated') });
  };

  if (!assignedTruck) {
    return (
      <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="lg">
          <Stack spacing={2}>
            <Typography variant="h4">{t('truck.title')}</Typography>
            <Alert severity="warning">{t('truck.truckInfo.warehouseUnknown')}</Alert>
            <Button variant="text" onClick={onBack}>
              {t('truck.cta.back')}
            </Button>
          </Stack>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Stack spacing={1} mb={4}>
          <Typography variant="h4">{t('truck.title')}</Typography>
          <Typography variant="body1" color="text.secondary">
            {t('truck.subtitle')}
          </Typography>
          <Stack direction="row" spacing={2} mt={2} flexWrap="wrap">
            <Button variant="text" onClick={onBack}>
              {t('truck.cta.back')}
            </Button>
            <Button variant="outlined" color="secondary" onClick={handleRefresh}>
              {t('truck.cta.refresh')}
            </Button>
          </Stack>
        </Stack>

        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardHeader title={t('truck.truckInfo.title')} subheader={t('truck.truckInfo.helper')} />
              <CardContent>
                <Stack spacing={1.5}>
                  <Typography variant="h6">{assignedTruck.name}</Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="body2" color="text.secondary">
                      {t('truck.truckInfo.plate')}
                    </Typography>
                    <Typography variant="body1">{assignedTruck.plateNumber}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="body2" color="text.secondary">
                      {t('truck.truckInfo.status')}
                    </Typography>
                    <Chip
                      label={t(`truck.statuses.truck.${assignedTruck.status ?? 'ASSIGNED'}`)}
                      color={truckStatusColorMap[(assignedTruck.status ?? 'ASSIGNED') as TruckStatus]}
                    />
                  </Stack>
                  <Stack spacing={0.5}>
                    <Typography variant="body2" color="text.secondary">
                      {t('truck.truckInfo.warehouse')}
                    </Typography>
                    <Typography variant="body1">
                      {assignedTruck.currentWarehouseName ?? t('truck.truckInfo.warehouseUnknown')}
                    </Typography>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={8}>
            <Card component="form" onSubmit={handleIncidentSubmit}>
              <CardHeader title={t('truck.incidents.formTitle')} subheader={t('truck.incidents.subtitle')} />
              <CardContent>
                <Stack spacing={2}>
                  <TextField
                    label={t('truck.incidents.descriptionLabel')}
                    placeholder={t('truck.incidents.descriptionPlaceholder')}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    error={Boolean(descriptionError)}
                    helperText={descriptionError || ' '}
                    fullWidth
                  />
                  <TextField
                    select
                    label={t('truck.incidents.severityLabel')}
                    value={severity}
                    onChange={(event) => setSeverity(event.target.value as IncidentSeverity)}
                    placeholder={t('truck.incidents.severityPlaceholder')}
                    error={Boolean(severityError)}
                    helperText={severityError || ' '}
                  >
                    <MenuItem value="" disabled>
                      {t('truck.incidents.severityPlaceholder')}
                    </MenuItem>
                    {severityOptions.map((option) => (
                      <MenuItem key={option} value={option}>
                        {t(`truck.severity.${option}`)}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Stack direction="row" spacing={2}>
                    <Button type="submit" variant="contained">
                      {t('truck.incidents.submit')}
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3} mb={3}>
          <Grid item xs={12}>
            <Card>
              <CardHeader title={t('truck.incidents.title')} />
              <CardContent>
                {incidents.length === 0 ? (
                  <Alert severity="info">{t('truck.incidents.table.empty')}</Alert>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('truck.incidents.table.headers.description')}</TableCell>
                        <TableCell>{t('truck.incidents.table.headers.severity')}</TableCell>
                        <TableCell>{t('truck.incidents.table.headers.status')}</TableCell>
                        <TableCell>{t('truck.incidents.table.headers.createdAt')}</TableCell>
                        <TableCell>{t('truck.incidents.table.headers.resolvedAt')}</TableCell>
                        <TableCell>{t('truck.incidents.table.headers.actions')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {incidents.map((incident) => (
                        <TableRow key={incident.id}>
                          <TableCell>{incident.description}</TableCell>
                          <TableCell>
                            {incident.severity ? (
                              <Chip
                                label={t(`truck.severity.${incident.severity}`)}
                                color={severityColorMap[incident.severity]}
                                size="small"
                              />
                            ) : (
                              '—'
                            )}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={t(`truck.statuses.incident.${incident.status}`)}
                              color={statusColorMap[incident.status]}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{formatDate(incident.createdAt)}</TableCell>
                          <TableCell>{incident.resolvedAt ? formatDate(incident.resolvedAt) : '—'}</TableCell>
                          <TableCell>
                            <Button
                              variant="text"
                              size="small"
                              onClick={() => onOpenIncidentDetail(incident.id)}
                            >
                              {t('truck.actions.viewDetail')}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardHeader title={t('truck.maintenance.title')} subheader={t('truck.maintenance.subtitle')} />
              <CardContent>
                {maintenanceRecords.length === 0 ? (
                  <Alert severity="info">{t('truck.maintenance.table.empty')}</Alert>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('truck.maintenance.table.headers.date')}</TableCell>
                        <TableCell>{t('truck.maintenance.table.headers.description')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {maintenanceRecords.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell>{formatDate(record.date)}</TableCell>
                          <TableCell>{record.description}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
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

export default TruckMaintenancePage;
