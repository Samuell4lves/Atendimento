-- ============================================================
-- database\atendimento-digital-schema.sql
-- ============================================================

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



-- ============================================================
-- database\atendimento-digital-seed.sql
-- ============================================================

insert into public.ad_workspaces (id, name, initials, segment, plan)
values
  ('clinica-rosa', 'Clinica Rosa', 'CR', 'Beleza e estetica', 'Plano Essencial'),
  ('fokal-operacao', 'Operacao Fokal', 'SA', 'Super Admin', 'Gestao multi-cliente')
on conflict (id) do update set
  name = excluded.name,
  initials = excluded.initials,
  segment = excluded.segment,
  plan = excluded.plan;

insert into public.ad_users (workspace_id, name, email, role, avatar_initials)
values
  ('fokal-operacao', 'Super Admin', 'admin@fokal.local', 'super_admin', 'SA'),
  ('clinica-rosa', 'Carla Reis', 'carla@clinicarosa.local', 'agent', 'CR')
on conflict (workspace_id, email) do update set
  name = excluded.name,
  role = excluded.role,
  avatar_initials = excluded.avatar_initials;

insert into public.ad_channels (id, workspace_id, key, name, status)
values
  ('clinica-rosa-wa', 'clinica-rosa', 'wa', 'WhatsApp', 'connected'),
  ('clinica-rosa-ig', 'clinica-rosa', 'ig', 'Instagram', 'prepared'),
  ('clinica-rosa-fb', 'clinica-rosa', 'fb', 'Facebook', 'prepared')
on conflict (id) do update set
  name = excluded.name,
  status = excluded.status;

insert into public.ad_ai_agents (id, workspace_id, name, role, status, autonomy, guardrail)
values
  ('ana-ia', 'clinica-rosa', 'Ana IA', 'Atendimento e agenda', 'active', 'Agenda, remarca, encerra e classifica', 'Chama humano em assunto sensivel ou fora do escopo'),
  ('bia-ia', 'clinica-rosa', 'Bia IA', 'Vendas', 'draft', 'Qualifica lead e acompanha proposta', 'Nao promete valores fora da tabela cadastrada'),
  ('theo-ia', 'clinica-rosa', 'Theo IA', 'Suporte', 'paused', 'Responde FAQ e registra ocorrencias', 'Encaminha reclamacoes para humano')
on conflict (id) do update set
  role = excluded.role,
  status = excluded.status,
  autonomy = excluded.autonomy,
  guardrail = excluded.guardrail;

insert into public.ad_contacts (
  id, workspace_id, name, initials, phone, email, channel_id, status,
  origin, interest, notes, tags, color, last_interaction_at
)
values
  ('mariana', 'clinica-rosa', 'Mariana Alves', 'MA', '+55 11 98423-0192', 'mariana.alves@gmail.com', 'clinica-rosa-wa', 'active', 'Instagram Ads - maio/24', 'Reagendamento de corte + escova', 'Prefere horarios pela manha e atendimento com Carla.', array['VIP', 'Corte feminino', 'Mensalista'], 'linear-gradient(135deg, #a7b85d, #73974b)', '2026-05-18 14:32:00-03'),
  ('joao', 'clinica-rosa', 'Joao Pedro Silva', 'JP', '+55 21 99732-4410', 'joao.silva@email.com', 'clinica-rosa-ig', 'lead', 'Instagram Direct', 'Coloracao masculina', 'Pediu catalogo e ainda nao escolheu horario.', array['Novo lead', 'Coloracao'], 'linear-gradient(135deg, #47c1d7, #3c74da)', '2026-05-18 14:28:00-03'),
  ('fernanda', 'clinica-rosa', 'Fernanda Rocha', 'FR', '+55 31 98811-9030', 'fernanda.rocha@email.com', 'clinica-rosa-wa', 'lead', 'WhatsApp', 'Progressiva sem formol', 'Pergunta sensivel sobre tecnica. Encaminhar para validacao humana se necessario.', array['Duvida servico', 'Precisa humano'], 'linear-gradient(135deg, #f4a06f, #df7462)', '2026-05-18 14:11:00-03'),
  ('lucas', 'clinica-rosa', 'Lucas Mendonca', 'LM', '+55 11 91220-5488', 'lucas.m@email.com', 'clinica-rosa-fb', 'lead', 'Facebook Messenger', 'Pacote de barba e cabelo', 'Aguardando resposta de qualificacao.', array['Novo lead'], 'linear-gradient(135deg, #78a6ff, #3d67c8)', '2026-05-18 13:54:00-03'),
  ('camila', 'clinica-rosa', 'Camila Guimaraes', 'CG', '+55 11 95501-7832', 'camila.g@email.com', 'clinica-rosa-wa', 'active', 'Indicacao', 'Agendamento de corte', 'Cliente recorrente aos sabados.', array['Agendamento', 'Corte'], 'linear-gradient(135deg, #d292d8, #a266b8)', '2026-05-18 13:40:00-03')
