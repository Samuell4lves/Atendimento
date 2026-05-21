import { StrictMode, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { boardData, contacts, conversations, viewLabels } from "./data";
import { Icons } from "./icons";
import { Sidebar, Topbar } from "./components/AppShell";
import { aiStateLabels, contactStatusLabels, statusLabels, statusOrder } from "./constants/labels";
import { ChannelDot, tagClass } from "./utils/channelTags";
import { DashboardView } from "./views/DashboardView";
import { loadAtendimentoData, saveConversationUpdates, saveOutboundMessage } from "./lib/atendimentoRepository";
import { sendMetaWhatsAppMessage } from "./lib/whatsappApi";
import type { AiAgent, CalendarItem, ChannelFilter, Contact, ContactStatus, Conversation, ConversationStatus, TerminalEvent, ViewKey, WorkspaceMode, WorkspaceSettings } from "./types";
import "../styles.css";

const secondaryViews = Object.keys(boardData) as Array<Exclude<ViewKey, "inbox">>;
type AppAction = {
  title: string;
  body: string;
  tone?: "info" | "success" | "warn";
};
const defaultSettings: WorkspaceSettings = {
  businessHours: "Seg a sáb · 08:00 às 18:00",
  timezone: "America/Sao_Paulo",
  aiAutonomy: "Agenda e encerra sem aprovação",
  handoffRule: "Cliente pediu humano ou IA insegura",
  appointmentCodeRule: "LNL-NLNL + validação por telefone"
};

function ConversationList({
  conversationsList,
  statusCountsList,
  activeConversation,
  activeChannel,
  activeStatus,
  onChannelChange,
  onStatusChange,
  onConversationChange,
  onAction
}: {
  conversationsList: Conversation[];
  statusCountsList: Conversation[];
  activeConversation: Conversation;
  activeChannel: ChannelFilter;
  activeStatus: ConversationStatus;
  onChannelChange: (channel: ChannelFilter) => void;
  onStatusChange: (status: ConversationStatus) => void;
  onConversationChange: (conversation: Conversation) => void;
  onAction: (action: AppAction) => void;
}) {
  const filtered = conversationsList.filter((item) => activeChannel === "all" || item.channelKey === activeChannel);

  const channels: Array<{ key: ChannelFilter; label: string; count: number }> = [
    { key: "all", label: "Todos", count: conversationsList.length },
    { key: "wa", label: "WhatsApp", count: conversationsList.filter((item) => item.channelKey === "wa").length },
    { key: "ig", label: "Instagram", count: conversationsList.filter((item) => item.channelKey === "ig").length },
    { key: "fb", label: "Facebook", count: conversationsList.filter((item) => item.channelKey === "fb").length }
  ];

  const statusTabs = statusOrder.map((status) => ({
    key: status,
    label: `${statusLabels[status]} · ${statusCountsList.filter((item) => item.status === status).length}`
  }));

  return (
    <aside className="conversation-list">
      <div className="list-head">
        <div className="list-title"><strong>Conversas</strong><span>{filtered.length} ativas</span></div>
        <div className="list-tools">
          <button className="icon-btn" type="button" aria-label="Buscar" onClick={() => onAction({ title: "Busca de conversas", body: "Use o campo superior para buscar por nome, telefone, canal, tags e conteúdo das mensagens." })}><Icons.search /></button>
          <button className="icon-btn" type="button" aria-label="Ordenar" onClick={() => onAction({ title: "Ordenação aplicada", body: "As conversas estão ordenadas pela interação mais recente." })}><Icons.sort /></button>
          <button className="icon-btn" type="button" aria-label="Filtrar" onClick={() => onAction({ title: "Filtros", body: "Use os seletores de Canal e Status para refinar a lista de atendimentos." })}><Icons.filter /></button>
        </div>
      </div>
      <div className="compact-filters">
        <label>
          Canal
          <select value={activeChannel} onChange={(event) => onChannelChange(event.target.value as ChannelFilter)}>
            {channels.map((channel) => <option key={channel.key} value={channel.key}>{channel.label} ({channel.count})</option>)}
          </select>
        </label>
        <label>
          Status
          <select value={activeStatus} onChange={(event) => onStatusChange(event.target.value as ConversationStatus)}>
            {statusTabs.map((tab) => <option key={tab.key} value={tab.key}>{tab.label}</option>)}
          </select>
        </label>
      </div>
      <div className="conversations">
        {filtered.length === 0 ? <div className="empty-state">Nenhuma conversa encontrada.</div> : null}
        {filtered.map((item) => (
          <button key={item.id} className={`conversation ${item.id === activeConversation.id ? "active" : ""}`} type="button" onClick={() => onConversationChange(item)}>
            <span className="avatar" style={{ background: item.color }}>{item.initials}</span>
            <span className="conv-main">
              <span className="conv-line"><strong>{item.name}</strong><time>{item.time}</time></span>
              <span className="conv-meta"><ChannelDot channel={item.channelKey} />{statusLabels[item.status]}</span>
              <p>{item.preview}</p>
            </span>
            <span className="conv-side">
              <span className={`channel-mini ${item.channelKey}`}>{item.channel}</span>
              {item.unread ? <span className="unread">{item.unread}</span> : null}
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}

function Chat({
  conversation,
  workspaceMode,
  onSendMessage,
  onUpdateConversation,
  onOpenProfile,
  onAction
}: {
  conversation: Conversation;
  workspaceMode: WorkspaceMode;
  onSendMessage: (text: string, source: "agent" | "ai") => void;
  onUpdateConversation: (updates: Partial<Conversation>) => void;
  onOpenProfile: () => void;
  onAction: (action: AppAction) => void;
}) {
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setDraft("");
  }, [conversation.id]);

  const sendDraft = () => {
    const cleanDraft = draft.trim();
    if (!cleanDraft) return;
    onSendMessage(cleanDraft, "agent");
    setDraft("");
  };

  const humanMode = conversation.aiState === "human" || conversation.status === "needs-human";
  const pauseIa = () => {
    onUpdateConversation({
      aiState: conversation.aiState === "paused" ? "active" : "paused",
      nextAction: conversation.aiState === "paused" ? "IA reativada para atendimento" : "IA pausada: atendimento precisa de acompanhamento humano"
    });
  };
  const assumeConversation = () => {
    onUpdateConversation({
      aiState: "human",
      status: "needs-human",
      section: "Em atendimento",
      unread: 0,
      nextAction: "Humano assumiu a conversa"
    });
  };
  return (
    <section className="chat">
      <header className="chat-head">
        <button className="profile-trigger" type="button" onClick={onOpenProfile} aria-label="Abrir perfil do cliente">
          <span className="avatar big" style={{ background: conversation.color }}>{conversation.initials}</span>
        </button>
        <button className="chat-person profile-title" type="button" onClick={onOpenProfile}>
          <strong>{conversation.name}</strong>
          <span><i className={conversation.channelKey} /><b>{conversation.channel}</b><em /><code>{conversation.phone}</code></span>
        </button>
        <span className={`ai-live ${humanMode ? "human" : ""} ${conversation.aiState === "paused" ? "paused" : ""}`}>
          <i />{humanMode ? "Atendimento humano" : aiStateLabels[conversation.aiState]}
        </span>
        <button className="icon-btn" type="button" aria-label="Buscar na conversa" onClick={() => onAction({ title: "Buscar nesta conversa", body: "A busca global já considera as mensagens desta conversa. A busca interna dedicada fica pronta para evoluir com atalhos." })}><Icons.search /></button>
        <button className="icon-btn" type="button" aria-label="Mais opções" onClick={() => onAction({ title: "Mais opções", body: "Ações disponíveis: assumir atendimento, pausar IA, abrir perfil, ligar e criar agendamento." })}><Icons.more /></button>
        <div className="chat-head-actions">
          <button className="action-btn" type="button" onClick={assumeConversation}><Icons.coffee />Assumir</button>
          <button className="action-btn" type="button" onClick={pauseIa}><Icons.bolt />{conversation.aiState === "paused" ? "Reativar IA" : "Pausar IA"}</button>
        </div>
      </header>

      <div className="chat-body">
        <div className="day">Hoje · 16 mai</div>
        {conversation.messages.map((message, index) => (
          <MessageBubble key={`${message.time}-${index}`} conversation={conversation} message={message} onAction={onAction} />
        ))}
        <div className="notice">Ana IA executa agendamentos e encerramentos automaticamente quando a regra permite. Humano entra apenas se o cliente pedir ou se a IA ficar insegura.</div>
      </div>

      <div className="ai-suggestion auto-action">
        <div><strong>Ação automática · Ana IA</strong><span>92% confiança</span></div>
        <p>Ana IA remarcou o corte e escova para quinta, 18/05 às 10h com a Carla, atualizou a conversa como Agendado e programou lembrete automático.</p>
        <div className="auto-action-meta">
          <span><Icons.calendar />Agenda atualizada</span>
          <span><Icons.check />Cliente notificado</span>
          <span><Icons.clock />Lembrete programado</span>
        </div>
      </div>

      <footer className="composer">
        <div className="composer-tools">
          <button className="icon-btn" type="button" aria-label="Anexar" onClick={() => onAction({ title: "Anexos", body: "Upload de arquivos será enviado pela API de mídia do WhatsApp. O backend já está separado para receber essa extensão." })}><Icons.paperclip /></button>
          <button className="icon-btn" type="button" aria-label="Emoji" onClick={() => setDraft((current) => `${current}🙂`)}><Icons.smile /></button>
          <button className="icon-btn" type="button" aria-label="Áudio" onClick={() => onAction({ title: "Áudio", body: "Gravação de áudio exige captura do microfone e envio como mídia. Deixei o botão preparado para esse fluxo." })}><Icons.mic /></button>
          <button className="icon-btn" type="button" aria-label="Respostas rápidas" onClick={() => setDraft("Oi! Posso te ajudar com horários, valores ou reagendamento. Como prefere seguir?")}><Icons.reply /></button>
          <button className="icon-btn" type="button" aria-label="Agenda" onClick={() => onAction({ title: "Agenda", body: `Próxima ação: ${conversation.nextAction}` })}><Icons.calendar /></button>
          <span>Humano disponível como <b>Carla Reis</b></span>
        </div>
        <div className="input-row">
          <textarea
            placeholder="Escreva uma mensagem... use / para respostas rápidas"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                sendDraft();
              }
            }}
          />
          <button className="send-btn" type="button" aria-label="Enviar" onClick={sendDraft}><Icons.send /></button>
        </div>
      </footer>
    </section>
  );
}

