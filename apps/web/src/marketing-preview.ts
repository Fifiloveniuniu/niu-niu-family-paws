import { localizedText } from './i18n.ts';
import type { PublicMarketingContent } from './public-marketing-content';

/** Owner-requested realistic mock content, restricted to the local development preview. */
export const marketingPreview =
  import.meta.env?.DEV === true &&
  typeof window !== 'undefined' &&
  ((location.hostname === 'localhost' && location.port === '4180') ||
    new URLSearchParams(location.search).get('preview') === 'sample');
export const previewContent: PublicMarketingContent = {
  stats: {
    petsCaredFor: { value: 1280, asOf: '2026-11-01T00:00:00Z' },
    groomingAppointments: { value: 864, asOf: '2026-11-01T00:00:00Z' },
    groomersTrained: { value: 36, asOf: '2026-11-01T00:00:00Z' },
  },
  testimonials: [
    {
      quote: localizedText('ui.marketingPreview.fromHerFavouriteBlanketToQuietTimePoppyS'),
      attribution: localizedText('ui.marketingPreview.poppySFamily'),
    },
    {
      quote: localizedText('ui.marketingPreview.mapleCameHomeLookingLovelyTheThoughtfulCoatCare'),
      attribution: localizedText('ui.marketingPreview.mapleSFamily'),
    },
    {
      quote: localizedText('ui.marketingPreview.aGentleWelcomeACalmLittleCornerAndPeople'),
      attribution: localizedText('ui.marketingPreview.oliveSFamily'),
    },
  ],
  studentStories: [
    {
      quote: localizedText('ui.marketingPreview.breakingEachGroomIntoSmallThoughtfulStepsHelpedMe'),
      attribution: localizedText('ui.marketingPreview.jamieBeginnerGroomingClass'),
    },
    {
      quote: localizedText('ui.marketingPreview.iLeftWithAClearerRoutineForCoatPreparation'),
      attribution: localizedText('ui.marketingPreview.alexBeginnerGroomingClass'),
    },
  ],
  spacePhotos: [],
  studentPhotos: [],
};
export const previewMessages = {
  es: {
    price: 'Consulta Precios para conocer las opciones de cuidado, peluquería y academia.',
    pending: 'Saluda a nuestro equipo',
    contactBody:
      'Visita nuestras casas de cuidado y estudio de peluquería con cita previa, o contáctanos para planificar la próxima etapa de tu mascota.',
    homeContactBody:
      'Alojamiento, un pelaje renovado o un nuevo oficio. Cuéntanos qué tienes en mente y busquemos el siguiente paso.',
  },
  en: {
    price: 'See Pricing for care, grooming, and academy options.',
    pending: 'Say hello to our team',
    contactBody:
      'Visit our care homes and grooming studio by appointment, or say hello to plan your pet’s next chapter.',
    homeContactBody:
      'Boarding, a fresh coat, or a new craft. Tell us what you have in mind and let’s find your next step.',
  },
  zh: {
    price: '在价格页面了解照护、美容及课堂选择。',
    pending: '和我们打个招呼',
    contactBody: '照护家庭与美容工作室采取预约来访，欢迎联系我们，一起安排宠物的下一段故事。',
    homeContactBody: '寄养照护、清爽美容，或是学习一门新手艺。告诉我们你的想法，一起找到下一步。',
  },
};
