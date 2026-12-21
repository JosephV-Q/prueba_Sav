import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import restaurantRoutes from './routes/restaurant.js';
import { hasDatabaseUrl } from './db/client.js';

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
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
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Error interno en el servidor Savora.',
  });
});

export default app;
