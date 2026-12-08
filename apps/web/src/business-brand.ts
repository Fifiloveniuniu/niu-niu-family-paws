import business from '../../../packages/brand/business.json';

export default business;

export function brandText(text: Record<string, string>, language: string) {
  return text[language] ?? text.en;
}

export function businessContacts(language: string) {
  return Object.entries(business.contact)
    .map(([kind, value]) => ({
      kind,
      label: brandText(
        business.contactLabels[kind as keyof typeof business.contactLabels],
        language,
      ),
      value,
      href: kind === 'email' ? `mailto:${value}` : kind === 'phone' ? `tel:${value}` : undefined,
    }))
    .filter(({ value }) => value.trim());
}

export function businessName(language: string) {
  return brandText({ en: business.name, ...business.localizedNames }, language);
}
