# Ruleta

Group decision roulette built with Nuxt 3, Prisma ORM, SQLite, and WebSocket.

## Setup

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Create data directory
mkdir -p data

# Run migrations
npm run db:migrate

# Start dev server
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Docker

```bash
docker compose up --build
```

## Environment Variables

- `DATABASE_URL` - Path to SQLite database (default: `file:./data/ruleta.db`)
- `NUXT_FINGERPRINT_API_KEY` - Optional FingerprintJS Pro Server API key
