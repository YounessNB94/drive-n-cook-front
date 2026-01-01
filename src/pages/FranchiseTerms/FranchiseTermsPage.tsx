import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { mockFranchiseTerms } from '../../mocks/dashboardData';

interface FranchiseTermsPageProps {
  onBack: () => void;
}

const FranchiseTermsPage = ({ onBack }: FranchiseTermsPageProps): React.ReactElement => {
  const { t } = useTranslation();

  const terms = mockFranchiseTerms;

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="md">
        <Stack spacing={1} mb={4}>
          <Typography variant="h4">{t('franchiseTerms.title')}</Typography>
          <Typography variant="body1" color="text.secondary">
            {t('franchiseTerms.subtitle')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('franchiseTerms.fields.version')}: {terms.version}
          </Typography>
        </Stack>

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

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mt={4} justifyContent="flex-end">
          <Button variant="outlined" color="primary" onClick={onBack}>
            {t('franchiseTerms.cta.dashboard')}
          </Button>
        </Stack>
      </Container>
    </Box>
  );
};

export default FranchiseTermsPage;
