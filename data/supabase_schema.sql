-- ArchAgent Supabase Schema (leads + lead_events + live daily_stats view)
-- Run once in Supabase SQL Editor.

create table if not exists public.leads (
  lead_id text primary key,
  business_name text not null,
  niche text,
  city text,
  address text,
  hours text,
  template text,
  icp_score integer default 0,
  interest_risk text default 'low',
  status text not null default 'outreach_ready',
  preferred_channel text,
  telegram_url text,
  whatsapp_url text,
  email text,
  instagram_url text,
  vk_url text,
  demo_url text,
  mockup_desktop text,
  mockup_mobile text,
  email_html text,
  social_txt text,
  signal_verdict text,
  message_tg text,
  message_wa text,
  message_vk text,
  message_ig text,
  notes text,
  assigned_to text,
  last_contact_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.lead_events (
  id bigserial primary key,
  lead_id text references public.leads(lead_id) on delete cascade,
  old_status text,
  new_status text not null,
  actor text default 'team',
  created_at timestamptz default now()
);

create or replace view public.daily_stats as
select
  current_date as date,
  count(*) as total_leads,
  count(*) filter (where status = 'outreach_ready') as outreach_ready,
  count(*) filter (where status = 'sent_manually') as sent,
  count(*) filter (where status = 'replied') as replies,
  count(*) filter (where status = 'dialog') as dialogs,
  count(*) filter (where status = 'paid') as paid,
  round(100.0 * count(*) filter (where status = 'paid') / nullif(count(*), 0), 2) as conversion_pct
from public.leads;

alter table public.leads enable row level security;
alter table public.lead_events enable row level security;

drop policy if exists "leads_read" on public.leads;
drop policy if exists "leads_write" on public.leads;
drop policy if exists "leads_update" on public.leads;
create policy "leads_read" on public.leads for select using (true);
create policy "leads_write" on public.leads for insert with check (true);
create policy "leads_update" on public.leads for update using (true);

drop policy if exists "events_read" on public.lead_events;
drop policy if exists "events_write" on public.lead_events;
create policy "events_read" on public.lead_events for select using (true);
create policy "events_write" on public.lead_events for insert with check (true);
