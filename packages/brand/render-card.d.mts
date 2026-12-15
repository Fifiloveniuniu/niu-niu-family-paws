export type CardElement = {
  type: 'background' | 'text' | 'rect' | 'logo' | 'qr';
  face: 'front' | 'back';
  [key: string]: string | number | boolean;
};
export type CardOverrides = Record<string, Record<string, string | number | boolean>>;
export const cardStyles: string[];
export function cardArtworkAssets(style: string): string[];
export function cardArtworkPath(business: unknown, asset: string): string | undefined;
export function cardArtworkAsset(style: string): string | undefined;
export function colorContrast(a: string, b: string): number;
export function sanitizeCardOverrides(
  business: unknown,
  style: string,
  overrides: unknown,
): CardOverrides;
export function getCardElements(
  business: unknown,
  style?: string,
  overrides?: CardOverrides,
): Record<string, CardElement>;
export function renderBusinessCard(
  business: unknown,
  assets: {
    logo: string;
    illustrations?: Record<string, string>;
    lora: string;
    nunito: string;
    caveat?: string;
    chinese?: string;
    vietnamese?: string;
    korean?: string;
    embedFonts?: boolean;
    licenses: string;
  },
  language?: string,
  style?: string,
  overrides?: CardOverrides,
): Record<string, string>;
