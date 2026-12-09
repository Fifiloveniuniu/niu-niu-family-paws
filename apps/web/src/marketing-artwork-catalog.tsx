import { ErrorArtwork } from './marketing-error-page';
/** Original site artwork. Exported from the components used by the public pages. */
import { createElement, type ReactNode } from 'react';
import HomeIllustration from './home-illustration';
import { GardenArch, GardenBranch, GardenBlossom, GardenFlower, GardenTrail } from './garden-art';
import StoryLandscape, { CareSymbol } from './story-landscape';
import { PetPortrait } from './marketing-sections';
import { ServiceSymbol, CareHomeArtwork } from './marketing-pages';
import { MetricArtwork } from './marketing-home-sections';
import { NavIcon, navIcons } from './marketing-shell';
import './i18n';
import MarketingPageArtwork, {
  MarketingDetailIcon,
  PricingCalculatorArtwork,
  DogWalkingArtwork,
  PricingServiceIcon,
  PricingNoteArtwork,
  PriceCategoryArtwork,
  WeightBandArtwork,
  CoatCueArtwork,
  type CoatCueKind,
  PreparationArtwork,
  CarePrincipleArtwork,
} from './marketing-page-artwork';
import Icon from './icons';
import { AccountArtwork } from './site-account-link';

export const marketingArtwork: { id: string; node: ReactNode }[] = [
  { id: 'error-404', node: <ErrorArtwork code={404} /> },
  { id: 'error-500', node: <ErrorArtwork code={500} /> },
  ...['personal', 'expectations', 'answers'].map((name, index) => ({
    id: 'care-' + name,
    node: <CarePrincipleArtwork kind={index + 1} />,
  })),
  ...['food', 'notes', 'comfort', 'arrival'].map((name, index) => ({
    id: 'prepare-' + name,
    node: <PreparationArtwork kind={index + 1} />,
  })),
  ...['boarding', 'price2.jpg', 'price3.jpg', 'price4.jpg', 'package', 'other'].map(
    (kind, index) => ({
      id: [
        'price-boarding',
        'price-bath',
        'price-grooming',
        'price-cat',
        'price-packages',
        'price-care',
      ][index],
      node: <PricingServiceIcon kind={kind} />,
    }),
  ),
  ...(
    [
      'short',
      'long',
      'double',
      'straight',
      'wavy',
      'curly',
      'body',
      'back',
      'belly',
      'paws',
      'ears',
      'tooth',
      'flea',
    ] as CoatCueKind[]
  ).map((kind) => ({ id: 'coat-cue-' + kind, node: <CoatCueArtwork kind={kind} /> })),
  { id: 'pricing-weight-range', node: <WeightBandArtwork minimum={16} maximum={35} limit={85} /> },
  { id: 'price-category-bath', node: <PriceCategoryArtwork species="dog" size={1} coat="short" /> },
  {
    id: 'price-category-grooming',
    node: <PriceCategoryArtwork species="dog" size={2} coat="curly" />,
  },
  { id: 'price-category-cat', node: <PriceCategoryArtwork species="cat" coat="long" deep /> },
  { id: 'price-category-rabbit', node: <PriceCategoryArtwork species="rabbit" /> },
  ...['visit', 'walk', 'training'].map((kind) => ({
    id: 'estimate-service-' + kind,
    node: <PricingServiceIcon kind={kind} />,
  })),
  ...(['daily', 'holiday', 'booking'] as const).map((kind) => ({
    id: 'pricing-note-' + kind,
    node: <PricingNoteArtwork kind={kind} />,
  })),
  ...['table-service', 'table-price', 'table-savings'].map((kind) => ({
    id: kind,
    node: <PricingServiceIcon kind={kind} />,
  })),
  { id: 'dog-walking-scene', node: <DogWalkingArtwork /> },
  { id: 'calculator-scale', node: <PricingCalculatorArtwork /> },
  ...(['heart', 'sms', 'wechat', 'chat', 'tag', 'question'] as const).map((kind) => ({
    id: 'detail-' + kind,
    node: <MarketingDetailIcon kind={kind} />,
  })),
  ...(['about', 'services', 'pricing', 'faq', 'contact', 'spaces', 'academy'] as const).map(
    (kind) => ({
      id: 'page-' + kind,
      node: <MarketingPageArtwork kind={kind} />,
    }),
  ),
  { id: 'trail', node: <GardenTrail /> },
  { id: 'account', node: <AccountArtwork /> },
  ...(['menu', 'close', 'globe', 'chevron-down'] as const).map((name) => ({
    id: 'control-' + name,
    node: <Icon name={name} />,
  })),
  { id: 'hero', node: <HomeIllustration /> },
  { id: 'arch', node: <GardenArch /> },
  { id: 'branch', node: <GardenBranch /> },
  { id: 'blossom', node: <GardenBlossom /> },
  { id: 'flower', node: <GardenFlower /> },
  { id: 'landscape', node: <StoryLandscape /> },
  { id: 'care-home', node: <CareHomeArtwork /> },
  ...(['dog', 'cat', 'rabbit'] as const).map((species) => ({
    id: 'portrait-' + species,
    node: <PetPortrait species={species} />,
  })),
  ...(['day', 'night', 'grooming', 'academy', 'visit', 'walk'] as const).map((kind) => ({
    id: 'service-' + kind,
    node: <ServiceSymbol kind={kind} />,
  })),
  ...(['heart', 'orbit', 'check'] as const).map((kind) => ({
    id: 'care-' + kind,
    node: <CareSymbol kind={kind} />,
  })),
  ...(['petsCaredFor', 'groomingAppointments', 'groomersTrained'] as const).map((kind) => ({
    id: 'metric-' + kind,
    node: <MetricArtwork kind={kind} />,
  })),
  ...Object.keys(navIcons).map((kind) => ({
    id: 'navigation-' + kind,
    node: createElement(NavIcon, { kind }),
  })),
  ...Object.keys(navIcons).map((kind) => ({
    id: 'navigation-' + kind + '-filled',
    node: createElement(NavIcon, { kind, filled: true }),
  })),
];
