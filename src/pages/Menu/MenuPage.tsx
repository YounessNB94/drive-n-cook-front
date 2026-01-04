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
  FormControlLabel,
  Grid,
  MenuItem,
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
import { menuApi, warehousesApi } from '../../services/api';
import { ApiError } from '../../services/httpClient';
import { Menu, MenuItem as MenuItemDTO } from '../../types/api';

interface MenuPageProps {
  onBack: () => void;
}

interface InventoryOption {
  id: number;
  name: string;
  unit: string;
}

interface ItemFormState {
  name: string;
  priceCash: string;
  pointsPrice: string;
  available: boolean;
  inventoryItemId: string;
}

interface FormErrors {
  name?: string;
  priceCash?: string;
  pointsPrice?: string;
  inventoryItemId?: string;
}

interface SnackbarState {
  open: boolean;
  message: string;
}

const defaultFormState: ItemFormState = {
  name: '',
  priceCash: '',
  pointsPrice: '',
  available: true,
  inventoryItemId: '',
};

const MenuPage = ({ onBack }: MenuPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const [menu, setMenu] = React.useState<Menu | null>(null);
  const [menuItems, setMenuItems] = React.useState<MenuItemDTO[]>([]);
  const [createForm, setCreateForm] = React.useState<ItemFormState>(defaultFormState);
  const [createErrors, setCreateErrors] = React.useState<FormErrors>({});
  const [editingItemId, setEditingItemId] = React.useState<number | null>(null);
  const [editForm, setEditForm] = React.useState<ItemFormState>(defaultFormState);
  const [editErrors, setEditErrors] = React.useState<FormErrors>({});
  const [snackbarState, setSnackbarState] = React.useState<SnackbarState>({ open: false, message: '' });
  const [pageError, setPageError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [isCreatingMenu, setIsCreatingMenu] = React.useState<boolean>(false);
  const [isSavingStatus, setIsSavingStatus] = React.useState<boolean>(false);
  const [isCreatingItem, setIsCreatingItem] = React.useState<boolean>(false);
  const [isSavingEdit, setIsSavingEdit] = React.useState<boolean>(false);
  const [rowActionItemId, setRowActionItemId] = React.useState<number | null>(null);
  const [inventoryOptions, setInventoryOptions] = React.useState<InventoryOption[]>([]);
  const [isLoadingInventoryOptions, setIsLoadingInventoryOptions] = React.useState<boolean>(false);
  const [inventoryOptionsError, setInventoryOptionsError] = React.useState<string | null>(null);

  const menuItemNames = React.useMemo(
    () => new Set(menuItems.map((item) => item.name.trim().toLowerCase())),
    [menuItems],
  );

  const formatDate = (isoDate?: string): string => {
    if (!isoDate) {
      return '—';
    }
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate));
  };

  const validateForm = (form: ItemFormState, options: { skipName?: boolean; requireInventory?: boolean } = {}): FormErrors => {
    const { skipName = false, requireInventory = false } = options;
    const errors: FormErrors = {};
    if (!skipName && !form.name.trim()) {
      errors.name = t('menu.validation.name');
    }
    const priceValue = Number(form.priceCash);
    if (Number.isNaN(priceValue) || priceValue <= 0) {
      errors.priceCash = t('menu.validation.price');
    }
    if (form.pointsPrice) {
      const pointsValue = Number(form.pointsPrice);
      if (Number.isNaN(pointsValue) || pointsValue <= 0) {
        errors.pointsPrice = t('menu.validation.points');
      }
    }
    if (requireInventory && !form.inventoryItemId) {
      errors.inventoryItemId = t('menu.validation.inventory');
    }
    return errors;
  };

  const fetchMenuData = React.useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setPageError(null);

    try {
      const currentMenu = await menuApi.getMenu();
      setMenu(currentMenu);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setMenu(null);
        setMenuItems([]);
        setIsLoading(false);
        return true;
      }
      setPageError(t('menu.messages.fetchError'));
      setIsLoading(false);
      return false;
    }

    try {
      const items = await menuApi.listItems();
      setMenuItems(items);
    } catch (error) {
      setMenuItems([]);
      setPageError(t('menu.messages.itemsFetchError'));
      setIsLoading(false);
      return false;
    }

    setIsLoading(false);
    return true;
  }, [t]);

  const loadInventoryOptions = React.useCallback(async (): Promise<boolean> => {
    setIsLoadingInventoryOptions(true);
    setInventoryOptionsError(null);
    try {
      const warehouses = await warehousesApi.list();
      if (warehouses.length === 0) {
        setInventoryOptions([]);
        setIsLoadingInventoryOptions(false);
        return true;
      }
      const inventories = await Promise.all(
        warehouses.map(async (warehouse) => {
          const items = await warehousesApi.inventory(warehouse.id);
          return items;
        }),
      );
      const deduped = new Map<string, InventoryOption>();
      inventories.flat().forEach((item) => {
        const key = item.name.trim().toLowerCase();
        if (!deduped.has(key)) {
          deduped.set(key, { id: item.id, name: item.name, unit: item.unit });
        }
      });
      const sorted = Array.from(deduped.values()).sort((a, b) =>
        a.name.localeCompare(b.name, locale, { sensitivity: 'base' }),
      );
      setInventoryOptions(sorted);
      setIsLoadingInventoryOptions(false);
      return true;
    } catch (error) {
      setInventoryOptions([]);
      setInventoryOptionsError(t('menu.messages.inventoryFetchError'));
      setIsLoadingInventoryOptions(false);
      return false;
    }
  }, [locale, t]);

  React.useEffect(() => {
    void fetchMenuData();
    void loadInventoryOptions();
  }, [fetchMenuData, loadInventoryOptions]);

  const handleCreateMenu = async (): Promise<void> => {
    setIsCreatingMenu(true);
    try {
      const createdMenu = await menuApi.createMenu();
      setMenu(createdMenu);
      setMenuItems([]);
      setSnackbarState({ open: true, message: t('menu.messages.menuCreated') });
    } catch (error) {
      setSnackbarState({ open: true, message: t('menu.messages.menuCreateError') });
    } finally {
      setIsCreatingMenu(false);
    }
  };

  const handleToggleStatus = async (): Promise<void> => {
    if (!menu) {
      return;
    }
    setIsSavingStatus(true);
    const nextStatus = menu.status === 'DRAFT' ? 'PUBLISHED' : 'DRAFT';
    try {
      const updatedMenu = await menuApi.updateMenu({ status: nextStatus });
      setMenu(updatedMenu);
      setSnackbarState({ open: true, message: t('menu.messages.statusUpdated') });
    } catch (error) {
      setSnackbarState({ open: true, message: t('menu.messages.statusUpdateError') });
    } finally {
      setIsSavingStatus(false);
    }
  };

  const handleRefresh = async (): Promise<void> => {
    const [menuSuccess] = await Promise.all([fetchMenuData(), loadInventoryOptions()]);
    if (menuSuccess) {
      setSnackbarState({ open: true, message: t('menu.messages.itemsRefreshed') });
    }
  };

  const handleCloseSnackbar = (): void => setSnackbarState({ open: false, message: '' });

  const handleInventoryChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void => {
    const value = event.target.value;
    const selectedOption = inventoryOptions.find((option) => option.id === Number(value));
    setCreateForm((prev) => ({
      ...prev,
      inventoryItemId: value,
      name: selectedOption?.name ?? '',
    }));
    setCreateErrors((prev) => ({ ...prev, inventoryItemId: undefined, name: undefined }));
  };

  const handleCreateItem = async (): Promise<void> => {
    if (!menu) {
      setSnackbarState({ open: true, message: t('menu.messages.menuMissing') });
      return;
    }
    const errors = validateForm(createForm, { skipName: true, requireInventory: true });
    setCreateErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    const selectedInventory = inventoryOptions.find(
      (option) => option.id === Number(createForm.inventoryItemId),
    );
    if (!selectedInventory) {
      setCreateErrors((prev) => ({
        ...prev,
        inventoryItemId: t('menu.validation.inventory'),
      }));
      return;
    }
    setIsCreatingItem(true);
    try {
      const payload = {
        name: selectedInventory.name.trim(),
        priceCash: Number(createForm.priceCash),
        pointsPrice: createForm.pointsPrice ? Number(createForm.pointsPrice) : undefined,
        available: createForm.available,
      };
      const createdItem = await menuApi.createItem(payload);
      setMenuItems((prev) => [createdItem, ...prev]);
      setCreateForm(defaultFormState);
      setCreateErrors({});
      setSnackbarState({ open: true, message: t('menu.messages.itemCreated') });
    } catch (error) {
      setSnackbarState({ open: true, message: t('menu.messages.itemCreateError') });
    } finally {
      setIsCreatingItem(false);
    }
  };

  const handleStartEdit = (item: MenuItemDTO): void => {
    setEditingItemId(item.id);
    setEditForm({
      name: item.name,
      priceCash: item.priceCash.toString(),
      pointsPrice: item.pointsPrice ? item.pointsPrice.toString() : '',
      available: item.available,
      inventoryItemId: '',
    });
    setEditErrors({});
  };

  const handleCancelEdit = (): void => {
    setEditingItemId(null);
    setEditForm(defaultFormState);
    setEditErrors({});
  };

  const handleSaveEdit = async (): Promise<void> => {
    if (!editingItemId) {
      return;
    }
    const errors = validateForm(editForm);
    setEditErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    setIsSavingEdit(true);
    try {
      const payload = {
        name: editForm.name.trim(),
        priceCash: Number(editForm.priceCash),
        pointsPrice: editForm.pointsPrice ? Number(editForm.pointsPrice) : undefined,
        available: editForm.available,
      };
      const updatedItem = await menuApi.updateItem(editingItemId, payload);
      setMenuItems((prev) => prev.map((item) => (item.id === editingItemId ? updatedItem : item)));
      setEditingItemId(null);
      setEditForm(defaultFormState);
      setEditErrors({});
      setSnackbarState({ open: true, message: t('menu.messages.itemUpdated') });
    } catch (error) {
      setSnackbarState({ open: true, message: t('menu.messages.itemUpdateError') });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDeleteItem = async (itemId: number): Promise<void> => {
    setRowActionItemId(itemId);
    try {
      await menuApi.deleteItem(itemId);
      setMenuItems((prev) => prev.filter((item) => item.id !== itemId));
      if (editingItemId === itemId) {
        handleCancelEdit();
      }
      setSnackbarState({ open: true, message: t('menu.messages.itemDeleted') });
    } catch (error) {
      setSnackbarState({ open: true, message: t('menu.messages.itemDeleteError') });
    } finally {
      setRowActionItemId((current) => (current === itemId ? null : current));
    }
  };

  const handleToggleAvailability = async (itemId: number): Promise<void> => {
    const item = menuItems.find((entry) => entry.id === itemId);
    if (!item) {
      return;
    }
    setRowActionItemId(itemId);
    try {
      const updatedItem = await menuApi.updateItem(itemId, { available: !item.available });
      setMenuItems((prev) => prev.map((entry) => (entry.id === itemId ? updatedItem : entry)));
      setSnackbarState({ open: true, message: t('menu.messages.availabilityUpdated') });
    } catch (error) {
      setSnackbarState({ open: true, message: t('menu.messages.availabilityUpdateError') });
    } finally {
      setRowActionItemId((current) => (current === itemId ? null : current));
    }
  };

  const availabilityChip = (available: boolean): React.ReactElement => {
    return (
      <Chip
        label={available ? t('menu.chips.available') : t('menu.chips.unavailable')}
        color={available ? 'success' : 'default'}
        size="small"
      />
    );
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('menu.title')}
          subtitle={t('menu.subtitle')}
          backLabel={t('menu.cta.back')}
          onBack={onBack}
        />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
          <Button variant="contained" onClick={() => void handleRefresh()} disabled={isLoading}>
            {t('menu.cta.refresh')}
          </Button>
          {!menu && (
            <Button variant="outlined" onClick={() => void handleCreateMenu()} disabled={isCreatingMenu}>
              {t('menu.cta.createMenu')}
            </Button>
          )}
          {menu && (
            <Button
              variant="outlined"
              onClick={() => void handleToggleStatus()}
              disabled={isSavingStatus}
            >
              {menu.status === 'DRAFT' ? t('menu.cta.publish') : t('menu.cta.unpublish')}
            </Button>
          )}
        </Stack>

        {pageError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {pageError}
          </Alert>
        )}

        {isLoading && (
          <Stack alignItems="center" justifyContent="center" py={4}>
            <CircularProgress size={32} />
          </Stack>
        )}

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('menu.summary.title')}
            </Typography>
            {!menu ? (
              <Alert severity="info">{t('menu.messages.menuMissing')}</Alert>
            ) : (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                <Stack spacing={0.5} flexGrow={1}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="subtitle1">{t('menu.summary.statusLabel')}</Typography>
                    <Chip
                      label={t(`menu.statuses.${menu.status}`)}
                      color={menu.status === 'PUBLISHED' ? 'success' : 'warning'}
                      size="small"
                    />
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    {t('menu.summary.updatedAt', { date: formatDate(menu.updatedAt) })}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t('menu.summary.helper')}
                  </Typography>
                </Stack>
                <Button variant="text" onClick={handleToggleStatus} disabled={!menu}>
                  {menu.status === 'DRAFT' ? t('menu.cta.publish') : t('menu.cta.unpublish')}
                </Button>
              </Stack>
            )}
          </CardContent>
        </Card>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('menu.create.title')}
            </Typography>
            {!menu ? (
              <Alert severity="info">{t('menu.messages.menuMissing')}</Alert>
            ) : (
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    select
                    label={t('menu.create.inventoryLabel')}
                    value={createForm.inventoryItemId}
                    onChange={handleInventoryChange}
                    fullWidth
                    SelectProps={{ displayEmpty: true }}
                    disabled={isLoadingInventoryOptions || inventoryOptions.length === 0}
                  >
                    <MenuItem value="" disabled>
                      {isLoadingInventoryOptions
                        ? t('menu.create.inventoryLoading')
                        : inventoryOptions.length === 0
                          ? inventoryOptionsError ?? t('menu.create.inventoryEmpty')
                          : t('menu.create.inventoryPlaceholder')}
                    </MenuItem>
                    {inventoryOptions.map((option) => {
                      const optionKey = option.name.trim().toLowerCase();
                      const alreadyInMenu = menuItemNames.has(optionKey);
                      return (
                        <MenuItem
                          key={option.id}
                          value={String(option.id)}
                          disabled={alreadyInMenu}
                          sx={alreadyInMenu ? { opacity: 0.6 } : undefined}
                        >
                          {option.name}
                          {alreadyInMenu ? ` • ${t('menu.create.alreadyInMenu')}` : ''}
                        </MenuItem>
                      );
                    })}
                  </TextField>
                  {createErrors.inventoryItemId && (
                    <Typography variant="caption" color="error">
                      {createErrors.inventoryItemId}
                    </Typography>
                  )}
                  {inventoryOptionsError && !createErrors.inventoryItemId && (
                    <Typography variant="caption" color="error">
                      {inventoryOptionsError}
                    </Typography>
                  )}
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    type="number"
                    label={t('menu.create.priceLabel')}
                    value={createForm.priceCash}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, priceCash: event.target.value }))}
                    fullWidth
                  />
                  {createErrors.priceCash && (
                    <Typography variant="caption" color="error">
                      {createErrors.priceCash}
                    </Typography>
                  )}
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    type="number"
                    label={t('menu.create.pointsLabel')}
                    value={createForm.pointsPrice}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, pointsPrice: event.target.value }))}
                    fullWidth
                  />
                  {createErrors.pointsPrice && (
                    <Typography variant="caption" color="error">
                      {createErrors.pointsPrice}
                    </Typography>
                  )}
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={createForm.available}
                        onChange={(event) =>
                          setCreateForm((prev) => ({ ...prev, available: event.target.checked }))
                        }
                      />
                    }
                    label={t('menu.create.availableLabel')}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <Button
                      variant="contained"
                      onClick={() => void handleCreateItem()}
                      disabled={isCreatingItem || !createForm.inventoryItemId}
                    >
                      {t('menu.create.submit')}
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            )}
          </CardContent>
        </Card>

        {editingItemId && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('menu.edit.title')}
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    label={t('menu.create.nameLabel')}
                    value={editForm.name}
                    onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))}
                    fullWidth
                  />
                  {editErrors.name && (
                    <Typography variant="caption" color="error">
                      {editErrors.name}
                    </Typography>
                  )}
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    type="number"
                    label={t('menu.create.priceLabel')}
                    value={editForm.priceCash}
                    onChange={(event) => setEditForm((prev) => ({ ...prev, priceCash: event.target.value }))}
                    fullWidth
                  />
                  {editErrors.priceCash && (
                    <Typography variant="caption" color="error">
                      {editErrors.priceCash}
                    </Typography>
                  )}
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    type="number"
                    label={t('menu.create.pointsLabel')}
                    value={editForm.pointsPrice}
                    onChange={(event) => setEditForm((prev) => ({ ...prev, pointsPrice: event.target.value }))}
                    fullWidth
                  />
                  {editErrors.pointsPrice && (
                    <Typography variant="caption" color="error">
                      {editErrors.pointsPrice}
                    </Typography>
                  )}
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={editForm.available}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, available: event.target.checked }))
                        }
                      />
                    }
                    label={t('menu.create.availableLabel')}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <Button variant="contained" onClick={() => void handleSaveEdit()} disabled={isSavingEdit}>
                      {t('menu.edit.submit')}
                    </Button>
                    <Button variant="text" color="secondary" onClick={handleCancelEdit}>
                      {t('menu.edit.cancel')}
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('menu.items.title')}
            </Typography>
            {menuItems.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t('menu.items.empty')}
              </Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('menu.items.headers.name')}</TableCell>
                      <TableCell>{t('menu.items.headers.priceCash')}</TableCell>
                      <TableCell>{t('menu.items.headers.pointsPrice')}</TableCell>
                      <TableCell>{t('menu.items.headers.available')}</TableCell>
                      <TableCell>{t('menu.items.headers.actions')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {menuItems.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>
                          {new Intl.NumberFormat(locale, {
                            style: 'currency',
                            currency: 'EUR',
                          }).format(item.priceCash)}
                        </TableCell>
                        <TableCell>{item.pointsPrice ?? '—'}</TableCell>
                        <TableCell>{availabilityChip(item.available)}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <Button variant="text" size="small" onClick={() => handleStartEdit(item)}>
                              {t('menu.actions.edit')}
                            </Button>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => void handleToggleAvailability(item.id)}
                              disabled={rowActionItemId === item.id}
                            >
                              {item.available ? t('menu.actions.disable') : t('menu.actions.enable')}
                            </Button>
                            <Button
                              variant="text"
                              size="small"
                              color="error"
                              onClick={() => void handleDeleteItem(item.id)}
                              disabled={rowActionItemId === item.id}
                            >
                              {t('menu.actions.delete')}
                            </Button>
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

export default MenuPage;
