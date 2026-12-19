-- ============================================================
-- WellHer — Initial Shared Database Schema (Migration 001)
-- Includes:
--   1. Shared user profiles (linked to Supabase auth.users)
--   2. NutriHer module tables (Developer 1)
--   3. Constraints, indexes, updated_at triggers, and RLS
--
-- Team rule:
--   - Developer 2 (FemTech) will add 002_femtech_*.sql (femtech_* tables)
--   - Developer 3 (Mental Wellbeing) will add 003_mental_*.sql (mental_* tables)
--   - Do NOT drop or alter other developers' tables without team agreement.
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- Shared helper trigger to keep updated_at current
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------
-- 1. Shared user profiles
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  daily_calorie_goal integer not null default 2000 check (daily_calorie_goal between 800 and 6000),
  protein_goal_g numeric(6,2) not null default 60 check (protein_goal_g > 0),
  carbs_goal_g numeric(6,2) not null default 250 check (carbs_goal_g > 0),
  fat_goal_g numeric(6,2) not null default 65 check (fat_goal_g > 0),
  fiber_goal_g numeric(6,2) not null default 25 check (fiber_goal_g > 0),
  iron_goal_mg numeric(6,2) not null default 18 check (iron_goal_mg > 0),
  calcium_goal_mg numeric(6,2) not null default 1000 check (calcium_goal_mg > 0),
  vitamin_c_goal_mg numeric(6,2) not null default 75 check (vitamin_c_goal_mg > 0),
  water_goal_ml integer not null default 2500 check (water_goal_ml between 500 and 8000),
  dietary_preference text not null default 'vegetarian'
    check (dietary_preference in ('vegetarian', 'vegan', 'eggetarian', 'non-vegetarian', 'pescatarian')),
  daily_food_budget_inr numeric(7,2) not null default 250 check (daily_food_budget_inr >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically create a profile row when a user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- 2. NutriHer: Regional & Indian food reference catalog
-- ------------------------------------------------------------
create table if not exists public.food_items (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  regional_name text,
  region text not null default 'Pan-Indian',
  category text not null check (category in (
    'breakfast', 'main', 'dal_legume', 'vegetable', 'bread_grain',
    'snack', 'dairy', 'fruit', 'beverage', 'other'
  )),
  dietary_type text not null check (dietary_type in (
    'vegetarian', 'vegan', 'eggetarian', 'non-vegetarian'
  )),
  serving_label text not null,
  serving_grams numeric(7,2) not null check (serving_grams > 0),
  calories numeric(7,2) not null check (calories >= 0),
  protein_g numeric(6,2) not null default 0 check (protein_g >= 0),
  carbs_g numeric(6,2) not null default 0 check (carbs_g >= 0),
  fat_g numeric(6,2) not null default 0 check (fat_g >= 0),
  fiber_g numeric(6,2) not null default 0 check (fiber_g >= 0),
  iron_mg numeric(6,2) not null default 0 check (iron_mg >= 0),
  calcium_mg numeric(6,2) not null default 0 check (calcium_mg >= 0),
  vitamin_c_mg numeric(6,2) not null default 0 check (vitamin_c_mg >= 0),
  estimated_cost_inr numeric(7,2) not null default 0 check (estimated_cost_inr >= 0),
  is_budget_friendly boolean not null default false,
  common_ingredients text[] not null default '{}',
  healthier_substitute_hint text,
  affordable_substitute_hint text,
  created_at timestamptz not null default now()
);

create index if not exists idx_food_items_category on public.food_items (category);
create index if not exists idx_food_items_region on public.food_items (region);
create index if not exists idx_food_items_ingredients on public.food_items using gin (common_ingredients);

-- ------------------------------------------------------------
-- 3. NutriHer: Daily Food Diary entries
-- ------------------------------------------------------------
create table if not exists public.food_diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  food_item_id uuid references public.food_items(id) on delete set null,
  entry_date date not null default current_date,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  food_name text not null,
  serving_label text not null default '1 serving',
  servings numeric(5,2) not null default 1 check (servings > 0),
  calories numeric(7,2) not null check (calories >= 0),
  protein_g numeric(6,2) not null default 0 check (protein_g >= 0),
  carbs_g numeric(6,2) not null default 0 check (carbs_g >= 0),
  fat_g numeric(6,2) not null default 0 check (fat_g >= 0),
  fiber_g numeric(6,2) not null default 0 check (fiber_g >= 0),
  iron_mg numeric(6,2) not null default 0 check (iron_mg >= 0),
  calcium_mg numeric(6,2) not null default 0 check (calcium_mg >= 0),
  vitamin_c_mg numeric(6,2) not null default 0 check (vitamin_c_mg >= 0),
  estimated_cost_inr numeric(7,2) check (estimated_cost_inr is null or estimated_cost_inr >= 0),
  source text not null default 'manual' check (source in ('manual', 'catalog', 'ai_scanner', 'meal_plan')),
  is_estimated boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_food_diary_user_date
  on public.food_diary_entries (user_id, entry_date desc);

drop trigger if exists trg_food_diary_updated_at on public.food_diary_entries;
create trigger trg_food_diary_updated_at
  before update on public.food_diary_entries
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- 4. NutriHer: Water intake logs
-- ------------------------------------------------------------
create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  amount_ml integer not null check (amount_ml > 0 and amount_ml <= 5000),
  logged_at timestamptz not null default now()
);

