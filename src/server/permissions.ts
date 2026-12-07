import type { Role } from "@/db/schema";

/**
 * Matrice des permissions — vérifiée côté serveur sur chaque page et action d'administration.
 * Masquer un bouton dans l'interface n'est jamais une mesure de sécurité.
 */
export const PERMISSIONS = {
  "dashboard.view": ["SUPER_ADMIN", "EDITOR", "MANAGER"],
  "projects.manage": ["SUPER_ADMIN", "EDITOR"],
  "services.manage": ["SUPER_ADMIN", "EDITOR"],
  "articles.manage": ["SUPER_ADMIN", "EDITOR"],
  "testimonials.manage": ["SUPER_ADMIN", "EDITOR"],
  "media.manage": ["SUPER_ADMIN", "EDITOR"],
  "translations.manage": ["SUPER_ADMIN", "EDITOR"],
  "seo.manage": ["SUPER_ADMIN", "EDITOR"],
  "leads.view": ["SUPER_ADMIN", "MANAGER"],
  "leads.manage": ["SUPER_ADMIN", "MANAGER"],
  "leads.delete": ["SUPER_ADMIN"],
  "users.manage": ["SUPER_ADMIN"],
  "settings.manage": ["SUPER_ADMIN"],
  "activity.view": ["SUPER_ADMIN"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: Role | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return (PERMISSIONS[permission] as readonly Role[]).includes(role);
}

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  EDITOR: "Editor",
  MANAGER: "Manager",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  SUPER_ADMIN: "Accès complet, configuration, utilisateurs et sécurité.",
  EDITOR: "Contenus, projets, services, articles, médias et traductions.",
  MANAGER: "Prospects, suivi commercial et tableau de bord.",
};
