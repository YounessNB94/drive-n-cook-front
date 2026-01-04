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
import PageHeader from '../../components/common/PageHeader';
import { franchiseApplicationsApi } from '../../services/api';
import {
  FranchiseApplication,
  FranchiseApplicationPatch,
  FranchiseApplicationRequest,
  PaymentMethod,
} from '../../types/api';

interface FranchiseApplicationsPageProps {
  onBack: () => void;
}

interface SnackbarState {
  open: boolean;
  message: string;
}

interface PaymentDialogState {
  open: boolean;
  application: FranchiseApplication | null;
  form: FranchiseApplicationPatch;
  error?: string;
}

const FranchiseApplicationsPage = ({ onBack }: FranchiseApplicationsPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const [applications, setApplications] = React.useState<FranchiseApplication[]>([]);
  const [isCreateDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [newApplication, setNewApplication] = React.useState<FranchiseApplicationRequest>({ note: '' });
  const [createError, setCreateError] = React.useState<string | null>(null);
  const [snackbarState, setSnackbarState] = React.useState<SnackbarState>({ open: false, message: '' });
  const [paymentDialog, setPaymentDialog] = React.useState<PaymentDialogState>({
    open: false,
    application: null,
    form: {},
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const formatDate = (isoDate: string): string => {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  };

  const loadApplications = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await franchiseApplicationsApi.list();
      setApplications(list);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : String(loadError));
      setApplications([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleOpenCreateDialog = (): void => {
    setCreateDialogOpen(true);
    setCreateError(null);
  };

  const handleCreateSubmit = async (): Promise<void> => {
    if (!newApplication.note.trim()) {
      setCreateError(t('franchiseApplications.create.validation.noteRequired'));
      return;
    }

    try {
      await franchiseApplicationsApi.create(newApplication);
      setNewApplication({ note: '' });
      setCreateDialogOpen(false);
      setSnackbarState({ open: true, message: t('franchiseApplications.messages.created') });
      await loadApplications();
    } catch (createErr) {
      setCreateError(createErr instanceof Error ? createErr.message : String(createErr));
    }
  };

  const handleRefresh = (): void => {
    loadApplications();
  };

  const openPaymentDialog = (application: FranchiseApplication): void => {
    setPaymentDialog({
      open: true,
      application,
      form: {
        paid: application.paid,
        paymentMethod: application.paymentMethod,
        paymentRef: application.paymentRef,
      },
    });
  };

  const handlePaymentFieldChange = <K extends keyof FranchiseApplicationPatch>(key: K, value: FranchiseApplicationPatch[K]): void => {
    setPaymentDialog((prev) => ({
      ...prev,
      form: {
        ...prev.form,
        [key]: value,
      },
      error: undefined,
    }));
  };

  const handlePaymentSubmit = async (): Promise<void> => {
    const { application, form } = paymentDialog;
    if (!application) {
      return;
    }

    const isPaid = Boolean(form.paid);
    if (isPaid && !form.paymentMethod) {
      setPaymentDialog((prev) => ({ ...prev, error: t('franchiseApplications.payment.validation.methodRequired') }));
      return;
    }

    try {
      await franchiseApplicationsApi.updatePayment(application.id, {
        paid: isPaid,
        paymentMethod: isPaid ? (form.paymentMethod as PaymentMethod) : undefined,
        paymentRef: isPaid ? form.paymentRef?.trim() || undefined : undefined,
      });
      setPaymentDialog({ open: false, application: null, form: {} });
      setSnackbarState({ open: true, message: t('franchiseApplications.messages.paymentUpdated') });
      await loadApplications();
    } catch (paymentErr) {
      setPaymentDialog((prev) => ({
        ...prev,
        error: paymentErr instanceof Error ? paymentErr.message : String(paymentErr),
      }));
    }
  };

  const closeDialogs = (): void => {
    setCreateDialogOpen(false);
    setPaymentDialog({ open: false, application: null, form: {} });
  };

  const closeSnackbar = (): void => {
    setSnackbarState({ open: false, message: '' });
  };

  const renderStatusChip = (status: string): React.ReactElement => {
    const colorMap: Record<string, 'default' | 'success' | 'error' | 'warning'> = {
      PENDING: 'warning',
      APPROVED: 'success',
      REJECTED: 'error',
    };
    return (
      <Chip
        label={t(`dashboard.statuses.${status}`)}
        color={colorMap[status] ?? 'default'}
        size="small"
      />
    );
  };

  const renderPaidChip = (paid: boolean): React.ReactElement => (
    <Chip
      label={paid ? t('franchiseApplications.badges.paid') : t('franchiseApplications.badges.unpaid')}
      color={paid ? 'success' : 'default'}
      size="small"
    />
  );

  const paymentMethodOptions: PaymentMethod[] = ['CASH', 'CARD', 'BANK_TRANSFER'];

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('franchiseApplications.title')}
          subtitle={t('franchiseApplications.subtitle')}
          backLabel={t('franchiseTerms.cta.dashboard')}
          onBack={onBack}
          actions={
            <Stack direction="row" spacing={1}>
              <Button variant="contained" color="primary" onClick={handleOpenCreateDialog}>
                {t('franchiseApplications.cta.new')}
              </Button>
              <Button variant="outlined" color="primary" onClick={handleRefresh}>
                {t('franchiseApplications.cta.refresh')}
              </Button>
            </Stack>
          }
        />

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <Card>
          <CardContent>
            {isLoading ? (
              <Stack direction="row" spacing={1} alignItems="center" py={3}>
                <CircularProgress size={20} />
                <Typography variant="body2" color="text.secondary">
                  {t('profile.loading')}
                </Typography>
              </Stack>
            ) : applications.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t('franchiseApplications.messages.empty')}
              </Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('franchiseApplications.table.headers.id')}</TableCell>
                      <TableCell>{t('franchiseApplications.table.headers.status')}</TableCell>
                      <TableCell>{t('franchiseApplications.table.headers.paid')}</TableCell>
                      <TableCell>{t('franchiseApplications.table.headers.paymentMethod')}</TableCell>
                      <TableCell>{t('franchiseApplications.table.headers.paymentRef')}</TableCell>
                      <TableCell>{t('franchiseApplications.table.headers.createdAt')}</TableCell>
                      <TableCell>{t('franchiseApplications.table.headers.updatedAt')}</TableCell>
                      <TableCell>{t('franchiseApplications.table.headers.actions')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {applications.map((application) => (
                      <TableRow key={application.id} hover>
                        <TableCell>#{application.id}</TableCell>
                        <TableCell>{renderStatusChip(application.status)}</TableCell>
                        <TableCell>{renderPaidChip(application.paid)}</TableCell>
                        <TableCell>
                          {application.paymentMethod
                            ? t(`franchiseApplications.paymentMethods.${application.paymentMethod}`)
                            : '—'}
                        </TableCell>
                        <TableCell>{application.paymentRef ?? '—'}</TableCell>
                        <TableCell>{formatDate(application.createdAt)}</TableCell>
                        <TableCell>{formatDate(application.updatedAt)}</TableCell>
                        <TableCell>
                          <Button size="small" variant="outlined" onClick={() => openPaymentDialog(application)}>
                            {t('franchiseApplications.cta.markPayment')}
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

      <Dialog open={isCreateDialogOpen} onClose={closeDialogs} fullWidth maxWidth="sm">
        <DialogTitle>{t('franchiseApplications.create.title')}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={4}
            label={t('franchiseApplications.create.noteLabel')}
            placeholder={t('franchiseApplications.create.notePlaceholder')}
            value={newApplication.note}
            onChange={(event) => {
              setNewApplication({ note: event.target.value });
              if (createError) {
                setCreateError(null);
              }
            }}
            margin="normal"
            error={Boolean(createError)}
            helperText={createError}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialogs}>{t('franchiseApplications.create.cancel')}</Button>
          <Button variant="contained" onClick={handleCreateSubmit}>
            {t('franchiseApplications.create.submit')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={paymentDialog.open} onClose={closeDialogs} fullWidth maxWidth="sm">
        <DialogTitle>{t('franchiseApplications.payment.title')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} py={1}>
            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(paymentDialog.form.paid)}
                  onChange={(event) => handlePaymentFieldChange('paid', event.target.checked)}
                />
              }
              label={t('franchiseApplications.payment.paidSwitch')}
            />
            <FormControl fullWidth disabled={!paymentDialog.form.paid} error={Boolean(paymentDialog.error)}>
              <InputLabel id="payment-method-label">
                {t('franchiseApplications.payment.methodLabel')}
              </InputLabel>
              <Select
                labelId="payment-method-label"
                value={paymentDialog.form.paymentMethod ?? ''}
                label={t('franchiseApplications.payment.methodLabel')}
                onChange={(event) =>
                  handlePaymentFieldChange('paymentMethod', event.target.value as PaymentMethod)
                }
              >
                <MenuItem value="">
                  {t('franchiseApplications.payment.methodPlaceholder')}
                </MenuItem>
                {paymentMethodOptions.map((method) => (
                  <MenuItem key={method} value={method}>
                    {t(`franchiseApplications.paymentMethods.${method}`)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label={t('franchiseApplications.payment.refLabel')}
              value={paymentDialog.form.paymentRef ?? ''}
              onChange={(event) => handlePaymentFieldChange('paymentRef', event.target.value)}
              disabled={!paymentDialog.form.paid}
            />
            <Typography variant="caption" color="text.secondary">
              {t('franchiseApplications.payment.helper')}
            </Typography>
            {paymentDialog.error && <Alert severity="warning">{paymentDialog.error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialogs}>{t('franchiseApplications.payment.cancel')}</Button>
          <Button variant="contained" onClick={handlePaymentSubmit}>
            {t('franchiseApplications.payment.submit')}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbarState.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={closeSnackbar} sx={{ width: '100%' }}>
          {snackbarState.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default FranchiseApplicationsPage;
