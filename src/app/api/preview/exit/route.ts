import { draftMode } from "next/headers";

export async function POST(request: Request) {
  const draft = await draftMode();
  draft.disable();
  const referer = request.headers.get("referer");
  const back = referer ? new URL(referer).pathname : "/";
  return Response.redirect(new URL(back, request.url), 303);
}
