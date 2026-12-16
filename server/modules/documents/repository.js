const toVector = (values) => `[${values.join(',')}]`;

export function createDocumentsRepository(db) {
  return {
    list: (model) =>
      db.query(
        `SELECT d.id, d.title, d.created_at, count(c.id)::int AS chunks
           FROM documents d LEFT JOIN chunks c ON c.document_id = d.id
          WHERE d.embedding_model = $1
          GROUP BY d.id ORDER BY d.id DESC LIMIT 100`,
        [model],
      ),

    findByChecksum: async (checksum, model) =>
      (await db.query('SELECT id, title FROM documents WHERE checksum = $1 AND embedding_model = $2', [checksum, model]))[0],

    // Documento e trechos entram juntos ou não entram. Devolve null se já existia.
    insert: ({ title, checksum, model, chunks, replaceTitle = false }) =>
      db.transaction(async (tx) => {
        if (replaceTitle) await tx.query('DELETE FROM documents WHERE title = $1 AND embedding_model = $2', [title, model]);
        const [document] = await tx.query(
          `INSERT INTO documents (title, checksum, embedding_model) VALUES ($1, $2, $3)
           ON CONFLICT (checksum, embedding_model) DO NOTHING RETURNING id, title`,
          [title, checksum, model],
        );
        if (!document) return null;
        for (const c of chunks) {
          await tx.query(
            `INSERT INTO chunks (document_id, position, heading, content, page, source_url, embedding)
             VALUES ($1, $2, $3, $4, $5, $6, $7::vector)`,
            [document.id, c.position, c.heading, c.content, c.page, c.sourceUrl, toVector(c.embedding)],
          );
        }
        return { ...document, chunks: chunks.length };
      }),

    // <=> é a distância de cosseno do pgvector: 0 = igual. Similaridade = 1 - distância.
    search: async (embedding, model, limit) => {
      const rows = await db.query(
        `SELECT c.heading, c.content, c.page, c.source_url, d.title,
                1 - (c.embedding <=> $1::vector) AS similarity
           FROM chunks c JOIN documents d ON d.id = c.document_id
          WHERE d.embedding_model = $2
          ORDER BY c.embedding <=> $1::vector LIMIT $3`,
        [toVector(embedding), model, limit],
      );
      return rows.map((row) => ({ ...row, similarity: Number(row.similarity) }));
    },
  };
}
