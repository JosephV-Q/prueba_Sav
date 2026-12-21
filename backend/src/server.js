import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import app from './app.js';
import { hasDatabaseUrl } from './db/client.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = Number(process.env.PORT || 4000);

app.listen(PORT, () => {
  console.log(`Savora Backend escuchando en http://localhost:${PORT}`);
  console.log(
    `Modo de almacenamiento: ${
      hasDatabaseUrl()
        ? 'Neon PostgreSQL (DATABASE_URL detectado)'
        : 'Demo en memoria (configura DATABASE_URL en backend/.env para usar Neon DB)'
    }`
  );
});
