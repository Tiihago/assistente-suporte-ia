import multer from 'multer';
import { AppError } from '../errors.js';
import { logger } from '../logger.js';

function toAppError(error) {
  if (error instanceof AppError) return error;
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    return new AppError(tooLarge ? 413 : 400, error.code, tooLarge ? 'O arquivo passa de 5 MB.' : 'Envio inválido.');
  }
  if (error.type === 'entity.parse.failed') return new AppError(400, 'INVALID_JSON', 'JSON inválido.');
  if (error.type === 'entity.too.large') return new AppError(413, 'BODY_TOO_LARGE', 'Conteúdo grande demais.');
  return null;
}

// eslint-disable-next-line no-unused-vars -- o Express reconhece o tratador pelos 4 parâmetros
export function errorHandler(error, req, res, _next) {
  const known = toAppError(error);
  if (!known) logger.error('unexpected_error', { requestId: req.id, message: error.message, stack: error.stack });
  const { status, code, message } = known ?? { status: 500, code: 'INTERNAL_ERROR', message: 'Erro interno. Tente de novo.' };
  res.status(status).json({ error: { code, message, requestId: req.id } });
}
