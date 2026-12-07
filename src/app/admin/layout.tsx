import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Shadow CMS", template: "%s · Shadow CMS" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#155E56" };

/** Racine de l'espace d'administration (indépendant de la langue publique). */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="admin min-h-screen antialiased">{children}</body>
    </html>
  );
}
