import React from 'react';
import { Alert, Box, Button, Card, CardContent, CircularProgress, Container, Grid, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Franchisee, FranchiseePatch, ProfilePreferences } from '../../types/api';
import PageHeader from '../../components/common/PageHeader';

interface ProfilePageProps {
  onBack: () => void;
  franchisee: Franchisee | null;
  preferences: ProfilePreferences;
  isLoading: boolean;
  error?: string | null;
  onSubmit: (data: { profilePatch: FranchiseePatch; preferences: ProfilePreferences }) => Promise<void>;
}

interface ProfileFormState {
  firstName: string;
  lastName: string;
  phone: string;
  companyName: string;
  address: string;
}

const ProfilePage = ({ onBack, franchisee, preferences, isLoading, error, onSubmit }: ProfilePageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const buildInitialState = React.useCallback((): ProfileFormState => ({
    firstName: franchisee?.firstName ?? '',
    lastName: franchisee?.lastName ?? '',
    phone: franchisee?.phone ?? '',
    companyName: franchisee?.companyName ?? '',
    address: franchisee?.address ?? '',
  }), [franchisee]);

  const [formValues, setFormValues] = React.useState<ProfileFormState>(buildInitialState);
  const [saved, setSaved] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setFormValues(buildInitialState());
    setSaved(false);
  }, [buildInitialState]);

  const handleChange = (field: keyof ProfileFormState) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setSaved(false);
    setFormValues((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!franchisee) {
      return;
    }

    setSubmitting(true);
    setSaved(false);
    setSubmitError(null);

    const profilePatch: FranchiseePatch = {
      firstName: formValues.firstName.trim(),
      lastName: formValues.lastName.trim(),
      phone: formValues.phone.trim() || undefined,
      companyName: formValues.companyName.trim(),
      address: formValues.address.trim(),
    };

    try {
      await onSubmit({ profilePatch, preferences });
      setSaved(true);
    } catch (submitErr) {
      setSubmitError(submitErr instanceof Error ? submitErr.message : String(submitErr));
    } finally {
      setSubmitting(false);
    }
  };

  const formattedCreationDate = franchisee
    ? new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(franchisee.createdAt))
    : undefined;

  if (isLoading && !franchisee) {
    return (
      <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="md">
          <Stack spacing={3} alignItems="center">
            <CircularProgress />
            <Typography variant="body1" color="text.secondary">
              {t('profile.loading')}
            </Typography>
          </Stack>
        </Container>
      </Box>
    );
  }

  if (error && !franchisee) {
    return (
      <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="md">
          <Stack spacing={3}>
            <Alert severity="error">{error}</Alert>
            <Button variant="outlined" onClick={onBack} sx={{ alignSelf: 'flex-start' }}>
              {t('profile.cta.back')}
            </Button>
          </Stack>
        </Container>
      </Box>
    );
  }

  const isFormDisabled = submitting || isLoading || !franchisee;

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="md">
        <PageHeader
          title={t('profile.title')}
          caption={formattedCreationDate}
          backLabel={t('profile.cta.back')}
          onBack={onBack}
        />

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
                      disabled={isFormDisabled}
                    />
                    <TextField
                      label={t('profile.fields.lastName')}
                      value={formValues.lastName}
                      onChange={handleChange('lastName')}
                      fullWidth
                      disabled={isFormDisabled}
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
                      value={franchisee?.email ?? ''}
                      InputProps={{ readOnly: true }}
                      helperText={t('profile.helper.email')}
                      fullWidth
                    />
                    <TextField
                      label={t('profile.fields.phone')}
                      value={formValues.phone}
                      onChange={handleChange('phone')}
                      fullWidth
                      disabled={isFormDisabled}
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
                      disabled={isFormDisabled}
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
                      disabled={isFormDisabled}
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Stack spacing={2} direction={{ xs: 'column', sm: 'row' }} mt={4} justifyContent="flex-end">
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
