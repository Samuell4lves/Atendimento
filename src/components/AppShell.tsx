import { viewLabels } from "../data";
import { Icons } from "../icons";
import type { ViewKey, WorkspaceMode } from "../types";
import { branding } from "../config/branding";
import { defaultClientWorkspace, superAdminWorkspace } from "../config/workspaces";

type NavItem = {
  key: ViewKey;
  label: string;
  icon: keyof typeof Icons;
  count?: number;
  group: "Atendimento" | "Conta";
  adminOnly?: boolean;
};

const allItems: NavItem[] = [
  { key: "dashboard", label: "Dashboard", icon: "chart", group: "Atendimento" },
  { key: "inbox", label: "Inbox", icon: "inbox", count: 24, group: "Atendimento" },
  { key: "contacts", label: "Contatos", icon: "users", group: "Atendimento" },
  { key: "agents", label: "Agentes de IA", icon: "bot", count: 3, group: "Atendimento", adminOnly: true },
  { key: "terminal", label: "Terminal", icon: "terminal", group: "Atendimento", adminOnly: true },
  { key: "calendar", label: "Agenda", icon: "calendar", group: "Atendimento" },
  { key: "settings", label: "Configuracoes", icon: "settings", group: "Conta" }
];

export function Sidebar({
  activeView,
  workspaceMode,
  onViewChange
}: {
  activeView: ViewKey;
  workspaceMode: WorkspaceMode;
  onViewChange: (view: ViewKey) => void;
}) {
  const items = allItems.filter((item) => workspaceMode === "super-admin" || !item.adminOnly);
  const workspace = workspaceMode === "super-admin" ? superAdminWorkspace : defaultClientWorkspace;

  const renderGroup = (group: "Atendimento" | "Conta") => (
    <>
      <div className="nav-label">{group}</div>
      {items.filter((item) => item.group === group).map((item) => {
        const Icon = Icons[item.icon];
        return (
          <button key={item.key} className={`nav-item ${activeView === item.key ? "active" : ""}`} type="button" onClick={() => onViewChange(item.key)}>
            <Icon />
            {item.label}
            {item.count ? <b>{item.count}</b> : null}
          </button>
        );
      })}
    </>
  );

  return (
    <aside className="sidebar">
      <div className="brand">
        <img src={branding.logoWhite} alt="Fokal" />
        <span>Atendimento</span>
      </div>
      {renderGroup("Atendimento")}
      {renderGroup("Conta")}
      <div className="org-card">
        <span>{workspace.initials}</span>
        <div>
          <strong>{workspaceMode === "super-admin" ? "Super Admin" : workspace.name}</strong>
          <small>{workspaceMode === "super-admin" ? workspace.name : workspace.plan}</small>
        </div>
      </div>
    </aside>
  );
}

export function Topbar({
  activeView,
  workspaceMode,
  searchQuery,
  onModeChange,
  onSearchChange,
  onNewConversation,
  onQuickActions,
  onNotifications
}: {
  activeView: ViewKey;
  workspaceMode: WorkspaceMode;
  searchQuery: string;
  onModeChange: (mode: WorkspaceMode) => void;
  onSearchChange: (value: string) => void;
  onNewConversation: () => void;
  onQuickActions: () => void;
  onNotifications: () => void;
}) {
  const workspace = workspaceMode === "super-admin" ? superAdminWorkspace : defaultClientWorkspace;

  return (
    <header className="topbar">
      <div className="crumb"><span>Atendimento</span><span>/</span><strong>{viewLabels[activeView]}</strong></div>
      <label className="search">
        <Icons.search />
        <input type="search" placeholder="Buscar conversas, contatos, mensagens..." value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} />
        <kbd>Ctrl K</kbd>
      </label>
      <div className="top-actions">
        <div className="mode-switch" aria-label="Alternar visao">
          <button className={workspaceMode === "client" ? "active" : ""} type="button" onClick={() => onModeChange("client")}>Cliente</button>
          <button className={workspaceMode === "super-admin" ? "active" : ""} type="button" onClick={() => onModeChange("super-admin")}>Super Admin</button>
        </div>
        <button className="black-btn" type="button" onClick={onNewConversation}><Icons.plus />Nova conversa</button>
        <button className="icon-btn" aria-label="Acoes rapidas" type="button" onClick={onQuickActions}><Icons.bolt /></button>
        <button className="icon-btn has-dot" aria-label="Notificacoes" type="button" onClick={onNotifications}><Icons.bell /></button>
        <div className="user-chip">
          <span>{workspace.initials}</span>
          <div><strong>{workspaceMode === "super-admin" ? "Voce" : "Carla Reis"}</strong><small>{workspaceMode === "super-admin" ? branding.superAdminOrgName : workspace.segment}</small></div>
        </div>
      </div>
    </header>
  );
}
