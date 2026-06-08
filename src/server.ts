import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { AppDataSource } from './server/database/data-source';
import { seedAdmin } from './server/database/seed';
import authRoutes from './server/routes/auth.routes';
import productRoutes from './server/routes/product.routes';
import orderRoutes from './server/routes/order.routes';
import categoryRoutes from './server/routes/category.routes';
import uploadRoutes from './server/routes/upload.routes';
import favoriteRoutes from './server/routes/favorite.routes';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

// Parse JSON request bodies
app.use(express.json());

// Database initialization (lazy — connects on first API request)
let dbInitialized = false;
async function initializeDatabase(): Promise<void> {
  if (!dbInitialized) {
    await AppDataSource.initialize();
    await seedAdmin();
    dbInitialized = true;
    console.log('✅ Banco de dados inicializado com sucesso!');
  }
}

// Ensure DB is ready before handling API requests
app.use('/api', async (_req, res, next) => {
  try {
    await initializeDatabase();
    next();
  } catch (err) {
    console.error('❌ Erro ao inicializar banco de dados:', err);
    res.status(500).json({ error: 'Banco de dados não disponível' });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/produtos', productRoutes);
app.use('/api/pedidos', orderRoutes);
app.use('/api/categorias', categoryRoutes);
app.use('/api/favoritos', favoriteRoutes);
app.use('/api/upload', uploadRoutes);

// Serve runtime uploads statically
app.use('/uploads', express.static(join(process.cwd(), 'uploads')));

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
