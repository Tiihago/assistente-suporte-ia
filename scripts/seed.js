import { createAi } from '../server/ai/index.js';
import { createApp } from '../server/app.js';
import { loadConfig } from '../server/config.js';
import { createDb } from '../server/db/client.js';
import { seedKnowledge } from '../server/seed.js';

const config = loadConfig();
const db = await createDb({ databaseUrl: config.DATABASE_URL, dataDir: './data/pglite' });
const { documents } = createApp({ db, ai: createAi(config) });
for (const { title, created } of await seedKnowledge(documents)) console.log(`${created ? 'Incluído' : 'Já existia'}: ${title}`);
await db.close();
