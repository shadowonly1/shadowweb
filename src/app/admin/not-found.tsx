import Link from "next/link";

export default function AdminNotFound() {
  return (
    <main className="grid min-h-[60vh] place-items-center p-8 text-center">
      <div>
        <p className="font-display text-6xl font-bold text-slate-300">404</p>
        <h1 className="mt-2 text-xl font-bold">Élément introuvable</h1>
        <Link href="/admin" className="abtn abtn-primary mt-6">
          Retour au tableau de bord
        </Link>
      </div>
    </main>
  );
}
