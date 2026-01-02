import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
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
import { MenuItem as DashboardMenuItem, Sale, mockMenuItems, mockSales } from '../../mocks/dashboardData';

interface SalesHistoryPageProps {
  onBack: () => void;
}

interface FiltersState {
  from: string;
  to: string;
  menuItemId: string;
}

interface FilterErrors {
  range?: string;
}

interface SnackbarState {
  open: boolean;
  message: string;
}

const defaultFilters: FiltersState = { from: '', to: '', menuItemId: '' };

const SalesHistoryPage = ({ onBack }: SalesHistoryPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const [draftFilters, setDraftFilters] = React.useState<FiltersState>(defaultFilters);
  const [appliedFilters, setAppliedFilters] = React.useState<FiltersState>(defaultFilters);
  const [filterErrors, setFilterErrors] = React.useState<FilterErrors>({});
  const [snackbarState, setSnackbarState] = React.useState<SnackbarState>({ open: false, message: '' });

  const menuMap = React.useMemo(() => {
    const map = new Map<number, DashboardMenuItem>();
    mockMenuItems.forEach((item) => map.set(item.id, item));
    return map;
  }, []);

  const validateFilters = (): boolean => {
    if (draftFilters.from && draftFilters.to) {
      const fromDate = new Date(draftFilters.from);
      const toDate = new Date(draftFilters.to);
      if (fromDate > toDate) {
        setFilterErrors({ range: t('salesHistory.validation.range') });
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
    setSnackbarState({ open: true, message: t('salesHistory.messages.refresh') });
  };

  const handleExport = (): void => {
    setSnackbarState({ open: true, message: t('salesHistory.messages.exportSuccess') });
  };

  const handleCloseSnackbar = (): void => setSnackbarState({ open: false, message: '' });

  const formatDateTime = (value: string): string => {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(amount);
  };

  const filteredSales = React.useMemo(() => {
    const fromDate = appliedFilters.from ? new Date(appliedFilters.from) : undefined;
    const toDate = appliedFilters.to ? new Date(`${appliedFilters.to}T23:59:59`) : undefined;
    const selectedMenuItemId = appliedFilters.menuItemId ? Number(appliedFilters.menuItemId) : undefined;

    return mockSales.filter((sale) => {
      const saleDate = new Date(sale.date);
      if (fromDate && saleDate < fromDate) {
        return false;
      }
      if (toDate && saleDate > toDate) {
        return false;
      }
      if (selectedMenuItemId && sale.menuItemId !== selectedMenuItemId) {
        return false;
      }
      return true;
    });
  }, [appliedFilters]);

  const totals = React.useMemo(() => {
    return filteredSales.reduce(
      (acc, sale) => {
        return {
          quantity: acc.quantity + sale.quantity,
          amount: acc.amount + sale.totalAmount,
        };
      },
      { quantity: 0, amount: 0 },
    );
  }, [filteredSales]);

  const renderMenuItemName = (sale: Sale): string => {
    if (!sale.menuItemId) {
      return '—';
    }
    const menuItem = menuMap.get(sale.menuItemId);
    return menuItem?.name ?? '—';
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Grid container spacing={2} alignItems="center" mb={3}>
          <Grid item xs>
            <Typography variant="h4">{t('salesHistory.title')}</Typography>
            <Typography variant="body1" color="text.secondary">
              {t('salesHistory.subtitle')}
            </Typography>
          </Grid>
          <Grid item>
            <Button variant="text" color="secondary" onClick={onBack}>
              {t('salesHistory.cta.back')}
            </Button>
          </Grid>
        </Grid>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
          <Button variant="contained" onClick={handleRefresh}>
            {t('salesHistory.cta.refresh')}
          </Button>
          <Button variant="outlined" onClick={handleExport}>
            {t('salesHistory.cta.export')}
          </Button>
        </Stack>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  type="date"
                  label={t('salesHistory.filters.from')}
                  value={draftFilters.from}
                  onChange={(event) => setDraftFilters((prev) => ({ ...prev, from: event.target.value }))}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  type="date"
                  label={t('salesHistory.filters.to')}
                  value={draftFilters.to}
                  onChange={(event) => setDraftFilters((prev) => ({ ...prev, to: event.target.value }))}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel id="menu-item-filter-label">{t('salesHistory.filters.menuItem')}</InputLabel>
                  <Select
                    labelId="menu-item-filter-label"
                    label={t('salesHistory.filters.menuItem')}
                    value={draftFilters.menuItemId}
                    onChange={(event: SelectChangeEvent<string>) =>
                      setDraftFilters((prev) => ({ ...prev, menuItemId: event.target.value }))
                    }
                  >
                    <MenuItem value="">{t('salesHistory.filters.menuItemAll')}</MenuItem>
                    {mockMenuItems.map((item) => (
                      <MenuItem key={item.id} value={item.id.toString()}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Stack direction="row" spacing={1} sx={{ height: '100%' }}>
                  <Button variant="outlined" fullWidth onClick={handleResetFilters}>
                    {t('salesHistory.cta.reset')}
                  </Button>
                  <Button variant="contained" fullWidth onClick={handleApplyFilters}>
                    {t('salesHistory.cta.apply')}
                  </Button>
                </Stack>
              </Grid>
            </Grid>
            {filterErrors.range && (
              <Box mt={2}>
                <Alert severity="warning">{filterErrors.range}</Alert>
              </Box>
            )}
          </CardContent>
        </Card>

        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Stack spacing={1}>
                  <Typography variant="overline" color="text.secondary">
                    {t('salesHistory.totals.title')}
                  </Typography>
                  <Typography variant="h5">
                    {t('salesHistory.totals.quantityLabel', { count: totals.quantity })}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {t('salesHistory.totals.amountLabel', {
                      amount: totals.amount.toLocaleString(locale, { minimumFractionDigits: 2 }),
                    })}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Card>
          <CardContent>
            {filteredSales.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t('salesHistory.messages.empty')}
              </Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('salesHistory.table.date')}</TableCell>
                      <TableCell>{t('salesHistory.table.item')}</TableCell>
                      <TableCell>{t('salesHistory.table.quantity')}</TableCell>
                      <TableCell>{t('salesHistory.table.total')}</TableCell>
                      <TableCell>{t('salesHistory.table.channel')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredSales.map((sale) => (
                      <TableRow key={sale.id} hover>
                        <TableCell>{formatDateTime(sale.date)}</TableCell>
                        <TableCell>{renderMenuItemName(sale)}</TableCell>
                        <TableCell>{sale.quantity}</TableCell>
                        <TableCell>{formatCurrency(sale.totalAmount)}</TableCell>
                        <TableCell>{t(`salesHistory.channels.${sale.channel}`)}</TableCell>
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

export default SalesHistoryPage;
