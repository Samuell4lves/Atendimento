create extension if not exists pgcrypto;

create table if not exists public.ad_workspaces (
  id text primary key,
  name text not null,
  initials text not null,
  segment text not null default '',
  plan text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ad_users (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null references public.ad_workspaces(id) on delete cascade,
  name text not null,
  email text not null,
  role text not null check (role in ('super_admin', 'admin', 'agent', 'viewer')),
  avatar_initials text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, email)
);

create table if not exists public.ad_channels (
  id text primary key,
  workspace_id text not null references public.ad_workspaces(id) on delete cascade,
  key text not null check (key in ('wa', 'ig', 'fb')),
  name text not null,
  status text not null default 'prepared' check (status in ('connected', 'prepared', 'paused', 'error')),
  external_account_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, key)
);

create table if not exists public.ad_ai_agents (
  id text primary key,
  workspace_id text not null references public.ad_workspaces(id) on delete cascade,
  name text not null,
  role text not null,
  status text not null default 'draft' check (status in ('active', 'draft', 'paused')),
  tone text not null default 'Profissional e acolhedor',
  autonomy text not null default '',
  guardrail text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ad_contacts (
  id text primary key,
  workspace_id text not null references public.ad_workspaces(id) on delete cascade,
  name text not null,
  initials text not null,
  phone text not null,
  email text not null default '',
  channel_id text references public.ad_channels(id) on delete set null,
  status text not null default 'lead' check (status in ('lead', 'active', 'inactive', 'lost')),
  origin text not null default '',
  interest text not null default '',
  notes text not null default '',
  tags text[] not null default '{}',
  color text not null default '',
  last_interaction_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, phone)
);

