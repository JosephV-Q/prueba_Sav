# Savora — Suite de Administración Gastronómica

Proyecto dividido en **Frontend** (React + Vite + Tailwind CSS) y **Backend** (Express + JWT + Neon PostgreSQL), listo para desplegar en **Vercel**.

## Estructura del Proyecto

- `frontend/` — Interfaz web para Cliente, Mesero, Jefe de Cocina, Administrativo y Contador.
- `backend/` — API REST (`/api/*`), autenticación por usuario/rol y conexión a **Neon DB** (`@neondatabase/serverless`).
- `api/` — Punto de entrada Serverless para Vercel (`/api/[...slug].js`).
- `vercel.json` — Configuración de build y rutas SPA + API en Vercel.

## Usuarios Iniciales del Sistema

Contraseña estándar para todos los usuarios demo: **`Savora2026!`**

| Usuario | Correo | Rol | Módulo |
| :--- | :--- | :--- | :--- |
| Valeria Gómez | `valeria@savora.app` | `cliente` | Carta y Compras |
| Lucía Fernández | `lucia@savora.app` | `cliente` | Carta y Compras |
| Camila Rodríguez | `camila@savora.app` | `mesero` | Salón y POS |
| Mateo Valdivia | `mateo@savora.app` | `mesero` | Salón y POS |
| Sofía Lin | `sofia@savora.app` | `mesero` | Salón y POS |
| Chef Alejandro Cruz | `alejandro@savora.app` | `cocina` | KDS Cocina e Insumos |
| Diego Paredes | `diego@savora.app` | `cocina` | KDS Cocina e Insumos |
| Elena Morales | `elena@savora.app` | `admin` | Gerencia (acceso completo) |
| Carlos Mendoza | `carlos@savora.app` | `contador` | Contabilidad y Facturas |

Además, cualquier cliente nuevo puede registrarse desde la pestaña **Nuevo Cliente** en el Login.

---

## 1. Ejecución Local

1. Instalar dependencias de Frontend y Backend:
   ```bash
   npm run install:all
   ```
2. (Opcional para pruebas con Neon DB en local) Copia `backend/.env.example` a `backend/.env` y pega tu `DATABASE_URL` de Neon.
   > Si dejas `DATABASE_URL` vacío en local, el backend funciona automáticamente en **Modo Demo en Memoria** para que puedas probar todo sin errores.
3. Si configuraste `DATABASE_URL`, inicializa las tablas y usuarios en Neon DB:
   ```bash
   npm run db:init
   ```
   *(También se auto-inicializa automáticamente en la primera petición si las tablas no existen).*
4. Inicia Backend + Frontend juntos:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend: `http://localhost:4000`

---

## 2. Conectar Neon DB

1. Crea un proyecto gratuito en [Neon Console](https://console.neon.tech).
2. Copia el **Connection String** (formato `postgresql://neondb_owner:...@ep-...neon.tech/neondb?sslmode=require`).
3. Opcionalmente puedes ejecutar `backend/db/schema.sql` desde el SQL Editor de Neon, o simplemente dejar que el backend cree las tablas y cargue los usuarios iniciales automáticamente al recibir la primera petición (o ejecutar `npm run db:init`).

---

## 3. Desplegar en Vercel

1. Sube la carpeta `Savora` a GitHub/GitLab o usa `vercel` CLI desde la raíz de `Savora`.
2. En **Vercel → Project Settings → Environment Variables**, agrega:
   - `DATABASE_URL` = tu cadena de conexión de Neon PostgreSQL.
   - `JWT_SECRET` = una clave secreta larga y segura para firmar las sesiones.
3. Vercel detectará `vercel.json` automáticamente:
   - Instalará dependencias de `backend/` y `frontend/`.
   - Compilará el Frontend en `frontend/dist`.
   - Publicará la API en `/api/*` como Serverless Function conectada a Neon DB.
