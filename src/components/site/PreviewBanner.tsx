import { draftMode } from "next/headers";

export async function PreviewBanner({ text, exit }: { text: string; exit: string }) {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;
  return (
    <div role="status" className="fixed inset-x-0 bottom-0 z-[60] flex items-center justify-center gap-4 bg-gold px-4 py-3 text-sm font-semibold text-night">
      {text}
      <form action="/api/preview/exit" method="post">
        <button className="rounded-full bg-night px-3 py-1 text-xs text-ice">{exit}</button>
      </form>
    </div>
  );
}
