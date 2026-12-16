import { createAi } from './ai/index.js';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createDb } from './db/client.js';
import { logger } from './logger.js';
import { seedKnowledge } from './seed.js';

const config = loadConfig();
const db = await createDb({ databaseUrl: config.DATABASE_URL, dataDir: './data/pglite' });
const ai = createAi(config);
const { app, documents } = createApp({ db, ai, adminToken: config.ADMIN_TOKEN, minSimilarity: config.MIN_SIMILARITY });

// Primeira execução (ou troca de modelo): carrega a base de perguntas.
if ((await documents.list()).length === 0) {
  const loaded = await seedKnowledge(documents);
  logger.info('knowledge_loaded', { documents: loaded.length });
}

const server = app.listen(config.PORT, (error) => {
  if (error) throw error;
  logger.info('started', { url: `http://localhost:${config.PORT}`, mode: ai.mode });
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(async () => {
    await db.close();
    process.exit(0);
  }));
}
