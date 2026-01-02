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
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  Incident,
  IncidentSeverity,
  IncidentStatus,
  Truck,
  TruckStatus,
  mockIncidentById,
  mockTrucks,
} from '../../mocks/dashboardData';

interface IncidentDetailPageProps {
  incidentId: number | null;
  onBack: () => void;
  onOpenTruck: () => void;
}

const severityColorMap: Record<IncidentSeverity, 'default' | 'info' | 'warning' | 'error'> = {
  LOW: 'info',
  MEDIUM: 'warning',
  HIGH: 'error',
};

const statusColorMap: Record<IncidentStatus, 'default' | 'warning' | 'success'> = {
  OPEN: 'default',
  IN_PROGRESS: 'warning',
  RESOLVED: 'success',
};

const truckStatusColorMap: Record<TruckStatus, 'default' | 'success' | 'warning' | 'error'> = {
  ASSIGNED: 'default',
  IN_SERVICE: 'success',
  IN_REPAIR: 'error',
};

const IncidentDetailPage = ({ incidentId, onBack, onOpenTruck }: IncidentDetailPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const incident: Incident | undefined = incidentId ? mockIncidentById[incidentId] : undefined;
  const relatedTruck: Truck | undefined = incident ? mockTrucks.find((truck) => truck.id === incident.truckId) : undefined;

  const [snackbar, setSnackbar] = React.useState<{ open: boolean; message: string }>({ open: false, message: '' });

  const formatDate = (value?: string, withTime = true): string => {
    if (!value) {
      return '—';
    }
    return new Intl.DateTimeFormat(locale, withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' }).format(
      new Date(value),
    );
  };

  const timelineEntries = React.useMemo(() => {
    if (!incident) {
      return [] as Array<{ key: string; label: string; date?: string }>;
    }
    const entries: Array<{ key: string; label: string; date?: string }> = [
      { key: 'created', label: t('incidentDetail.timeline.created'), date: incident.createdAt },
    ];

    if (incident.resolvedAt) {
      entries.push({ key: 'resolved', label: t('incidentDetail.timeline.resolved'), date: incident.resolvedAt });
    } else {
      entries.push({ key: 'pending', label: t('incidentDetail.timeline.pending'), date: incident.createdAt });
    }

    return entries;
  }, [incident, t]);

  const handleRefresh = (): void => {
    setSnackbar({ open: true, message: t('incidentDetail.messages.refresh') });
  };

  const handleSnackbarClose = (): void => {
    setSnackbar({ open: false, message: '' });
  };

  if (!incident) {
    return (
      <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="md">
          <Stack spacing={3}>
            <Typography variant="h4">{t('incidentDetail.title')}</Typography>
            <Alert severity="warning">{t('incidentDetail.messages.missing')}</Alert>
            <Stack direction="row" spacing={2}>
              <Button variant="contained" onClick={onBack}>
                {t('incidentDetail.cta.back')}
              </Button>
              <Button variant="outlined" onClick={handleRefresh}>
                {t('incidentDetail.cta.refresh')}
              </Button>
            </Stack>
          </Stack>
          <Snackbar open={snackbar.open} autoHideDuration={3500} onClose={handleSnackbarClose} message={snackbar.message} />
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Stack spacing={1} mb={4}>
          <Typography variant="h4">{t('incidentDetail.title')}</Typography>
          <Typography variant="body1" color="text.secondary">
            {t('incidentDetail.subtitle')}
          </Typography>
          <Stack direction="row" spacing={2} flexWrap="wrap" mt={2}>
            <Button variant="text" onClick={onBack}>
              {t('incidentDetail.cta.back')}
            </Button>
            <Button variant="outlined" color="secondary" onClick={handleRefresh}>
              {t('incidentDetail.cta.refresh')}
            </Button>
            <Button variant="contained" color="primary" onClick={onOpenTruck}>
              {t('incidentDetail.cta.openTruck')}
            </Button>
          </Stack>
        </Stack>

        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardHeader title={incident.description} subheader={t('incidentDetail.incident.description')} />
              <CardContent>
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Typography variant="body2" color="text.secondary">
                      {t('incidentDetail.incident.status')}
                    </Typography>
                    <Chip
                      label={t(`truck.statuses.incident.${incident.status}`)}
                      color={statusColorMap[incident.status]}
                      size="small"
                    />
                  </Stack>
                  {incident.severity && (
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Typography variant="body2" color="text.secondary">
                        {t('incidentDetail.incident.severity')}
                      </Typography>
                      <Chip
                        label={t(`truck.severity.${incident.severity}`)}
                        color={severityColorMap[incident.severity]}
                        size="small"
                      />
                    </Stack>
                  )}
                  <Stack direction="row" spacing={1}>
                    <Typography variant="body2" color="text.secondary">
                      {t('incidentDetail.incident.createdAt')}:
                    </Typography>
                    <Typography variant="body2">{formatDate(incident.createdAt)}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    <Typography variant="body2" color="text.secondary">
                      {t('incidentDetail.incident.resolvedAt')}:
                    </Typography>
                    <Typography variant="body2">{formatDate(incident.resolvedAt)}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    <Typography variant="body2" color="text.secondary">
                      {t('incidentDetail.incident.lastUpdate')}:
                    </Typography>
                    <Typography variant="body2">{formatDate(incident.resolvedAt ?? incident.createdAt)}</Typography>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardHeader title={t('incidentDetail.truck.title')} />
              <CardContent>
                {relatedTruck ? (
                  <Stack spacing={1.5}>
                    <Typography variant="h6">{relatedTruck.name}</Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2" color="text.secondary">
                        {t('incidentDetail.truck.plate')}
                      </Typography>
                      <Typography variant="body1">{relatedTruck.plateNumber}</Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2" color="text.secondary">
                        {t('incidentDetail.truck.status')}
                      </Typography>
                      <Chip
                        label={t(`truck.statuses.truck.${relatedTruck.status ?? 'ASSIGNED'}`)}
                        color={truckStatusColorMap[(relatedTruck.status ?? 'ASSIGNED') as TruckStatus]}
                        size="small"
                      />
                    </Stack>
                    <Stack spacing={0.5}>
                      <Typography variant="body2" color="text.secondary">
                        {t('incidentDetail.truck.warehouse')}
                      </Typography>
                      <Typography variant="body1">{relatedTruck.currentWarehouseName ?? '—'}</Typography>
                    </Stack>
                  </Stack>
                ) : (
                  <Alert severity="info">{t('incidentDetail.messages.missing')}</Alert>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardHeader title={t('incidentDetail.timeline.title')} />
              <CardContent>
                {timelineEntries.length === 0 ? (
                  <Alert severity="info">{t('incidentDetail.messages.missing')}</Alert>
                ) : (
                  <Stack spacing={2}>
                    {timelineEntries.map((entry) => (
                      <Box key={entry.key}>
                        <Typography variant="subtitle2">{entry.label}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(entry.date)}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <Snackbar open={snackbar.open} autoHideDuration={3500} onClose={handleSnackbarClose} message={snackbar.message} />
    </Box>
  );
};

export default IncidentDetailPage;
