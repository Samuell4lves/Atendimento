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
