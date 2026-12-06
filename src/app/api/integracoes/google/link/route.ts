import { NextResponse, type NextRequest } from "next/server";
import { configured } from "@/lib/integrations/config";
import { getClientLink } from "@/lib/integrations/client-links";
import { googleAuthUrl } from "@/lib/integrations/google";
import { startLinkOAuth } from "@/lib/integrations/oauth";

/** /api/integracoes/google/link?t=<código>: o cliente sai da página do link para o login do Google (Google Ads dele). */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("t") ?? "";
  const link = await getClientLink(token);
  if (!link || link.provider !== "google") return NextResponse.redirect(new URL("/conectar/invalido", request.url));
  if (link.state !== "aberto") return NextResponse.redirect(new URL(`/conectar/${token}`, request.url));
  if (!configured("google")) return NextResponse.redirect(new URL(`/conectar/${token}?erro=configuracao`, request.url));
  return startLinkOAuth(request, token, (state) => googleAuthUrl(state, "ads"), "google");
}
