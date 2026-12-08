import { uiText, uiValue } from './i18n';

export function serviceContent() {
  const services: {
    id: string;
    name: string;
    tag: string;
    body: string;
    note: string;
    kind: 'day' | 'night' | 'grooming' | 'academy' | 'visit' | 'walk';
  }[] = uiValue('ui.marketingPages.content1') as {
    id: string;
    name: string;
    tag: string;
    body: string;
    note: string;
    kind: 'day' | 'night' | 'grooming' | 'academy' | 'visit' | 'walk';
  }[];
  const offered = services.filter((service) => service.id !== 'daycare');
  offered.splice(
    2,
    0,
    {
      id: 'drop-in',
      name: uiText('ui.marketingPages.dropInVisits'),
      tag: uiText('ui.marketingPages.aLittleCareRightAtHome'),
      body: uiText('ui.marketingPages.visitsToProvideCareForYourPetsInTheir'),
      note: uiText('ui.marketingPages.confirmCareTasksServiceAreaVisitLengthAvailabilityAnd'),
      kind: 'visit' as const,
    },
    {
      id: 'dog-walking',
      name: uiText('ui.marketingPages.dogWalking'),
      tag: uiText('ui.marketingPages.aWalkAndALittleCompany'),
      body: uiText('ui.marketingPages.walksForYourDogWithCompanyAlongTheWay'),
      note: uiText('ui.marketingPages.confirmYourDogSNeedsServiceAreaWalkLength'),
      kind: 'walk' as const,
    },
  );
  return offered;
}
