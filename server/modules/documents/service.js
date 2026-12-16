import { createHash } from 'node:crypto';
import { AppError } from '../../errors.js';
import { chunkPages } from './chunker.js';
import { extractPages } from './extractText.js';

const MAX_CHUNKS = 500;

export function createDocumentsService({ ai, repository }) {
  const model = ai.embeddingModel;
  return {
    list: () => repository.list(model),
    search: (embedding, limit) => repository.search(embedding, model, limit),

    // replaceTitle: troca a versão anterior com o mesmo título (usado pela base em /knowledge).
    async ingest({ buffer, filename, title, replaceTitle }) {
      const checksum = createHash('sha256').update(buffer).digest('hex');
      const existing = await repository.findByChecksum(checksum, model);
      if (existing) return { document: existing, created: false };

      const chunks = chunkPages(await extractPages({ buffer, filename }));
      if (chunks.length === 0) throw new AppError(422, 'EMPTY_DOCUMENT', 'Não achei texto nesse arquivo. PDF escaneado (imagem) não funciona.');
      if (chunks.length > MAX_CHUNKS) throw new AppError(413, 'DOCUMENT_TOO_LONG', 'Documento longo demais. Divida em partes menores.');

      const embeddings = await ai.embed(chunks.map((c) => c.searchText));
      const document = await repository.insert({
        title: (title || filename).slice(0, 200),
        checksum,
        model,
        replaceTitle,
        chunks: chunks.map((chunk, i) => ({ ...chunk, embedding: embeddings[i] })),
      });
      // null = outro envio do mesmo arquivo terminou antes deste.
      if (!document) return { document: await repository.findByChecksum(checksum, model), created: false };
      return { document, created: true };
    },
  };
}