create table if not exists public.ad_conversations (
  id text primary key,
  workspace_id text not null references public.ad_workspaces(id) on delete cascade,
  contact_id text not null references public.ad_contacts(id) on delete cascade,
  channel_id text references public.ad_channels(id) on delete set null,
  assigned_agent_id text references public.ad_ai_agents(id) on delete set null,
  section text not null default 'Nao lidas' check (section in ('Nao lidas', 'Em atendimento')),
  status text not null default 'ai-attending' check (status in ('ai-attending', 'waiting-client', 'needs-human', 'scheduled', 'resolved', 'lost')),
  ai_state text not null default 'active' check (ai_state in ('active', 'paused', 'uncertain', 'human')),
  preview text not null default '',
  unread_count integer not null default 0 check (unread_count >= 0),
  next_action text not null default '',
  appointment_label text,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ad_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id text not null references public.ad_conversations(id) on delete cascade,
  kind text not null check (kind in ('in', 'out', 'agent', 'out-card')),
  sender_name text not null,
  body text not null,
  sent_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.ad_appointments (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null references public.ad_workspaces(id) on delete cascade,
  contact_id text references public.ad_contacts(id) on delete set null,
  conversation_id text references public.ad_conversations(id) on delete set null,
  code text not null unique,
  service text not null,
  starts_at timestamptz,
  duration_minutes integer not null default 60 check (duration_minutes > 0),
  status text not null default 'scheduled' check (status in ('scheduled', 'completed', 'canceled', 'pending', 'free')),
  source text not null default 'Ana IA',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ad_contact_history (
  id uuid primary key default gen_random_uuid(),
  contact_id text not null references public.ad_contacts(id) on delete cascade,
  happened_at timestamptz not null default now(),
  text text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.ad_terminal_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null references public.ad_workspaces(id) on delete cascade,
  agent_id text references public.ad_ai_agents(id) on delete set null,
  level text not null check (level in ('info', 'schedule', 'guardrail', 'waiting', 'resolved', 'error')),
  text text not null,
  happened_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.ad_settings (
  workspace_id text primary key references public.ad_workspaces(id) on delete cascade,
  business_hours text not null default '',
  timezone text not null default 'America/Sao_Paulo',
  ai_autonomy text not null default '',
  handoff_rule text not null default '',
  appointment_code_rule text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ad_contacts_workspace_status_idx on public.ad_contacts(workspace_id, status);
create index if not exists ad_contacts_search_idx on public.ad_contacts using gin (to_tsvector('simple', name || ' ' || phone || ' ' || email || ' ' || interest));
create index if not exists ad_conversations_workspace_status_idx on public.ad_conversations(workspace_id, status);
create index if not exists ad_conversations_last_message_idx on public.ad_conversations(last_message_at desc);
create index if not exists ad_messages_conversation_sent_idx on public.ad_messages(conversation_id, sent_at);
create index if not exists ad_appointments_workspace_starts_idx on public.ad_appointments(workspace_id, starts_at);
create index if not exists ad_terminal_events_workspace_happened_idx on public.ad_terminal_events(workspace_id, happened_at desc);

create or replace function public.ad_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists ad_workspaces_touch_updated_at on public.ad_workspaces;
create trigger ad_workspaces_touch_updated_at
before update on public.ad_workspaces
for each row execute function public.ad_touch_updated_at();

drop trigger if exists ad_users_touch_updated_at on public.ad_users;
create trigger ad_users_touch_updated_at
before update on public.ad_users
for each row execute function public.ad_touch_updated_at();

drop trigger if exists ad_channels_touch_updated_at on public.ad_channels;
create trigger ad_channels_touch_updated_at
before update on public.ad_channels
for each row execute function public.ad_touch_updated_at();

drop trigger if exists ad_ai_agents_touch_updated_at on public.ad_ai_agents;
create trigger ad_ai_agents_touch_updated_at
before update on public.ad_ai_agents
for each row execute function public.ad_touch_updated_at();

drop trigger if exists ad_contacts_touch_updated_at on public.ad_contacts;
create trigger ad_contacts_touch_updated_at
before update on public.ad_contacts
for each row execute function public.ad_touch_updated_at();

drop trigger if exists ad_conversations_touch_updated_at on public.ad_conversations;
create trigger ad_conversations_touch_updated_at
before update on public.ad_conversations
for each row execute function public.ad_touch_updated_at();

drop trigger if exists ad_appointments_touch_updated_at on public.ad_appointments;
create trigger ad_appointments_touch_updated_at
before update on public.ad_appointments
for each row execute function public.ad_touch_updated_at();

drop trigger if exists ad_settings_touch_updated_at on public.ad_settings;
create trigger ad_settings_touch_updated_at
before update on public.ad_settings
for each row execute function public.ad_touch_updated_at();

alter table public.ad_workspaces enable row level security;
alter table public.ad_users enable row level security;
alter table public.ad_channels enable row level security;
alter table public.ad_ai_agents enable row level security;
alter table public.ad_contacts enable row level security;
alter table public.ad_conversations enable row level security;
alter table public.ad_messages enable row level security;
alter table public.ad_appointments enable row level security;
alter table public.ad_contact_history enable row level security;
alter table public.ad_terminal_events enable row level security;
alter table public.ad_settings enable row level security;

drop policy if exists "ad service role full access workspaces" on public.ad_workspaces;
create policy "ad service role full access workspaces"
on public.ad_workspaces for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "ad service role full access users" on public.ad_users;
create policy "ad service role full access users"
on public.ad_users for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "ad service role full access channels" on public.ad_channels;
create policy "ad service role full access channels"
on public.ad_channels for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "ad service role full access agents" on public.ad_ai_agents;
create policy "ad service role full access agents"
on public.ad_ai_agents for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "ad service role full access contacts" on public.ad_contacts;
create policy "ad service role full access contacts"
on public.ad_contacts for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "ad service role full access conversations" on public.ad_conversations;
create policy "ad service role full access conversations"
on public.ad_conversations for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "ad service role full access messages" on public.ad_messages;
create policy "ad service role full access messages"
on public.ad_messages for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "ad service role full access appointments" on public.ad_appointments;
create policy "ad service role full access appointments"
on public.ad_appointments for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "ad service role full access history" on public.ad_contact_history;
create policy "ad service role full access history"
on public.ad_contact_history for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "ad service role full access terminal" on public.ad_terminal_events;
create policy "ad service role full access terminal"
on public.ad_terminal_events for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "ad service role full access settings" on public.ad_settings;
create policy "ad service role full access settings"
on public.ad_settings for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');
