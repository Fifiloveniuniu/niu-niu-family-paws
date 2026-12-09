import manifest from '../../../packages/brand/owner-photos.json';
import business from './business-brand';
import { englishCatalog, localizedText } from './i18n';
import type { PublicPhoto } from './public-marketing-content';

/** Owner-supplied public photos, placed by their subject without invented names or stories. */
export const ownerPhotos = Object.fromEntries(
  manifest.map((photo) => [
    photo.id,
    {
      src: business.graphics[photo.asset as keyof typeof business.graphics],
      caption: localizedText(photo.captionKey as keyof typeof englishCatalog),
      alt: localizedText(photo.captionKey as keyof typeof englishCatalog),
      inset: photo.inset === true,
    } satisfies PublicPhoto,
  ]),
);
export function servicePhotos(kind: string): PublicPhoto[] {
  return manifest
    .filter((photo) => photo.collection === kind)
    .map((photo) => ownerPhotos[photo.id]);
}
