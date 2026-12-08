import { resolve } from 'node:path';
import { businessCardAssets, businessConfigPath } from './business-card.mjs';

export default function businessCardPlugin() {
  return {
    name: 'shared-business-card',
    async generateBundle() {
      for (const [name, source] of Object.entries(await businessCardAssets()))
        this.emitFile({ type: 'asset', fileName: `business-card/${name}`, source });
    },
    configureServer(server) {
      server.watcher.add(businessConfigPath);
      server.watcher.on('change', (file) => {
        if (file === businessConfigPath || file.startsWith(resolve('public/images/marketing')))
          server.ws.send({ type: 'full-reload' });
      });
      server.middlewares.use(async (request, response, next) => {
        const path = request.url?.split('?')[0];
        if (!path?.startsWith('/business-card/')) return next();
        const name = path.slice('/business-card/'.length) || 'index.html';
        if (!['index.html', 'front.svg', 'back.svg', 'preview.svg'].includes(name)) return next();
        try {
          const assets = await businessCardAssets();
          response.setHeader(
            'Content-Type',
            name.endsWith('.svg') ? 'image/svg+xml' : 'text/html; charset=utf-8',
          );
          response.setHeader('Cache-Control', 'no-store');
          response.end(assets[name]);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}
