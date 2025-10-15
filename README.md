# NEWS H_O Backend

Backend API built with Node.js, TypeScript, Express, and Sequelize to manage authors and news entries.

## Features

- RESTful endpoints for authors and news entities.
- Sequelize models with support for SQLite, MySQL, PostgreSQL, and SQL Server.
- Environment-based configuration via `.env`.
- Faker-powered seeding script to generate sample data.

## Prerequisites

- Node.js 18+
- npm 9+
- Database server depending on `DB_TYPE` (SQLite requires no extra setup).

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and adjust values. Ensure `DB_TYPE` matches the database you want to use (`sqlite`, `mysql`, `postgresql`, or `sqlserver`).

3. **Build the project**

   ```bash
   npm run build
   ```

4. **Run in development mode**

   ```bash
   npm run dev
   ```

5. **Run in production mode**

   ```bash
   npm run build
   npm start
   ```

## Database Seeding

Generate fake data using Faker:

```bash
npm run seed
```

Use optional flags:

- `--fresh` – drop and recreate tables before seeding.
- `--authors=<number>` – number of authors (default 10).
- `--news=<number>` – number of news items per author (default 3).

Example:

```bash
npm run seed -- --fresh --authors=5 --news=2
```

## API Endpoints

- `GET /api/v1/authors` – List authors.
- `POST /api/v1/authors` – Create author.
- `GET /api/v1/authors/:id` – Retrieve author by ID.
- `PUT /api/v1/authors/:id` – Update author.
- `DELETE /api/v1/authors/:id` – Remove author.
- `GET /api/v1/news` – List news.
- `GET /api/v1/news/:id` – Retrieve news by ID.
- `POST /api/v1/news` – Create news.
- `PUT /api/v1/news/:id` – Update news.
- `DELETE /api/v1/news/:id` – Remove news.
- `GET /api/v1/news/search?q=<term>` – Search news by abstract/content.
- `GET /api/v1/news/author/:authorId` – List news entries for an author.

## Scripts

- `npm run dev` – Start with nodemon + ts-node.
- `npm run build` – Compile TypeScript.
- `npm start` – Run compiled JavaScript.
- `npm run lint` – Type-check without emitting output.
- `npm run seed` – Seed database with sample data.

## Troubleshooting

- Ensure the database server is reachable and credentials match the `.env` file.
- For SQL Server, verify that TLS options match your server configuration.
- On first run with SQLite, the database file will be created automatically.
