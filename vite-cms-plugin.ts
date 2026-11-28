import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

export function localCmsPlugin(): Plugin {
  return {
    name: 'sunday-brew-local-cms',
    configureServer(server) {
      const rootDir = server.config.root;
      const storePath = path.resolve(rootDir, 'src/data/cms-store.json');
      const defaultPath = path.resolve(rootDir, 'src/data/cms-default.json');
      const uploadDir = path.resolve(rootDir, 'public/uploads/cms');

      const ensureDirs = () => {
        fs.mkdirSync(path.dirname(storePath), { recursive: true });
        fs.mkdirSync(uploadDir, { recursive: true });
      };

      const readBody = (req: NodeJS.ReadableStream): Promise<string> =>
        new Promise((resolve, reject) => {
          const chunks: Buffer[] = [];
          req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
          req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
          req.on('error', reject);
        });

      server.middlewares.use('/api/cms', async (req, res, next) => {
        const urlPath = req.url?.split('?')[0] || '/';
        res.setHeader('Content-Type', 'application/json; charset=utf-8');

        try {
          if (req.method === 'GET' && urlPath === '/') {
            ensureDirs();
            const target = fs.existsSync(storePath) ? storePath : defaultPath;
            if (!fs.existsSync(target)) {
              res.statusCode = 404;
              res.end(JSON.stringify({ error: 'CMS store not initialized' }));
              return;
            }
            const raw = fs.readFileSync(target, 'utf8');
            res.statusCode = 200;
            res.end(raw);
            return;
          }

          if (req.method === 'POST' && urlPath === '/save') {
            ensureDirs();
            const body = await readBody(req);
            const parsed = JSON.parse(body);
            fs.writeFileSync(storePath, JSON.stringify(parsed, null, 2), 'utf8');
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true }));
            return;
          }

          if (req.method === 'POST' && urlPath === '/reset') {
            ensureDirs();
            if (!fs.existsSync(defaultPath)) {
              res.statusCode = 404;
              res.end(JSON.stringify({ error: 'Default CMS snapshot missing' }));
              return;
            }
            const raw = fs.readFileSync(defaultPath, 'utf8');
            fs.writeFileSync(storePath, raw, 'utf8');
            res.statusCode = 200;
            res.end(raw);
            return;
          }

          if (req.method === 'POST' && urlPath === '/upload') {
            ensureDirs();
            const body = await readBody(req);
            const { slotId, filename, dataUrl } = JSON.parse(body) as {
              slotId: string;
              filename: string;
              dataUrl: string;
            };

            if (!dataUrl || typeof dataUrl !== 'string') {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Missing file payload' }));
              return;
            }

            const match = /^data:([^;]+);base64,(.+)$/s.exec(dataUrl);
            if (!match) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Invalid base64 data URL' }));
              return;
            }

            const mime = match[1].toLowerCase();
            const base64Data = match[2];
            const extMap: Record<string, string> = {
              'image/png': 'png',
              'image/jpeg': 'jpg',
              'image/jpg': 'jpg',
              'image/webp': 'webp',
              'image/svg+xml': 'svg',
              'image/gif': 'gif',
            };
            const extFromName = path.extname(filename || '').replace('.', '').toLowerCase();
            const ext = extMap[mime] || (['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(extFromName) ? extFromName : 'png');

            const safeSlot = (slotId || 'asset').replace(/[^a-zA-Z0-9_-]/g, '-');
            const outName = `${safeSlot}-${Date.now()}.${ext}`;
            const outPath = path.join(uploadDir, outName);
            fs.writeFileSync(outPath, Buffer.from(base64Data, 'base64'));

            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true, url: `/uploads/cms/${outName}` }));
            return;
          }

          next();
        } catch (error) {
          res.statusCode = 500;
          res.end(
            JSON.stringify({
              error: error instanceof Error ? error.message : 'CMS server error',
            }),
          );
        }
      });
    },
  };
}
