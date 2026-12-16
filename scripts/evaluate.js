// Mede a busca com perguntas escritas de outro jeito. Roda em banco de memória.
import { readFileSync } from 'node:fs';
import { createAi } from '../server/ai/index.js';
import { createApp } from '../server/app.js';
import { loadConfig } from '../server/config.js';
import { createDb } from '../server/db/client.js';
import { seedKnowledge } from '../server/seed.js';

const cases = JSON.parse(readFileSync(new URL('../tests/perguntas-avaliacao.json', import.meta.url)));
const config = loadConfig();
const ai = createAi(config);
const minSimilarity = config.MIN_SIMILARITY ?? ai.defaultMinSimilarity;
const db = await createDb();
const { documents } = createApp({ db, ai });
await seedKnowledge(documents);

const vectors = await ai.embed(cases.map((c) => c.question));
const score = { found: 0, inScope: 0, refused: 0, outOfScope: 0 };
for (const [i, { question, expected }] of cases.entries()) {
  const [best] = await documents.search(vectors[i], 1);
  const accepted = best.similarity >= minSimilarity;
  const ok = expected ? accepted && best.heading.includes(expected) : !accepted;
  score[expected ? 'inScope' : 'outOfScope'] += 1;
  if (ok) score[expected ? 'found' : 'refused'] += 1;
  console.log(`${ok ? 'ok   ' : 'ERRO '} ${best.similarity.toFixed(2)}  ${question}${ok ? '' : `\n        achou: ${best.heading}`}`);
}
console.log(`\nModelo: ${ai.embeddingModel} | similaridade mínima: ${minSimilarity}`);
console.log(`Trecho certo em primeiro lugar: ${score.found}/${score.inScope}`);
console.log(`Fora do assunto recusadas: ${score.refused}/${score.outOfScope}`);
await db.close();
if (score.found / score.inScope < 0.75 || score.refused / score.outOfScope < 0.8) process.exitCode = 1;
