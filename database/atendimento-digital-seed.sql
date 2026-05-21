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
