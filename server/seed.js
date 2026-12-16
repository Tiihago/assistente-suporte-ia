import { readdirSync, readFileSync } from 'node:fs';

const knowledgeDir = new URL('../knowledge/', import.meta.url);

// Pode rodar várias vezes: arquivo igual é ignorado e arquivo editado substitui o anterior.
export async function seedKnowledge(documents) {
  const results = [];
  for (const filename of readdirSync(knowledgeDir).filter((name) => name.endsWith('.md'))) {
    const buffer = readFileSync(new URL(filename, knowledgeDir));
    const title = buffer.toString('utf8').match(/^# (.+)$/m)?.[1]?.trim();
    const { document, created } = await documents.ingest({ buffer, filename, title, replaceTitle: true });
    results.push({ title: document.title, created });
  }
  return results;
}
