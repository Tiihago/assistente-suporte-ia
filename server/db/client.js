import { mkdirSync, readFileSync } from 'node:fs';

const schemaSql = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');

// As duas opções devolvem a mesma interface: query(sql, params) e transaction(fn).
export async function createDb({ databaseUrl, dataDir } = {}) {
  const db = databaseUrl ? await connectPostgres(databaseUrl) : await openEmbedded(dataDir);
  await db.exec(schemaSql);
  return db;
}

async function connectPostgres(connectionString) {
  const { default: pg } = await import('pg');
  const pool = new pg.Pool({ connectionString, connectionTimeoutMillis: 5000 });
  const wrap = (client) => ({ query: async (sql, params) => (await client.query(sql, params)).rows });
  return {
    ...wrap(pool),
    exec: (sql) => pool.query(sql),
    close: () => pool.end(),
    async transaction(fn) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await fn(wrap(client));
        await client.query('COMMIT');
        return result;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

// PGlite: PostgreSQL de verdade rodando dentro do Node. Sem dataDir, fica só na memória.
async function openEmbedded(dataDir) {
  const { PGlite } = await import('@electric-sql/pglite');
  const { vector } = await import('@electric-sql/pglite-pgvector');
  if (dataDir) mkdirSync(dataDir, { recursive: true });
  const lite = await PGlite.create({ dataDir, extensions: { vector } });
  const wrap = (client) => ({ query: async (sql, params) => (await client.query(sql, params)).rows });
  return {
    ...wrap(lite),
    exec: (sql) => lite.exec(sql),
    close: () => lite.close(),
    transaction: (fn) => lite.transaction((tx) => fn(wrap(tx))),
  };
}