function MessageBubble({ conversation, message, onAction }: { conversation: Conversation; message: Conversation["messages"][number]; onAction: (action: AppAction) => void }) {
  if (message.kind === "out-card") {
    return (
      <div className="message out">
        <span className="avatar" style={{ background: "linear-gradient(135deg,#f19d81,#df6767)" }}>AI</span>
        <div className="bubble-stack">
          <div className="speaker">Ana IA</div>
          <div className="bubble">
            {message.text}
            <div className="quick-card">
              <strong>Quinta, 18 de maio</strong>
              <span>Corte + escova · 1h30 · R$ 180</span>
              <div className="slot-row"><button type="button" onClick={() => onAction({ title: "Horário selecionado", body: "10:00 separado para confirmação do cliente.", tone: "success" })}>10:00</button><button className="active" type="button" onClick={() => onAction({ title: "Horário selecionado", body: "11:30 separado para confirmação do cliente.", tone: "success" })}>11:30</button></div>
            </div>
          </div>
          <div className="time">{message.time}</div>
        </div>
      </div>
    );
  }

  const incoming = message.kind === "in";
  const agent = message.kind === "agent";

  return (
    <div className={`message ${incoming ? "in" : "out"} ${agent ? "agent" : ""}`}>
      <span className="avatar" style={{ background: incoming ? conversation.color : agent ? "linear-gradient(135deg,#63b58d,#347f62)" : "linear-gradient(135deg,#f19d81,#df6767)" }}>
        {incoming ? conversation.initials : agent ? "CR" : "AI"}
      </span>
      <div className="bubble-stack">
        <div className="speaker">{message.who}{message.kind === "out" ? " · respondeu automaticamente" : ""}</div>
        <div className="bubble">{message.text}</div>
        <div className="time">{message.time}</div>
      </div>
    </div>
  );
}

