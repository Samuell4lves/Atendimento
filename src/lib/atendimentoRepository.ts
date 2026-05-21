import { contacts as mockContacts, conversations as mockConversations } from "../data";
import type { AiAgent, AiState, CalendarItem, ChannelKey, Contact, ContactStatus, Conversation, ConversationMessage, ConversationStatus, MessageKind, TerminalEvent, WorkspaceSettings } from "../types";
import { isSupabaseConfigured, supabase } from "./supabase";

type DataSource = "supabase" | "mock";

type AtendimentoData = {
  contacts: Contact[];
  conversations: Conversation[];
  agents: AiAgent[];
  terminalEvents: TerminalEvent[];
  calendarItems: CalendarItem[];
  settings: WorkspaceSettings;
  source: DataSource;
};

const mockAgents: AiAgent[] = [
  { id: "ana-ia", name: "Ana IA", role: "Atendimento e agenda", status: "Ativa", autonomy: "Agenda, remarca, encerra e classifica", client: "Clínica Rosa", guardrail: "Chama humano em assunto sensível ou fora do escopo", tone: "Profissional e acolhedor" },
  { id: "bia-ia", name: "Bia IA", role: "Vendas", status: "Rascunho", autonomy: "Qualifica lead e acompanha proposta", client: "Clínica Rosa", guardrail: "Não promete valores fora da tabela cadastrada", tone: "Profissional e acolhedor" },
  { id: "theo-ia", name: "Theo IA", role: "Suporte", status: "Pausado", autonomy: "Responde FAQ e registra ocorrências", client: "Clínica Rosa", guardrail: "Encaminha reclamações para humano", tone: "Profissional e acolhedor" }
];

const mockTerminalEvents: TerminalEvent[] = [
  { time: "14:32:08", agent: "Ana IA", level: "info", text: "Mariana Alves solicitou reagendamento para quinta às 10h." },
  { time: "14:32:10", agent: "Ana IA", level: "schedule", text: "Corte + escova remarcado para quinta às 10h. Agenda atualizada e cliente notificado." },
  { time: "14:28:41", agent: "Bia IA", level: "info", text: "João Pedro Silva qualificado como lead de coloração masculina." },
  { time: "14:12:03", agent: "Ana IA", level: "guardrail", text: "Fernanda Rocha fez pergunta sensível. Resposta limitada ao escopo treinado e encaminhada para humano." },
  { time: "13:54:19", agent: "Bia IA", level: "waiting", text: "Lucas Mendonça recebeu pergunta de qualificação. Aguardando cliente." },
  { time: "13:40:22", agent: "Ana IA", level: "schedule", text: "Camila Guimarães teve agendamento confirmado para sábado às 15h." },
  { time: "13:35:05", agent: "Theo IA", level: "info", text: "Resumo de atendimento salvo no histórico do contato." },
  { time: "13:20:44", agent: "Ana IA", level: "resolved", text: "Conversa encerrada automaticamente após intenção de encerramento detectada." }
];

const mockCalendarItems: CalendarItem[] = [
  { time: "10:00", code: "M7A-4C9D", client: "Mariana Alves", service: "Corte + escova", status: "Agendado", source: "Ana IA" },
  { time: "11:30", code: "R8P-2L6N", client: "Disponível", service: "Janela livre", status: "Livre", source: "Agenda" },
  { time: "14:00", code: "F4K-9M2Q", client: "Fernanda Rocha", service: "Avaliação capilar", status: "Pendente", source: "Humano" },
  { time: "15:00", code: "C2G-8P4Q", client: "Camila Guimarães", service: "Corte", status: "Agendado", source: "Ana IA" }
];

const mockSettings: WorkspaceSettings = {
  businessHours: "Seg a sáb · 08:00 às 18:00",
  timezone: "America/Sao_Paulo",
  aiAutonomy: "Agenda e encerra sem aprovação",
  handoffRule: "Cliente pediu humano ou IA insegura",
  appointmentCodeRule: "LNL-NLNL + validação por telefone"
};

type ChannelRow = {
  key: ChannelKey;
  name: string;
};

type ContactRow = {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  status: ContactStatus;
  origin: string;
  interest: string;
  notes: string;
  tags: string[];
  color: string;
  last_interaction_at: string | null;
  channel: ChannelRow | null;
  appointments?: Array<{
    code: string;
    service: string;
    starts_at: string | null;
    status: "scheduled" | "completed" | "canceled" | "pending" | "free";
  }>;
  history?: Array<{
    happened_at: string;
    text: string;
  }>;
};

type ConversationRow = {
  id: string;
  section: "Nao lidas" | "Em atendimento";
  status: ConversationStatus;
  ai_state: AiState;
  preview: string;
  unread_count: number;
  next_action: string;
  appointment_label: string | null;
  last_message_at: string | null;
  contact: ContactRow;
  channel: ChannelRow | null;
  messages: Array<{
    kind: MessageKind;
    sender_name: string;
    body: string;
    sent_at: string;
  }>;
};

