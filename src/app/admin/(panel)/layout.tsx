import { requirePage } from "@/server/guard";
import { can, ROLE_LABELS } from "@/server/permissions";
import { Sidebar, type NavItem } from "@/components/admin/Sidebar";
import { logout } from "@/server/actions/admin/auth";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePage("dashboard.view");
  const nav: NavItem[] = [
    { href: "/admin", label: "Tableau de bord", icon: "dashboard", show: true },
    { section: "Contenus" },
    { href: "/admin/projects", label: "Projets", icon: "projects", show: can(user.role, "projects.manage") },
    { href: "/admin/services", label: "Services", icon: "services", show: can(user.role, "services.manage") },
    { href: "/admin/articles", label: "Articles", icon: "articles", show: can(user.role, "articles.manage") },
    { href: "/admin/testimonials", label: "Témoignages", icon: "testimonials", show: can(user.role, "testimonials.manage") },
    { href: "/admin/media", label: "Médias", icon: "media", show: can(user.role, "media.manage") },
    { section: "Commercial" },
    { href: "/admin/leads", label: "Prospects", icon: "leads", show: can(user.role, "leads.view") },
    { section: "Site" },
    { href: "/admin/translations", label: "Traductions", icon: "translations", show: can(user.role, "translations.manage") },
    { href: "/admin/seo", label: "SEO", icon: "seo", show: can(user.role, "seo.manage") },
    { section: "Administration" },
    { href: "/admin/users", label: "Utilisateurs", icon: "users", show: can(user.role, "users.manage") },
    { href: "/admin/settings", label: "Paramètres", icon: "settings", show: can(user.role, "settings.manage") },
    { href: "/admin/activity", label: "Journal d'activité", icon: "activity", show: can(user.role, "activity.view") },
  ];
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <Sidebar nav={nav} user={{ name: user.name, email: user.email, role: ROLE_LABELS[user.role] }} logout={logout} />
      <div className="min-w-0">
        <main id="admin-main" className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