function ClientPanel({ conversation, onClose, onAction }: { conversation: Conversation; onClose: () => void; onAction: (action: AppAction) => void }) {
  return (
    <aside className="client-panel">
      <div className="client-head">
        <div className="avatar jumbo" style={{ background: conversation.color }}>{conversation.initials}</div>
        <div><strong>{conversation.name}</strong><span>Cliente VIP · Última visita há 32d</span></div>
        <button className="panel-close" type="button" onClick={onClose} aria-label="Fechar perfil"><Icons.x /></button>
      </div>
      <div className="panel-actions">
        <button className="panel-primary-btn" type="button" onClick={() => onAction({ title: "Agendamento", body: `Criar agendamento para ${conversation.name} em ${conversation.interest}.` })}><Icons.calendar />Marcar reunião</button>
        <button type="button" aria-label="Ligar" onClick={() => onAction({ title: "Ligação", body: `Telefone do cliente: ${conversation.phone}` })}><Icons.phone /></button>
        <button type="button" aria-label="Mais opções" onClick={() => onAction({ title: "Cliente", body: "Opções: editar dados, adicionar etiqueta, criar agendamento ou abrir conversa." })}><Icons.more /></button>
      </div>

      <div className="mini-grid">
        <article><small>Status</small><strong>{statusLabels[conversation.status]}</strong><span>{aiStateLabels[conversation.aiState]}</span></article>
        <article><small>Interesse</small><strong>{conversation.interest}</strong><div className="bars"><i /><i /><i /><i /><i className="off" /></div></article>
        <article className="wide"><small>Última interação</small><strong>{conversation.time} · {statusLabels[conversation.status]}</strong><span>{conversation.nextAction}</span></article>
      </div>

      <div className="panel-section">
        <div className="section-title">Dados de contato <button type="button" onClick={() => onAction({ title: "Editar contato", body: "Edição inline de contato será gravada em ad_contacts. Por enquanto, os dados já estão centralizados no Supabase." })}>Editar</button></div>
        <dl>
          <dt>Nome</dt><dd>{conversation.name}</dd>
          <dt>Telefone</dt><dd><code>{conversation.phone}</code></dd>
          <dt>E-mail</dt><dd>{conversation.email}</dd>
          <dt>Origem</dt><dd>Instagram Ads · maio/24</dd>
          <dt>Serviço</dt><dd>{conversation.interest}</dd>
        </dl>
      </div>

      <div className="panel-section">
        <div className="section-title">Etiquetas <button type="button" onClick={() => onAction({ title: "Adicionar etiqueta", body: "Use etiquetas para segmentar atendimentos. A próxima etapa é abrir um seletor e persistir em ad_contacts.tags." })}>+ Adicionar</button></div>
        <div className="tags">{conversation.tags.map((tag) => <span key={tag} className={`tag ${tagClass(tag)}`}>{tag}</span>)}</div>
      </div>

      <div className="panel-section">
        <div className="section-title">Etapa do atendimento</div>
        <div className="stage">
          {statusOrder.map((status) => <button key={status} type="button" className={conversation.status === status ? "active" : ""} onClick={() => onAction({ title: statusLabels[status], body: "Mudança manual de etapa será liberada com confirmação para evitar alterações acidentais." })}>{statusLabels[status]}</button>)}
        </div>
      </div>

      <div className="panel-section">
        <div className="section-title">Próxima ação</div>
        <div className="reminder"><Icons.clock /><div><strong>{conversation.nextAction}</strong><small>{conversation.appointment ?? "Sem agendamento confirmado"}</small></div></div>
      </div>
    </aside>
  );
}