on conflict (id) do update set
  status = excluded.status,
  origin = excluded.origin,
  interest = excluded.interest,
  notes = excluded.notes,
  tags = excluded.tags,
  color = excluded.color,
  last_interaction_at = excluded.last_interaction_at;

insert into public.ad_conversations (
  id, workspace_id, contact_id, channel_id, assigned_agent_id, section, status,
  ai_state, preview, unread_count, next_action, appointment_label, last_message_at
)
values
  ('mariana', 'clinica-rosa', 'mariana', 'clinica-rosa-wa', 'ana-ia', 'Nao lidas', 'ai-attending', 'uncertain', 'Posso reagendar pra quinta as 10h?', 2, 'Confirmar se a alteracao para quinta as 10h pode ser feita', null, '2026-05-18 14:32:00-03'),
  ('joao', 'clinica-rosa', 'joao', 'clinica-rosa-ig', 'ana-ia', 'Nao lidas', 'ai-attending', 'active', 'Claro! Posso te enviar o catalogo agora.', 1, 'Enviar catalogo e sugerir horarios', null, '2026-05-18 14:28:00-03'),
  ('fernanda', 'clinica-rosa', 'fernanda', 'clinica-rosa-wa', 'ana-ia', 'Nao lidas', 'needs-human', 'uncertain', 'Voces fazem progressiva sem formol?', 3, 'Humano deve validar resposta sobre tecnica e contraindicacoes', null, '2026-05-18 14:11:00-03'),
  ('lucas', 'clinica-rosa', 'lucas', 'clinica-rosa-fb', 'bia-ia', 'Nao lidas', 'waiting-client', 'active', 'Bom dia, queria saber valores', 1, 'Aguardar resposta do cliente por ate 3 horas', null, '2026-05-18 13:54:00-03'),
  ('camila', 'clinica-rosa', 'camila', 'clinica-rosa-wa', 'ana-ia', 'Em atendimento', 'scheduled', 'human', 'Voce: Reservei sabado as 15h pra voce.', 0, 'Enviar lembrete na sexta-feira', 'Sabado as 15h', '2026-05-18 13:40:00-03')
on conflict (id) do update set
  status = excluded.status,
  ai_state = excluded.ai_state,
  preview = excluded.preview,
  unread_count = excluded.unread_count,
  next_action = excluded.next_action,
  appointment_label = excluded.appointment_label,
  last_message_at = excluded.last_message_at;

delete from public.ad_messages where conversation_id in ('mariana', 'joao', 'fernanda', 'lucas', 'camila');

insert into public.ad_messages (conversation_id, kind, sender_name, body, sent_at, metadata)
values
  ('mariana', 'in', 'Mariana', 'Oi! Tudo bem? Eu tinha agendado corte e escova pra terca 14h, mas tive um imprevisto no trabalho.', '2026-05-18 14:18:00-03', '{}'),
  ('mariana', 'out', 'Ana IA', 'Oi Mariana, tudo certinho por aqui! Sem problema, posso te ajudar a remarcar. Voce prefere outro horario ainda esta semana ou na proxima?', '2026-05-18 14:18:30-03', '{}'),
  ('mariana', 'in', 'Mariana', 'Essa semana mesmo, quinta de manha se tiver vaga.', '2026-05-18 14:21:00-03', '{}'),
  ('mariana', 'out-card', 'Ana IA', 'Achei dois horarios disponiveis com a Carla na quinta (18/05):', '2026-05-18 14:22:00-03', '{"slots":["10:00","11:30"],"service":"Corte + escova","price":180}'),
  ('mariana', 'in', 'Mariana', 'Posso reagendar pra quinta as 10h?', '2026-05-18 14:32:00-03', '{}'),
  ('joao', 'in', 'Joao', 'Vi um anuncio de voces. Quanto fica coloracao masculina?', '2026-05-18 14:12:00-03', '{}'),
  ('joao', 'out', 'Ana IA', 'Oi Joao! Temos opcoes a partir de R$ 140. Posso te enviar o catalogo com horarios disponiveis?', '2026-05-18 14:13:00-03', '{}'),
  ('joao', 'in', 'Joao', 'Pode sim.', '2026-05-18 14:28:00-03', '{}'),
  ('fernanda', 'in', 'Fernanda', 'Voces fazem progressiva sem formol?', '2026-05-18 14:11:00-03', '{}'),
  ('fernanda', 'out', 'Ana IA', 'Fazemos sim. A tecnica usa alinhamento capilar compativel com fios sensiveis. Quer que eu veja horarios desta semana?', '2026-05-18 14:12:00-03', '{}'),
  ('lucas', 'in', 'Lucas', 'Bom dia, queria saber valores do pacote de barba e cabelo.', '2026-05-18 13:54:00-03', '{}'),
  ('camila', 'in', 'Camila', 'Tem horario para corte no sabado?', '2026-05-18 13:18:00-03', '{}'),
  ('camila', 'agent', 'Carla', 'Reservei sabado as 15h pra voce. Te mando o lembrete na sexta.', '2026-05-18 13:40:00-03', '{}');

