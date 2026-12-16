import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { validate } from '../../middlewares/validate.js';
import { CATEGORIES, PRIORITIES } from '../assistant/prompt.js';

const ticketSchema = z.object({
  requestId: z.uuid(),
  question: z.string().trim().min(3).max(1000),
  summary: z.string().trim().min(3, 'Descreva o problema').max(500),
  category: z.enum(CATEGORIES),
  priority: z.enum(PRIORITIES),
  contact: z.string().trim().min(3, 'Informe um e-mail ou ramal').max(200),
});

export function ticketsRoutes(repository, requireAdmin) {
  const limiter = rateLimit({
    windowMs: 60_000,
    limit: 10,
    message: { error: { code: 'RATE_LIMITED', message: 'Muitos chamados seguidos. Aguarde um minuto.' } },
  });
  return Router()
    .get('/', requireAdmin, async (_req, res) => res.json({ tickets: await repository.list() }))
    .post('/', limiter, validate(ticketSchema), async (req, res) => {
      const { ticket, created } = await repository.create(req.valid);
      res.status(created ? 201 : 200).json({ ticket });
    });
}
