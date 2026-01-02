import React from 'react';
import { Box, Card, CardContent, Container, Divider, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { mockFranchiseTerms } from '../../mocks/dashboardData';
import PageHeader from '../../components/common/PageHeader';

interface FranchiseTermsPageProps {
  onBack: () => void;
}

const FranchiseTermsPage = ({ onBack }: FranchiseTermsPageProps): React.ReactElement => {
  const { t } = useTranslation();

  const terms = mockFranchiseTerms;

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="md">
        <PageHeader
          title={t('franchiseTerms.title')}
          subtitle={t('franchiseTerms.subtitle')}
          caption={`${t('franchiseTerms.fields.version')}: ${terms.version}`}
          backLabel={t('franchiseTerms.cta.dashboard')}
          onBack={onBack}
        />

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

      </Container>
    </Box>
  );
};

export default FranchiseTermsPage;
