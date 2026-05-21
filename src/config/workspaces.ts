export type WorkspaceProfile = {
  id: string;
  name: string;
  initials: string;
  segment: string;
  plan: string;
};

export const workspaces: WorkspaceProfile[] = [
  {
    id: "clinica-rosa",
    name: "Clínica Rosa",
    initials: "CR",
    segment: "Beleza e estética",
    plan: "Plano Essencial"
  },
  {
    id: "fokal-operacao",
    name: "Operação Fokal",
    initials: "SA",
    segment: "Super Admin",
    plan: "Gestão multi-cliente"
  }
];

export const superAdminWorkspace = workspaces.find((workspace) => workspace.id === "fokal-operacao") ?? workspaces[0];
export const defaultClientWorkspace = workspaces.find((workspace) => workspace.id === "clinica-rosa") ?? workspaces[0];

