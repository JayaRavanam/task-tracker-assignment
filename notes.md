# Notes / Design Rationale

- Database: I used `better-sqlite3` for simplicity and single-file DB portability for a short test. Table schema matches required fields and enforces enums using `CHECK`.
- Backend: Express organizes routes in `src/routes` and DB logic in `src/services`. This keeps `server.js` simple. Endpoints implemented: POST/GET/PATCH for tasks and GET /insights.
- Frontend: Vanilla JS chosen to keep dependencies minimal and make the app easy to run. The UI includes forms, list, simple controls for filtering/sorting and quick update buttons.
- Insights: Rule-based aggregation (no LLM) implemented in `insight.service.js`. It returns structured counts and a human-friendly string. Rules:
  - Check which priority (High/Medium/Low) dominates open tasks.
  - Count tasks due in 3 and 7 days.
  - Add guidance depending on backlog size.
- Validation: Backend validates required fields and date format for `due_date` (YYYY-MM-DD).
- Extensibility: The project is structured so it can be extended to:
  - Add authentication
  - Swap SQLite for Postgres by replacing `task.service` DB calls
  - Replace frontend with React quickly (components mapping is straightforward)

