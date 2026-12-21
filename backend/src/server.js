import 'dotenv/config';
import app from './app.js';
import { hasDatabaseUrl } from './db/client.js';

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
