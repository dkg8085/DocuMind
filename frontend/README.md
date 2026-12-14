Next.js App Router frontend using TypeScript and Tailwind CSS. It includes account pages, the document workspace, real document uploads, deletion, chat messages and source citations.

API state uses Redux Toolkit. The store is provided at the App Router root; each asynchronous API thunk and its slice are maintained in separate files under `src/store/features/`.

## Run locally

Requirements: Node.js 20.9 or newer.

```powershell
Copy-Item .env.example .env.local
npm install
npm run dev
```

The frontend runs at `http://localhost:3000`; the backend is expected at `http://localhost:5000`. The Next.js rewrite proxies `/api/*` requests to the backend, so browser requests stay same-origin. Set `BACKEND_URL` in `.env.local` if your backend uses another port. Run the backend in a separate terminal. If you change `.env.local`, restart the frontend dev server.

## Feature boundaries

The frontend calls the Express auth, document and chat APIs. Uploaded documents and chat state are persisted on the backend under the authenticated account. Deletion removes the document, indexed chunks and stored file.
