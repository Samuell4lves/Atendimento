# WhatsApp Cloud API

Backend criado para conectar o Atendimento Digital ao WhatsApp da Meta.

## Endpoints

- `GET /api/meta/whatsapp/webhook`
  - Validacao inicial do webhook no painel da Meta.
- `POST /api/meta/whatsapp/webhook`
  - Recebe mensagens reais do WhatsApp e grava em `ad_contacts`, `ad_conversations`, `ad_messages` e `ad_terminal_events`.
- `POST /api/meta/whatsapp/send`
  - Envia mensagem de texto pela Cloud API usando token do backend.

## Variaveis de ambiente

Nunca use essas variaveis com prefixo `VITE_`.

```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
ATENDIMENTO_WORKSPACE_ID=clinica-rosa

META_GRAPH_VERSION=v25.0
META_VERIFY_TOKEN=crie-um-token-de-verificacao
META_APP_SECRET=app-secret-da-meta
META_WHATSAPP_TOKEN=token-permanente-do-system-user
META_PHONE_NUMBER_ID=id-do-numero-whatsapp
META_WABA_ID=id-da-conta-whatsapp-business
```

## Configuracao na Meta

1. Abra seu app no Meta for Developers.
2. Adicione o produto WhatsApp.
3. Configure o webhook com:
   - URL: `https://seu-dominio.com/api/meta/whatsapp/webhook`
   - Verify token: mesmo valor de `META_VERIFY_TOKEN`.
4. Assine o evento `messages`.
5. Gere um token permanente via System User com permissao para enviar mensagens.
6. Preencha `META_WHATSAPP_TOKEN` e `META_PHONE_NUMBER_ID` no ambiente de producao.

Para testar localmente com a Meta, use uma URL HTTPS publica apontando para `localhost:3001`, como ngrok ou deploy em Vercel.