type AgentRow = {
  id: string;
  name: string;
  role: string;
  status: "active" | "draft" | "paused";
  tone: string;
  autonomy: string;
  guardrail: string;
};

type AppointmentRow = {
  code: string;
  service: string;
  starts_at: string | null;
  status: "scheduled" | "completed" | "canceled" | "pending" | "free";
  source: string;
  contact: Pick<ContactRow, "name"> | Array<Pick<ContactRow, "name">> | null;
};

type TerminalEventRow = {
  level: TerminalEvent["level"];
  text: string;
  happened_at: string;
  agent: Pick<AgentRow, "name"> | Array<Pick<AgentRow, "name">> | null;
};

type SettingsRow = {
  business_hours: string;
  timezone: string;
  ai_autonomy: string;
  handoff_rule: string;
  appointment_code_rule: string;
};

function formatTime(value?: string | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function formatDateTime(value?: string | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatRelative(value?: string | null) {
  if (!value) return "Sem interacao";
  return `Hoje - ${formatTime(value)}`;
}

function mapChannel(row?: ChannelRow | null) {
  return {
    channel: row?.name ?? "WhatsApp",
    channelKey: row?.key ?? "wa"
  };
}

function mapMessage(row: ConversationRow["messages"][number]): ConversationMessage {
  return {
    kind: row.kind,
    who: row.sender_name,
    text: row.body,
    time: formatTime(row.sent_at)
  };
}

function mapConversation(row: ConversationRow): Conversation {
  const channel = mapChannel(row.channel ?? row.contact.channel);
  return {
    id: row.id,
    section: row.section === "Nao lidas" ? "Não lidas" : "Em atendimento",
    status: row.status,
    aiState: row.ai_state,
    name: row.contact.name,
    initials: row.contact.initials,
    phone: row.contact.phone,
    email: row.contact.email,
    channel: channel.channel,
    channelKey: channel.channelKey,
    time: formatTime(row.last_message_at),
    preview: row.preview,
    tags: row.contact.tags,
    unread: row.unread_count,
    color: row.contact.color,
    interest: row.contact.interest,
    nextAction: row.next_action,
    appointment: row.appointment_label ?? undefined,
    messages: [...row.messages].sort((a, b) => a.sent_at.localeCompare(b.sent_at)).map(mapMessage)
  };
}

function mapContact(row: ContactRow): Contact {
  const channel = mapChannel(row.channel);
  return {
    id: row.id,
    name: row.name,
    initials: row.initials,
    phone: row.phone,
    email: row.email,
    channel: channel.channel,
    channelKey: channel.channelKey,
    status: row.status,
    origin: row.origin,
    interest: row.interest,
    lastInteraction: formatRelative(row.last_interaction_at),
    tags: row.tags,
    notes: row.notes,
    appointments: (row.appointments ?? []).map((appointment) => ({
      code: appointment.code,
      service: appointment.service,
      date: formatDateTime(appointment.starts_at),
      status: appointment.status === "completed" ? "completed" : appointment.status === "canceled" ? "canceled" : "scheduled"
    })),
    history: (row.history ?? []).map((item) => ({
      date: formatDateTime(item.happened_at),
      text: item.text
    }))
  };
}

function mapAgent(row: AgentRow): AiAgent {
  const statusMap: Record<AgentRow["status"], AiAgent["status"]> = {
    active: "Ativa",
    draft: "Rascunho",
    paused: "Pausado"
  };

  return {
    id: row.id,
    name: row.name,
    role: row.role,
    status: statusMap[row.status],
    autonomy: row.autonomy,
    client: "Clínica Rosa",
    guardrail: row.guardrail,
    tone: row.tone
  };
}

function mapAppointment(row: AppointmentRow): CalendarItem {
  const statusMap: Record<AppointmentRow["status"], CalendarItem["status"]> = {
    scheduled: "Agendado",
    completed: "Concluido",
    canceled: "Cancelado",
    pending: "Pendente",
    free: "Livre"
  };

  return {
    time: formatTime(row.starts_at),
    code: row.code,
    client: firstRelation(row.contact)?.name ?? "Disponível",
    service: row.service,
    status: statusMap[row.status],
    source: row.source
  };
}

function mapTerminalEvent(row: TerminalEventRow): TerminalEvent {
  return {
    time: new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(row.happened_at)),
    agent: firstRelation(row.agent)?.name ?? "Sistema",
    level: row.level,
    text: row.text
  };
}

function firstRelation<T>(value: T | T[] | null | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function mapSettings(row: SettingsRow | null): WorkspaceSettings {
  if (!row) return mockSettings;
  return {
    businessHours: row.business_hours,
    timezone: row.timezone,
    aiAutonomy: row.ai_autonomy,
    handoffRule: row.handoff_rule,
    appointmentCodeRule: row.appointment_code_rule
  };
}

function mockData(): AtendimentoData {
  return {
    contacts: mockContacts,
    conversations: mockConversations,
    agents: mockAgents,
    terminalEvents: mockTerminalEvents,
    calendarItems: mockCalendarItems,
    settings: mockSettings,
    source: "mock"
  };
}

export async function loadAtendimentoData(workspaceId = "clinica-rosa"): Promise<AtendimentoData> {
  if (!isSupabaseConfigured || !supabase) {
    return mockData();
  }

  const [contactsResult, conversationsResult, agentsResult, appointmentsResult, terminalResult, settingsResult] = await Promise.all([
    supabase
      .from("ad_contacts")
      .select("*, channel:ad_channels(key,name), appointments:ad_appointments(code,service,starts_at,status), history:ad_contact_history(happened_at,text)")
      .eq("workspace_id", workspaceId)
      .order("last_interaction_at", { ascending: false }),
    supabase
      .from("ad_conversations")
      .select("*, contact:ad_contacts(*, channel:ad_channels(key,name)), channel:ad_channels(key,name), messages:ad_messages(kind,sender_name,body,sent_at)")
      .eq("workspace_id", workspaceId)
      .order("last_message_at", { ascending: false }),
    supabase
      .from("ad_ai_agents")
      .select("id,name,role,status,tone,autonomy,guardrail")
      .eq("workspace_id", workspaceId)
      .order("name", { ascending: true }),
    supabase
      .from("ad_appointments")
      .select("code,service,starts_at,status,source,contact:ad_contacts(name)")
      .eq("workspace_id", workspaceId)
      .order("starts_at", { ascending: true }),
    supabase
      .from("ad_terminal_events")
      .select("level,text,happened_at,agent:ad_ai_agents(name)")
      .eq("workspace_id", workspaceId)
      .order("happened_at", { ascending: false })
      .limit(20),
    supabase
      .from("ad_settings")
      .select("business_hours,timezone,ai_autonomy,handoff_rule,appointment_code_rule")
      .eq("workspace_id", workspaceId)
      .maybeSingle()
  ]);

  const firstError = contactsResult.error ?? conversationsResult.error ?? agentsResult.error ?? appointmentsResult.error ?? terminalResult.error ?? settingsResult.error;
  if (firstError) {
    console.warn("Supabase indisponivel, usando dados mockados.", firstError);
    return mockData();
  }

  return {
    contacts: ((contactsResult.data ?? []) as ContactRow[]).map(mapContact),
    conversations: ((conversationsResult.data ?? []) as ConversationRow[]).map(mapConversation),
    agents: ((agentsResult.data ?? []) as AgentRow[]).map(mapAgent),
    terminalEvents: ((terminalResult.data ?? []) as unknown as TerminalEventRow[]).map(mapTerminalEvent),
    calendarItems: ((appointmentsResult.data ?? []) as unknown as AppointmentRow[]).map(mapAppointment),
    settings: mapSettings(settingsResult.data as SettingsRow | null),
    source: "supabase"
  };
}

export async function saveConversationUpdates(conversationId: string, updates: Partial<Conversation>) {
  if (!isSupabaseConfigured || !supabase) return;

  await supabase
    .from("ad_conversations")
    .update({
      status: updates.status,
      ai_state: updates.aiState,
      section: updates.section === "Não lidas" ? "Nao lidas" : updates.section,
      unread_count: updates.unread,
      next_action: updates.nextAction,
      appointment_label: updates.appointment,
      preview: updates.preview
    })
    .eq("id", conversationId);
}

export async function saveOutboundMessage(conversation: Conversation, text: string, source: "agent" | "ai", time: string) {
  if (!isSupabaseConfigured || !supabase) return;

  const kind = source === "agent" ? "agent" : "out";
  const senderName = source === "agent" ? "Carla" : "Ana IA";
  const preview = `${source === "agent" ? "Voce" : "Ana IA"}: ${text}`;

  await supabase.from("ad_messages").insert({
    conversation_id: conversation.id,
    kind,
    sender_name: senderName,
    body: text
  });

  await supabase
    .from("ad_conversations")
    .update({
      section: "Em atendimento",
      status: "waiting-client",
      ai_state: source === "agent" ? "human" : "active",
      unread_count: 0,
      preview,
      last_message_at: new Date().toISOString()
    })
    .eq("id", conversation.id);

  if (source === "agent" && !conversation.tags.includes("Humano")) {
    await supabase
      .from("ad_contacts")
      .update({ tags: [...conversation.tags, "Humano"], last_interaction_at: new Date().toISOString() })
      .eq("id", conversation.id);
  }

  void time;
}
