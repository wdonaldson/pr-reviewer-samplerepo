export type Row = Record<string, unknown>;

export interface Db {
  /** Values go in `params` and are bound to the `?` marks in `sql`. */
  query(sql: string, params?: readonly unknown[]): Promise<Row[]>;
}
