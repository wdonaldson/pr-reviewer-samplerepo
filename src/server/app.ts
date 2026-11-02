import { createServer } from 'node:http';
import { loadConfig } from './config.js';
import type { Db } from './db.js';
import { dispatch } from './http.js';
import { logger } from './logger.js';
import { buildRoutes } from './routes.js';
import { buildStaffRoutes } from './routes-staff.js';

export function createApp(db: Db) {
  const routes = [...buildRoutes(db), ...buildStaffRoutes(db)];
  return createServer((req, res) => void dispatch(routes, req, res));
}

export async function main(openDb: (url: string) => Promise<Db>): Promise<void> {
  const config = loadConfig();
  const db = await openDb(config.databaseUrl);
  createApp(db).listen(config.port, () => logger.info('server.listening', { port: config.port }));
}
