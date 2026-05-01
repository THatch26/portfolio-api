# portfolio-api

Backend API server for my personal portfolio. Built with Fastify, SQLite, and Zod.

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

API runs on `http://localhost:3001`. Open `http://localhost:3001/docs` for Swagger UI.

## Endpoints

| Method | Path                    | Description                              |
|--------|-------------------------|------------------------------------------|
| GET    | `/api/health`           | Health check                             |
| GET    | `/api/profile`          | Personal profile info                    |
| GET    | `/api/skills`           | Skills grouped by category               |
| GET    | `/api/timeline`         | Work history                             |
| GET    | `/api/projects`         | Projects with LIVE GitHub stats          |
| GET    | `/api/projects/:slug`   | Project detail + rendered README         |
| POST   | `/api/contact`          | Submit contact form (rate limited)       |
| POST   | `/api/admin/login`      | Admin login (returns JWT)                |
| GET    | `/api/admin/contacts`   | View contact submissions (JWT required)  |
| GET    | `/docs`                 | Swagger UI                               |

## Environment Variables

| Variable              | Default                  | Description                      |
|-----------------------|--------------------------|----------------------------------|
| `PORT`                | `3001`                   | Server port                      |
| `HOST`                | `0.0.0.0`                | Server host                      |
| `NODE_ENV`            | `production`             | Environment                      |
| `FRONTEND_ORIGIN`     | `http://localhost:5173`  | Allowed CORS origin              |
| `DB_PATH`             | `./data/contacts.db`     | SQLite database path             |
| `ADMIN_PASSWORD`      | (required)               | Admin login password             |
| `JWT_SECRET`          | (required)               | JWT signing secret               |
| `DISCORD_WEBHOOK_URL` | (optional)               | Discord webhook for contacts     |

## Docker

```bash
docker build -t portfolio-api .
docker run -p 3001:3001 --env-file .env portfolio-api
```

## Testing

```bash
npm test
```

## License

MIT