delete from public.ad_appointments where workspace_id = 'clinica-rosa';

insert into public.ad_appointments (workspace_id, contact_id, conversation_id, code, service, starts_at, duration_minutes, status, source)
values
  ('clinica-rosa', 'mariana', 'mariana', 'M7A-4C9D', 'Corte + escova', '2026-05-18 10:00:00-03', 90, 'scheduled', 'Ana IA'),
  ('clinica-rosa', null, null, 'R8P-2L6N', 'Janela livre', '2026-05-18 11:30:00-03', 90, 'free', 'Agenda'),
  ('clinica-rosa', 'fernanda', 'fernanda', 'F4K-9M2Q', 'Avaliacao capilar', '2026-05-18 14:00:00-03', 60, 'pending', 'Humano'),
  ('clinica-rosa', 'camila', 'camila', 'C2G-8P4Q', 'Corte', '2026-05-18 15:00:00-03', 60, 'scheduled', 'Ana IA');

delete from public.ad_contact_history where contact_id in ('mariana', 'joao', 'fernanda', 'lucas', 'camila');

insert into public.ad_contact_history (contact_id, happened_at, text)
values
  ('mariana', '2026-05-18 14:32:00-03', 'Solicitou remarcacao e a IA atualizou a agenda.'),
  ('mariana', '2026-04-14 11:00:00-03', 'Corte + escova finalizado.'),
  ('joao', '2026-05-18 14:28:00-03', 'Aceitou receber catalogo de coloracao.'),
  ('fernanda', '2026-05-18 14:11:00-03', 'Perguntou sobre progressiva sem formol.'),
  ('lucas', '2026-05-18 13:54:00-03', 'Solicitou valores.'),
  ('camila', '2026-05-18 13:40:00-03', 'Agendamento de sabado confirmado.');

delete from public.ad_terminal_events where workspace_id = 'clinica-rosa';

insert into public.ad_terminal_events (workspace_id, agent_id, level, text, happened_at)
values
  ('clinica-rosa', 'ana-ia', 'info', 'Mariana Alves solicitou reagendamento para quinta as 10h.', '2026-05-18 14:32:08-03'),
  ('clinica-rosa', 'ana-ia', 'schedule', 'Corte + escova remarcado para quinta as 10h. Agenda atualizada e cliente notificado.', '2026-05-18 14:32:10-03'),
  ('clinica-rosa', 'bia-ia', 'info', 'Joao Pedro Silva qualificado como lead de coloracao masculina.', '2026-05-18 14:28:41-03'),
  ('clinica-rosa', 'ana-ia', 'guardrail', 'Fernanda Rocha fez pergunta sensivel. Resposta limitada ao escopo treinado e encaminhada para humano.', '2026-05-18 14:12:03-03'),
  ('clinica-rosa', 'bia-ia', 'waiting', 'Lucas Mendonca recebeu pergunta de qualificacao. Aguardando cliente.', '2026-05-18 13:54:19-03'),
  ('clinica-rosa', 'ana-ia', 'schedule', 'Camila Guimaraes teve agendamento confirmado para sabado as 15h.', '2026-05-18 13:40:22-03'),
  ('clinica-rosa', 'theo-ia', 'info', 'Resumo de atendimento salvo no historico do contato.', '2026-05-18 13:35:05-03'),
  ('clinica-rosa', 'ana-ia', 'resolved', 'Conversa encerrada automaticamente apos intencao de encerramento detectada.', '2026-05-18 13:20:44-03');

