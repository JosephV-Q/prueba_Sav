import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import restaurantRoutes from './routes/restaurant.js';
import { hasDatabaseUrl } from './db/client.js';

const app = express();

const corsOptions = {
  origin: '*',
  methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '1mb' }));

app.get(['/', '/api', '/api/health'], (_req, res) => {
  res.json({
    ok: true,
    service: 'savora-backend',
    storageMode: hasDatabaseUrl() ? 'neon-postgres' : 'memory-demo',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api', restaurantRoutes);

app.use((err, _req, res, _next) => {
  if (!res.getHeader('Access-Control-Allow-Origin')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Error interno en el servidor Savora.',
  });
});

export default app;
