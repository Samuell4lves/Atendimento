import type { BoardCard, Contact, Conversation, ViewKey } from "./types";

export const conversations: Conversation[] = [
  {
    id: "mariana",
    section: "Não lidas",
    status: "ai-attending",
    aiState: "uncertain",
    name: "Mariana Alves",
    initials: "MA",
    phone: "+55 11 98423-0192",
    email: "mariana.alves@gmail.com",
    channel: "WhatsApp",
    channelKey: "wa",
    time: "14:32",
    preview: "Posso reagendar pra quinta às 10h?",
    tags: ["Ana IA", "VIP", "Reagendamento"],
    unread: 2,
    color: "linear-gradient(135deg, #a7b85d, #73974b)",
    interest: "Reagendamento de corte + escova",
    nextAction: "Confirmar se a alteração para quinta às 10h pode ser feita",
    messages: [
      { kind: "in", who: "Mariana", text: "Oi! Tudo bem? Eu tinha agendado corte e escova pra terça 14h, mas tive um imprevisto no trabalho.", time: "14:18" },
      { kind: "out", who: "Ana IA", text: "Oi Mariana, tudo certinho por aqui! Sem problema, posso te ajudar a remarcar. Você prefere outro horário ainda esta semana ou na próxima?", time: "14:18" },
      { kind: "in", who: "Mariana", text: "Essa semana mesmo, quinta de manhã se tiver vaga.", time: "14:21" },
      { kind: "out-card", who: "Ana IA", text: "Achei dois horários disponíveis com a Carla na quinta (18/05):", time: "14:22" },
      { kind: "in", who: "Mariana", text: "Posso reagendar pra quinta às 10h?", time: "14:32" }
    ]
  },
  {
    id: "joao",
    section: "Não lidas",
    status: "ai-attending",
    aiState: "active",
    name: "João Pedro Silva",
    initials: "JP",
    phone: "+55 21 99732-4410",
    email: "joao.silva@email.com",
    channel: "Instagram",
    channelKey: "ig",
    time: "14:28",
    preview: "Claro! Posso te enviar o catálogo agora.",
    tags: ["Novo lead", "Coloração"],
    unread: 1,
    color: "linear-gradient(135deg, #47c1d7, #3c74da)",
    interest: "Coloração masculina",
    nextAction: "Enviar catálogo e sugerir horários",
    messages: [
      { kind: "in", who: "João", text: "Vi um anúncio de vocês. Quanto fica coloração masculina?", time: "14:12" },
      { kind: "out", who: "Ana IA", text: "Oi João! Temos opções a partir de R$ 140. Posso te enviar o catálogo com horários disponíveis?", time: "14:13" },
      { kind: "in", who: "João", text: "Pode sim.", time: "14:28" }
    ]
  },
  {
    id: "fernanda",
    section: "Não lidas",
    status: "needs-human",
    aiState: "uncertain",
    name: "Fernanda Rocha",
    initials: "FR",
    phone: "+55 31 98811-9030",
    email: "fernanda.rocha@email.com",
    channel: "WhatsApp",
    channelKey: "wa",
    time: "14:11",
    preview: "Vocês fazem progressiva sem formol?",
    tags: ["Ana IA", "Dúvida serviço"],
    unread: 3,
    color: "linear-gradient(135deg, #f4a06f, #df7462)",
    interest: "Progressiva sem formol",
    nextAction: "Humano deve validar resposta sobre técnica e contraindicações",
    messages: [
      { kind: "in", who: "Fernanda", text: "Vocês fazem progressiva sem formol?", time: "14:11" },
      { kind: "out", who: "Ana IA", text: "Fazemos sim. A técnica usa alinhamento capilar compatível com fios sensíveis. Quer que eu veja horários desta semana?", time: "14:12" }
    ]
  },
  {
    id: "lucas",
    section: "Não lidas",
    status: "waiting-client",
    aiState: "active",
    name: "Lucas Mendonça",
    initials: "LM",
    phone: "+55 11 91220-5488",
    email: "lucas.m@email.com",
    channel: "Facebook",
    channelKey: "fb",
    time: "13:54",
    preview: "Bom dia, queria saber valores",
    tags: ["Novo lead"],
    unread: 1,
    color: "linear-gradient(135deg, #78a6ff, #3d67c8)",
    interest: "Pacote de barba e cabelo",
    nextAction: "Aguardar resposta do cliente por até 3 horas",
    messages: [
      { kind: "in", who: "Lucas", text: "Bom dia, queria saber valores do pacote de barba e cabelo.", time: "13:54" }
    ]
  },
  {
    id: "camila",
    section: "Em atendimento",
    status: "scheduled",
    aiState: "human",
    name: "Camila Guimarães",
    initials: "CG",
    phone: "+55 11 95501-7832",
    email: "camila.g@email.com",
    channel: "WhatsApp",
    channelKey: "wa",
    time: "13:40",
    preview: "Você: Reservei sábado às 15h pra você.",
    tags: ["Agendamento", "Corte"],
    unread: 0,
    color: "linear-gradient(135deg, #d292d8, #a266b8)",
    interest: "Agendamento de corte",
    nextAction: "Enviar lembrete na sexta-feira",
    appointment: "Sábado às 15h",
    messages: [
      { kind: "in", who: "Camila", text: "Tem horário para corte no sábado?", time: "13:18" },
      { kind: "agent", who: "Carla", text: "Reservei sábado às 15h pra você. Te mando o lembrete na sexta.", time: "13:40" }
    ]
  }
];

