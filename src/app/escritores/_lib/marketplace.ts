import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { apiPublicGet } from "@/lib/api/server";
import { siteUrl } from "@/lib/site-url";
import type { RatingDistribution } from "@/components/reviews/StarRating";

/** Vitrine de escritores (domínio raiz): tipos, buscas na API e endereços. */

export const BASE_DOMAIN = process.env.NEXT_PUBLIC_BASE_DOMAIN || "devotionalapp.com.br";

export const WRITER_SORTS = [
  { key: "popular", label: "Em alta" },
  { key: "reads", label: "Mais lidos" },
  { key: "readers", label: "Mais leitores" },
  { key: "new", label: "Novos" },
  { key: "az", label: "A–Z" },
] as const;

export type WriterSort = (typeof WRITER_SORTS)[number]["key"];

export const sortOf = (value: string | undefined): WriterSort =>
  WRITER_SORTS.some((sort) => sort.key === value) ? (value as WriterSort) : "popular";

export type WriterCard = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  colorPrimary: string | null;
  bio: string | null;
  readers: number;
  reads: number;
  ratingAvg: number | null;
  ratingCount: number;
};

export type WriterList = { page: number; pageSize: number; total: number; items: WriterCard[] };

export type WriterPage = {
  writer: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    colorPrimary: string | null;
    colorSecondary: string | null;
    bio: string | null;
    createdAt: string;
  };
  stats: { readers: number; devotionals: number; books: number };
  rating: { avg: number | null; count: number; distribution: RatingDistribution };
  books: {
    id: string;
    slug: string;
    title: string;
    subtitle: string | null;
    coverUrl: string | null;
    visibility: "FREE" | "PAID";
    readers: number;
    ratingAvg: number | null;
    ratingCount: number;
  }[];
  reviews: { id: string; rating: number; comment: string | null; createdAt: string; author: string }[];
};

const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/i;

export function loadWriters({ page, sort, search }: { page: number; sort: WriterSort; search: string }) {
  const params = new URLSearchParams({ page: String(page), sort });
  if (search) params.set("search", search);
  return apiPublicGet<WriterList>(`/public/writers?${params}`, 300);
}

export function loadWriterPage(slug: string) {
  if (!SLUG.test(slug)) return Promise.resolve(null);
  return apiPublicGet<WriterPage>(`/public/writers/${encodeURIComponent(slug)}/page`, 300);
}

/** Cadastro de leitor já com o escritor escolhido (site do escritor). */
export const readerSignupUrl = (slug: string) => `https://${slug}.${BASE_DOMAIN}/reader/register`;

/** Convite para o app (abre o app ou leva à loja já com o escritor). */
export const appInvitePath = (slug: string) => `/e/${encodeURIComponent(slug)}`;

/** A vitrine é da plataforma: num subdomínio de escritor, manda para o domínio raiz. */
export async function ensureRootDomain(path: string) {
  const host = ((await headers()).get("host") ?? "").split(":")[0];
  const isLocal = host.endsWith("localhost") || host.endsWith("lvh.me");
  const isSubdomain = isLocal
    ? host.split(".").length > 1
    : host !== BASE_DOMAIN && host !== `www.${BASE_DOMAIN}` && host.endsWith(`.${BASE_DOMAIN}`);
  if (isSubdomain) redirect(`${siteUrl()}${path}`);
}

export const NUMBER = new Intl.NumberFormat("pt-BR");
export const COMPACT = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });
