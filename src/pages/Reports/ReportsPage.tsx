import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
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
import { Report, ReportRequest, ReportStatus, ReportType } from '../../types/api';
import { reportsApi } from '../../services/api';

interface ReportsPageProps {
  onBack: () => void;
}

interface FormErrors {
  type?: string;
  from?: string;
  range?: string;
}

interface SnackbarState {
  open: boolean;
  message: string;
}

const defaultForm: ReportRequest = {
  type: 'SALES_STATS',
  from: '',
  to: '',
};

const ReportsPage = ({ onBack }: ReportsPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const [reports, setReports] = React.useState<Report[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [actionInFlight, setActionInFlight] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [formValues, setFormValues] = React.useState<ReportRequest>(defaultForm);
  const [formErrors, setFormErrors] = React.useState<FormErrors>({});
  const [snackbarState, setSnackbarState] = React.useState<SnackbarState>({ open: false, message: '' });

  const loadReports = React.useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await reportsApi.list();
      setReports(data);
    } catch (error) {
      console.error('Failed to load reports', error);
      setErrorMessage(t('reports.messages.fetchError'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  React.useEffect(() => {
    loadReports();
  }, [loadReports]);

  const validateForm = (): boolean => {
    const errors: FormErrors = {};
    if (!formValues.type) {
      errors.type = t('reports.form.validation.typeRequired');
    }
    if (!formValues.from) {
      errors.from = t('reports.form.validation.fromRequired');
    }
    if (formValues.from && formValues.to) {
      const fromDate = new Date(formValues.from);
      const toDate = new Date(formValues.to);
      if (toDate < fromDate) {
        errors.range = t('reports.form.validation.range');
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (): Promise<void> => {
    if (!validateForm()) {
      return;
    }
    setActionInFlight(true);
    try {
      const payload: ReportRequest = {
        ...formValues,
        to: formValues.to || formValues.from,
      };
      const created = await reportsApi.request(payload);
      setReports((prev) => [created, ...prev]);
      setFormValues(defaultForm);
      setSnackbarState({ open: true, message: t('reports.messages.created') });
    } catch (error) {
      console.error('Failed to request report', error);
      setSnackbarState({ open: true, message: t('reports.messages.actionError') });
    } finally {
      setActionInFlight(false);
    }
  };

  const handleRefresh = async (): Promise<void> => {
    await loadReports();
    setSnackbarState({ open: true, message: t('reports.messages.refresh') });
  };

  const handleDownload = async (report: Report): Promise<void> => {
    if (report.status !== 'READY') {
      return;
    }
    try {
      await reportsApi.get(report.id);
      setSnackbarState({ open: true, message: t('reports.messages.download') });
    } catch (error) {
      console.error('Failed to download report', error);
      setSnackbarState({ open: true, message: t('reports.messages.actionError') });
    }
  };

  const handleRetry = async (report: Report): Promise<void> => {
    setActionInFlight(true);
    try {
      await reportsApi.request({ type: report.type, from: report.from, to: report.to });
      await loadReports();
      setSnackbarState({ open: true, message: t('reports.messages.retry') });
    } catch (error) {
      console.error('Failed to retry report', error);
      setSnackbarState({ open: true, message: t('reports.messages.actionError') });
    } finally {
      setActionInFlight(false);
    }
  };

  const handleCloseSnackbar = (): void => setSnackbarState({ open: false, message: '' });

  const formatPeriod = (report: Report): string => {
    const from = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(report.from));
    const to = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(report.to));
    if (from === to) {
      return from;
    }
    return `${from} → ${to}`;
  };

  const renderStatusChip = (status: ReportStatus): React.ReactElement => {
    let color: 'default' | 'success' | 'warning' | 'error' = 'default';
    if (status === 'READY') {
      color = 'success';
    } else if (status === 'PENDING') {
      color = 'warning';
    } else if (status === 'FAILED') {
      color = 'error';
    }
    return <Chip label={t(`reports.statuses.${status}`)} color={color} size="small" />;
  };

  const handleInputChange = (
    field: keyof ReportRequest,
    value: string,
  ): void => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('reports.title')}
          subtitle={t('reports.subtitle')}
          backLabel={t('reports.cta.back')}
          onBack={onBack}
        />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
          <Button variant="contained" onClick={handleRefresh} disabled={isLoading}>
            {t('reports.cta.refresh')}
          </Button>
        </Stack>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('reports.form.title')}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel id="report-type-label">{t('reports.form.typeLabel')}</InputLabel>
                  <Select
                    labelId="report-type-label"
                    label={t('reports.form.typeLabel')}
                    value={formValues.type}
                    onChange={(event: SelectChangeEvent<ReportType>) =>
                      handleInputChange('type', event.target.value)
                    }
                  >
                    <MenuItem value="SALES_STATS">{t('reports.types.SALES_STATS')}</MenuItem>
                    <MenuItem value="TOP_ITEMS">{t('reports.types.TOP_ITEMS')}</MenuItem>
                    <MenuItem value="REVENUE">{t('reports.types.REVENUE')}</MenuItem>
                  </Select>
                </FormControl>
                {formErrors.type && (
                  <Typography variant="caption" color="error">
                    {formErrors.type}
                  </Typography>
                )}
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  type="date"
                  label={t('reports.form.fromLabel')}
                  value={formValues.from}
                  onChange={(event) => handleInputChange('from', event.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
                {formErrors.from && (
                  <Typography variant="caption" color="error">
                    {formErrors.from}
                  </Typography>
                )}
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  type="date"
                  label={t('reports.form.toLabel')}
                  value={formValues.to}
                  onChange={(event) => handleInputChange('to', event.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              </Grid>
            </Grid>
            {formErrors.range && (
              <Box mt={2}>
                <Alert severity="warning">{formErrors.range}</Alert>
              </Box>
            )}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mt={3}>
              <Button variant="contained" onClick={handleSubmit} disabled={actionInFlight}>
                {t('reports.cta.generate')}
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('reports.table.title')}
            </Typography>
            {errorMessage && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {errorMessage}
              </Alert>
            )}
            {isLoading ? (
              <Stack alignItems="center" py={3}>
                <CircularProgress size={32} />
              </Stack>
            ) : reports.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t('reports.messages.empty')}
              </Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('reports.table.headers.id')}</TableCell>
                      <TableCell>{t('reports.table.headers.type')}</TableCell>
                      <TableCell>{t('reports.table.headers.period')}</TableCell>
                      <TableCell>{t('reports.table.headers.status')}</TableCell>
                      <TableCell>{t('reports.table.headers.createdAt')}</TableCell>
                      <TableCell>{t('reports.table.headers.actions')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reports.map((report) => (
                      <TableRow key={report.id} hover>
                        <TableCell>#{report.id}</TableCell>
                        <TableCell>{t(`reports.types.${report.type}`)}</TableCell>
                        <TableCell>{formatPeriod(report)}</TableCell>
                        <TableCell>{renderStatusChip(report.status)}</TableCell>
                        <TableCell>
                          {new Intl.DateTimeFormat(locale, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          }).format(new Date(report.createdAt))}
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => handleDownload(report)}
                              disabled={report.status !== 'READY'}
                            >
                              {t('reports.actions.download')}
                            </Button>
                            {report.status === 'FAILED' && (
                              <Button
                                variant="text"
                                size="small"
                                color="secondary"
                                onClick={() => handleRetry(report)}
                                disabled={actionInFlight}
                              >
                                {t('reports.actions.retry')}
                              </Button>
                            )}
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

      <Snackbar
        open={snackbarState.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="info" onClose={handleCloseSnackbar} sx={{ width: '100%' }}>
          {snackbarState.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ReportsPage;