function nowTime() {
  return new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(new Date());
}

function matchesSearch(conversation: Conversation, searchQuery: string) {
  const query = searchQuery.trim().toLocaleLowerCase("pt-BR");
  if (!query) return true;
  const searchable = [
    conversation.name,
    conversation.phone,
    conversation.email,
    conversation.preview,
    conversation.channel,
    ...conversation.tags,
    ...conversation.messages.map((message) => message.text)
  ].join(" ").toLocaleLowerCase("pt-BR");
  return searchable.includes(query);
}

function matchesStatus(conversation: Conversation, status: ConversationStatus) {
  return conversation.status === status;
}

function InboxView({
  searchQuery,
  workspaceMode,
  conversationsList,
  onConversationsChange,
  onAction
}: {
  searchQuery: string;
  workspaceMode: WorkspaceMode;
  conversationsList: Conversation[];
  onConversationsChange: (conversationsList: Conversation[]) => void;
  onAction: (action: AppAction) => void;
}) {
  const [conversationState, setConversationState] = useState<Conversation[]>(conversationsList);
  const [activeChannel, setActiveChannel] = useState<ChannelFilter>("all");
  const [activeStatus, setActiveStatus] = useState<ConversationStatus>("ai-attending");
  const [activeConversationId, setActiveConversationId] = useState(conversationsList[0]?.id ?? conversations[0].id);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    setConversationState(conversationsList);
    if (!conversationsList.some((conversation) => conversation.id === activeConversationId)) {
      setActiveConversationId(conversationsList[0]?.id ?? conversations[0].id);
    }
  }, [activeConversationId, conversationsList]);

  const availableConversations = useMemo(() => (
    conversationState.filter((conversation) => (
      (activeChannel === "all" || conversation.channelKey === activeChannel) &&
      matchesSearch(conversation, searchQuery)
    ))
  ), [activeChannel, conversationState, searchQuery]);

  const filteredConversations = useMemo(() => (
    availableConversations.filter((conversation) => matchesStatus(conversation, activeStatus))
  ), [activeStatus, availableConversations]);

  const visibleConversation = useMemo(() => {
    return filteredConversations.find((conversation) => conversation.id === activeConversationId) ?? filteredConversations[0] ?? conversationState[0];
  }, [activeConversationId, conversationState, filteredConversations]);

  useEffect(() => {
    if (visibleConversation) setActiveConversationId(visibleConversation.id);
  }, [visibleConversation?.id]);

  const sendMessage = (text: string, source: "agent" | "ai") => {
    const time = nowTime();
    void saveOutboundMessage(visibleConversation, text, source, time);
    if (source === "agent" && visibleConversation.channelKey === "wa") {
      void sendMetaWhatsAppMessage(visibleConversation.phone, text).then((result) => {
        if (result.skipped) {
          onAction({ title: "Mensagem salva", body: "A mensagem foi salva na conversa. Configure META_WHATSAPP_TOKEN e META_PHONE_NUMBER_ID para enviar pelo WhatsApp real.", tone: "warn" });
        } else if (!result.ok) {
          onAction({ title: "WhatsApp nao enviou", body: result.error || "A Meta retornou erro no envio. Confira token, numero e janela de 24h.", tone: "warn" });
        } else {
          onAction({ title: "WhatsApp enviado", body: "Mensagem enviada pela Cloud API da Meta.", tone: "success" });
        }
      });
    }
    setConversationState((current) => {
      const nextState = current.map((conversation) => {
        if (conversation.id !== visibleConversation.id) return conversation;
        const message: Conversation["messages"][number] = {
          kind: source === "agent" ? "agent" : "out",
          who: source === "agent" ? "Carla" : "Ana IA",
          text,
          time
        };
        const nextConversation: Conversation = {
          ...conversation,
          section: "Em atendimento",
          status: "waiting-client",
          aiState: source === "agent" ? "human" : "active",
          time,
          unread: 0,
          preview: `${source === "agent" ? "Você" : "Ana IA"}: ${text}`,
          tags: source === "agent" && !conversation.tags.includes("Humano") ? [...conversation.tags, "Humano"] : conversation.tags,
          messages: [...conversation.messages, message]
        };
        return nextConversation;
      });
      onConversationsChange(nextState);
      return nextState;
    });
    setActiveStatus("waiting-client");
  };

  const updateConversation = (updates: Partial<Conversation>) => {
    void saveConversationUpdates(visibleConversation.id, updates);
    setConversationState((current) => {
      const nextState = current.map((conversation) => (
        conversation.id === visibleConversation.id ? { ...conversation, ...updates } : conversation
      ));
      onConversationsChange(nextState);
      return nextState;
    });
    if (updates.status) setActiveStatus(updates.status);
  };

  return (
    <section className={`view active ${isProfileOpen ? "profile-open" : ""}`} id="inboxView">
      <ConversationList
        conversationsList={filteredConversations}
        statusCountsList={availableConversations}
        activeConversation={visibleConversation}
        activeChannel={activeChannel}
        activeStatus={activeStatus}
        onChannelChange={setActiveChannel}
        onStatusChange={setActiveStatus}
        onConversationChange={(conversation) => {
          setActiveConversationId(conversation.id);
          setIsProfileOpen(false);
        }}
        onAction={onAction}
      />
      <Chat
        conversation={visibleConversation}
        workspaceMode={workspaceMode}
        onSendMessage={sendMessage}
        onUpdateConversation={updateConversation}
        onOpenProfile={() => setIsProfileOpen(true)}
        onAction={onAction}
      />
      {isProfileOpen ? <ClientPanel conversation={visibleConversation} onClose={() => setIsProfileOpen(false)} onAction={onAction} /> : null}
    </section>
  );
}

