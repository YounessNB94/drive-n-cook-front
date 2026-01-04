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
  Container,
  Grid,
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
import { Incident, IncidentStatus, MaintenanceRecord, Truck, TruckStatus } from '../../types/api';
import { trucksApi } from '../../services/api';

interface TruckMaintenancePageProps {
  onBack: () => void;
  onOpenIncidentDetail?: (incident: Incident, truck?: Truck | null) => void;
}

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

  const [truck, setTruck] = React.useState<Truck | null>(null);
  const [incidents, setIncidents] = React.useState<Incident[]>([]);
  const [maintenanceRecords, setMaintenanceRecords] = React.useState<MaintenanceRecord[]>([]);
  const [description, setDescription] = React.useState('');
  const [descriptionError, setDescriptionError] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [formSubmitting, setFormSubmitting] = React.useState(false);
  const [pageError, setPageError] = React.useState('');
  const [snackbar, setSnackbar] = React.useState<{ open: boolean; message: string }>({ open: false, message: '' });

  const formatDate = (value?: string): string => {
    if (!value) {
      return '—';
    }
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  };

  const loadData = React.useCallback(
    async (mode: 'initial' | 'refresh' = 'initial'): Promise<boolean> => {
      if (mode === 'initial') {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }
      setPageError('');

      try {
        const assignedTruck = await trucksApi.getMine();
        setTruck(assignedTruck);

        if (assignedTruck?.id) {
          const [fetchedIncidents, fetchedRecords] = await Promise.all([
            trucksApi.listIncidents(assignedTruck.id),
            trucksApi.getMaintenanceRecords(assignedTruck.id),
          ]);

          const sortedIncidents = [...fetchedIncidents].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );
          const sortedRecords = [...fetchedRecords].sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          );

          setIncidents(sortedIncidents);
          setMaintenanceRecords(sortedRecords);
        } else {
          setIncidents([]);
          setMaintenanceRecords([]);
        }

        return true;
      } catch {
        setTruck(null);
        setIncidents([]);
        setMaintenanceRecords([]);
        setPageError(t('truck.messages.loadFailed'));
        return false;
      } finally {
        if (mode === 'initial') {
          setIsLoading(false);
        } else {
          setIsRefreshing(false);
        }
      }
    },
    [t],
  );

  React.useEffect(() => {
    void loadData('initial');
  }, [loadData]);

  const handleRefresh = (): void => {
    loadData('refresh').then((success) => {
      setSnackbar({ open: true, message: success ? t('truck.messages.refresh') : t('truck.messages.loadFailed') });
    });
  };

  const handleSnackbarClose = (): void => {
    setSnackbar({ open: false, message: '' });
  };

  const handleIncidentSubmit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const trimmed = description.trim();
    let hasError = false;

    if (!trimmed) {
      setDescriptionError(t('truck.validation.description'));
      hasError = true;
    } else {
      setDescriptionError('');
    }

    if (hasError || !truck) {
      return;
    }

    try {
      setFormSubmitting(true);
      const createdIncident = await trucksApi.createIncident(truck.id, {
        description: trimmed,
      });

      setIncidents((previous) => [createdIncident, ...previous]);
      setDescription('');
      setSnackbar({ open: true, message: t('truck.messages.incidentCreated') });
    } catch {
      setSnackbar({ open: true, message: t('truck.messages.incidentCreateFailed') });
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleIncidentDetail = (incident: Incident): void => {
    if (!onOpenIncidentDetail) {
      return;
    }
    onOpenIncidentDetail(incident, truck);
  };

  const canOpenDetail = Boolean(onOpenIncidentDetail);

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('truck.title')}
          subtitle={t('truck.subtitle')}
          backLabel={t('truck.cta.back')}
          onBack={onBack}
          actions={
            <Button
              variant="outlined"
              color="secondary"
              onClick={handleRefresh}
              disabled={isLoading || isRefreshing}
              startIcon={isRefreshing ? <CircularProgress color="inherit" size={16} /> : undefined}
            >
              {t('truck.cta.refresh')}
            </Button>
          }
        />

        {isLoading ? (
          <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }}>
            <CircularProgress />
          </Stack>
        ) : (
          <>
            {pageError && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {pageError}
              </Alert>
            )}

            {truck ? (
              <>
                <Grid container spacing={3} mb={3}>
                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardHeader title={t('truck.truckInfo.title')} subheader={t('truck.truckInfo.helper')} />
                      <CardContent>
                        <Stack spacing={1.5}>
                          <Typography variant="h6">{truck.name ?? truck.plateNumber}</Typography>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="body2" color="text.secondary">
                              {t('truck.truckInfo.plate')}
                            </Typography>
                            <Typography variant="body1">{truck.plateNumber}</Typography>
                          </Stack>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="body2" color="text.secondary">
                              {t('truck.truckInfo.status')}
                            </Typography>
                            <Chip
                              label={t(`truck.statuses.truck.${truck.status ?? 'ASSIGNED'}`)}
                              color={truckStatusColorMap[(truck.status ?? 'ASSIGNED') as TruckStatus]}
                            />
                          </Stack>
                          <Stack spacing={0.5}>
                            <Typography variant="body2" color="text.secondary">
                              {t('truck.truckInfo.warehouse')}
                            </Typography>
                            <Typography variant="body1">
                              {truck.currentWarehouseName ?? truck.currentWarehouseId ?? t('truck.truckInfo.warehouseUnknown')}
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
                            disabled={formSubmitting}
                          />
                          <Stack direction="row" spacing={2}>
                            <Button type="submit" variant="contained" disabled={formSubmitting}>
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
                                <TableCell>{t('truck.incidents.table.headers.status')}</TableCell>
                                <TableCell>{t('truck.incidents.table.headers.createdAt')}</TableCell>
                                {canOpenDetail && (
                                  <TableCell>{t('truck.incidents.table.headers.actions')}</TableCell>
                                )}
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {incidents.map((incident) => (
                                <TableRow key={incident.id}>
                                  <TableCell>{incident.description}</TableCell>
                                  <TableCell>
                                    <Chip
                                      label={t(`truck.statuses.incident.${incident.status}`)}
                                      color={statusColorMap[incident.status]}
                                      size="small"
                                    />
                                  </TableCell>
                                  <TableCell>{formatDate(incident.createdAt)}</TableCell>
                                  {canOpenDetail && (
                                    <TableCell>
                                      <Button
                                        variant="text"
                                        size="small"
                                        onClick={() => handleIncidentDetail(incident)}
                                      >
                                        {t('truck.actions.viewDetail')}
                                      </Button>
                                    </TableCell>
                                  )}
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
              </>
            ) : (
              <Stack spacing={2}>
                <Alert severity="warning">{t('truck.truckInfo.warehouseUnknown')}</Alert>
                <Button variant="text" onClick={onBack} sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}>
                  {t('truck.cta.back')}
                </Button>
              </Stack>
            )}
          </>
        )}

        <Snackbar open={snackbar.open} autoHideDuration={3500} onClose={handleSnackbarClose} message={snackbar.message} />
      </Container>
    </Box>
  );
};

export default TruckMaintenancePage;
