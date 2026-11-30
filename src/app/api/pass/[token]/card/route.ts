import { accessCardJpeg } from "@/lib/access-card";
import { findByToken } from "@/lib/guests";

/** The access card with the guest's QR. WhatsApp messages use it as their header image. */
export async function GET(_request: Request, ctx: RouteContext<"/api/pass/[token]/card">) {
  const { token } = await ctx.params;
  const guest = await findByToken(token);
  if (!guest || guest.response !== "attending") {
    return new Response("Not found", { status: 404 });
  }

  const jpeg = await accessCardJpeg(guest.token);
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(jpeg.length),
      "Cache-Control": "private, max-age=3600",
    },
  });
}
