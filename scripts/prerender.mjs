import i18n from 'i18next';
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
  ['/errors/404/', 'Page not found'],
  ['/errors/500/', 'Something went wrong'],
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
      `${['/errors/404/', '/errors/500/'].includes(routePath) ? '<meta name="robots" content="noindex, nofollow"/>' : `<link rel="canonical" href="${canonicalPath}"/>`}</head>`,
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
  if (routePath === '/errors/404/' || routePath === '/errors/500/')
    await writeFile('dist/' + routePath.split('/').filter(Boolean).at(-1) + '.html', html);
}

const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
});
try {
  const { App } = await server.ssrLoadModule('/apps/web/src/main.tsx');
  const { defaultDiscovery, metadataHtml, jsonScript, discoveryPages, discoveryLanguages } =
    await server.ssrLoadModule('/packages/discovery/model.ts');
  const config = defaultDiscovery();
  const template = await readFile('dist/index.html', 'utf8');
  for (const [routePath, title] of publicPages) {
    await i18n.changeLanguage('en');
    await writePublicPage(App, template, routePath, title);
  }
  for (const language of discoveryLanguages) {
    await i18n.changeLanguage(language);
    for (const page of discoveryPages) {
      const routePath = '/' + page + '/';
      const markup = renderToString(
        createElement(App, { initialPath: routePath + '?lang=' + language }),
      );
      const html = template
        .replace(/<title>[\s\S]*?<\/title>/, '')
        .replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
        .replace(
          '</head>',
          '<!--discovery-head-start-->' +
            metadataHtml(config, page, language) +
            '<!--discovery-head-end--><script id="site-discovery" type="application/json">' +
            jsonScript(config) +
            '</script></head>',
        )
        .replace(
          '<html lang="en">',
          '<html lang="' + (language === 'zh' ? 'zh-Hans' : language) + '">',
        )
        .replace(
          '<div id="root"></div>',
          () => '<div id="root" data-page="' + routePath + '">' + markup + '</div>',
        );
      const directory = 'dist/_pages/' + language + '/' + page;
      await mkdir(directory, { recursive: true });
      await writeFile(directory + '/index.html', html);
    }
  }
  await i18n.changeLanguage('en');
  // Live public metadata is injected by the pinned API revision before HTML reaches crawlers.
  const { rm } = await import('node:fs/promises');
  for (const page of discoveryPages) await rm('dist/' + page, { recursive: true, force: true });
  await mkdir('dist/app', { recursive: true });
  await writeFile(
    'dist/app/index.html',
    pageTitle(template, 'App').replace(
      '</head>',
      '<meta name="robots" content="noindex, nofollow"/></head>',
    ),
  );
  console.log('Prerendered public pages and generated the application entry.');
} finally {
  await server.close();
}
