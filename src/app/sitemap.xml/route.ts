import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

// Páginas públicas da plataforma; a vitrine de escritores é a porta de entrada de quem chega sem escritor.
const PUBLIC_PATHS = ["/", "/escritores", "/docs", "/docs/leitor", "/docs/escritor", "/privacidade", "/termos", "/excluir-conta", "/suporte"];

export async function GET() {
  const base = siteUrl();
  const urls = PUBLIC_PATHS.map((path) => `<url><loc>${base}${path === "/" ? "" : path}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" } });
}
