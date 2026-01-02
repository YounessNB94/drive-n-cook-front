import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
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
import {
  Report,
  ReportRequestPayload,
  ReportStatus,
  ReportType,
  mockReports,
} from '../../mocks/dashboardData';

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

const defaultForm: ReportRequestPayload = {
  type: 'SALES_STATS',
  from: '',
  to: '',
};

const ReportsPage = ({ onBack }: ReportsPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const [reports, setReports] = React.useState<Report[]>(mockReports);
  const [formValues, setFormValues] = React.useState<ReportRequestPayload>(defaultForm);
  const [formErrors, setFormErrors] = React.useState<FormErrors>({});
  const [snackbarState, setSnackbarState] = React.useState<SnackbarState>({ open: false, message: '' });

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

  const handleSubmit = (): void => {
    if (!validateForm()) {
      return;
    }
    const nextId = reports.reduce((maxId, report) => Math.max(maxId, report.id), 0) + 1;
    const newReport: Report = {
      id: nextId,
      type: formValues.type,
      from: formValues.from,
      to: formValues.to || formValues.from,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };
    setReports((prev) => [newReport, ...prev]);
    setFormValues(defaultForm);
    setSnackbarState({ open: true, message: t('reports.messages.created') });
  };

  const handleRefresh = (): void => {
    setSnackbarState({ open: true, message: t('reports.messages.refresh') });
  };

  const handleDownload = (report: Report): void => {
    if (report.status !== 'READY') {
      return;
    }
    setSnackbarState({ open: true, message: t('reports.messages.download') });
  };

  const handleRetry = (reportId: number): void => {
    setReports((prev) =>
      prev.map((report) =>
        report.id === reportId
          ? { ...report, status: 'PENDING', createdAt: new Date().toISOString(), readyAt: undefined }
          : report,
      ),
    );
    setSnackbarState({ open: true, message: t('reports.messages.created') });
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
    field: keyof ReportRequestPayload,
    value: string,
  ): void => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Grid container spacing={2} alignItems="center" mb={3}>
          <Grid item xs>
            <Typography variant="h4">{t('reports.title')}</Typography>
            <Typography variant="body1" color="text.secondary">
              {t('reports.subtitle')}
            </Typography>
          </Grid>
          <Grid item>
            <Button variant="text" color="secondary" onClick={onBack}>
              {t('reports.cta.back')}
            </Button>
          </Grid>
        </Grid>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
          <Button variant="contained" onClick={handleRefresh}>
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
              <Button variant="contained" onClick={handleSubmit}>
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
            {reports.length === 0 ? (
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
                                onClick={() => handleRetry(report.id)}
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
