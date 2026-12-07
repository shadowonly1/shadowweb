"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/server/guard";

export function OrderButtons({ up, down }: { up?: () => Promise<ActionResult>; down?: () => Promise<ActionResult> }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn?: () => Promise<ActionResult>) => fn && start(async () => { await fn(); router.refresh(); });
  return (
    <div className="flex gap-1">
      <button type="button" disabled={!up || pending} onClick={() => run(up)} className="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30" aria-label="Monter">↑</button>
      <button type="button" disabled={!down || pending} onClick={() => run(down)} className="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30" aria-label="Descendre">↓</button>
    </div>
  );
}
