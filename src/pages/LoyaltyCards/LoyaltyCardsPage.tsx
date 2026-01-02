import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
  Grid,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { LoyaltyCard, mockLoyaltyCards } from '../../mocks/dashboardData';

interface LoyaltyCardsPageProps {
  onBack: () => void;
}

const generateCardCode = (customerRef: string): string => {
  const sanitized = customerRef.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const prefix = sanitized.slice(0, 5) || 'CARD';
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${randomDigits}`;
};

const LoyaltyCardsPage = ({ onBack }: LoyaltyCardsPageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('fr') ? 'fr-FR' : 'en-US';

  const [cards, setCards] = React.useState<LoyaltyCard[]>(mockLoyaltyCards);
  const [selectedCardId, setSelectedCardId] = React.useState<number | null>(null);
  const [creationRef, setCreationRef] = React.useState('');
  const [creationError, setCreationError] = React.useState('');
  const [searchCode, setSearchCode] = React.useState('');
  const [searchError, setSearchError] = React.useState('');
  const [searchFeedback, setSearchFeedback] = React.useState('');
  const [snackbar, setSnackbar] = React.useState<{ open: boolean; message: string }>({ open: false, message: '' });

  const selectedCard = cards.find((card) => card.id === selectedCardId) ?? null;

  const formatDate = (isoDate: string): string =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate));

  const handleSnackbarClose = (): void => {
    setSnackbar({ open: false, message: '' });
  };

  const handleRefresh = (): void => {
    setSnackbar({ open: true, message: t('loyaltyCards.messages.refresh') });
  };

  const handleCreationSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = creationRef.trim();
    if (!trimmed) {
      setCreationError(t('loyaltyCards.creation.validation.customerRef'));
      return;
    }

    const now = new Date().toISOString();
    const newCard: LoyaltyCard = {
      id: Date.now(),
      customerRef: trimmed,
      code: generateCardCode(trimmed),
      pointsBalance: 0,
      createdAt: now,
    };

    setCards((prev) => [newCard, ...prev]);
    setCreationRef('');
    setCreationError('');
    setSelectedCardId(newCard.id);
    setSnackbar({ open: true, message: t('loyaltyCards.messages.created') });
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = searchCode.trim();
    if (!trimmed) {
      setSearchError(t('loyaltyCards.search.validation.code'));
      setSearchFeedback('');
      return;
    }

    const match = cards.find((card) => card.code.toLowerCase() === trimmed.toLowerCase());
    setSearchError('');
    if (match) {
      setSelectedCardId(match.id);
      setSearchFeedback(t('loyaltyCards.cta.select'));
    } else {
      setSearchFeedback(t('loyaltyCards.search.noResult'));
    }
  };

  const handleClearSelection = (): void => {
    setSelectedCardId(null);
    setSearchFeedback('');
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Stack spacing={1} mb={4}>
          <Typography variant="h4">{t('loyaltyCards.title')}</Typography>
          <Typography variant="body1" color="text.secondary">
            {t('loyaltyCards.subtitle')}
          </Typography>
          <Stack direction="row" spacing={2} mt={2} flexWrap="wrap">
            <Button variant="text" onClick={onBack}>
              {t('loyaltyCards.cta.back')}
            </Button>
            <Button variant="outlined" color="secondary" onClick={handleRefresh}>
              {t('loyaltyCards.cta.refresh')}
            </Button>
          </Stack>
        </Stack>

        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={6}>
            <Card component="form" onSubmit={handleCreationSubmit}>
              <CardHeader
                title={t('loyaltyCards.creation.title')}
                subheader={t('loyaltyCards.creation.description')}
              />
              <CardContent>
                <Stack spacing={2}>
                  <TextField
                    label={t('loyaltyCards.creation.customerRefLabel')}
                    placeholder={t('loyaltyCards.creation.customerRefPlaceholder')}
                    value={creationRef}
                    onChange={(event) => setCreationRef(event.target.value)}
                    error={Boolean(creationError)}
                    helperText={creationError || ' '}
                    fullWidth
                  />
                  <Button type="submit" variant="contained">
                    {t('loyaltyCards.creation.submit')}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card component="form" onSubmit={handleSearchSubmit}>
              <CardHeader
                title={t('loyaltyCards.search.title')}
                subheader={t('loyaltyCards.search.description')}
              />
              <CardContent>
                <Stack spacing={2}>
                  <TextField
                    label={t('loyaltyCards.search.codeLabel')}
                    placeholder={t('loyaltyCards.search.placeholder')}
                    value={searchCode}
                    onChange={(event) => setSearchCode(event.target.value)}
                    error={Boolean(searchError)}
                    helperText={searchError || t('loyaltyCards.search.helper')}
                  />
                  <Stack direction="row" spacing={2}>
                    <Button type="submit" variant="contained">
                      {t('loyaltyCards.cta.search')}
                    </Button>
                    <Button
                      type="button"
                      variant="outlined"
                      onClick={() => {
                        setSearchCode('');
                        setSearchError('');
                        setSearchFeedback('');
                      }}
                    >
                      {t('loyaltyCards.cta.reset')}
                    </Button>
                  </Stack>
                  {searchFeedback && (
                    <Typography variant="body2" color="text.secondary">
                      {searchFeedback}
                    </Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardHeader title={t('loyaltyCards.details.title')} />
              <CardContent>
                {selectedCard ? (
                  <Stack spacing={1.5}>
                    <Typography variant="subtitle1">{selectedCard.customerRef}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {t('loyaltyCards.details.code')}: {selectedCard.code}
                    </Typography>
                    <Typography variant="h6">
                      {selectedCard.pointsBalance.toLocaleString(locale)} pts
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t('loyaltyCards.details.createdAt')}: {formatDate(selectedCard.createdAt)}
                    </Typography>
                    <Button variant="text" onClick={handleClearSelection}>
                      {t('loyaltyCards.cta.clear')}
                    </Button>
                  </Stack>
                ) : (
                  <Alert severity="info">{t('loyaltyCards.details.helper')}</Alert>
                )}
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={8}>
            <Card>
              <CardHeader title={t('loyaltyCards.table.title')} />
              <CardContent>
                {cards.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    {t('loyaltyCards.table.empty')}
                  </Typography>
                ) : (
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('loyaltyCards.table.headers.id')}</TableCell>
                        <TableCell>{t('loyaltyCards.table.headers.customerRef')}</TableCell>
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
                          <TableCell>{card.customerRef}</TableCell>
                          <TableCell>{card.code}</TableCell>
                          <TableCell>{card.pointsBalance.toLocaleString(locale)}</TableCell>
                          <TableCell>{formatDate(card.createdAt)}</TableCell>
                          <TableCell>
                            <Button
                              variant={card.id === selectedCardId ? 'contained' : 'outlined'}
                              size="small"
                              onClick={() =>
                                setSelectedCardId(card.id === selectedCardId ? null : card.id)
                              }
                            >
                              {card.id === selectedCardId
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
