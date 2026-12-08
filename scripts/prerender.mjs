import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const business = JSON.parse(
  await readFile(new URL('../packages/brand/business.json', import.meta.url), 'utf8'),
);
const htmlText = (value) =>
  value.replace(
    /[&<>"]/g,
    (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character],
  );

const publicPages = [
  ['/home/', 'Home'],
  ['/', 'Home'],
  ['/services/', 'Services'],
  ['/about/', 'About us'],
  ['/faqs/', 'FAQs'],
  ['/pricing/', 'Pricing'],
  ['/spaces/', 'Our Spaces'],
  ['/academy/', 'Grooming Academy'],
  ['/contact/', 'Contact us'],
  ['/404/', 'Page not found'],
  ['/500/', 'Something went wrong'],
];

function pageTitle(template, title) {
  return template.replace(
    /<title>.*?<\/title>/,
    `<title>${htmlText(title)} · ${htmlText(business.name)}</title>`,
  );
}

function publicPageHtml(template, routePath, title, markup) {
  const canonicalPath = routePath === '/' ? '/home/' : routePath;
  return pageTitle(template, title)
    .replace(
      '</head>',
      `${['/404/', '/500/'].includes(routePath) ? '<meta name="robots" content="noindex, nofollow"/>' : `<link rel="canonical" href="${canonicalPath}"/>`}</head>`,
    )
    .replace(
      '<div id="root"></div>',
      () => `<div id="root" data-page="${routePath}">${markup}</div>`,
    );
}

async function writePublicPage(App, template, routePath, title) {
  const markup = renderToString(createElement(App, { initialPath: routePath }));
  if (!/<h1(?:\s[^>]*)?>/.test(markup)) throw new Error('Missing public heading: ' + routePath);
  const directory = routePath === '/' ? 'dist' : 'dist' + routePath;
  const destination = directory + '/index.html';
  await mkdir(directory, { recursive: true });
  const html = publicPageHtml(template, routePath, title, markup);
  await writeFile(destination, html);
  if (routePath === '/404/' || routePath === '/500/')
    await writeFile('dist/' + routePath.slice(1, -1) + '.html', html);
}

const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
});
try {
  const { App } = await server.ssrLoadModule('/apps/web/src/main.tsx');
  const template = await readFile('dist/index.html', 'utf8');
  for (const [routePath, title] of publicPages)
    await writePublicPage(App, template, routePath, title);
  await mkdir('dist/app', { recursive: true });
  await writeFile('dist/app/index.html', pageTitle(template, 'App'));
  console.log('Prerendered public pages and generated the application entry.');
} finally {
  await server.close();
}
