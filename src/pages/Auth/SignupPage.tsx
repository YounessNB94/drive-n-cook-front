import React from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const MAX_LENGTH = {
  firstName: 100,
  lastName: 100,
  email: 320,
  phone: 30,
  companyName: 150,
  address: 255,
  passwordMin: 8,
};

type SignupField =
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'phone'
  | 'companyName'
  | 'address'
  | 'password'
  | 'passwordConfirm';

interface SignupFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName: string;
  address: string;
  password: string;
  passwordConfirm: string;
}

type FormErrors = Partial<Record<SignupField, string>>;

const initialValues: SignupFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  companyName: '',
  address: '',
  password: '',
  passwordConfirm: '',
};

const SignupPage = (): React.ReactElement => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [values, setValues] = React.useState<SignupFormValues>(initialValues);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const handleChange = (field: SignupField) => (event: React.ChangeEvent<HTMLInputElement>): void => {
    const { value } = event.target;
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setSubmitted(false);
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    const requiredFields: SignupField[] = [
      'firstName',
      'lastName',
      'email',
      'companyName',
      'address',
      'password',
      'passwordConfirm',
    ];
    requiredFields.forEach((field) => {
      if (!values[field].trim()) {
        nextErrors[field] = t('auth.signup.validation.required');
      }
    });

    if (values.firstName.length > MAX_LENGTH.firstName) {
      nextErrors.firstName = t('auth.signup.validation.maxLength', { count: MAX_LENGTH.firstName });
    }

    if (values.lastName.length > MAX_LENGTH.lastName) {
      nextErrors.lastName = t('auth.signup.validation.maxLength', { count: MAX_LENGTH.lastName });
    }

    if (values.email) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        nextErrors.email = t('auth.signup.validation.email');
      } else if (values.email.length > MAX_LENGTH.email) {
        nextErrors.email = t('auth.signup.validation.maxLength', { count: MAX_LENGTH.email });
      }
    }

    if (values.phone && values.phone.length > MAX_LENGTH.phone) {
      nextErrors.phone = t('auth.signup.validation.maxLength', { count: MAX_LENGTH.phone });
    }

    if (values.companyName.length > MAX_LENGTH.companyName) {
      nextErrors.companyName = t('auth.signup.validation.maxLength', { count: MAX_LENGTH.companyName });
    }

    if (values.address.length > MAX_LENGTH.address) {
      nextErrors.address = t('auth.signup.validation.maxLength', { count: MAX_LENGTH.address });
    }

    if (values.password && values.password.length < MAX_LENGTH.passwordMin) {
      nextErrors.password = t('auth.signup.validation.passwordLength', { count: MAX_LENGTH.passwordMin });
    }

    if (values.passwordConfirm && values.passwordConfirm !== values.password) {
      nextErrors.passwordConfirm = t('auth.signup.validation.passwordMatch');
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!validate()) {
      return;
    }
    setIsSubmitting(true);
    setSubmitted(false);

    window.setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 600);
  };

  const handleBack = (): void => {
    navigate('/');
  };

  const fieldConfigs: Array<{
    key: SignupField;
    type?: React.InputHTMLAttributes<unknown>['type'];
    autoComplete?: string;
    xs?: number;
    md?: number;
    helperText?: string;
    multiline?: boolean;
    rows?: number;
  }> = [
    { key: 'firstName', autoComplete: 'given-name', xs: 12, md: 6 },
    { key: 'lastName', autoComplete: 'family-name', xs: 12, md: 6 },
    { key: 'email', type: 'email', autoComplete: 'email', xs: 12 },
    { key: 'phone', type: 'tel', autoComplete: 'tel', xs: 12, helperText: t('auth.signup.fields.phone.helper') },
    { key: 'companyName', autoComplete: 'organization', xs: 12 },
    { key: 'address', autoComplete: 'street-address', xs: 12, multiline: true, rows: 3 },
    { key: 'password', type: 'password', autoComplete: 'new-password', xs: 12 },
    { key: 'passwordConfirm', type: 'password', autoComplete: 'new-password', xs: 12 },
  ];

  return (
    <Box sx={{ bgcolor: 'background.default', py: { xs: 6, md: 10 } }}>
      <Container maxWidth="sm">
        <Stack spacing={3}>
          <Button onClick={handleBack} sx={{ alignSelf: 'flex-start' }}>
            {t('auth.signup.cta.back')}
          </Button>

          <Paper elevation={3} sx={{ p: { xs: 3, md: 4 }, borderRadius: 3 }}>
            <Stack spacing={2}>
              <Typography variant="h3">{t('auth.signup.title')}</Typography>
              
              {submitted && (
                <Alert severity="success">{t('auth.signup.messages.success')}</Alert>
              )}
            </Stack>

            <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 3 }}>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                {fieldConfigs.map((config) => {
                  const { key } = config;
                  const fieldLabel = t(`auth.signup.fields.${key}.label`);
                  const placeholder = t(`auth.signup.fields.${key}.placeholder`);
                  const isOptionalField = key === 'phone';
                  return (
                    <Grid item xs={config.xs ?? 12} md={config.md} key={key}>
                      <TextField
                        fullWidth
                        label={fieldLabel}
                        placeholder={placeholder}
                        variant="outlined"
                        value={values[key]}
                        onChange={handleChange(key)}
                        type={config.type ?? 'text'}
                        autoComplete={config.autoComplete}
                        multiline={config.multiline}
                        rows={config.rows}
                        required={!isOptionalField}
                        error={Boolean(errors[key])}
                        helperText={errors[key] ?? config.helperText}
                      />
                    </Grid>
                  );
                })}
              </Grid>

              <Stack spacing={2} sx={{ mt: 4 }}>
                <Button type="submit" variant="contained" color="secondary" size="large" disabled={isSubmitting}>
                  {t('auth.signup.cta.submit')}
                </Button>
              </Stack>
            </Box>
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
};

export default SignupPage;
