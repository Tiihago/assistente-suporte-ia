import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { validate } from '../../middlewares/validate.js';

const feedbackSchema = z.object({
  answerId: z.uuid(),
  question: z.string().trim().min(3).max(1000),
  sourceTitle: z.string().trim().max(500).nullish().transform((value) => value || null),
  helpful: z.boolean(),
});

export function feedbackRoutes(repository, requireAdmin) {
  const limiter = rateLimit({
    windowMs: 60_000,
    limit: 30,
    message: { error: { code: 'RATE_LIMITED', message: 'Muitas avaliações seguidas. Aguarde um minuto.' } },
  });
  return Router()
    .get('/', requireAdmin, async (_req, res) => {
      const [summary, notHelpful] = await Promise.all([repository.summary(), repository.listNotHelpful()]);
      res.json({ summary, notHelpful });
    })
    .post('/', limiter, validate(feedbackSchema), async (req, res) => {
      await repository.save(req.valid);
      res.status(204).end();
    });
}
