# WellHer — Git & Team Collaboration Rules

One shared repository (`Wellher`), one shared frontend (`frontend/`), one shared backend (`backend/`), and one shared Supabase PostgreSQL database.

## Team & Module Ownership

| Role | GitHub Handle | Module & Theme | Branch | Primary Folders |
|---|---|---|---|---|
| Developer 1 (Project Owner) | `pravallikakolagani` | Home page, shared foundation & **NutriHer** (Mint green & soft green) | `feature/nutriher` | `frontend/src/pages/Home/`, `frontend/src/modules/nutriher/`, `backend/src/modules/nutriher/` |
| Developer 2 | `oggushivani` | **FemTech** (Soft pink & pastel rose) | `feature/femtech` | `frontend/src/modules/femtech/`, `backend/src/modules/femtech/` |
| Developer 3 | `mahathikanneboina-rgb` | **Mental Wellbeing** (Lavender & soft purple) | `feature/mental-wellbeing` | `frontend/src/modules/mental-wellbeing/`, `backend/src/modules/mental-wellbeing/` |

## Branch Strategy

- `main` — Stable, tested code only. **Never push directly to `main`.**
- `development` — Shared integration branch where completed feature work is merged and tested together.
- `feature/nutriher` — Developer 1's working branch.
- `feature/femtech` — Developer 2's working branch.
- `feature/mental-wellbeing` — Developer 3's working branch.

## Daily Workflow

Before starting work each day:
```bash
git checkout development
git pull origin development
git checkout feature/<your-module>
git merge development
```

Saving and pushing your changes:
```bash
git status
git add .
git commit -m "feat(nutriher): short clear description"
git push origin feature/<your-module>
```

When a feature is ready to share:
1. Open a **Pull Request (PR)** on GitHub from `feature/<your-module>` → `development`.
2. At least one other team member reviews the PR before merging.
3. After testing `development` together, merge `development` → `main` via PR.

## Strict Rules

1. **Stay inside your module folders.** Discuss with the team before editing shared files (`App.jsx`, `frontend/src/components/`, `frontend/src/styles/`, `backend/src/app.js`, `database/`).
2. **Never commit secrets.** Keep `.env` files local only. Update `.env.example` with blank values if you add a new variable.
3. **Never expose Supabase service-role keys in `frontend/`.**
4. **Agree on API contracts** in `docs/API_CONTRACTS.md` before connecting modules to the backend.
5. **Do not create separate React or Express apps.** Everything lives in this repository.
6. **Test before opening a PR:** make sure `frontend` builds cleanly (`npm run build`) and your API endpoints work in Postman.
