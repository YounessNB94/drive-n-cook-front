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
import { MenuItem as MenuItemDto, Sale } from '../../types/api';
import { menuApi, salesApi } from '../../services/api';
import PageHeader from '../../components/common/PageHeader';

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

  const [menuItems, setMenuItems] = React.useState<MenuItemDto[]>([]);
  const [menuItemsLoading, setMenuItemsLoading] = React.useState(false);
  const [menuItemsError, setMenuItemsError] = React.useState<string | null>(null);
  const [sales, setSales] = React.useState<Sale[]>([]);
  const [salesLoading, setSalesLoading] = React.useState(true);
  const [salesError, setSalesError] = React.useState<string | null>(null);

  const menuMap = React.useMemo(() => {
    const map = new Map<number, MenuItemDto>();
    menuItems.forEach((item) => map.set(item.id, item));
    return map;
  }, [menuItems]);

  const fetchMenuItems = React.useCallback(async () => {
    setMenuItemsLoading(true);
    setMenuItemsError(null);
    try {
      const response = await menuApi.listItems();
      setMenuItems(response);
    } catch (error) {
      console.error(error);
      setMenuItems([]);
      setMenuItemsError(t('salesHistory.messages.menuItemsError'));
    } finally {
      setMenuItemsLoading(false);
    }
  }, [t]);

  const fetchSales = React.useCallback(
    async (filters: FiltersState, options: { showToast?: boolean } = {}) => {
      setSalesLoading(true);
      setSalesError(null);
      try {
        const params: { from?: string; to?: string; menuItemId?: number } = {};
        if (filters.from) {
          params.from = filters.from;
        }
        if (filters.to) {
          params.to = filters.to;
        }
        if (filters.menuItemId) {
          params.menuItemId = Number(filters.menuItemId);
        }
        const response = await salesApi.list(params);
        setSales(response);
        if (options.showToast) {
          setSnackbarState({ open: true, message: t('salesHistory.messages.refresh') });
        }
      } catch (error) {
        console.error(error);
        setSales([]);
        setSalesError(t('salesHistory.messages.fetchError'));
      } finally {
        setSalesLoading(false);
      }
    },
    [t],
  );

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
    setAppliedFilters({ ...draftFilters });
  };

  const handleResetFilters = (): void => {
    const resetFilters = { ...defaultFilters };
    setDraftFilters(resetFilters);
    setAppliedFilters(resetFilters);
    setFilterErrors({});
  };

  const handleRefresh = (): void => {
    void fetchSales(appliedFilters, { showToast: true });
  };

  const handleCloseSnackbar = (): void => setSnackbarState({ open: false, message: '' });

  React.useEffect(() => {
    void fetchMenuItems();
  }, [fetchMenuItems]);

  React.useEffect(() => {
    void fetchSales(appliedFilters);
  }, [appliedFilters, fetchSales]);

  const formatDateTime = (value: string): string => {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(amount);
  };

  const totals = React.useMemo(() => {
    return sales.reduce(
      (acc, sale) => {
        return {
          quantity: acc.quantity + sale.quantity,
          amount: acc.amount + sale.totalAmount,
        };
      },
      { quantity: 0, amount: 0 },
    );
  }, [sales]);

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
        <PageHeader
          title={t('salesHistory.title')}
          subtitle={t('salesHistory.subtitle')}
          backLabel={t('salesHistory.cta.back')}
          onBack={onBack}
        />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
          <Button variant="contained" onClick={handleRefresh}>
            {t('salesHistory.cta.refresh')}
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
                    disabled={menuItemsLoading}
                  >
                    <MenuItem value="">{t('salesHistory.filters.menuItemAll')}</MenuItem>
                    {menuItems.map((item) => (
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
            {menuItemsError && (
              <Box mt={2}>
                <Alert severity="error">{menuItemsError}</Alert>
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
            {salesError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {salesError}
              </Alert>
            )}
            {salesLoading ? (
              <Box display="flex" justifyContent="center" py={3}>
                <CircularProgress />
              </Box>
            ) : sales.length === 0 ? (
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
                    {sales.map((sale) => (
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
