import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  FormControlLabel,
  Grid,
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
import { Menu, MenuItem, mockMenu, mockMenuItems } from '../../mocks/dashboardData';

interface MenuPageProps {
  onBack: () => void;
}

interface ItemFormState {
  name: string;
  priceCash: string;
  pointsPrice: string;
  available: boolean;
}

interface FormErrors {
  name?: string;
  priceCash?: string;
  pointsPrice?: string;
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
};

const MenuPage = ({ onBack }: MenuPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const [menu, setMenu] = React.useState<Menu | null>(mockMenu ?? null);
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>(mockMenuItems);
  const [createForm, setCreateForm] = React.useState<ItemFormState>(defaultFormState);
  const [createErrors, setCreateErrors] = React.useState<FormErrors>({});
  const [editingItemId, setEditingItemId] = React.useState<number | null>(null);
  const [editForm, setEditForm] = React.useState<ItemFormState>(defaultFormState);
  const [editErrors, setEditErrors] = React.useState<FormErrors>({});
  const [snackbarState, setSnackbarState] = React.useState<SnackbarState>({ open: false, message: '' });

  const formatDate = (isoDate?: string): string => {
    if (!isoDate) {
      return '—';
    }
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate));
  };

  const validateForm = (form: ItemFormState): FormErrors => {
    const errors: FormErrors = {};
    if (!form.name.trim()) {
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
    return errors;
  };

  const handleCreateMenu = (): void => {
    const now = new Date().toISOString();
    setMenu({ id: Date.now(), status: 'DRAFT', updatedAt: now });
    setSnackbarState({ open: true, message: t('menu.messages.menuCreated') });
  };

  const handleToggleStatus = (): void => {
    if (!menu) {
      return;
    }
    const nextStatus = menu.status === 'DRAFT' ? 'PUBLISHED' : 'DRAFT';
    setMenu({ ...menu, status: nextStatus, updatedAt: new Date().toISOString() });
    setSnackbarState({ open: true, message: t('menu.messages.statusUpdated') });
  };

  const handleRefresh = (): void => {
    setSnackbarState({ open: true, message: t('menu.messages.itemsRefreshed') });
  };

  const handleCloseSnackbar = (): void => setSnackbarState({ open: false, message: '' });

  const handleCreateItem = (): void => {
    if (!menu) {
      setSnackbarState({ open: true, message: t('menu.messages.menuMissing') });
      return;
    }
    const errors = validateForm(createForm);
    setCreateErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    const nextId = menuItems.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const newItem: MenuItem = {
      id: nextId,
      menuId: menu.id,
      name: createForm.name.trim(),
      priceCash: Number(createForm.priceCash),
      pointsPrice: createForm.pointsPrice ? Number(createForm.pointsPrice) : undefined,
      available: createForm.available,
    };
    setMenuItems((prev) => [newItem, ...prev]);
    setCreateForm(defaultFormState);
    setCreateErrors({});
    setSnackbarState({ open: true, message: t('menu.messages.itemCreated') });
  };

  const handleStartEdit = (item: MenuItem): void => {
    setEditingItemId(item.id);
    setEditForm({
      name: item.name,
      priceCash: item.priceCash.toString(),
      pointsPrice: item.pointsPrice ? item.pointsPrice.toString() : '',
      available: item.available,
    });
    setEditErrors({});
  };

  const handleCancelEdit = (): void => {
    setEditingItemId(null);
    setEditForm(defaultFormState);
    setEditErrors({});
  };

  const handleSaveEdit = (): void => {
    if (!editingItemId) {
      return;
    }
    const errors = validateForm(editForm);
    setEditErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === editingItemId
          ? {
              ...item,
              name: editForm.name.trim(),
              priceCash: Number(editForm.priceCash),
              pointsPrice: editForm.pointsPrice ? Number(editForm.pointsPrice) : undefined,
              available: editForm.available,
            }
          : item,
      ),
    );
    setEditingItemId(null);
    setEditForm(defaultFormState);
    setSnackbarState({ open: true, message: t('menu.messages.itemUpdated') });
  };

  const handleDeleteItem = (itemId: number): void => {
    setMenuItems((prev) => prev.filter((item) => item.id !== itemId));
    if (editingItemId === itemId) {
      handleCancelEdit();
    }
    setSnackbarState({ open: true, message: t('menu.messages.itemDeleted') });
  };

  const handleToggleAvailability = (itemId: number): void => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, available: !item.available } : item,
      ),
    );
    setSnackbarState({ open: true, message: t('menu.messages.availabilityUpdated') });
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
        <Grid container spacing={2} alignItems="center" mb={3}>
          <Grid item xs>
            <Typography variant="h4">{t('menu.title')}</Typography>
            <Typography variant="body1" color="text.secondary">
              {t('menu.subtitle')}
            </Typography>
          </Grid>
          <Grid item>
            <Button variant="text" color="secondary" onClick={onBack}>
              {t('menu.cta.back')}
            </Button>
          </Grid>
        </Grid>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
          <Button variant="contained" onClick={handleRefresh}>
            {t('menu.cta.refresh')}
          </Button>
          {!menu && (
            <Button variant="outlined" onClick={handleCreateMenu}>
              {t('menu.cta.createMenu')}
            </Button>
          )}
          {menu && (
            <Button variant="outlined" onClick={handleToggleStatus}>
              {menu.status === 'DRAFT' ? t('menu.cta.publish') : t('menu.cta.unpublish')}
            </Button>
          )}
        </Stack>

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
                    label={t('menu.create.nameLabel')}
                    value={createForm.name}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, name: event.target.value }))}
                    fullWidth
                  />
                  {createErrors.name && (
                    <Typography variant="caption" color="error">
                      {createErrors.name}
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
                    <Button variant="contained" onClick={handleCreateItem}>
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
                    <Button variant="contained" onClick={handleSaveEdit}>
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
                              onClick={() => handleToggleAvailability(item.id)}
                            >
                              {item.available ? t('menu.actions.disable') : t('menu.actions.enable')}
                            </Button>
                            <Button
                              variant="text"
                              size="small"
                              color="error"
                              onClick={() => handleDeleteItem(item.id)}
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
