# WellHer Shared Database (Supabase PostgreSQL)

One shared Supabase project powers all three modules (`NutriHer`, `FemTech`, `Mental Wellbeing`).

## How to Apply Migrations

1. Open your **WellHer** Supabase project dashboard.
2. Go to **SQL Editor** → **New query**.
3. Run the migration files **in order**:
   - `migrations/001_initial_wellher_schema.sql`
4. Run the seed file:
   - `seeds/001_indian_food_catalog.sql`
5. Open **Table Editor** to confirm tables exist and **RLS enabled** badges appear on every table.

## Tables in Migration 001

| Table | Owner | Purpose |
|---|---|---|
| `profiles` | Shared | User goals, dietary preference, daily budget (auto-created on signup) |
| `food_items` | NutriHer | Indian & regional food catalog (read-only public reference) |
| `food_substitutions` | NutriHer | Healthier & affordable food swaps (read-only public reference) |
| `food_diary_entries` | NutriHer | Daily food log organized by date & meal type |
| `water_logs` | NutriHer | Daily hydration tracking |
| `meal_plans` | NutriHer | Planned meals organized by date & meal type |
| `ai_food_scans` | NutriHer | Editable AI Food Scanner estimates, gaps & budget suggestions |
| `pantry_items` | NutriHer | Available home ingredients for Pantry-to-Meal |

## Security Rules

- Row Level Security (RLS) is enabled on **all** tables.
- Users can only read/modify their own rows (`auth.uid() = user_id`).
- Never expose the Supabase `service_role` key in `frontend/` or commit it to GitHub.

## Adding Tables for Other Modules

- **Developer 2 (`oggushivani`):** add `migrations/002_femtech_*.sql` using a `femtech_` table prefix.
- **Developer 3 (`mahathikanneboina-rgb`):** add `migrations/003_mental_*.sql` using a `mental_` table prefix.
