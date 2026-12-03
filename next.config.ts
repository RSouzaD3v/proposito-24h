import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // O S3 sai depois que o banco apontar só para o CDN (R2).
    remotePatterns: [
      { protocol: "https", hostname: "cdn.devotionalapp.com.br" },
      { protocol: "https", hostname: "proposito24h-bucket.s3.us-east-1.amazonaws.com" },
    ],
    // Cada envio gera um endereço novo, então a versão otimizada pode ficar em cache por 30 dias.
    minimumCacheTTL: 2_592_000,
  },
  // Endereços em inglês (links antigos e campos das lojas) levam às páginas legais.
  async redirects() {
    return [
      { source: "/privacy", destination: "/privacidade", permanent: true },
      { source: "/terms", destination: "/termos", permanent: true },
      { source: "/delete-account", destination: "/excluir-conta", permanent: true },
      // NVI e ACF estão desligadas por falta de licença; as páginas continuam no projeto.
      // Para religar, remover a linha da versão e ativá-la em bible-books.ts e no banco.
      ...[
        ["nvi", "onbv"],
        ["acf", "blivre"],
      ].flatMap(([from, to]) => [
        { source: `/bible-${from}/:path*`, destination: `/bible-${to}/:path*`, permanent: false },
        { source: `/reader/area/bible-${from}/:path*`, destination: `/reader/area/bible-${to}/:path*`, permanent: false },
      ]),
    ];
  },
  // O navegador fala com a API pelo mesmo domínio, para o cookie de sessão acompanhar a chamada.
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${process.env.API_URL}/v1/:path*` }];
  },
};

export default nextConfig;
