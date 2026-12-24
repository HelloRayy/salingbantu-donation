-- Schema awal SalingBantu (PostgreSQL / Supabase)

create extension if not exists "pgcrypto";

do $$ begin
  create type campaign_status as enum ('draft', 'published', 'archived');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type donation_status as enum ('pending', 'confirmed', 'cancelled');
exception when duplicate_object then null;
end $$;

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  status campaign_status not null default 'draft',
  is_featured boolean not null default false,
  title text not null,
  subtitle text not null default '',
  story text not null default '',
  accent_color text not null default '#111827',
  target_amount bigint not null default 0 check (target_amount >= 0),
  hero_image_url text,
  gallery_urls text[] not null default '{}',
  draft_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  transaction_code text not null unique,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  donor_name text not null default 'Anonim',
  is_anonymous boolean not null default false,
  amount bigint not null check (amount > 0),
  status donation_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.disbursements (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  title text not null,
  description text not null default '',
  amount bigint not null check (amount > 0),
  proof_image_url text,
  disbursed_at date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  qris_image_url text,
  bank_account_info text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, bank_account_info)
values (1, 'Rekening Demo SalingBantu (Simulasi)')
on conflict (id) do nothing;

-- Hanya boleh ada 1 Kampanye Utama (is_featured = true)
create unique index if not exists idx_single_featured_campaign
  on public.campaigns (is_featured)
  where is_featured = true;

-- Trigger updated_at otomatis
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_campaigns_updated_at on public.campaigns;
create trigger trg_campaigns_updated_at
  before update on public.campaigns
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- Row Level Security (RLS)
alter table public.campaigns enable row level security;
alter table public.donations enable row level security;
alter table public.disbursements enable row level security;
alter table public.site_settings enable row level security;

-- Publik hanya boleh membaca kampanye published/archived, penyaluran, dan site_settings
create policy "public_read_campaigns" on public.campaigns
  for select using (status in ('published', 'archived') or auth.role() = 'authenticated');

create policy "admin_manage_campaigns" on public.campaigns
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "public_insert_donations" on public.donations
  for insert with check (true);

create policy "public_read_donations" on public.donations
  for select using (true);

create policy "admin_manage_donations" on public.donations
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "public_read_disbursements" on public.disbursements
  for select using (true);

create policy "admin_manage_disbursements" on public.disbursements
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "public_read_site_settings" on public.site_settings
  for select using (true);

create policy "admin_manage_site_settings" on public.site_settings
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Storage bucket untuk gambar hero, galeri kampanye, dan bukti penyaluran
insert into storage.buckets (id, name, public)
values ('campaign-media', 'campaign-media', true)
on conflict (id) do nothing;
