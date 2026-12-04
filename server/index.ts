import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { initDatabase } from './db.ts';
import { seedDatabaseIfEmpty } from './seed.ts';
import { coreRouter } from './routesCore.ts';
import { academicRouter } from './routesAcademic.ts';
import { operationsRouter } from './routesOperations.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'coaching-demo', time: new Date().toISOString() });
});

app.use('/api', coreRouter);
app.use('/api', academicRouter);
app.use('/api', operationsRouter);

const distDir = path.join(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('sw.js') || filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        }
      },
    })
  );
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      next();
      return;
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function bootstrap() {
  initDatabase();
  await seedDatabaseIfEmpty();
  app.listen(PORT, () => {
    console.log(`Coaching Demo Backend running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start VIDYAVERSE Coaching OS:', err);
  process.exit(1);
});
