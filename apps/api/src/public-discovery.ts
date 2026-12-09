import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { FastifyInstance } from 'fastify';
import {
  applyDiscoveryHtml,
  discoveryLocale,
  discoveryPages,
  llmsText,
  robotsText,
  sitemapXml,
} from '../../../packages/discovery/model.ts';
import type { DiscoveryStore } from './discovery.ts';
export function publicDiscoveryRoutes(
  app: FastifyInstance,
  store: DiscoveryStore,
  templateRoot?: string,
) {
  app.get('/api/public/discovery', () => store.read());
  app.get('/robots.txt', async (_req, reply) =>
    reply.type('text/plain').send(robotsText(await store.read())),
  );
  app.get('/sitemap.xml', async (_req, reply) =>
    reply.type('application/xml').send(sitemapXml(await store.read())),
  );
  app.get('/llms.txt', async (_req, reply) =>
    reply.type('text/plain').send(llmsText(await store.read())),
  );
  if (templateRoot)
    for (const page of discoveryPages) {
      app.get('/' + page, async (req, reply) =>
        reply.redirect(
          '/' + page + '/' + (req.url.includes('?') ? '?' + req.url.split('?')[1] : ''),
        ),
      );
      app.get<{ Querystring: { lang?: string } }>('/' + page + '/', async (req, reply) => {
        const lang = discoveryLocale(req.query.lang);
        const config = await store.read();
        const template = await readFile(resolve(templateRoot, lang, page, 'index.html'), 'utf8');
        return reply
          .type('text/html')
          .header('Cache-Control', 'public, max-age=0, must-revalidate')
          .send(applyDiscoveryHtml(template, config, page, lang));
      });
    }
}
