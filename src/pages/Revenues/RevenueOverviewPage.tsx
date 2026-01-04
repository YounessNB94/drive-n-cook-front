import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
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
import { revenuesApi } from '../../services/api';
import { RevenuePoint } from '../../types/api';
import PageHeader from '../../components/common/PageHeader';

type GranularityOption = 'day' | 'week' | 'month';

interface RevenueFilters {
  from: string;
  to: string;
  granularity: GranularityOption;
}

interface RevenueOverviewPageProps {
  onBack: () => void;
}

interface FilterErrors {
  range?: string;
  missing?: string;
}

interface SnackbarState {
  open: boolean;
  message: string;
}

const defaultFilters: RevenueFilters = {
  from: '',
  to: '',
  granularity: 'week',
};

const RevenueOverviewPage = ({ onBack }: RevenueOverviewPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const [draftFilters, setDraftFilters] = React.useState<RevenueFilters>(defaultFilters);
  const [appliedFilters, setAppliedFilters] = React.useState<RevenueFilters>(defaultFilters);
  const [filterErrors, setFilterErrors] = React.useState<FilterErrors>({});
  const [revenues, setRevenues] = React.useState<RevenuePoint[]>([]);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [fetchError, setFetchError] = React.useState<string | null>(null);
  const [reloadFlag, setReloadFlag] = React.useState(0);
  const [snackbarState, setSnackbarState] = React.useState<SnackbarState>({ open: false, message: '' });

  const validateFilters = (): boolean => {
    if (!draftFilters.from) {
      setFilterErrors({ missing: t('revenues.validation.missing') });
      return false;
    }
    if (draftFilters.to) {
      const fromDate = new Date(draftFilters.from);
      const toDate = new Date(draftFilters.to);
      if (fromDate > toDate) {
        setFilterErrors({ range: t('revenues.validation.range') });
        return false;
      }
    }
    setFilterErrors({});
    return true;
  };

  const handleApplyFilters = (): void => {
    if (!validateFilters()) {
      return;
    }
    setAppliedFilters(draftFilters);
  };

  const handleResetFilters = (): void => {
    setDraftFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
    setFilterErrors({});
  };

  const handleRefresh = (): void => {
    setReloadFlag((prev) => prev + 1);
    setSnackbarState({ open: true, message: t('revenues.messages.refresh') });
  };

  const handleCloseSnackbar = (): void => setSnackbarState({ open: false, message: '' });

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(value);
  };

  const formatPeriod = (point: RevenuePoint): string => {
    const start = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(point.periodStart));
    const end = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(point.periodEnd));
    if (start === end) {
      return start;
    }
    return `${start} → ${end}`;
  };

  const totals = React.useMemo(() => {
    return revenues.reduce(
      (acc, point) => {
        return {
          amount: acc.amount + point.amount,
          count: acc.count + 1,
        };
      },
      { amount: 0, count: 0 },
    );
  }, [revenues]);

  React.useEffect(() => {
    let active = true;

    const fetchRevenues = async (): Promise<void> => {
      setLoading(true);
      setFetchError(null);
      try {
        const params = {
          from: appliedFilters.from || undefined,
          to: appliedFilters.to || undefined,
          granularity: appliedFilters.granularity,
        };
        const data = await revenuesApi.list(params);
        if (!active) {
          return;
        }
        setRevenues(data);
      } catch (error) {
        if (!active) {
          return;
        }
        setFetchError(t('revenues.messages.error'));
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchRevenues();

    return () => {
      active = false;
    };
  }, [appliedFilters, reloadFlag, t]);

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('revenues.title')}
          backLabel={t('revenues.cta.back')}
          onBack={onBack}
        />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
          <Button variant="contained" onClick={handleRefresh}>
            {t('revenues.cta.refresh')}
          </Button>
        </Stack>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  type="date"
                  label={t('revenues.filters.from')}
                  value={draftFilters.from}
                  onChange={(event) => setDraftFilters((prev) => ({ ...prev, from: event.target.value }))}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  type="date"
                  label={t('revenues.filters.to')}
                  value={draftFilters.to}
                  onChange={(event) => setDraftFilters((prev) => ({ ...prev, to: event.target.value }))}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel id="granularity-label">{t('revenues.filters.granularity')}</InputLabel>
                  <Select
                    labelId="granularity-label"
                    label={t('revenues.filters.granularity')}
                    value={draftFilters.granularity}
                    onChange={(event: SelectChangeEvent<GranularityOption>) =>
                      setDraftFilters((prev) => ({ ...prev, granularity: event.target.value as GranularityOption }))
                    }
                  >
                    <MenuItem value="day">{t('revenues.filters.options.day')}</MenuItem>
                    <MenuItem value="week">{t('revenues.filters.options.week')}</MenuItem>
                    <MenuItem value="month">{t('revenues.filters.options.month')}</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Stack direction="row" spacing={1} sx={{ height: '100%' }}>
                  <Button variant="outlined" fullWidth onClick={handleResetFilters}>
                    {t('revenues.cta.reset')}
                  </Button>
                  <Button variant="contained" fullWidth onClick={handleApplyFilters}>
                    {t('revenues.cta.apply')}
                  </Button>
                </Stack>
              </Grid>
            </Grid>
            {(filterErrors.missing || filterErrors.range) && (
              <Box mt={2}>
                {filterErrors.missing && <Alert severity="warning">{filterErrors.missing}</Alert>}
                {filterErrors.range && <Alert severity="warning">{filterErrors.range}</Alert>}
              </Box>
            )}
          </CardContent>
        </Card>

        {fetchError && (
          <Box mb={3}>
            <Alert severity="error">{fetchError}</Alert>
          </Box>
        )}

        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Stack spacing={1}>
                  <Typography variant="overline" color="text.secondary">
                    {t('revenues.totals.title')}
                  </Typography>
                  <Typography variant="h5">{t('revenues.totals.amount', { amount: totals.amount.toLocaleString(locale, { minimumFractionDigits: 2 }) })}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('revenues.totals.points', { count: totals.count })}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Card>
          <CardContent>
            {loading ? (
              <Box display="flex" justifyContent="center" py={4}>
                <CircularProgress aria-label={t('revenues.messages.loading') as string} />
              </Box>
            ) : revenues.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t('revenues.messages.empty')}
              </Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('revenues.table.period')}</TableCell>
                      <TableCell>{t('revenues.table.amount')}</TableCell>
                      <TableCell>{t('revenues.table.granularity')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {revenues.map((point, index) => (
                      <TableRow key={`${point.periodStart}-${index}`} hover>
                        <TableCell>{formatPeriod(point)}</TableCell>
                        <TableCell>{formatCurrency(point.amount)}</TableCell>
                        <TableCell>{t(`revenues.filters.options.${appliedFilters.granularity}`)}</TableCell>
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

export default RevenueOverviewPage;
