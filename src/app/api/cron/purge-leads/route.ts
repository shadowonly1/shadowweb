import { purgeExpiredLeads } from "@/server/retention";

/**
 * Purge des prospects dépassant la durée de conservation (paramètre CMS).
 * Appelé quotidiennement par Vercel Cron (voir vercel.json) avec l'en-tête Authorization: Bearer <CRON_SECRET>.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Non autorisé", { status: 401 });
  }
  const result = await purgeExpiredLeads(null);
  return Response.json(result);
}
