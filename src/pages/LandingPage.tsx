import React from 'react';
import { Box, Button, Card, CardContent, Chip, Container, Divider, Grid, Stack, Typography } from '@mui/material';
import {
  EmojiFoodBeverage,
  Forest,
  Insights,
  LocalShipping,
  PeopleAlt,
  Star,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

type HighlightIcon = 'experience' | 'network' | 'supply';
type PurposeIcon = 'menu' | 'insights' | 'forest';

interface Highlight {
  label: string;
  icon: HighlightIcon;
}

interface PresentationContent {
  title: string;
  description: string;
  bullets: string[];
}

interface PurposeItem {
  title: string;
  description: string;
  icon: PurposeIcon;
}

interface PurposeContent {
  title: string;
  subtitle: string;
  items: PurposeItem[];
}

interface HeroCard {
  title: string;
  description: string;
  details: string[];
}

interface HeroContent {
  title: string;
  tagline: string;
  subtitle: string;
  highlights: Highlight[];
  card: HeroCard;
}

interface ConditionsContent {
  title: string;
  subtitle: string;
  badgeLabel: string;
  items: string[];
  meetingTitle: string;
  meetingDescription: string;
}

interface StepsContent {
  title: string;
  subtitle: string;
  items: Array<{ title: string; detail: string }>;
}

interface ClosingContent {
  title: string;
  description: string;
  cta: string;
  helper: string;
}

const highlightIcons: Record<HighlightIcon, React.ReactNode> = {
  experience: <Star color="secondary" />,
  network: <PeopleAlt color="secondary" />,
  supply: <LocalShipping color="secondary" />,
};

const purposeIcons: Record<PurposeIcon, React.ReactNode> = {
  menu: <EmojiFoodBeverage fontSize="large" color="primary" />,
  insights: <Insights fontSize="large" color="primary" />,
  forest: <Forest fontSize="large" color="primary" />,
};

const LandingPage = (): React.ReactElement => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const hero = t('landing.hero', { returnObjects: true }) as HeroContent;
  const presentation = t('landing.presentation', { returnObjects: true }) as PresentationContent;
  const purpose = t('landing.purpose', { returnObjects: true }) as PurposeContent;
  const conditions = t('landing.conditions', { returnObjects: true }) as ConditionsContent;
  const steps = t('landing.steps', { returnObjects: true }) as StepsContent;
  const testimonialsSection = t('landing.testimonials', { returnObjects: true }) as {
    title?: string;
    subtitle?: string;
    items: Array<{ name: string; quote: string }>;
  };
  const closing = t('landing.closing', { returnObjects: true }) as ClosingContent;

  return (
    <Box sx={{ bgcolor: 'background.default', color: 'text.primary' }}>
      <Box
        component="section"
        id="hero"
        sx={{
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          pt: { xs: 10, md: 14 },
          pb: { xs: 8, md: 12 },
          backgroundImage: 'linear-gradient(135deg, #1b4d3e 0%, #2f765e 60%, #d9822b 130%)',
        }}
      >
        <Container maxWidth="lg">
          <Stack spacing={6} alignItems="center">
            <Stack spacing={3} alignItems="center" textAlign="center" maxWidth={{ xs: '100%', md: '70%' }}>
              <Typography variant="h1">{hero.title}</Typography>
              <Typography variant="h5" sx={{ color: (theme) => theme.palette.secondary.light }}>
                {hero.tagline}
              </Typography>
              <Typography variant="h4" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                {hero.subtitle}
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
                {hero.highlights?.map((item) => (
                  <Stack
                    key={item.label}
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={{ color: 'rgba(255,255,255,0.85)' }}
                  >
                    {highlightIcons[item.icon as HighlightIcon]}
                    <Typography variant="body2">{item.label}</Typography>
                  </Stack>
                ))}
              </Stack>
            </Stack>
            <Card
              sx={{
                bgcolor: 'rgba(255,255,255,0.12)',
                backdropFilter: 'blur(14px)',
                width: '100%',
                maxWidth: 720,
                borderRadius: 3,
                textAlign: 'left',
              }}
            >
              <CardContent>
                <Typography
                  variant="h5"
                  gutterBottom
                  sx={{ color: 'common.white', textAlign: 'center' }}
                >
                  {hero.card?.title}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: (theme) => theme.palette.secondary.light, mb: 3, fontWeight: 500 }}
                >
                  {hero.card?.description}
                </Typography>
                <Stack spacing={1.5}>
                  <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)' }} />
                  {hero.card?.details?.map((detail) => (
                    <Typography
                      key={detail}
                      variant="body2"
                      sx={{ color: 'common.white' }}
                    >
                      {detail}
                    </Typography>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Container>
      </Box>

      <Container component="section" id="presentation" maxWidth="md" sx={{ py: { xs: 8, md: 10 } }}>
        <Stack spacing={3} textAlign="center">
          <Typography variant="h2">{presentation.title}</Typography>
          <Typography variant="h5" color="text.secondary">
            {presentation.description}
          </Typography>
        </Stack>
      </Container>

      <Container component="section" id="purpose" maxWidth="lg" sx={{ py: { xs: 8, md: 10 } }}>
        <Stack spacing={3} textAlign="center" mb={4}>
          <Typography variant="h2">{purpose.title}</Typography>
          <Typography variant="body1" color="text.secondary">
            {purpose.subtitle}
          </Typography>
        </Stack>
        <Grid container spacing={4}>
          {purpose.items.map((item) => (
            <Grid item xs={12} md={4} key={item.title}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Stack spacing={2}>
                    {purposeIcons[item.icon as PurposeIcon]}
                    <Typography variant="h5">{item.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.description}
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Box component="section" id="docs" sx={{ bgcolor: 'background.paper', py: { xs: 8, md: 10 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Stack spacing={3}>
                <Typography variant="h2">{conditions.title}</Typography>
                <Typography variant="body1" color="text.secondary">
                  {conditions.subtitle}
                </Typography>
                <Stack spacing={2}>
                  {conditions.items.map((condition) => (
                    <Stack key={condition} direction="row" spacing={1.5} alignItems="flex-start">
                      <Chip label={conditions.badgeLabel} color="secondary" size="small" />
                      <Typography variant="body2" color="text.secondary">
                        {condition}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h5" gutterBottom>
                    {conditions.meetingTitle}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {conditions.meetingDescription}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container component="section" id="roadmap" maxWidth="lg" sx={{ py: { xs: 8, md: 10 } }}>
        <Stack spacing={3} textAlign="center" mb={4}>
          <Typography variant="h2">{steps.title}</Typography>
          <Typography variant="body1" color="text.secondary">
            {steps.subtitle}
          </Typography>
        </Stack>
        <Grid container spacing={4}>
          {steps.items.map((step, index) => (
            <Grid item xs={12} md={4} key={step.title}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="subtitle1" color="secondary">
                    {t('landing.steps.stepLabel', { defaultValue: 'Step' })} {index + 1}
                  </Typography>
                  <Typography variant="h5" sx={{ mt: 1 }}>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                    {step.detail}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Box
        component="section"
        id="testimonials"
        sx={{ bgcolor: 'primary.dark', color: 'primary.contrastText', py: { xs: 8, md: 10 } }}
      >
        <Container maxWidth="lg">
          <Stack spacing={2} textAlign="center" mb={4}>
            {testimonialsSection.title && <Typography variant="h2">{testimonialsSection.title}</Typography>}
            {testimonialsSection.subtitle && (
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                {testimonialsSection.subtitle}
              </Typography>
            )}
          </Stack>
          <Grid container spacing={4}>
            {testimonialsSection.items.map((testimonial) => (
              <Grid item xs={12} md={6} key={testimonial.name}>
                <Card sx={{ height: '100%', bgcolor: 'rgba(255,255,255,0.12)', color: 'common.white' }}>
                  <CardContent>
                    <Typography variant="body1" sx={{ mb: 2, color: 'common.white' }}>
                      {testimonial.quote}
                    </Typography>
                    <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                      {testimonial.name}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Box component="section" id="closing" sx={{ bgcolor: 'background.paper', py: { xs: 8, md: 10 } }}>
        <Container maxWidth="md">
          <Stack spacing={3} textAlign="center" alignItems="center">
            <Typography variant="h3">{closing.title}</Typography>
            <Typography variant="body1" color="text.secondary">
              {closing.description}
            </Typography>
            <Button
              variant="contained"
              color="secondary"
              size="large"
              sx={{ minWidth: 240 }}
              onClick={() => navigate('/signup')}
            >
              {closing.cta}
            </Button>
            <Typography variant="caption" color="text.secondary">
              {closing.helper}
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
