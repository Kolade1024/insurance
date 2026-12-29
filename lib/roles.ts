/** Who may do what. Every page, action and download checks this on the server. */
export const roles = ["admin", "staff", "editor", "agent"] as const;
export type Role = (typeof roles)[number];
export type Permission = "requests" | "people" | "content" | "licences" | "legal" | "portal";

export const roleLabels: Record<Role, string> = { admin: "Admin", staff: "Staff", editor: "Editor", agent: "Agent" };
export const roleHelp: Record<Exclude<Role, "agent">, string> = {
  admin: "Everything, including accounts and licences",
  staff: "Requests, CVs, exports and assigning agents",
  editor: "Website text only",
};

export const roleOptions = Object.entries(roleHelp).map(([value, help]) => ({ value, label: roleLabels[value as Role], help }));

const granted: Record<Role, Permission[]> = {
  admin: ["requests", "people", "content", "licences", "legal"],
  staff: ["requests"],
  editor: ["content"],
  agent: ["portal"],
};
export const can = (role: Role, permission: Permission) => granted[role].includes(permission);
export const homeOf = (role: Role) => ({ admin: "/admin", staff: "/admin", editor: "/admin/content", agent: "/portal" })[role];

export type UserStatus = "invited" | "unverified" | "pending" | "active" | "rejected" | "suspended";
export const userStatusLabels: Record<UserStatus, string> = {
  invited: "Invited",
  unverified: "Email not confirmed",
  pending: "Waiting for approval",
  active: "Active",
  rejected: "Not approved",
  suspended: "Suspended",
};
