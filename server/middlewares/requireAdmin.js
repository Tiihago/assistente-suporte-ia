import { createHash, timingSafeEqual } from 'node:crypto';
import { AppError } from '../errors.js';

const digest = (value) => createHash('sha256').update(value).digest();

// Sem ADMIN_TOKEN configurado, a rota fica fechada (e não aberta para todos).
export const createRequireAdmin = (adminToken) => (req, _res, next) => {
  if (!adminToken) throw new AppError(403, 'ADMIN_DISABLED', 'Configure ADMIN_TOKEN no .env para usar esta função.');
  const received = req.get('authorization')?.replace(/^Bearer /, '') ?? '';
  if (!timingSafeEqual(digest(received), digest(adminToken))) throw new AppError(401, 'UNAUTHORIZED', 'Token de administrador inválido.');
  next();
};
