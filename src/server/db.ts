export type Row = Record<string, unknown>;

/** What the service needs of a database. Statements use `?` placeholders; values are always passed apart from the text. */
export interface Db {
  query(sql: string, params?: readonly unknown[]): Promise<Row[]>;
  execute(sql: string, params?: readonly unknown[]): Promise<number>;
  transaction<T>(work: (db: Db) => Promise<T>): Promise<T>;
}
