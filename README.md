# DocuMind AI

DocuMind AI is a local-first document chat application. It accepts PDF, DOCX, TXT and Markdown files, extracts text, indexes each document into chunks, retrieves relevant chunks with a BM25-style ranker, and answers questions with source excerpts. It can optionally use a locally running Ollama model; no paid API key is required.

## Stack

- Next.js 16, React 19, Tailwind CSS
- Redux Toolkit thunks and slices
- Node.js, Express and TypeScript
- MySQL through XAMPP
- Sequelize
- PDF, DOCX and plain-text extraction, including local English OCR for scanned PDFs
- Jest

## Run locally

Prerequisites:

- Node.js 20 or newer
- XAMPP MySQL running
- npm

Create the database:

1. Open phpMyAdmin.
2. Create `documind_db` with `utf8mb4_unicode_ci`.
3. Copy `backend/.env.example` to `backend/.env`.
4. Set `DB_PASSWORD` if MySQL has one.
5. Set a random `JWT_SECRET`.

Install and start:

```powershell
npm install
npm run setup
npm run db:setup
npm run dev
```

Open `http://localhost:3000`.

The API runs on `http://localhost:5000` unless `PORT` in `backend/.env` is changed.

## Build and test

```powershell
npm run build
npm test
```

Backend unit tests cover chunk boundaries, empty pages, plain-text extraction, page-aware PDF table formatting, query ranking, irrelevant queries, citation metadata and serialized source references used during deletion. Live checks also exercised registration/login, PDF and TXT uploads, scanned-PDF OCR, table extraction, page citations, version replacement, account isolation, source-data deletion and logout.

## API routes

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Create a session |
| POST | `/api/auth/logout` | Clear the session |
| GET | `/api/auth/me` | Read the current user |
| GET | `/api/documents` | List the user's active documents |
| POST | `/api/documents` | Upload and index a document |
| DELETE | `/api/documents/:id` | Permanently delete a document |
| POST | `/api/chat` | Ask a source-backed question |
| GET | `/api/chat/conversations` | List conversations |
| GET | `/api/chat/conversations/:id` | Read a conversation |
| GET | `/api/health` | Check API and database health |

## Optional local AI

To use a local Ollama model, set `OLLAMA_URL=http://localhost:11434` and `OLLAMA_MODEL=llama3.2`. If Ollama is not configured or is unavailable, the app returns ranked document excerpts instead. This makes upload, retrieval and chat usable without a paid API key.

## Product decisions

- **Strict account isolation:** every document and conversation query contains `userId`.
- **New upload replaces same-name document:** uploading `policy.pdf` again indexes it as a new version and removes the previous document and chunks from search. The SHA is used to return an unchanged duplicate without reprocessing.
- **Explicit citations:** every answer includes document names, page numbers when available and source excerpts.
- **Local PDF processing:** sparse-text PDF pages are rendered locally and OCR'd with the bundled English Tesseract model. Detected PDF tables are added to the page text for search; OCR preserves large column gaps where possible.
- **Delete means remove derived history:** deleting a document removes indexed chunks, its stored upload, and conversations containing citations to that document.
- **Local extraction fallback:** the app never needs an external AI provider for basic answers.
- **Simple BM25-style retrieval:** it is transparent and low-cost for a first version, but does not understand every semantic paraphrase.
- **Private uploads:** files are stored outside Git in `backend/uploads`.

## Deliberately omitted

- Cloud deployment and object storage
- Vector embeddings and a vector database
- Collaborative workspaces
- Streaming responses
- Sharing documents between accounts

## Biggest risks

- OCR currently supports English only; recognition and table layout can be imperfect for low-resolution, rotated, or complex multi-column scans.
- PDF table detection works best with clearly separated, bordered tables. Complex reading order may still be imperfect.
- BM25 does not understand every semantic paraphrase.
- The extractive fallback can repeat text without reasoning.
- Deleting data and files must be tested against real storage and database failures.
- Email uniqueness and password handling should be hardened with verification and breach-check policies before public release.