export const contacts: Contact[] = [
  {
    id: "mariana",
    name: "Mariana Alves",
    initials: "MA",
    phone: "+55 11 98423-0192",
    email: "mariana.alves@gmail.com",
    channel: "WhatsApp",
    channelKey: "wa",
    status: "active",
    origin: "Instagram Ads · maio/24",
    interest: "Reagendamento de corte + escova",
    lastInteraction: "Hoje · 14:32",
    tags: ["VIP", "Corte feminino", "Mensalista"],
    notes: "Prefere horários pela manhã e atendimento com Carla.",
    appointments: [
      { code: "M7A-4C9D", service: "Corte + escova", date: "Quinta, 18/05 às 10h", status: "scheduled" }
    ],
    history: [
      { date: "Hoje · 14:32", text: "Solicitou remarcação e a IA atualizou a agenda." },
      { date: "14 abr · 11:00", text: "Corte + escova finalizado." }
    ]
  },
  {
    id: "joao",
    name: "João Pedro Silva",
    initials: "JP",
    phone: "+55 21 99732-4410",
    email: "joao.silva@email.com",
    channel: "Instagram",
    channelKey: "ig",
    status: "lead",
    origin: "Instagram Direct",
    interest: "Coloração masculina",
    lastInteraction: "Hoje · 14:28",
    tags: ["Novo lead", "Coloração"],
    notes: "Pediu catálogo e ainda não escolheu horário.",
    appointments: [],
    history: [
      { date: "Hoje · 14:28", text: "Aceitou receber catálogo de coloração." }
    ]
  },
  {
    id: "fernanda",
    name: "Fernanda Rocha",
    initials: "FR",
    phone: "+55 31 98811-9030",
    email: "fernanda.rocha@email.com",
    channel: "WhatsApp",
    channelKey: "wa",
    status: "lead",
    origin: "WhatsApp",
    interest: "Progressiva sem formol",
    lastInteraction: "Hoje · 14:11",
    tags: ["Dúvida serviço", "Precisa humano"],
    notes: "Pergunta sensível sobre técnica. Encaminhar para validação humana se necessário.",
    appointments: [],
    history: [
      { date: "Hoje · 14:11", text: "Perguntou sobre progressiva sem formol." }
    ]
  },
  {
    id: "lucas",
    name: "Lucas Mendonça",
    initials: "LM",
    phone: "+55 11 91220-5488",
    email: "lucas.m@email.com",
    channel: "Facebook",
    channelKey: "fb",
    status: "lead",
    origin: "Facebook Messenger",
    interest: "Pacote de barba e cabelo",
    lastInteraction: "Hoje · 13:54",
    tags: ["Novo lead"],
    notes: "Aguardando resposta de qualificação.",
    appointments: [],
    history: [
      { date: "Hoje · 13:54", text: "Solicitou valores." }
    ]
  },
  {
    id: "camila",
    name: "Camila Guimarães",
    initials: "CG",
    phone: "+55 11 95501-7832",
    email: "camila.g@email.com",
    channel: "WhatsApp",
    channelKey: "wa",
    status: "active",
    origin: "Indicação",
    interest: "Agendamento de corte",
    lastInteraction: "Hoje · 13:40",
    tags: ["Agendamento", "Corte"],
    notes: "Cliente recorrente aos sábados.",
    appointments: [
      { code: "C2G-8P4Q", service: "Corte", date: "Sábado às 15h", status: "scheduled" }
    ],
    history: [
      { date: "Hoje · 13:40", text: "Agendamento de sábado confirmado." }
    ]
  }
];

