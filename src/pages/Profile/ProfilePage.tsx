import React from 'react';
import {
  Alert,
  Avatar,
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
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import { useTranslation } from 'react-i18next';
import { Franchisee } from '../../mocks/dashboardData';
import PageHeader from '../../components/common/PageHeader';

interface ProfilePageProps {
  onBack: () => void;
  franchisee: Franchisee;
  onUpdate: (profile: Franchisee) => void;
}

interface ProfileFormState {
  firstName: string;
  lastName: string;
  phone: string;
  companyName: string;
  address: string;
  avatarUrl: string;
  accentColor: string;
}

const ProfilePage = ({ onBack, franchisee, onUpdate }: ProfilePageProps): React.ReactElement => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';

  const buildInitialState = React.useCallback((): ProfileFormState => ({
    firstName: franchisee.firstName,
    lastName: franchisee.lastName,
    phone: franchisee.phone ?? '',
    companyName: franchisee.companyName,
    address: franchisee.address,
    avatarUrl: franchisee.avatarUrl ?? '',
    accentColor: franchisee.accentColor ?? '#2F5D50',
  }), [franchisee]);

  const [formValues, setFormValues] = React.useState<ProfileFormState>(buildInitialState);
  const [saved, setSaved] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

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

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const readerResult = reader.result;
      const avatarBase64 = typeof readerResult === 'string' ? readerResult : '';
      setFormValues((prev) => ({ ...prev, avatarUrl: avatarBase64 }));
      setSaved(false);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleAvatarButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarRemove = () => {
    setFormValues((prev) => ({ ...prev, avatarUrl: '' }));
    setSaved(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onUpdate({
      ...franchisee,
      ...formValues,
    });
    // TODO: connect to PATCH /franchisees/me
    setSaved(true);
  };

  const formattedCreationDate = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(franchisee.createdAt));

  const avatarColor = formValues.accentColor || '#2F5D50';

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 8 } }}>
      <Container maxWidth="md">
        <PageHeader
          title={t('profile.title')}
          subtitle={t('profile.subtitle')}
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
                      value={franchisee.email}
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
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Stack spacing={3}>
                    <Typography variant="h6">{t('profile.sections.personalization')}</Typography>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
                      <Avatar
                        src={formValues.avatarUrl || undefined}
                        alt={formValues.firstName}
                        sx={{
                          width: 88,
                          height: 88,
                          bgcolor: formValues.avatarUrl ? undefined : avatarColor,
                          color: formValues.avatarUrl ? undefined : '#fff',
                          fontSize: 28,
                          fontWeight: 600,
                        }}
                      >
                        {!formValues.avatarUrl && <AccountCircleOutlinedIcon fontSize="large" />}
                      </Avatar>
                    </Stack>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleAvatarUpload}
                    />
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
                      <Button variant="outlined" color="primary" onClick={handleAvatarButtonClick}>
                        {t('profile.cta.uploadPhoto')}
                      </Button>
                      <Button
                        variant="text"
                        color="secondary"
                        onClick={handleAvatarRemove}
                        disabled={!formValues.avatarUrl}
                      >
                        {t('profile.cta.removePhoto')}
                      </Button>
                    </Stack>
                    <TextField
                      label={t('profile.fields.accentColor')}
                      type="color"
                      value={formValues.accentColor}
                      onChange={handleChange('accentColor')}
                      InputLabelProps={{ shrink: true }}
                      helperText={t('profile.helper.color')}
                      sx={{ width: { xs: '100%', sm: 220 } }}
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
