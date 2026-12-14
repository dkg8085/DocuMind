# DocuMind AI API

The Express backend provides account sessions, private document upload and deletion, text indexing and source-backed chat. It uses MySQL and Sequelize and does not require a paid AI provider.

## Requirements

- Node.js 20 or newer and npm
- XAMPP with MySQL/MariaDB running
- phpMyAdmin (included with XAMPP)

## Configure MySQL

1. Start **MySQL** from the XAMPP Control Panel.
2. Open phpMyAdmin, usually at `http://localhost/phpmyadmin`.
3. Create a database named `documind_db` using `utf8mb4` / `utf8mb4_unicode_ci`.
4. From this `backend` directory, copy `.env.example` to `.env` and set the database connection values. The default XAMPP setup commonly uses `root` with an empty password; use your local MySQL credentials if they differ.

Do not commit `.env`; it is ignored by Git.

Set `JWT_SECRET` to a long random value before use. `JWT_EXPIRES_IN`, `UPLOAD_DIR`, `FRONTEND_URL`, `OLLAMA_URL` and `OLLAMA_MODEL` are optional environment settings.

## Install and run

```bash
npm install
npm run db:setup
npm run dev
```

The API starts at `http://localhost:5000` with the current `.env.example` settings. Startup fails clearly if MySQL is unavailable or the configured database cannot be reached. To check only the database connection, run `npm run db:check`. For a production build, run `npm run build` and then `npm start`.

## API check with Postman

1. Ensure XAMPP MySQL is running and start the API with `npm run dev`.
2. Create a Postman request with method **GET** and URL `http://localhost:5000/api/health`.
3. Send it. A successful response is HTTP `200` with JSON like:

```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2026-12-10T00:00:00.000Z"
}
```

If the database is stopped or the credentials are wrong, the route returns HTTP `500`; inspect the API terminal and `.env` values.

## Structure

```text
src/
  app.ts
  server.ts
  config/
    database.ts
    env.ts
  controllers/
    health.controller.ts
    auth.controller.ts
    document.controller.ts
    chat.controller.ts
  middlewares/
    errorHandler.ts
    auth.middleware.ts
    upload.middleware.ts
    validate.middleware.ts
  models/
  services/
  utils/
  routes/
    health.routes.ts
    auth.routes.ts
    document.routes.ts
    chat.routes.ts
  scripts/
    checkDatabase.ts
    setupDatabase.ts
```

The server authenticates to MySQL before accepting requests. `npm run db:setup` initializes the Sequelize tables for the local first-version setup.
