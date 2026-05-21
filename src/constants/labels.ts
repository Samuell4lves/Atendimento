import type { AiState, ContactStatus, ConversationStatus } from "../types";

export const statusLabels: Record<ConversationStatus, string> = {
  "ai-attending": "IA atendendo",
  "waiting-client": "Aguardando cliente",
  "needs-human": "Precisa humano",
  scheduled: "Agendado",
  resolved: "Resolvido",
  lost: "Perdido"
};

export const aiStateLabels: Record<AiState, string> = {
  active: "IA ativa",
  paused: "IA pausada",
  uncertain: "IA com dúvida",
  human: "Humano assumiu"
};

export const statusOrder = Object.keys(statusLabels) as ConversationStatus[];

export const contactStatusLabels: Record<ContactStatus, string> = {
  lead: "Lead",
  active: "Cliente ativo",
  inactive: "Inativo",
  lost: "Perdido"
};

