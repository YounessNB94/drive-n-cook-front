import React from 'react';
import { Alert, Box, Card, CardContent, CircularProgress, Container, Divider, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { franchiseTermsApi } from '../../services/api';
import { FranchiseTerms } from '../../types/api';
import PageHeader from '../../components/common/PageHeader';

interface FranchiseTermsPageProps {
  onBack: () => void;
}

const FranchiseTermsPage = ({ onBack }: FranchiseTermsPageProps): React.ReactElement => {
  const { t } = useTranslation();
  const [terms, setTerms] = React.useState<FranchiseTerms | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadTerms = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await franchiseTermsApi.getTerms();
      setTerms(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : String(loadError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadTerms();
  }, [loadTerms]);

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="md">
        <PageHeader
          title={t('franchiseTerms.title')}
          subtitle={t('franchiseTerms.subtitle')}
          caption={terms ? `${t('franchiseTerms.fields.version')}: ${terms.version}` : undefined}
          backLabel={t('franchiseTerms.cta.dashboard')}
          onBack={onBack}
        />

        {isLoading && (
          <Stack spacing={2} alignItems="center" py={4}>
            <CircularProgress />
            <Typography variant="body2" color="text.secondary">
              {t('profile.loading')}
            </Typography>
          </Stack>
        )}

        {error && !isLoading && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        {!terms && !isLoading ? (
          <Alert severity="info">{t('dashboard.upcoming.empty')}</Alert>
        ) : null}

        {terms && (
          <>
            <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">{t('franchiseTerms.fields.entryFee')}</Typography>
                <Typography variant="body1">{terms.entryFeeText}</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">{t('franchiseTerms.fields.royalty')}</Typography>
              <Typography variant="body1">{terms.royaltyText}</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">{t('franchiseTerms.fields.supplyRule')}</Typography>
              <Typography variant="body1">{terms.supplyRuleText}</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">{t('franchiseTerms.fields.content')}</Typography>
              <Divider />
              <Typography variant="body1" color="text.secondary">
                {terms.content}
              </Typography>
            </Stack>
          </CardContent>
        </Card>
          </>
        )}

      </Container>
    </Box>
  );
};

export default FranchiseTermsPage;
