-- Izzah Business Hub — Supabase PostgreSQL + Auth + Storage Schema
-- Run this once in your Supabase Dashboard -> SQL Editor.

create extension if not exists pgcrypto;

-- 1. Workspace Settings
create table if not exists public.workspace_settings (
  id text primary key default 'default',
  name text not null default 'Izzah Agencies',
  address text not null default 'Alappuzha, Kerala',
  phone text not null default '',
  dark boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.workspace_settings (id, name, address, phone, dark)
values ('default', 'Izzah Agencies', 'Alappuzha, Kerala', '', false)
on conflict (id) do nothing;

-- 2. User Accounts (linked to Supabase Auth users)
create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  email text not null unique,
  role text not null default 'Viewer',
  status text not null default 'Active',
  created_at timestamptz not null default now()
);

-- Automatically create an app_users profile whenever a Supabase Auth user signs up
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  has_owner boolean;
  assigned_role text;
begin
  select exists(select 1 from public.app_users where role = 'Owner' and status = 'Active') into has_owner;
  assigned_role := coalesce(
    nullif(new.raw_user_meta_data ->> 'role', ''),
    case when not has_owner then 'Owner' else 'Viewer' end
  );

  insert into public.app_users (auth_user_id, name, email, role, status)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1)),
    new.email,
    assigned_role,
    'Active'
  )
  on conflict (email) do update
    set auth_user_id = excluded.auth_user_id,
        name = coalesce(nullif(excluded.name, ''), public.app_users.name);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

-- 3. Products (with real image URL support)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sku text not null unique,
  category text not null,
  cost numeric(12,2) not null default 0,
  price numeric(12,2) not null default 0,
  wholesale numeric(12,2) not null default 0,
  stock integer not null default 0,
  reorder integer not null default 10,
  unit text not null default 'pcs',
  art text not null default 'container',
  image text,
  created_at timestamptz not null default now()
);

-- 4. Clients & Suppliers
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text default '',
  phone text not null,
  email text default '',
  city text default '',
  gstin text default '',
  address text default '',
  type text not null default 'Wholesale',
  "limit" numeric(12,2) not null default 0,
  balance numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text default '',
  phone text not null,
  email text default '',
  city text default '',
  gstin text default '',
  address text default '',
  balance numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Purchases, Sales, Movements, Payments, Read Alerts
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  supplier text not null,
  date timestamptz not null default now(),
  items jsonb not null default '[]'::jsonb,
  total numeric(12,2) not null default 0,
  status text not null default 'Ordered'
);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  date timestamptz not null default now(),
  channel text not null,
  client_id uuid references public.clients(id) on delete set null,
  client text not null,
  items jsonb not null default '[]'::jsonb,
  total numeric(12,2) not null default 0,
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  paid numeric(12,2) not null default 0,
  method text not null,
  status text not null
);

create table if not exists public.movements (
  id uuid primary key default gen_random_uuid(),
  date timestamptz not null default now(),
  product text not null,
  qty integer not null,
  type text not null,
  reference text default ''
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  client text not null,
  amount numeric(12,2) not null,
  date timestamptz not null default now()
);

create table if not exists public.read_alerts (
  alert_id text primary key,
  read_at timestamptz not null default now()
);

-- 6. Row Level Security (authenticated workspace members)
alter table public.workspace_settings enable row level security;
alter table public.app_users enable row level security;
alter table public.products enable row level security;
alter table public.clients enable row level security;
alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;
alter table public.sales enable row level security;
alter table public.movements enable row level security;
alter table public.payments enable row level security;
alter table public.read_alerts enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'workspace_settings','app_users','products','clients','suppliers',
    'purchases','sales','movements','payments','read_alerts'
  ] loop
    execute format('drop policy if exists "auth_all_%s" on public.%I', t, t);
    execute format('create policy "auth_all_%s" on public.%I for all to authenticated using (true) with check (true)', t, t);
  end loop;
end $$;

-- 7. Product Images Storage Bucket
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "product_images_auth_write" on storage.objects;
create policy "product_images_auth_write"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "product_images_auth_update" on storage.objects;
create policy "product_images_auth_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images');

drop policy if exists "product_images_auth_delete" on storage.objects;
create policy "product_images_auth_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');
