import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import PageHeader from '../../components/common/PageHeader';
import { loyaltyCardsApi } from '../../services/api';
import { LoyaltyCard } from '../../types/api';

interface LoyaltyCardsPageProps {
  onBack: () => void;
}

const LoyaltyCardsPage = ({ onBack }: LoyaltyCardsPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('fr') ? 'fr-FR' : 'en-US';

  const [cards, setCards] = React.useState<LoyaltyCard[]>([]);
  const [listLoading, setListLoading] = React.useState(false);
  const [listError, setListError] = React.useState('');
  const [selectedCardId, setSelectedCardId] = React.useState<number | null>(null);
  const [selectedCardDetails, setSelectedCardDetails] = React.useState<LoyaltyCard | null>(null);
  const [detailLoading, setDetailLoading] = React.useState(false);
  const [detailError, setDetailError] = React.useState('');
  const [detailDialogOpen, setDetailDialogOpen] = React.useState(false);
  const [creationLoading, setCreationLoading] = React.useState(false);
  const [snackbar, setSnackbar] = React.useState<{ open: boolean; message: string }>({ open: false, message: '' });

  const cardFromList = React.useMemo(
    () => cards.find((card) => card.id === selectedCardId) ?? null,
    [cards, selectedCardId],
  );
  const cardToDisplay = selectedCardDetails ?? cardFromList;

  const formatDate = (isoDate: string): string =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate));

  const handleSnackbarClose = (): void => {
    setSnackbar({ open: false, message: '' });
  };

  const upsertCardInList = React.useCallback((incomingCard: LoyaltyCard) => {
    setCards((prev) => {
      const exists = prev.some((card) => card.id === incomingCard.id);
      if (exists) {
        return prev.map((card) => (card.id === incomingCard.id ? incomingCard : card));
      }
      return [incomingCard, ...prev];
    });
  }, []);

  const loadCards = React.useCallback(
    async (options?: { withNotice?: boolean }) => {
      setListLoading(true);
      setListError('');
      try {
        const data = await loyaltyCardsApi.list();
        setCards(data);
        setSelectedCardId((previous) => {
          if (previous === null) {
            return previous;
          }
          const stillExists = data.some((card) => card.id === previous);
          if (!stillExists) {
            setSelectedCardDetails(null);
            setDetailError('');
            setDetailDialogOpen(false);
            return null;
          }
          return previous;
        });
        if (options?.withNotice) {
          setSnackbar({ open: true, message: t('loyaltyCards.messages.refresh') });
        }
      } catch (error) {
        console.error(error);
        setListError(t('loyaltyCards.messages.loadError'));
      } finally {
        setListLoading(false);
      }
    },
    [t],
  );

  React.useEffect(() => {
    void loadCards();
  }, [loadCards]);

  const fetchCardDetails = React.useCallback(
    async (cardId: number) => {
      setDetailLoading(true);
      setDetailError('');
      try {
        const detail = await loyaltyCardsApi.getById(cardId);
        setSelectedCardDetails(detail);
        upsertCardInList(detail);
      } catch (error) {
        console.error(error);
        setDetailError(t('loyaltyCards.messages.detailError'));
      } finally {
        setDetailLoading(false);
      }
    },
    [t, upsertCardInList],
  );

  const handleRefresh = (): void => {
    void loadCards({ withNotice: true });
  };

  const handleCreateCard = async (): Promise<void> => {
    setCreationLoading(true);
    try {
      const created = await loyaltyCardsApi.create({});
      upsertCardInList(created);
      setSelectedCardId(created.id);
      setSelectedCardDetails(created);
      setDetailError('');
      setDetailDialogOpen(true);
      setSnackbar({ open: true, message: t('loyaltyCards.messages.created') });
    } catch (error) {
      console.error(error);
      setSnackbar({ open: true, message: t('loyaltyCards.messages.createError') });
    } finally {
      setCreationLoading(false);
    }
  };

  const handleSelectCard = (cardId: number): void => {
    if (cardId === selectedCardId && detailDialogOpen) {
      handleClearSelection();
      return;
    }
    setSelectedCardId(cardId);
    setDetailDialogOpen(true);
    void fetchCardDetails(cardId);
  };

  const handleClearSelection = (): void => {
    setSelectedCardId(null);
    setSelectedCardDetails(null);
    setDetailError('');
    setDetailDialogOpen(false);
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <PageHeader
          title={t('loyaltyCards.title')}
          subtitle={t('loyaltyCards.subtitle')}
          backLabel={t('loyaltyCards.cta.back')}
          onBack={onBack}
          actions={
            <Button variant="outlined" color="secondary" onClick={handleRefresh} disabled={listLoading}>
              {t('loyaltyCards.cta.refresh')}
            </Button>
          }
        />

        <Box mb={3} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2} alignItems={{ sm: 'center' }}>
          <Typography variant="body2" color="text.secondary" flex={1}>
            {t('loyaltyCards.creation.description')}
          </Typography>
          <Button variant="contained" onClick={handleCreateCard} disabled={creationLoading}>
            {t('loyaltyCards.cta.create')}
          </Button>
        </Box>

        <Grid container spacing={3} mb={4}>
          <Grid item xs={12}>
            <Card>
              <CardHeader title={t('loyaltyCards.table.title')} />
              <CardContent>
                {listError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {listError}
                  </Alert>
                )}
                {listLoading ? (
                  <Stack alignItems="center" spacing={2}>
                    <CircularProgress />
                    <Typography variant="body2" color="text.secondary">
                      {t('loyaltyCards.table.loading')}
                    </Typography>
                  </Stack>
                ) : cards.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    {t('loyaltyCards.table.empty')}
                  </Typography>
                ) : (
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('loyaltyCards.table.headers.id')}</TableCell>
                        <TableCell>{t('loyaltyCards.table.headers.code')}</TableCell>
                        <TableCell>{t('loyaltyCards.table.headers.points')}</TableCell>
                        <TableCell>{t('loyaltyCards.table.headers.createdAt')}</TableCell>
                        <TableCell>{t('loyaltyCards.table.headers.actions')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cards.map((card) => (
                        <TableRow key={card.id} selected={card.id === selectedCardId}>
                          <TableCell>{card.id}</TableCell>
                          <TableCell>
                            <Stack spacing={0.25}>
                              <Typography variant="body2">{card.customerRef}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {card.code}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>{card.pointsBalance.toLocaleString(locale)}</TableCell>
                          <TableCell>{formatDate(card.createdAt)}</TableCell>
                          <TableCell>
                            <Button
                              variant={card.id === selectedCardId && detailDialogOpen ? 'contained' : 'outlined'}
                              size="small"
                              onClick={() => handleSelectCard(card.id)}
                            >
                              {card.id === selectedCardId && detailDialogOpen
                                ? t('loyaltyCards.cta.clear')
                                : t('loyaltyCards.cta.select')}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <Dialog
        open={detailDialogOpen}
        onClose={handleClearSelection}
        fullWidth
        maxWidth="sm"
        aria-labelledby="loyalty-card-detail-title"
      >
        <DialogTitle id="loyalty-card-detail-title">{t('loyaltyCards.details.title')}</DialogTitle>
        <DialogContent dividers>
          {selectedCardId === null ? (
            <Typography variant="body2" color="text.secondary">
              {t('loyaltyCards.details.helper')}
            </Typography>
          ) : detailError ? (
            <Alert severity="error">{detailError}</Alert>
          ) : detailLoading && !cardToDisplay ? (
            <Stack alignItems="center" spacing={2}>
              <CircularProgress size={32} />
              <Typography variant="body2" color="text.secondary">
                {t('loyaltyCards.details.loading')}
              </Typography>
            </Stack>
          ) : cardToDisplay ? (
            <Stack spacing={1.5}>
              {detailLoading && (
                <Stack direction="row" spacing={1} alignItems="center">
                  <CircularProgress size={16} />
                  <Typography variant="caption" color="text.secondary">
                    {t('loyaltyCards.details.loading')}
                  </Typography>
                </Stack>
              )}
              <Typography variant="subtitle1">{cardToDisplay.customerRef}</Typography>
              <Typography variant="body2" color="text.secondary">
                {t('loyaltyCards.details.code')}: {cardToDisplay.code}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('loyaltyCards.details.points')}
              </Typography>
              <Typography variant="h6">{cardToDisplay.pointsBalance.toLocaleString(locale)}</Typography>
              <Typography variant="caption" color="text.secondary">
                {t('loyaltyCards.details.createdAt')}: {formatDate(cardToDisplay.createdAt)}
              </Typography>
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              {t('loyaltyCards.details.helper')}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClearSelection}>{t('loyaltyCards.cta.clear')}</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={handleSnackbarClose}
        message={snackbar.message}
      />
    </Box>
  );
};

export default LoyaltyCardsPage;