create index if not exists idx_water_logs_user_date
  on public.water_logs (user_id, log_date desc);

-- ------------------------------------------------------------
-- 5. NutriHer: Meal plans (day & meal type)
-- ------------------------------------------------------------
create table if not exists public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_date date not null,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  title text not null,
  food_item_id uuid references public.food_items(id) on delete set null,
  estimated_calories numeric(7,2) not null default 0 check (estimated_calories >= 0),
  protein_g numeric(6,2) not null default 0 check (protein_g >= 0),
  carbs_g numeric(6,2) not null default 0 check (carbs_g >= 0),
  fat_g numeric(6,2) not null default 0 check (fat_g >= 0),
  estimated_cost_inr numeric(7,2) not null default 0 check (estimated_cost_inr >= 0),
  dietary_tag text,
  source text not null default 'manual' check (source in ('manual', 'smart_planner', 'budget_generator', 'pantry_to_meal')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_meal_plans_user_date
  on public.meal_plans (user_id, plan_date asc);

-- ------------------------------------------------------------
-- 6. NutriHer: AI Food Scanner history (editable estimates)
-- ------------------------------------------------------------
create table if not exists public.ai_food_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  image_filename text,
  detected_items jsonb not null default '[]'::jsonb,
  total_calories numeric(7,2) not null default 0 check (total_calories >= 0),
  total_protein_g numeric(6,2) not null default 0 check (total_protein_g >= 0),
  total_carbs_g numeric(6,2) not null default 0 check (total_carbs_g >= 0),
  total_fat_g numeric(6,2) not null default 0 check (total_fat_g >= 0),
  nutrient_gaps jsonb not null default '[]'::jsonb,
  budget_additions jsonb not null default '[]'::jsonb,
  analysis_provider text not null default 'catalog_estimator',
  is_user_corrected boolean not null default false,
  disclaimer text not null default 'Approximate estimate only — not a medical measurement.',
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_food_scans_user_created
  on public.ai_food_scans (user_id, created_at desc);

-- ------------------------------------------------------------
-- 7. NutriHer: Pantry items (Pantry-to-Meal)
-- ------------------------------------------------------------
create table if not exists public.pantry_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ingredient_name text not null,
  quantity_note text,
  created_at timestamptz not null default now(),
  unique (user_id, ingredient_name)
);

