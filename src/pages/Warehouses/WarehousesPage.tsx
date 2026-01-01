import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  InventoryItem,
  Warehouse,
  mockInventoryByWarehouse,
  mockWarehouses,
} from '../../mocks/dashboardData';

interface WarehousesPageProps {
  onBack: () => void;
}

const WarehousesPage = ({ onBack }: WarehousesPageProps): React.ReactElement => {
  const { t } = useTranslation();
  const [selectedWarehouseId, setSelectedWarehouseId] = React.useState<number | null>(
    mockWarehouses.length > 0 ? mockWarehouses[0].id : null,
  );

  const warehouses = mockWarehouses;
  const selectedWarehouse: Warehouse | undefined = warehouses.find(
    (warehouse) => warehouse.id === selectedWarehouseId,
  );

  const inventoryItems: InventoryItem[] = selectedWarehouseId
    ? mockInventoryByWarehouse[selectedWarehouseId] ?? []
    : [];

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Grid container spacing={3} mb={3} alignItems="center">
          <Grid item xs>
            <Typography variant="h4">{t('warehouses.title')}</Typography>
            <Typography variant="body1" color="text.secondary">
              {t('warehouses.subtitle')}
            </Typography>
          </Grid>
          <Grid item>
            <Button variant="text" color="secondary" onClick={onBack}>
              {t('warehouses.cta.back')}
            </Button>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {t('warehouses.table.headers.name')}
                </Typography>
                {warehouses.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    —
                  </Typography>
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
                                  onClick={() => setSelectedWarehouseId(warehouse.id)}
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

          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {t('warehouses.inventory.title')}
                  {selectedWarehouse ? ` — ${selectedWarehouse.name}` : ''}
                </Typography>
                {!selectedWarehouse ? (
                  <Typography variant="body2" color="text.secondary">
                    {t('warehouses.inventory.empty')}
                  </Typography>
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
                          <TableCell align="right">
                            {t('warehouses.inventory.headers.quantity')}
                          </TableCell>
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
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default WarehousesPage;
