export function createTicketsRepository(db) {
  return {
    list: () => db.query('SELECT * FROM tickets ORDER BY id DESC LIMIT 100'),

    async create(t) {
      const [created] = await db.query(
        `INSERT INTO tickets (request_id, question, summary, category, priority, contact)
         VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (request_id) DO NOTHING RETURNING id, status`,
        [t.requestId, t.question, t.summary, t.category, t.priority, t.contact],
      );
      if (created) return { ticket: created, created: true };
      const [existing] = await db.query('SELECT id, status FROM tickets WHERE request_id = $1', [t.requestId]);
      return { ticket: existing, created: false };
    },
  };
}