insert into public.ad_settings (
  workspace_id, business_hours, timezone, ai_autonomy, handoff_rule, appointment_code_rule
)
values (
  'clinica-rosa',
  'Seg a sab - 08:00 as 18:00',
  'America/Sao_Paulo',
  'Agenda e encerra sem aprovacao',
  'Cliente pediu humano ou IA insegura',
  'LNL-NLNL + validacao por telefone'
)
on conflict (workspace_id) do update set
  business_hours = excluded.business_hours,
  timezone = excluded.timezone,
  ai_autonomy = excluded.ai_autonomy,
  handoff_rule = excluded.handoff_rule,
  appointment_code_rule = excluded.appointment_code_rule;



-- ============================================================
-- database\atendimento-digital-dev-policies.sql
-- ============================================================

-- Politicas para deixar o prototipo funcional com a anon key.
-- Use em desenvolvimento/MVP. Em producao, troque por regras baseadas em usuario autenticado e workspace.

drop policy if exists "ad anon read clinica workspaces" on public.ad_workspaces;
create policy "ad anon read clinica workspaces"
on public.ad_workspaces for select
to anon
using (id in ('clinica-rosa', 'fokal-operacao'));

drop policy if exists "ad anon read clinica users" on public.ad_users;
create policy "ad anon read clinica users"
on public.ad_users for select
to anon
using (workspace_id in ('clinica-rosa', 'fokal-operacao'));

drop policy if exists "ad anon read clinica channels" on public.ad_channels;
create policy "ad anon read clinica channels"
on public.ad_channels for select
to anon
using (workspace_id = 'clinica-rosa');

drop policy if exists "ad anon read clinica agents" on public.ad_ai_agents;
create policy "ad anon read clinica agents"
on public.ad_ai_agents for select
to anon
using (workspace_id = 'clinica-rosa');

drop policy if exists "ad anon read clinica contacts" on public.ad_contacts;
create policy "ad anon read clinica contacts"
on public.ad_contacts for select
to anon
using (workspace_id = 'clinica-rosa');

drop policy if exists "ad anon update clinica contacts" on public.ad_contacts;
create policy "ad anon update clinica contacts"
on public.ad_contacts for update
to anon
using (workspace_id = 'clinica-rosa')
with check (workspace_id = 'clinica-rosa');

drop policy if exists "ad anon read clinica conversations" on public.ad_conversations;
create policy "ad anon read clinica conversations"
on public.ad_conversations for select
to anon
using (workspace_id = 'clinica-rosa');

drop policy if exists "ad anon update clinica conversations" on public.ad_conversations;
create policy "ad anon update clinica conversations"
on public.ad_conversations for update
to anon
using (workspace_id = 'clinica-rosa')
with check (workspace_id = 'clinica-rosa');

drop policy if exists "ad anon read clinica messages" on public.ad_messages;
create policy "ad anon read clinica messages"
on public.ad_messages for select
to anon
using (
  exists (
    select 1
    from public.ad_conversations c
    where c.id = ad_messages.conversation_id
      and c.workspace_id = 'clinica-rosa'
  )
);

drop policy if exists "ad anon insert clinica messages" on public.ad_messages;
create policy "ad anon insert clinica messages"
on public.ad_messages for insert
to anon
with check (
  exists (
    select 1
    from public.ad_conversations c
    where c.id = ad_messages.conversation_id
      and c.workspace_id = 'clinica-rosa'
  )
);

drop policy if exists "ad anon read clinica appointments" on public.ad_appointments;
create policy "ad anon read clinica appointments"
on public.ad_appointments for select
to anon
using (workspace_id = 'clinica-rosa');

drop policy if exists "ad anon read clinica history" on public.ad_contact_history;
create policy "ad anon read clinica history"
on public.ad_contact_history for select
to anon
using (
  exists (
    select 1
    from public.ad_contacts c
    where c.id = ad_contact_history.contact_id
      and c.workspace_id = 'clinica-rosa'
  )
);

drop policy if exists "ad anon read clinica terminal" on public.ad_terminal_events;
create policy "ad anon read clinica terminal"
on public.ad_terminal_events for select
to anon
using (workspace_id = 'clinica-rosa');

drop policy if exists "ad anon read clinica settings" on public.ad_settings;
create policy "ad anon read clinica settings"
on public.ad_settings for select
to anon
using (workspace_id = 'clinica-rosa');



