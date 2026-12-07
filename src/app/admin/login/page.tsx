import { redirect } from "next/navigation";
import Image from "next/image";
import { getCurrentUser } from "@/server/guard";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Connexion" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin");
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-[#090c0d] lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_80%_10%,rgba(47,111,120,0.45),transparent),radial-gradient(50%_40%_at_0%_100%,rgba(21,94,86,0.5),transparent)]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-[#f5f7fa]">
          <div className="inline-flex w-fit rounded-2xl bg-[#f5f7fa] p-3">
            <Image src="/brand/shadow-logo-petrol.png" alt="Shadow" width={268} height={82} priority />
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#e5c700]">Shadow CMS</p>
            <p className="mt-4 font-display text-5xl font-bold leading-[1.05]">
              We Design.
              <br />
              We Build.
              <br />
              <span className="text-[#5fb3ba]">We Innovate.</span>
            </p>
          </div>
          <p className="text-sm text-[#a9c4c6]">Espace d&apos;administration privé — accès réservé.</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-slate-900">Connexion</h1>
          <p className="mt-1 text-sm text-slate-500">Accédez à l&apos;administration du site Shadow Design.</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
