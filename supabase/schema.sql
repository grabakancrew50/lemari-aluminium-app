-- Sistem Usaha Produksi V4.1 — Supabase schema
-- Jalankan di Supabase Dashboard > SQL Editor.
-- Data dipisahkan per akun login. RLS mencegah user membaca data user lain.

create table if not exists public.user_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  app_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_backups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  backup_name text not null default 'Cadangan aplikasi',
  app_data jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.user_workspaces enable row level security;
alter table public.user_backups enable row level security;

-- Policies dibuat aman untuk dijalankan ulang.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='user_workspaces' and policyname='workspace_select_own') then
    create policy workspace_select_own on public.user_workspaces for select to authenticated using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='user_workspaces' and policyname='workspace_insert_own') then
    create policy workspace_insert_own on public.user_workspaces for insert to authenticated with check (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='user_workspaces' and policyname='workspace_update_own') then
    create policy workspace_update_own on public.user_workspaces for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='user_backups' and policyname='backup_select_own') then
    create policy backup_select_own on public.user_backups for select to authenticated using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='user_backups' and policyname='backup_insert_own') then
    create policy backup_insert_own on public.user_backups for insert to authenticated with check (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='user_backups' and policyname='backup_delete_own') then
    create policy backup_delete_own on public.user_backups for delete to authenticated using (auth.uid() = user_id);
  end if;
end $$;

grant select, insert, update on public.user_workspaces to authenticated;
grant select, insert, delete on public.user_backups to authenticated;
