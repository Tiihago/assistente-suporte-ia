import { z } from 'zod';

const emptyToUndefined = (value) => (value === '' ? undefined : value);

const schema = z
  .object({
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.preprocess(emptyToUndefined, z.string().optional()),
    ADMIN_TOKEN: z.preprocess(emptyToUndefined, z.string().min(16).optional()),
    AI_PROVIDER: z.enum(['demo', 'openai-compatible']).default('demo'),
    AI_BASE_URL: z.preprocess(emptyToUndefined, z.url().optional()),
    AI_API_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
    AI_CHAT_MODEL: z.preprocess(emptyToUndefined, z.string().optional()),
    AI_EMBEDDING_MODEL: z.preprocess(emptyToUndefined, z.string().optional()),
    // Quanto o modelo "pensa" antes de responder. low = mais rápido. Vazio = padrão do modelo.
    AI_REASONING_EFFORT: z.preprocess(emptyToUndefined, z.enum(['low', 'medium', 'high']).optional()),
    MIN_SIMILARITY: z.preprocess(emptyToUndefined, z.coerce.number().min(0).max(1).optional()),
  })
  .superRefine((env, ctx) => {
    if (env.AI_PROVIDER === 'demo') return;
    for (const key of ['AI_BASE_URL', 'AI_API_KEY', 'AI_CHAT_MODEL', 'AI_EMBEDDING_MODEL']) {
      if (!env[key]) ctx.addIssue({ code: 'custom', path: [key], message: 'obrigatória quando AI_PROVIDER não é demo' });
    }
  });

export function loadConfig(env = process.env) {
  const result = schema.safeParse(env);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `- ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Configuração inválida no .env:\n${problems}`);
  }
  return result.data;
}
