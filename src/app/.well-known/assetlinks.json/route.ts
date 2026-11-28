import { APP_PACKAGE } from "@/lib/mobile-app";

/** App Links do Android: verifica o domínio para devotionalapp.com.br/e/<slug> abrir direto no app. */
export function GET() {
  const fingerprints = (process.env.ANDROID_CERT_SHA256 ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (fingerprints.length === 0) return new Response(null, { status: 404 });
  const body = [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: APP_PACKAGE, sha256_cert_fingerprints: fingerprints },
    },
  ];
  return Response.json(body, { headers: { "cache-control": "public, max-age=3600" } });
}
