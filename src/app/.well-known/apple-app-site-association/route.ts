/** Universal Links do iPhone: com o app instalado, devotionalapp.com.br/e/<slug> abre direto no app. */
export function GET() {
  const teamId = process.env.APPLE_TEAM_ID;
  if (!teamId) return new Response(null, { status: 404 });
  const body = {
    applinks: { details: [{ appIDs: [`${teamId}.com.devotionalapp.leitor`], components: [{ "/": "/e/*" }] }] },
  };
  return Response.json(body, { headers: { "cache-control": "public, max-age=3600" } });
}
