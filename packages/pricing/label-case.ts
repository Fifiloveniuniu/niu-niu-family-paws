/** Presentation only: saved price labels and matching identifiers are never rewritten. */
export function sentenceCaseRateLabel(label: string) {
  const clean = label
    .trim()
    .replace(/^\+\s*/, '')
    .replace(/\s*\+\s*\$\s*[\d.,]+/g, '')
    .toLowerCase()
    .replace(/\blbs\b/g, 'lb')
    .replace(/dog\s*-\s*/g, 'dog · ')
    .replace(/\s*\/\s*/g, ' / ')
    .replace(/\bhair cut\b/g, 'haircut')
    .replace(/\bde matting\b/g, 'dematting')
    .replace(/\bmins\b/g, 'min')
    .replace(/^x[ -]?small\b/, 'x-small')
    .replace(/^x[ -]?large\b/, 'x-large')
    .replace(/\busd\b/g, 'USD');
  return clean.replace(/\p{L}/u, (char) => char.toUpperCase());
}
