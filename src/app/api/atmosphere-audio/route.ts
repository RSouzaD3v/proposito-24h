/**
 * Repasse do áudio da Atmosfera para sites em domínio próprio do escritor.
 *
 * O player web baixa o áudio com fetch (Web Audio API), e o CDN só libera CORS para *.devotionalapp.com.br.
 * Quando o fetch direto falha, o player pede por aqui (mesmo domínio). Só repassa arquivos da pasta
 * atmosphere/ do CDN, para não virar um proxy aberto.
 */
const CDN_HOST = "cdn.devotionalapp.com.br";
const PATH = /^\/atmosphere\/[\w./-]+\.(mp3|m4a|aac)$/;

export async function GET(request: Request) {
  const src = new URL(request.url).searchParams.get("src") ?? "";
  let target: URL;
  try {
    target = new URL(src);
  } catch {
    return new Response("Endereço inválido.", { status: 400 });
  }
  if (target.protocol !== "https:" || target.host !== CDN_HOST || !PATH.test(target.pathname) || target.pathname.includes("..")) {
    return new Response("Endereço inválido.", { status: 400 });
  }

  const upstream = await fetch(target, { cache: "no-store" });
  if (!upstream.ok || !upstream.body) return new Response("Áudio indisponível.", { status: upstream.status === 404 ? 404 : 502 });

  return new Response(upstream.body, {
    headers: {
      "content-type": upstream.headers.get("content-type") ?? "audio/mpeg",
      ...(upstream.headers.get("content-length") ? { "content-length": upstream.headers.get("content-length")! } : {}),
      // Cada envio tem um endereço novo: pode ficar em cache por muito tempo.
      "cache-control": "public, max-age=2592000, immutable",
    },
  });
}
