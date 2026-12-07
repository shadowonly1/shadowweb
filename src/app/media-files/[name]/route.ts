import { readLocalPublic } from "@/server/storage";

const TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", pdf: "application/pdf" };

/** Médias stockés localement (mode sans Cloudinary : développement ou serveur auto-hébergé). */
export async function GET(_req: Request, ctx: RouteContext<"/media-files/[name]">) {
  const { name } = await ctx.params;
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (!/^[a-f0-9-]{36}\.[a-z0-9]{2,5}$/.test(name) || !TYPES[ext]) return new Response("Introuvable", { status: 404 });
  try {
    const buf = await readLocalPublic(name);
    return new Response(new Uint8Array(buf), {
      headers: { "Content-Type": TYPES[ext], "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response("Introuvable", { status: 404 });
  }
}
