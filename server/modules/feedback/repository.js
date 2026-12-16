export function createFeedbackRepository(db) {
  return {
    // Primeiro voto insere; voto repetido na mesma resposta só atualiza.
    save: ({ answerId, question, sourceTitle, helpful }) =>
      db.query(
        `INSERT INTO feedback (answer_id, question, source_title, helpful)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (answer_id) DO UPDATE SET helpful = EXCLUDED.helpful, updated_at = now()`,
        [answerId, question, sourceTitle, helpful],
      ),

    summary: async () =>
      (await db.query(
        `SELECT count(*)::int AS total, count(*) FILTER (WHERE helpful)::int AS helpful FROM feedback`,
      ))[0],

    // O que mais interessa: as respostas que não ajudaram mostram onde melhorar a base.
    listNotHelpful: () =>
      db.query(
        `SELECT question, source_title, updated_at FROM feedback
          WHERE NOT helpful ORDER BY updated_at DESC LIMIT 100`,
      ),
  };
}