function AgentsAdminView({ agents, onAction }: { agents: AiAgent[]; onAction: (action: AppAction) => void }) {
  return (
    <section className="view agents-view active">
      <article className="board-card full admin-hero">
        <div>
          <span className="admin-eyebrow">Área restrita</span>
          <h2>Agentes de IA</h2>
          <p>Esta tela fica no painel Super Admin. Aqui você configura os agentes de cada cliente, regras de resposta, limites de autonomia e quando a conversa deve chamar um humano.</p>
        </div>
        <button className="black-btn" type="button" onClick={() => onAction({ title: "Novo agente", body: "Criação de agente abre o fluxo de nome, função, autonomia e limites de segurança." })}><Icons.plus />Novo agente</button>
      </article>
      <div className="agents-grid">
      {agents.map((agent) => (
        <article className="board-card agent-card" key={agent.name}>
          <div className="agent-card-head">
            <div>
              <h3>{agent.name}</h3>
              <p>{agent.role}</p>
            </div>
            <span className={`agent-status ${agent.status.toLowerCase().replace(" ", "-")}`}>{agent.status}</span>
          </div>
          <div className="agent-settings">
            <span>Tom de voz</span><strong>{agent.tone}</strong>
            <span>Autonomia</span><strong>{agent.autonomy}</strong>
            <span>Cliente</span><strong>{agent.client}</strong>
            <span>Limite</span><strong>{agent.guardrail}</strong>
          </div>
        </article>
      ))}
      </div>
    </section>
  );
}

