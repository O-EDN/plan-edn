-- Base de données de Plan EDN (à coller dans Supabase > SQL Editor, puis « Run »).
-- Une seule table : une ligne par compte, qui contient toutes tes données.
create table if not exists public.app_state (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  rev integer not null default 1,
  updated_at timestamptz not null default now()
);

-- Sécurité : chaque compte ne voit et ne modifie que SA ligne.
alter table public.app_state enable row level security;

create policy "lire mes donnees" on public.app_state
  for select to authenticated using (auth.uid() = user_id);
create policy "creer mes donnees" on public.app_state
  for insert to authenticated with check (auth.uid() = user_id);
create policy "modifier mes donnees" on public.app_state
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
