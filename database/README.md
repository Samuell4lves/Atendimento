# Banco do Atendimento Digital

Este diretorio contem os scripts SQL para criar o banco do projeto no Supabase.

## Ordem de execucao

1. Abra o projeto no Supabase.
2. Va em **SQL Editor**.
3. Execute `atendimento-digital-schema.sql`.
4. Execute `atendimento-digital-seed.sql`.
5. Execute `atendimento-digital-dev-policies.sql` para o prototipo funcionar com a anon key.

## O que o schema cobre

- `ad_workspaces`: empresas/clientes e operacao Fokal.
- `ad_users`: usuarios e atendentes.
- `ad_channels`: WhatsApp, Instagram e Facebook por workspace.
- `ad_ai_agents`: agentes de IA e regras principais.
- `ad_contacts`: clientes e leads.
- `ad_conversations`: estado das conversas.
- `ad_messages`: mensagens da conversa.
- `ad_appointments`: agenda e janelas livres.
- `ad_contact_history`: historico do contato.
- `ad_terminal_events`: log operacional dos agentes.
- `ad_settings`: configuracoes do workspace.

As tabelas estao com RLS ligado. O arquivo `atendimento-digital-dev-policies.sql` libera leitura e as escritas minimas do MVP para o workspace `clinica-rosa` usando a anon key.
Quando o frontend ganhar login, troque essas policies por regras por usuario/workspace.
