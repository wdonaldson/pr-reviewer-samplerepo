import type { Db, Row } from '../src/server/db.js';

/** A database that answers each statement from a list, and remembers what it was asked. */
export function fakeDb(answers: Record<string, Row[]> = {}): Db & { statements: { sql: string; params: readonly unknown[] }[] } {
  const statements: { sql: string; params: readonly unknown[] }[] = [];
  const db: Db & { statements: typeof statements } = {
    statements,
    query: async (sql, params = []) => {
      statements.push({ sql, params });
      const key = Object.keys(answers).find((k) => sql.includes(k));
      return key === undefined ? [] : (answers[key] ?? []);
    },
    execute: async (sql, params = []) => {
      statements.push({ sql, params });
      return 1;
    },
    transaction: async (work) => work(db),
  };
  return db;
}
