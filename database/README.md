# Database

All recipes and cuisines, in SQLite with Drizzle. It is used only while the website is being built, and is never published. Every build creates and fills it by itself.

| File | What it is |
| --- | --- |
| `data/` | The recipes and cuisines in English, their Japanese editions (`*.ja.ts`), and the checks they must pass. **Change recipes here.** |
| `schema.ts` | The tables |
| `migrations/` | The steps that create those tables |
| `seed.ts` | Puts `data/` into the tables. Safe to run again and again. |
| `queries/` | What the website asks the database |

Commands, in the top folder: `npm run db:setup` (create and fill), `npm run db:generate` (a new migration after changing `schema.ts`), `npm run db:check` (try everything on an empty database), `npm run db:studio` (look inside).

The file is `database/world-plate.db`, unless `DATABASE_URL` in `frontend/.env.local` says otherwise. People's accounts are not in here. They are in Firestore: see [`backend/`](../backend/README.md).
