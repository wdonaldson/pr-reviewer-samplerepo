export type Level = 'info' | 'warn' | 'error';

export function maskEmail(email: string): string {
  const [name = '', host = ''] = email.split('@');
  return `${name.slice(0, 1)}***@${host}`;
}

export const logger = {
  write(level: Level, event: string, fields: Record<string, unknown> = {}): void {
    process.stdout.write(`${JSON.stringify({ level, event, at: new Date().toISOString(), ...fields })}\n`);
  },
  info(event: string, fields?: Record<string, unknown>): void {
    this.write('info', event, fields);
  },
  warn(event: string, fields?: Record<string, unknown>): void {
    this.write('warn', event, fields);
  },
  error(event: string, fields?: Record<string, unknown>): void {
    this.write('error', event, fields);
  },
};
