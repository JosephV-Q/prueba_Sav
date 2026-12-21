import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { ensureDbReady, hasDatabaseUrl } from '../src/db/client.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function main() {
  if (!hasDatabaseUrl()) {
    console.error('❌ DATABASE_URL no está definido en backend/.env');
    console.error('Agrega tu cadena de conexión de Neon PostgreSQL antes de ejecutar db:init.');
    process.exit(1);
  }

  console.log('Conectando a Neon PostgreSQL...');
  await ensureDbReady();
  console.log('✅ Tablas creadas y datos iniciales (usuarios, menú, mesas, órdenes, stock, empleados, facturas, egresos) cargados en Neon DB.');
}

main().catch((err) => {
  console.error('❌ Error inicializando Neon DB:', err);
  process.exit(1);
});