export const viewLabels: Record<ViewKey, string> = {
  dashboard: "Dashboard",
  inbox: "Inbox",
  contacts: "Contatos",
  agents: "Agentes de IA",
  terminal: "Terminal",
  calendar: "Agenda",
  settings: "Configurações"
};

export const boardData: Record<Exclude<ViewKey, "inbox">, BoardCard[]> = {
  dashboard: [
    { title: "Atendimentos abertos", value: "42", text: "12 com agente humano · 30 com Ana IA." },
    { title: "Aguardando resposta", value: "7", text: "SLA médio de 4m 12s." },
    { title: "Resolvidos hoje", value: "128", text: "91 finalizados pela IA." }
  ],
  contacts: [
    { title: "Contatos", value: "1.284", text: "Clientes e leads organizados por origem, interesse e última interação." },
    { title: "Novos leads", value: "67", text: "Entraram pelos canais conectados nos últimos 7 dias." },
    { title: "Sem retorno", value: "18", text: "Contatos que precisam de follow-up humano ou automático." }
  ],
  agents: [
    { title: "Ana IA", value: "Ativa", text: "Agente da Clínica Rosa: agenda horários, tira dúvidas de serviços e executa remarcações automaticamente." },
    { title: "Bia IA", value: "Rascunho", text: "Agente comercial para qualificar leads, enviar catálogo e acompanhar proposta." },
    { title: "Theo IA", value: "Pausado", text: "Agente de suporte para perguntas frequentes e abertura de tarefas sensíveis." }
  ],
  terminal: [
    { title: "Eventos hoje", value: "184", text: "Ações automáticas executadas pelos agentes de IA." },
    { title: "Intervenções", value: "7", text: "Conversas que a IA encaminhou para humano por segurança." },
    { title: "Erros", value: "0", text: "Falhas técnicas reportadas pelos agentes nas últimas 24 horas." }
  ],
  calendar: [
    { title: "Hoje", value: "9 eventos", text: "Agenda sincronizada para atendimentos, retornos e reuniões comerciais." },
    { title: "Disponibilidade", value: "74%", text: "Janelas livres detectadas automaticamente para a semana." },
    { title: "Confirmações", value: "21", text: "Lembretes automáticos enviados por WhatsApp antes dos horários." }
  ],
  settings: [
    { title: "Empresa", value: "Clínica Rosa", text: "Dados, horários, serviços, regras e assinatura do negócio." },
    { title: "Canais", value: "3 ativos", text: "WhatsApp, Instagram Direct e Facebook Messenger preparados para conexão." },
    { title: "Permissões", value: "5 usuários", text: "Controle de atendentes, gestores e acesso aos agentes de IA." }
  ]
};
