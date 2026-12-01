import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Search, SearchX, UsersRound } from "lucide-react";
import { Stars, formatRating } from "@/components/reviews/StarRating";
import { cn } from "@/lib/utils";
import { WriterAvatar } from "./_components/WriterAvatar";
import {
  COMPACT,
  NUMBER,
  WRITER_SORTS,
  ensureRootDomain,
  loadWriters,
  sortOf,
  type WriterCard,
  type WriterList,
  type WriterSort,
} from "./_lib/marketplace";

type Props = { searchParams: Promise<{ q?: string; sort?: string; page?: string }> };

export const metadata: Metadata = {
  title: "Escritores cristãos · DevotionalApp",
  description:
    "Conheça escritores cristãos, leia avaliações de outros leitores e escolha quem vai acompanhar seus devocionais todos os dias.",
  alternates: { canonical: "/escritores" },
  openGraph: {
    title: "Escritores cristãos no DevotionalApp",
    description: "Escolha um escritor e receba devocionais, orações e livros todos os dias.",
  },
};

function hrefFor({ q, sort, page }: { q: string; sort: WriterSort; page?: number }) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (sort !== "popular") params.set("sort", sort);
  if (page && page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/escritores?${query}` : "/escritores";
}

export default async function WritersPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  const sort = sortOf(params.sort);
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  await ensureRootDomain(hrefFor({ q, sort, page }));

  const list = await loadWriters({ page, sort, search: q }).catch(() => null);

  return (
    <>
      <section className="reader-scene reader-scene-night flex min-h-[52svh] items-end">
        <Image src="/bible3d.webp" alt="" fill priority sizes="100vw" />
        <div className="animate-glass-in mx-auto w-full max-w-6xl px-5 pt-32 pb-12 sm:px-8 sm:pb-16">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/80">Escritores</p>
          <h1 className="mt-4 max-w-3xl text-[2.5rem] leading-[1.08] sm:text-6xl">Encontre quem vai caminhar com você.</h1>
          <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-white/85">
            Escolha um escritor e receba devocionais, orações e livros todos os dias. Veja o que outros leitores dizem antes de
            começar.
          </p>
          <form action="/escritores" method="get" role="search" className="mt-8 flex max-w-xl gap-2">
            {sort !== "popular" && <input type="hidden" name="sort" value={sort} />}
            <label htmlFor="writer-search" className="sr-only">
              Buscar escritor pelo nome
            </label>
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#75685a]" aria-hidden />
              <input
                id="writer-search"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Buscar pelo nome"
                maxLength={80}
                className="h-12 w-full rounded-xl border border-white/30 bg-[#fffdf9] pl-11 pr-4 text-[15px] text-[#241c15] shadow-lg outline-none placeholder:text-[#9a8d7e] focus-visible:ring-[3px] focus-visible:ring-white/40"
              />
            </div>
            <button
              type="submit"
              className="h-12 shrink-0 rounded-xl bg-[var(--liquid-accent)] px-5 text-[15px] font-bold text-[var(--liquid-on-accent)] transition hover:brightness-95"
            >
              Buscar
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Ordenar escritores" className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <ul className="flex w-max gap-2">
              {WRITER_SORTS.map((option) => {
                const active = option.key === sort;
                return (
                  <li key={option.key}>
                    <Link
                      href={hrefFor({ q, sort: option.key })}
                      aria-current={active ? "page" : undefined}
                      scroll={false}
                      className={cn(
                        "inline-flex h-9 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
                        active
                          ? "border-[var(--liquid-ink)] bg-[var(--liquid-ink)] text-[var(--reader-bg)]"
                          : "border-[var(--border)] bg-[var(--reader-surface)] text-[var(--liquid-muted)] hover:text-[var(--liquid-ink)]",
                      )}
                    >
                      {option.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          {list && (
            <p className="text-sm text-[var(--liquid-muted)]" aria-live="polite">
              {q ? (
                <>
                  {NUMBER.format(list.total)} {list.total === 1 ? "resultado" : "resultados"} para “{q}” ·{" "}
                  <Link href={hrefFor({ q: "", sort })} className="font-semibold text-[var(--liquid-ink)] underline underline-offset-4">
                    limpar
                  </Link>
                </>
              ) : (
                `${NUMBER.format(list.total)} ${list.total === 1 ? "escritor" : "escritores"}`
              )}
            </p>
          )}
        </div>

        {!list ? (
          <EmptyState title="Não foi possível carregar os escritores" text="Tente novamente em instantes." />
        ) : list.items.length === 0 ? (
          <EmptyState
            title={q ? "Nenhum escritor com esse nome" : "Nenhum escritor por aqui ainda"}
            text={q ? "Confira a grafia ou procure por outro nome." : "Volte em breve."}
          />
        ) : (
          <>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.items.map((writer) => (
                <li key={writer.id}>
                  <WriterCardLink writer={writer} />
                </li>
              ))}
            </ul>
            <Pagination list={list} q={q} sort={sort} />
          </>
        )}
      </section>

      <section className="bg-[var(--reader-surface)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-14 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="reader-eyebrow">É escritor?</p>
            <h2 className="mt-2 text-3xl leading-tight">Crie sua plataforma e apareça aqui.</h2>
          </div>
          <Link
            href="/register-writer"
            className="inline-flex h-12 w-fit shrink-0 items-center gap-2 rounded-xl bg-[var(--liquid-accent)] px-6 text-[15px] font-bold text-[var(--liquid-on-accent)] transition hover:brightness-95"
          >
            Criar minha plataforma <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}

function WriterCardLink({ writer }: { writer: WriterCard }) {
  return (
    <Link
      href={`/escritores/${writer.slug}`}
      className="group flex h-full flex-col rounded-3xl border border-[var(--border)] bg-[var(--reader-surface)] p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgb(60_40_20_/_0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--liquid-accent)]/50"
    >
      <span className="h-1 w-12 rounded-full" style={{ backgroundColor: writer.colorPrimary || "var(--reader-gold)" }} aria-hidden />
      <span className="mt-4 flex items-center gap-3.5">
        <WriterAvatar name={writer.name} logoUrl={writer.logoUrl} color={writer.colorPrimary} size={56} className="size-14" />
        <span className="min-w-0">
          <span className="reader-serif block truncate text-xl leading-tight">{writer.name}</span>
          <span className="mt-1 flex items-center gap-1.5 text-[13px] text-[var(--liquid-muted)]">
            {writer.ratingCount > 0 ? (
              <>
                <Stars value={writer.ratingAvg} size={13} />
                <span className="font-semibold text-[var(--liquid-ink)] tabular-nums">{formatRating(writer.ratingAvg)}</span>
                <span className="tabular-nums">({NUMBER.format(writer.ratingCount)})</span>
              </>
            ) : (
              "Ainda sem avaliações"
            )}
          </span>
        </span>
      </span>
      <span className="mt-4 line-clamp-3 flex-1 text-[15px] leading-relaxed text-[var(--liquid-muted)]">
        {writer.bio || `Devocionais, orações e leituras de ${writer.name} para acompanhar sua caminhada.`}
      </span>
      <span className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4 text-[13px] text-[var(--liquid-muted)]">
        <span className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5" title="Leitores ativos">
            <UsersRound className="size-4" aria-hidden />
            <span className="tabular-nums">{COMPACT.format(writer.readers)}</span>
            <span className="sr-only">leitores</span>
          </span>
          <span className="inline-flex items-center gap-1.5" title="Leituras">
            <BookOpen className="size-4" aria-hidden />
            <span className="tabular-nums">{COMPACT.format(writer.reads)}</span>
            <span className="sr-only">leituras</span>
          </span>
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-[var(--liquid-ink)]">
          Conhecer
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </span>
    </Link>
  );
}

function Pagination({ list, q, sort }: { list: WriterList; q: string; sort: WriterSort }) {
  const pages = Math.max(1, Math.ceil(list.total / list.pageSize));
  if (pages <= 1) return null;
  const current = Math.min(list.page, pages);
  const around = [current - 1, current, current + 1].filter((page) => page >= 1 && page <= pages);
  const numbers = [...new Set([1, ...around, pages])].sort((a, b) => a - b);
  const pill = "inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors";

  return (
    <nav aria-label="Páginas" className="mt-10 flex items-center justify-center gap-1.5">
      {current > 1 ? (
        <Link href={hrefFor({ q, sort, page: current - 1 })} className={cn(pill, "hover:bg-[var(--muted)]")} aria-label="Página anterior">
          <ChevronLeft className="size-4" aria-hidden />
        </Link>
      ) : (
        <span className={cn(pill, "opacity-35")} aria-hidden>
          <ChevronLeft className="size-4" />
        </span>
      )}
      {numbers.map((page, index) => (
        <span key={page} className="flex items-center gap-1.5">
          {index > 0 && page - numbers[index - 1] > 1 && <span className="px-1 text-[var(--liquid-muted)]">…</span>}
          <Link
            href={hrefFor({ q, sort, page })}
            aria-current={page === current ? "page" : undefined}
            className={cn(
              pill,
              page === current ? "bg-[var(--liquid-ink)] text-[var(--reader-bg)]" : "text-[var(--liquid-muted)] hover:bg-[var(--muted)]",
            )}
          >
            {page}
          </Link>
        </span>
      ))}
      {current < pages ? (
        <Link href={hrefFor({ q, sort, page: current + 1 })} className={cn(pill, "hover:bg-[var(--muted)]")} aria-label="Próxima página">
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      ) : (
        <span className={cn(pill, "opacity-35")} aria-hidden>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-10 grid justify-items-center rounded-3xl border border-dashed border-[var(--border)] px-6 py-16 text-center">
      <SearchX className="size-8 text-[var(--liquid-muted)]" aria-hidden />
      <p className="reader-serif mt-4 text-2xl">{title}</p>
      <p className="mt-2 text-[15px] text-[var(--liquid-muted)]">{text}</p>
    </div>
  );
}
