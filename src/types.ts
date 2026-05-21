export type ViewKey =
  | "dashboard"
  | "inbox"
  | "contacts"
  | "agents"
  | "terminal"
  | "calendar"
  | "settings";

export type WorkspaceMode = "client" | "super-admin";

export type ChannelKey = "wa" | "ig" | "fb";

export type ChannelFilter = ChannelKey | "all";

export type ConversationStatus =
  | "ai-attending"
  | "waiting-client"
  | "needs-human"
  | "scheduled"
  | "resolved"
  | "lost";

export type AiState = "active" | "paused" | "uncertain" | "human";

export type MessageKind = "in" | "out" | "agent" | "out-card";

export type ConversationMessage = {
  kind: MessageKind;
  who: string;
  text: string;
  time: string;
};

export type Conversation = {
  id: string;
  section: "Não lidas" | "Em atendimento";
  status: ConversationStatus;
  aiState: AiState;
  name: string;
  initials: string;
  phone: string;
  email: string;
  channel: string;
  channelKey: ChannelKey;
  time: string;
  preview: string;
  tags: string[];
  unread: number;
  color: string;
  interest: string;
  nextAction: string;
  appointment?: string;
  messages: ConversationMessage[];
};

export type BoardCard = {
  title: string;
  value: string;
  text: string;
};

export type ContactStatus = "lead" | "active" | "inactive" | "lost";

export type Contact = {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  channel: string;
  channelKey: ChannelKey;
  status: ContactStatus;
  origin: string;
  interest: string;
  lastInteraction: string;
  tags: string[];
  notes: string;
  appointments: Array<{
    code: string;
    service: string;
    date: string;
    status: "scheduled" | "completed" | "canceled";
  }>;
  history: Array<{
    date: string;
    text: string;
  }>;
};

export type AiAgent = {
  id: string;
  name: string;
  role: string;
  status: "Ativa" | "Rascunho" | "Pausado";
  autonomy: string;
  client: string;
  guardrail: string;
  tone: string;
};

export type TerminalEvent = {
  time: string;
  agent: string;
  level: "info" | "schedule" | "guardrail" | "waiting" | "resolved" | "error";
  text: string;
};

export type CalendarItem = {
  time: string;
  code: string;
  client: string;
  service: string;
  status: "Agendado" | "Concluido" | "Cancelado" | "Pendente" | "Livre";
  source: string;
};

export type WorkspaceSettings = {
  businessHours: string;
  timezone: string;
  aiAutonomy: string;
  handoffRule: string;
  appointmentCodeRule: string;
};
