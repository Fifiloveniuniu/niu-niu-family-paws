import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, relative, sep, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  cardArtworkAssets,
  cardArtworkPath,
  renderBusinessCard,
} from '../packages/brand/render-card.mjs';

const root = resolve(import.meta.dirname, '..');
export const businessConfigPath = resolve(root, 'packages/brand/business.json');

export async function businessCardAssets(config, language = 'en', style = 'classic') {
  const business = config ?? JSON.parse(await readFile(businessConfigPath, 'utf8'));
  const website = new URL(business.website);
  if (website.protocol !== 'https:') throw Error('The public website must use HTTPS.');
  for (const color of Object.values(business.colors))
    if (!/^#[0-9a-f]{6}$/i.test(color)) throw Error('Brand colors must be six-digit hex colors.');
  const publicRoot = resolve(root, 'public');
  const logoPath = resolve(publicRoot, '.' + business.logo);
  if (!business.logo.startsWith('/') || relative(publicRoot, logoPath).startsWith('..' + sep))
    throw Error('The logo must be a local public asset.');
  const mediaTypes = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
  };
  const mime = mediaTypes[extname(logoPath).toLowerCase()];
  if (!mime) throw Error('Unsupported logo format.');
  const logo = `data:${mime};base64,${(await readFile(logoPath)).toString('base64')}`;
  const [lora, nunito, caveat, chinese, vietnamese, korean] = await Promise.all(
    ['lora', 'nunito', 'caveat', 'brand-chinese', 'brand-vietnamese', 'brand-korean'].map(
      async (name) => (await readFile(resolve(publicRoot, `fonts/${name}.ttf`))).toString('base64'),
    ),
  );
  const licenses = (
    await Promise.all(
      [
        'Lora-OFL.txt',
        'Nunito-Sans-OFL.txt',
        'Caveat-OFL.txt',
        'zcoolkuaile-OFL.txt',
        'mali-OFL.txt',
        'jua-OFL.txt',
      ].map((name) => readFile(resolve(publicRoot, 'fonts', name), 'utf8')),
    )
  ).join('\n\n');
  const illustrations = {};
  for (const assetName of cardArtworkAssets(style)) {
    const source = cardArtworkPath(business, assetName);
    const path = resolve(publicRoot, '.' + source);
    if (!source?.startsWith('/') || relative(publicRoot, path).startsWith('..' + sep))
      throw Error('Artwork must be local.');
    const artworkType = mediaTypes[extname(path).toLowerCase()];
    if (!artworkType) throw Error('Unsupported artwork format.');
    illustrations[assetName] =
      `data:${artworkType};base64,${(await readFile(path)).toString('base64')}`;
  }
  return renderBusinessCard(
    business,
    { logo, lora, nunito, caveat, chinese, vietnamese, korean, licenses, illustrations },
    language,
    style,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const destination = resolve(root, 'output/business-card');
  await mkdir(destination, { recursive: true });
  for (const [name, content] of Object.entries(
    await businessCardAssets(undefined, process.argv[2] ?? 'en', process.argv[3] ?? 'classic'),
  ))
    await writeFile(resolve(destination, name), content);
  console.log('Generated standalone SVG cards and preview in output/business-card/');
}
