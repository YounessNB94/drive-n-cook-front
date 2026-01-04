import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { warehousesApi } from '../../services/api';
import { InventoryItem, Warehouse } from '../../types/api';
import PageHeader from '../../components/common/PageHeader';

interface WarehousesPageProps {
  onBack: () => void;
}

const WarehousesPage = ({ onBack }: WarehousesPageProps): React.ReactElement => {
  const { t } = useTranslation();
  const [warehouses, setWarehouses] = React.useState<Warehouse[]>([]);
  const [selectedWarehouseId, setSelectedWarehouseId] = React.useState<number | null>(null);
  const [inventoryItems, setInventoryItems] = React.useState<InventoryItem[]>([]);
  const [isLoadingWarehouses, setIsLoadingWarehouses] = React.useState(true);
  const [isLoadingInventory, setIsLoadingInventory] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [inventoryError, setInventoryError] = React.useState<string | null>(null);
  const [inventoryDialogOpen, setInventoryDialogOpen] = React.useState(false);

  const loadWarehouses = React.useCallback(async () => {
    setIsLoadingWarehouses(true);
    setError(null);
    try {
      const list = await warehousesApi.list();
      setWarehouses(list);
      setSelectedWarehouseId((prev) => prev ?? (list.length > 0 ? list[0].id : null));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : String(loadError));
      setWarehouses([]);
      setSelectedWarehouseId(null);
    } finally {
      setIsLoadingWarehouses(false);
    }
  }, []);

  const loadInventory = React.useCallback(async (warehouseId: number | null) => {
    if (!warehouseId) {
      setInventoryItems([]);
      return;
    }
    setIsLoadingInventory(true);
    setInventoryError(null);
    try {
      const items = await warehousesApi.inventory(warehouseId);
      setInventoryItems(items);
    } catch (loadError) {
      setInventoryError(loadError instanceof Error ? loadError.message : String(loadError));
      setInventoryItems([]);
    } finally {
      setIsLoadingInventory(false);
    }
  }, []);

  React.useEffect(() => {
    void loadWarehouses();
  }, [loadWarehouses]);

  const handleOpenInventoryDialog = (warehouseId: number): void => {
    setSelectedWarehouseId(warehouseId);
    setInventoryItems([]);
    setInventoryError(null);
    setInventoryDialogOpen(true);
    void loadInventory(warehouseId);
  };

  const handleCloseInventoryDialog = (): void => {
    setInventoryDialogOpen(false);
    setInventoryError(null);
    setInventoryItems([]);
  };

  const selectedWarehouse = warehouses.find((warehouse) => warehouse.id === selectedWarehouseId);

  const handleRefresh = (): void => {
    void loadWarehouses();
    if (inventoryDialogOpen && selectedWarehouseId) {
      void loadInventory(selectedWarehouseId);
    }
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('warehouses.title')}
          subtitle={t('warehouses.subtitle')}
          backLabel={t('warehouses.cta.back')}
          onBack={onBack}
          actions={
            <Button variant="outlined" onClick={handleRefresh} disabled={isLoadingWarehouses}>
              {t('supplyOrders.cta.refresh')}
            </Button>
          }
        />

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {t('warehouses.table.headers.name')}
                </Typography>
                {isLoadingWarehouses ? (
                  <Stack direction="row" spacing={1} alignItems="center" py={2}>
                    <CircularProgress size={20} />
                    <Typography variant="body2" color="text.secondary">
                      {t('profile.loading')}
                    </Typography>
                  </Stack>
                ) : warehouses.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">—</Typography>
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t('warehouses.table.headers.name')}</TableCell>
                          <TableCell>{t('warehouses.table.headers.address')}</TableCell>
                          <TableCell>{t('warehouses.table.headers.phone')}</TableCell>
                          <TableCell>{t('warehouses.table.headers.actions')}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {warehouses.map((warehouse) => {
                          const isSelected = warehouse.id === selectedWarehouseId;
                          return (
                            <TableRow key={warehouse.id} hover selected={isSelected}>
                              <TableCell>{warehouse.name}</TableCell>
                              <TableCell>{warehouse.address}</TableCell>
                              <TableCell>{warehouse.phone ?? '—'}</TableCell>
                              <TableCell>
                                <Button
                                  size="small"
                                  variant={isSelected ? 'contained' : 'outlined'}
                                  onClick={() => handleOpenInventoryDialog(warehouse.id)}
                                >
                                  {t('warehouses.cta.viewStock')}
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </Grid>

        </Grid>
      </Container>

      <Dialog open={inventoryDialogOpen} onClose={handleCloseInventoryDialog} fullWidth maxWidth="sm">
        <DialogTitle>
          {t('warehouses.inventory.title')}
          {selectedWarehouse ? ` — ${selectedWarehouse.name}` : ''}
        </DialogTitle>
        <DialogContent>
          {inventoryError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {inventoryError}
            </Alert>
          )}
          {!selectedWarehouse ? (
            <Typography variant="body2" color="text.secondary">
              {t('warehouses.inventory.empty')}
            </Typography>
          ) : isLoadingInventory ? (
            <Stack direction="row" spacing={1} alignItems="center" py={2}>
              <CircularProgress size={20} />
              <Typography variant="body2" color="text.secondary">
                {t('profile.loading')}
              </Typography>
            </Stack>
          ) : inventoryItems.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              {t('warehouses.inventory.empty')}
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t('warehouses.inventory.headers.name')}</TableCell>
                    <TableCell>{t('warehouses.inventory.headers.unit')}</TableCell>
                    <TableCell align="right">{t('warehouses.inventory.headers.quantity')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {inventoryItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell align="right">{item.availableQuantity}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseInventoryDialog}>{t('warehouses.cta.close')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default WarehousesPage;
