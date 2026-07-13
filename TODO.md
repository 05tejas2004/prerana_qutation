# TODO (Prerana: Base44-free backend)

## Backend (Node + Express + SQLite)
- [x] Create `backend/` project files (package.json, server entry, etc.)
- [ ] Add Express server with `/api/health` and `/api/ai/*` routes
- [ ] Add SQLite DB setup + migrations (users, chat_sessions, messages, app_data)
- [ ] Implement LiteLLM integration (OpenAI/Azure/etc) in backend
- [ ] Implement OpenAI tool-call handling + strict validation (no orphan tool messages)
- [ ] Add env var support (`backend/.env.example`)

## Frontend integration
- [ ] Replace `db.integrations.Core.InvokeLLM` usage in `PreranaAIChatbot` with calls to backend `/api/ai/chat`
- [ ] Persist chat history to backend DB (instead of sessionStorage)
- [ ] Ensure clear/download UI still works

## Run instructions
- [ ] Document local startup for backend + frontend
- [ ] Smoke test: send chat message, verify assistant reply + DB persistence

