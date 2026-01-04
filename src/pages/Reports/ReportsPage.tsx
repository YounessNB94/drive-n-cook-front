import React from 'react';
import { Alert, Box, Button, Card, CardContent, Container, FormControl, Grid, InputLabel, MenuItem, Select, SelectChangeEvent, Snackbar, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import PageHeader from '../../components/common/PageHeader';
import { ReportRequest, ReportType } from '../../types/api';
import { reportsApi } from '../../services/api';

interface ReportsPageProps {
  onBack: () => void;
}

interface FormErrors {
  type?: string;
  from?: string;
  to?: string;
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
  const { t } = useTranslation();

  const [actionInFlight, setActionInFlight] = React.useState(false);
  const [formValues, setFormValues] = React.useState<ReportRequest>(defaultForm);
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
    if (!formValues.to) {
      errors.to = t('reports.form.validation.toRequired');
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
      const { blob, fileName } = await reportsApi.requestMyReport(formValues);
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = fileName ?? `report-${formValues.type}-${formValues.from}-${formValues.to}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
      setFormValues(defaultForm);
      setSnackbarState({ open: true, message: t('reports.messages.download') });
    } catch (error) {
      console.error('Failed to request report', error);
      setSnackbarState({ open: true, message: t('reports.messages.actionError') });
    } finally {
      setActionInFlight(false);
    }
  };

  const handleCloseSnackbar = (): void => setSnackbarState({ open: false, message: '' });

  const handleInputChange = (field: keyof ReportRequest, value: string): void => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('reports.title')}
          backLabel={t('reports.cta.back')}
          onBack={onBack}
        />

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
                {formErrors.to && (
                  <Typography variant="caption" color="error">
                    {formErrors.to}
                  </Typography>
                )}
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
