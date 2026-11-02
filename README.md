# Contoso orders

The order service of Contoso: a small HTTP service, the orders screen, the invoicing service and a nightly job.

| Folder | What it is |
| --- | --- |
| `src/server` | The orders service (TypeScript, `node:http`). |
| `src/web` | The orders screen (React). |
| `services/invoicing` | Invoice totals and rendering (C#). |
| `jobs` | The nightly totals job (Python). |
| `db/migrations` | The schema, one numbered file per change. |
| `docs` | How it fits together and how to run it. |

## Run it

```
npm ci
npm test
```

The service reads `PORT` and `DATABASE_URL` from the environment. Copy `.env.example` to `.env` for a local run.

## More

- [Architecture](docs/architecture.md)
- [Runbook](docs/runbook.md), for the people on call
