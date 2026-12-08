import { canonicalAppUrl, readAppUrl } from './app-url-state.ts';
const nested: Record<string, string[]> = {
  'dialog.location-edit': ['house-edit', 'room-edit'],
  'dialog.validity-templates': ['validity-template-edit'],
  'dialog.pet-details': ['pet-tab'],
  'dialog.pet-view': ['pet-tab'],
};
/** Preserve page filters, language and anchors while changing only dialog context. */
export function dialogUrl(input: string, key: string, value: string | null) {
  if (!/^dialog\.[a-z0-9-]+$/.test(key)) throw Error('Invalid dialog key');
  const state = readAppUrl(input);
  const params = state.params;
  if (value === null) {
    params.delete(key);
    for (const child of nested[key] ?? []) params.delete('dialog.' + child);
  } else params.set(key, value);
  return canonicalAppUrl(state.basePath + (params.size ? '?' + params : '') + state.hash);
}
