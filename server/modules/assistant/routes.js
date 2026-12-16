import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { validate } from '../../middlewares/validate.js';

const askSchema = z.object({ question: z.string().trim().min(3, 'Escreva uma pergunta').max(1000, 'Use até 1000 caracteres') });

export function assistantRoutes(service, { askLimit = 20 } = {}) {
  const limiter = rateLimit({
    windowMs: 60_000,
    limit: askLimit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: 'RATE_LIMITED', message: 'Muitas perguntas seguidas. Aguarde um minuto.' } },
  });
  return Router().post('/', limiter, validate(askSchema), async (req, res) => {
    res.json(await service.ask(req.valid.question));
  });
}
