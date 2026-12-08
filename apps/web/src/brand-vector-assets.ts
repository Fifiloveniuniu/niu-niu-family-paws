import { cardDesigns } from '../../../packages/brand/card-designs.mjs';
import { cardIcons, cardIconLicense } from '../../../packages/brand/card-icons.mjs';
import business from './business-brand';
import { uiText, resolveLanguage } from './i18n';
const uri = (body: string, viewBox: string) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}<metadata>${cardIconLicense.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</metadata></svg>`,
  );
export const vectorAssets: Record<string, string> = {};
for (const [id, body] of Object.entries(cardIcons))
  vectorAssets['icon:' + id] = uri(
    `<g fill="${id === 'wechat' ? '#4b3028' : 'none'}" stroke="${id === 'wechat' ? 'none' : '#4b3028'}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</g>`,
    '-2 -2 28 28',
  );
for (const [id, design] of Object.entries(cardDesigns))
  for (const [side, body] of [
    ['front', design.artwork],
    ['back', design.backArtwork],
  ])
    if (body) vectorAssets[`art:${id}:${side}`] = uri(body, '0 0 1050 600');
export function vectorAssetLabel(key: string, language: string) {
  const [, id, side] = key.split(':');
  const lang = resolveLanguage(language);
  if (key.startsWith('art:'))
    return uiText('ui.branding.style' + id) + ' · ' + uiText('ui.branding.' + side);
  if (id === 'sms') return business.card.smsLabel[lang];
  if (id === 'wechat') return business.contactLabels.wechat[lang];
  if (id === 'globe') return uiText('ui.branding.website');
  return business.card.serviceIcons.find((service) => service.icon === id)?.label[lang] ?? id;
}
