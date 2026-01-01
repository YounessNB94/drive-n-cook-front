import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { mockFranchisee } from '../../mocks/dashboardData';

interface ProfilePageProps {
  onBack: () => void;
}

interface ProfileFormState {
  firstName: string;
  lastName: string;
  phone: string;
  companyName: string;
  address: string;
}

const ProfilePage = ({ onBack }: ProfilePageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';
  const [formValues, setFormValues] = React.useState<ProfileFormState>({
    firstName: mockFranchisee.firstName,
    lastName: mockFranchisee.lastName,
    phone: mockFranchisee.phone ?? '',
    companyName: mockFranchisee.companyName,
    address: mockFranchisee.address,
  });
  const [saved, setSaved] = React.useState(false);

  const handleChange = (field: keyof ProfileFormState) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setSaved(false);
    setFormValues((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // TODO: connect to PATCH /franchisees/me
    setSaved(true);
  };

  const formattedCreationDate = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(mockFranchisee.createdAt));

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="md">
        <Stack spacing={1} mb={4}>
          <Typography variant="h4">{t('profile.title')}</Typography>
          <Typography variant="body1" color="text.secondary">
            {t('profile.subtitle')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {formattedCreationDate}
          </Typography>
        </Stack>

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Stack spacing={2}>
                    <Typography variant="h6">{t('profile.sections.identity')}</Typography>
                    <TextField
                      label={t('profile.fields.firstName')}
                      value={formValues.firstName}
                      onChange={handleChange('firstName')}
                      fullWidth
                    />
                    <TextField
                      label={t('profile.fields.lastName')}
                      value={formValues.lastName}
                      onChange={handleChange('lastName')}
                      fullWidth
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Stack spacing={2}>
                    <Typography variant="h6">{t('profile.sections.contact')}</Typography>
                    <TextField
                      label={t('profile.fields.email')}
                      value={mockFranchisee.email}
                      InputProps={{ readOnly: true }}
                      helperText={t('profile.helper.email')}
                      fullWidth
                    />
                    <TextField
                      label={t('profile.fields.phone')}
                      value={formValues.phone}
                      onChange={handleChange('phone')}
                      fullWidth
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Stack spacing={2}>
                    <Typography variant="h6">{t('profile.sections.company')}</Typography>
                    <TextField
                      label={t('profile.fields.companyName')}
                      value={formValues.companyName}
                      onChange={handleChange('companyName')}
                      fullWidth
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Stack spacing={2}>
                    <Typography variant="h6">{t('profile.sections.address')}</Typography>
                    <TextField
                      label={t('profile.fields.address')}
                      value={formValues.address}
                      onChange={handleChange('address')}
                      multiline
                      minRows={3}
                      fullWidth
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Stack spacing={2} direction={{ xs: 'column', sm: 'row' }} mt={4} justifyContent="flex-end">
            <Button variant="outlined" color="primary" onClick={onBack}>
              {t('profile.cta.back')}
            </Button>
            <Button type="submit" variant="contained" color="secondary">
              {t('profile.cta.save')}
            </Button>
          </Stack>

          {saved && (
            <Alert severity="success" sx={{ mt: 3 }}>
              {t('profile.helper.updated')}
            </Alert>
          )}
        </Box>
      </Container>
    </Box>
  );
};

export default ProfilePage;
