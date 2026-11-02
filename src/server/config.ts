function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === '') throw new Error(`${name} is not set`);
  return value;
}

export interface Config {
  port: number;
  databaseUrl: string;
}

export function loadConfig(): Config {
  return { port: Number(process.env['PORT'] ?? '8080'), databaseUrl: required('DATABASE_URL') };
}