function TerminalView({ terminalEvents }: { terminalEvents: TerminalEvent[] }) {
  return (
    <section className="view terminal-view active">
      <header className="terminal-header">
        <div>
          <span className="admin-eyebrow">Super Admin</span>
          <h2>Terminal da IA</h2>
          <p>Registro operacional de tudo que os agentes fazem, decidem, bloqueiam ou encaminham.</p>
        </div>
        <div className="terminal-live"><span />Ao vivo</div>
      </header>
      <div className="terminal-shell">
        <div className="terminal-bar">
          <span>falae-ai-events</span>
          <code>produção · Clínica Rosa</code>
        </div>
        <div className="terminal-lines">
          {terminalEvents.map((event) => (
            <div className={`terminal-line ${event.level}`} key={`${event.time}-${event.text}`}>
              <code>{event.time}</code>
              <strong>{event.agent}</strong>
              <span>{event.level}</span>
              <p>{event.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactsView({ contactsList, onAction }: { contactsList: Contact[]; onAction: (action: AppAction) => void }) {
  const [selectedContactId, setSelectedContactId] = useState(contactsList[0]?.id ?? contacts[0].id);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ContactStatus | "all">("all");
  const selectedContact = contactsList.find((contact) => contact.id === selectedContactId) ?? contactsList[0] ?? contacts[0];
  const filteredContacts = contactsList.filter((contact) => {
    const matchesStatus = statusFilter === "all" || contact.status === statusFilter;
    const searchable = [contact.name, contact.phone, contact.email, contact.interest, contact.origin, ...contact.tags].join(" ").toLocaleLowerCase("pt-BR");
    return matchesStatus && searchable.includes(query.trim().toLocaleLowerCase("pt-BR"));
  });

  return (
    <section className="view contacts-view active">
      <aside className="contacts-list">
        <div className="contacts-head">
          <div>
            <h2>Contatos</h2>
            <span>{filteredContacts.length} encontrados</span>
          </div>
          <button className="icon-btn" type="button" aria-label="Novo contato" onClick={() => onAction({ title: "Novo contato", body: "Cadastro manual de contato será salvo em ad_contacts. Hoje os contatos já entram automaticamente pelo WhatsApp." })}><Icons.plus /></button>
        </div>
        <label className="contact-search">
          <Icons.search />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar contato..." />
        </label>
        <div className="compact-filters contact-filter">
          <label>
            Status
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as ContactStatus | "all")}>
              <option value="all">Todos ({contactsList.length})</option>
              <option value="lead">Leads ({contactsList.filter((contact) => contact.status === "lead").length})</option>
              <option value="active">Ativos ({contactsList.filter((contact) => contact.status === "active").length})</option>
              <option value="inactive">Inativos ({contactsList.filter((contact) => contact.status === "inactive").length})</option>
              <option value="lost">Perdidos ({contactsList.filter((contact) => contact.status === "lost").length})</option>
            </select>
          </label>
        </div>
        <div className="contact-results">
          {filteredContacts.map((contact) => (
            <button key={contact.id} className={`contact-row ${contact.id === selectedContact.id ? "active" : ""}`} type="button" onClick={() => setSelectedContactId(contact.id)}>
              <span className="avatar" style={{ background: contact.id === "mariana" ? "linear-gradient(135deg, #a7b85d, #73974b)" : undefined }}>{contact.initials}</span>
              <span>
                <strong>{contact.name}</strong>
                <small>{contactStatusLabels[contact.status]} · {contact.lastInteraction}</small>
                <p>{contact.interest}</p>
              </span>
              <i className={contact.channelKey} />
            </button>
          ))}
        </div>
      </aside>

      <section className="contact-profile">
        <header className="contact-profile-head">
          <div className="avatar jumbo">{selectedContact.initials}</div>
          <div>
            <h2>{selectedContact.name}</h2>
            <p>{contactStatusLabels[selectedContact.status]} · {selectedContact.channel}</p>
          </div>
          <div className="contact-actions">
            <button className="green-btn" type="button" onClick={() => onAction({ title: "Agendar", body: `Criar horario para ${selectedContact.name}.` })}><Icons.calendar />Agendar</button>
            <button className="action-btn" type="button" onClick={() => onAction({ title: "Abrir conversa", body: `Use o Inbox para continuar o atendimento de ${selectedContact.name}.` })}><Icons.inbox />Abrir conversa</button>
          </div>
        </header>

        <div className="contact-grid">
          <article className="contact-card">
            <h3>Dados</h3>
            <dl>
              <dt>Telefone</dt><dd><code>{selectedContact.phone}</code></dd>
              <dt>E-mail</dt><dd>{selectedContact.email}</dd>
              <dt>Origem</dt><dd>{selectedContact.origin}</dd>
              <dt>Interesse</dt><dd>{selectedContact.interest}</dd>
            </dl>
          </article>
          <article className="contact-card">
            <h3>Etiquetas</h3>
            <div className="tags">{selectedContact.tags.map((tag) => <span className={`tag ${tagClass(tag)}`} key={tag}>{tag}</span>)}</div>
            <h3 className="spaced">Observações</h3>
            <p>{selectedContact.notes}</p>
          </article>
          <article className="contact-card">
            <h3>Agendamentos</h3>
            {selectedContact.appointments.length ? selectedContact.appointments.map((appointment) => (
              <div className="appointment-row" key={appointment.code}>
                <strong>{appointment.service}</strong>
                <span>{appointment.date}</span>
                <code>{appointment.code}</code>
              </div>
            )) : <p>Nenhum agendamento vinculado.</p>}
          </article>
          <article className="contact-card">
            <h3>Histórico</h3>
            <div className="contact-history">
              {selectedContact.history.map((item) => (
                <div key={`${item.date}-${item.text}`}>
                  <time>{item.date}</time>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </section>
  );
}

function CalendarView({ calendarItems, onAction }: { calendarItems: CalendarItem[]; onAction: (action: AppAction) => void }) {
  return (
    <section className="view calendar-view active">
      <header className="calendar-header">
        <div>
          <h2>Agenda</h2>
          <p>Horários, códigos de agendamento e disponibilidade usada pela IA.</p>
        </div>
        <button className="black-btn" type="button" onClick={() => onAction({ title: "Bloquear horario", body: "Bloqueio de agenda será gravado em ad_appointments como janela indisponivel." })}><Icons.plus />Bloquear horário</button>
      </header>
      <div className="calendar-layout">
        <aside className="calendar-side">
          <div className="mini-month">
            <strong>Maio 2026</strong>
            <div>{Array.from({ length: 31 }, (_, index) => <span className={index + 1 === 18 ? "active" : ""} key={index + 1}>{index + 1}</span>)}</div>
          </div>
          <article className="calendar-card">
            <h3>Regras da IA</h3>
            <p>IA pode agendar em horários livres, gerar código e enviar lembrete sem aprovação humana.</p>
          </article>
        </aside>
        <section className="schedule-list">
          <div className="schedule-head">
            <h3>Hoje · 18 mai</h3>
            <span>4 eventos</span>
          </div>
          {calendarItems.map((item) => (
            <article className="schedule-item" key={`${item.time}-${item.code}`}>
              <time>{item.time}</time>
              <div>
                <strong>{item.client}</strong>
                <p>{item.service}</p>
                <code>{item.code}</code>
              </div>
              <span className={`schedule-status ${item.status.toLowerCase()}`}>{item.status}</span>
              <small>{item.source}</small>
            </article>
          ))}
        </section>
      </div>
    </section>
  );
}

function SettingsView({ workspaceMode, settings }: { workspaceMode: WorkspaceMode; settings: WorkspaceSettings }) {
  const settingsGroups = [
    { title: "Empresa", rows: [["Nome", "Clínica Rosa"], ["Horário", settings.businessHours], ["Fuso", settings.timezone]] },
    { title: "Canais", rows: [["WhatsApp", "Conectado"], ["Instagram", "Preparado"], ["Facebook", "Preparado"]] },
    { title: "IA e segurança", rows: [["Autonomia", settings.aiAutonomy], ["Transferência", settings.handoffRule], ["Código agenda", settings.appointmentCodeRule]] },
    { title: "Usuários", rows: [["Atendentes", "5"], ["Perfil atual", workspaceMode === "super-admin" ? "Super Admin" : "Cliente"], ["Permissões", "Operação e atendimento"]] }
  ];

  return (
    <section className="view settings-view active">
      <header className="settings-header">
        <div>
          <h2>Configurações</h2>
          <p>Dados da empresa, canais, regras da IA e permissões.</p>
        </div>
      </header>
      <div className="settings-grid">
        {settingsGroups.map((group) => (
          <article className="settings-card" key={group.title}>
            <h3>{group.title}</h3>
            <dl>
              {group.rows.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}

function BoardView({
  view,
  workspaceMode,
  contactsList,
  agents,
  terminalEvents,
  calendarItems,
  settings,
  onAction
}: {
  view: Exclude<ViewKey, "inbox">;
  workspaceMode: WorkspaceMode;
  contactsList: Contact[];
  agents: AiAgent[];
  terminalEvents: TerminalEvent[];
  calendarItems: CalendarItem[];
  settings: WorkspaceSettings;
  onAction: (action: AppAction) => void;
}) {
  if (view === "agents") return <AgentsAdminView agents={agents} onAction={onAction} />;
  if (view === "terminal") return <TerminalView terminalEvents={terminalEvents} />;
  if (view === "contacts") return <ContactsView contactsList={contactsList} onAction={onAction} />;
  if (view === "calendar") return <CalendarView calendarItems={calendarItems} onAction={onAction} />;
  if (view === "settings") return <SettingsView workspaceMode={workspaceMode} settings={settings} />;

  const isClientMode = workspaceMode === "client";

  return (
    <section className="view board active">
      <article className="board-card full">
        <h2>{viewLabels[view]}</h2>
        <p>{isClientMode ? "Visão do cliente: apenas recursos operacionais do dia a dia." : "Visão Super Admin com acesso ao mesmo ambiente do cliente e controles internos adicionais."}</p>
      </article>
      {boardData[view].map((card) => (
        <article className="board-card" key={card.title}>
          <h3>{card.title}</h3>
          <h2>{card.value}</h2>
          <p>{card.text}</p>
        </article>
      ))}
    </section>
  );
}

function ActionModal({ action, onClose }: { action: AppAction; onClose: () => void }) {
  return (
    <div className="action-modal-backdrop" role="presentation" onClick={onClose}>
      <section className={`action-modal ${action.tone ?? "info"}`} role="dialog" aria-modal="true" aria-label={action.title} onClick={(event) => event.stopPropagation()}>
        <header>
          <strong>{action.title}</strong>
          <button className="icon-btn" type="button" aria-label="Fechar" onClick={onClose}><Icons.x /></button>
        </header>
        <p>{action.body}</p>
        <button className="black-btn" type="button" onClick={onClose}>Entendi</button>
      </section>
    </div>
  );
}

function App() {
  const [activeView, setActiveView] = useState<ViewKey>("dashboard");
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>("super-admin");
  const [searchQuery, setSearchQuery] = useState("");
  const [contactsState, setContactsState] = useState<Contact[]>(contacts);
  const [conversationsState, setConversationsState] = useState<Conversation[]>(conversations);
  const [agentsState, setAgentsState] = useState<AiAgent[]>([]);
  const [terminalState, setTerminalState] = useState<TerminalEvent[]>([]);
  const [calendarState, setCalendarState] = useState<CalendarItem[]>([]);
  const [settingsState, setSettingsState] = useState<WorkspaceSettings>(defaultSettings);
  const [dataSource, setDataSource] = useState<"mock" | "supabase">("mock");
  const [activeAction, setActiveAction] = useState<AppAction | null>(null);
  const boardView = secondaryViews.find((view) => view === activeView);

  useEffect(() => {
    let isMounted = true;
    loadAtendimentoData().then((data) => {
      if (!isMounted) return;
      setContactsState(data.contacts);
      setConversationsState(data.conversations);
      setAgentsState(data.agents);
      setTerminalState(data.terminalEvents);
      setCalendarState(data.calendarItems);
      setSettingsState(data.settings);
      setDataSource(data.source);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const changeWorkspaceMode = (mode: WorkspaceMode) => {
    setWorkspaceMode(mode);
    if (mode === "client" && (activeView === "agents" || activeView === "terminal")) {
      setActiveView("dashboard");
    }
  };

  return (
    <div className="app">
      <Sidebar activeView={activeView} workspaceMode={workspaceMode} onViewChange={setActiveView} />
      <main className="main">
        <Topbar
          activeView={activeView}
          workspaceMode={workspaceMode}
          searchQuery={searchQuery}
          onModeChange={changeWorkspaceMode}
          onSearchChange={setSearchQuery}
          onNewConversation={() => setActiveAction({ title: "Nova conversa", body: "Para iniciar conversa ativa no WhatsApp fora da janela de 24h, a Meta exige template aprovado. O backend de envio já está preparado para esse próximo passo." })}
          onQuickActions={() => setActiveAction({ title: "Acoes rapidas", body: "Atalhos ativos: pausar IA, assumir conversa, resposta rapida, agenda, ligar e abrir perfil do cliente." })}
          onNotifications={() => setActiveAction({ title: "Notificacoes", body: "Voce tem atendimentos com mensagens nao lidas e conversas que precisam de acao humana." })}
        />
        {dataSource === "mock" ? <div className="sync-banner">Usando dados locais. Aplique o SQL e as policies no Supabase para ativar persistência.</div> : null}
        {activeView === "dashboard" ? <DashboardView onDateClick={() => setActiveAction({ title: "Periodo do dashboard", body: "Filtro de data preparado para alternar entre hoje, semana e mes quando os indicadores forem calculados direto do Supabase." })} /> : activeView === "inbox" ? (
          <InboxView
            searchQuery={searchQuery}
            workspaceMode={workspaceMode}
            conversationsList={conversationsState}
            onConversationsChange={setConversationsState}
            onAction={setActiveAction}
          />
        ) : (
          <BoardView
            view={boardView ?? "contacts"}
            workspaceMode={workspaceMode}
            contactsList={contactsState}
            agents={agentsState}
            terminalEvents={terminalState}
            calendarItems={calendarState}
            settings={settingsState}
            onAction={setActiveAction}
          />
        )}
      </main>
      {activeAction ? <ActionModal action={activeAction} onClose={() => setActiveAction(null)} /> : null}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