-- ------------------------------------------------------------
-- 8. NutriHer: Food substitutions (healthier & affordable swaps)
-- ------------------------------------------------------------
create table if not exists public.food_substitutions (
  id uuid primary key default gen_random_uuid(),
  original_food text not null unique,
  healthier_option text not null,
  healthier_reason text not null,
  affordable_option text not null,
  affordable_reason text not null,
  estimated_savings_inr numeric(6,2) not null default 0 check (estimated_savings_inr >= 0),
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 9. Row Level Security (RLS) Policies
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.food_items enable row level security;
alter table public.food_diary_entries enable row level security;
alter table public.water_logs enable row level security;
alter table public.meal_plans enable row level security;
alter table public.ai_food_scans enable row level security;
alter table public.pantry_items enable row level security;
alter table public.food_substitutions enable row level security;

-- Shared reference tables: public read-only (writes reserved for service role)
drop policy if exists "food_items_public_read" on public.food_items;
create policy "food_items_public_read"
  on public.food_items for select
  using (true);

drop policy if exists "food_substitutions_public_read" on public.food_substitutions;
create policy "food_substitutions_public_read"
  on public.food_substitutions for select
  using (true);

-- Profiles: users can view/update only their own profile
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Food diary: strict per-user isolation
drop policy if exists "food_diary_select_own" on public.food_diary_entries;
create policy "food_diary_select_own"
  on public.food_diary_entries for select
  using (auth.uid() = user_id);

drop policy if exists "food_diary_insert_own" on public.food_diary_entries;
create policy "food_diary_insert_own"
  on public.food_diary_entries for insert
  with check (auth.uid() = user_id);

drop policy if exists "food_diary_update_own" on public.food_diary_entries;
create policy "food_diary_update_own"
  on public.food_diary_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "food_diary_delete_own" on public.food_diary_entries;
create policy "food_diary_delete_own"
  on public.food_diary_entries for delete
  using (auth.uid() = user_id);

-- Water logs: strict per-user isolation
drop policy if exists "water_logs_select_own" on public.water_logs;
create policy "water_logs_select_own"
  on public.water_logs for select
  using (auth.uid() = user_id);

drop policy if exists "water_logs_insert_own" on public.water_logs;
create policy "water_logs_insert_own"
  on public.water_logs for insert
  with check (auth.uid() = user_id);

drop policy if exists "water_logs_delete_own" on public.water_logs;
create policy "water_logs_delete_own"
  on public.water_logs for delete
  using (auth.uid() = user_id);

-- Meal plans: strict per-user isolation
drop policy if exists "meal_plans_select_own" on public.meal_plans;
create policy "meal_plans_select_own"
  on public.meal_plans for select
  using (auth.uid() = user_id);

drop policy if exists "meal_plans_insert_own" on public.meal_plans;
create policy "meal_plans_insert_own"
  on public.meal_plans for insert
  with check (auth.uid() = user_id);

drop policy if exists "meal_plans_update_own" on public.meal_plans;
create policy "meal_plans_update_own"
  on public.meal_plans for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "meal_plans_delete_own" on public.meal_plans;
create policy "meal_plans_delete_own"
  on public.meal_plans for delete
  using (auth.uid() = user_id);

-- AI food scans: strict per-user isolation
drop policy if exists "ai_scans_select_own" on public.ai_food_scans;
create policy "ai_scans_select_own"
  on public.ai_food_scans for select
  using (auth.uid() = user_id);

drop policy if exists "ai_scans_insert_own" on public.ai_food_scans;
create policy "ai_scans_insert_own"
  on public.ai_food_scans for insert
  with check (auth.uid() = user_id);

drop policy if exists "ai_scans_update_own" on public.ai_food_scans;
create policy "ai_scans_update_own"
  on public.ai_food_scans for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "ai_scans_delete_own" on public.ai_food_scans;
create policy "ai_scans_delete_own"
  on public.ai_food_scans for delete
  using (auth.uid() = user_id);

-- Pantry items: strict per-user isolation
drop policy if exists "pantry_select_own" on public.pantry_items;
create policy "pantry_select_own"
  on public.pantry_items for select
  using (auth.uid() = user_id);

drop policy if exists "pantry_insert_own" on public.pantry_items;
create policy "pantry_insert_own"
  on public.pantry_items for insert
  with check (auth.uid() = user_id);

drop policy if exists "pantry_delete_own" on public.pantry_items;
create policy "pantry_delete_own"
  on public.pantry_items for delete
  using (auth.uid() = user_id);
