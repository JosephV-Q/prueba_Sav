import { Router } from 'express';
import bcrypt from 'bcryptjs';
import {
  ALLOWED_ROLES,
  createUser,
  findUserByEmail,
  findUserById,
  listDemoUsers,
} from '../db/repository.js';
import { requireAuth, signAuthToken } from '../middleware/auth.js';

const router = Router();

router.get('/users', async (_req, res, next) => {
  try {
    const users = await listDemoUsers();
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Ingresa tu correo y contraseña.' });
    }

    const found = await findUserByEmail(email);
    if (!found || !found.passwordHash) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const valid = await bcrypt.compare(password, found.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const user = {
      id: found.id,
      email: found.email,
      fullName: found.fullName,
      role: found.role,
      area: found.area,
      avatarInitials: found.avatarInitials,
    };
    const token = signAuthToken(user);
    return res.json({ token, user });
  } catch (err) {
    return next(err);
  }
});

router.post('/register', async (req, res, next) => {
  try {
    const { fullName, email, password, role = 'cliente', area = '' } = req.body || {};
    if (!fullName?.trim() || !email?.trim() || !password || password.length < 6) {
      return res.status(400).json({
        error: 'Nombre completo, correo válido y contraseña de al menos 6 caracteres son requeridos.',
      });
    }

    const normalizedRole = String(role || 'cliente').trim().toLowerCase();
    if (!ALLOWED_ROLES.includes(normalizedRole)) {
      return res.status(400).json({
        error: `Rol inválido. Los roles permitidos son: ${ALLOWED_ROLES.join(', ')}.`,
      });
    }

    const user = await createUser({
      fullName,
      email,
      password,
      role: normalizedRole,
      area,
    });
    const token = signAuthToken(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});

export default router;
