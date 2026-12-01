import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Quote, Smartphone } from "lucide-react";
import { OptimizedImage } from "@/components/ui/optimized-image";
import { RatingSummary, Stars, formatRating, ratingCountLabel } from "@/components/reviews/StarRating";
import { readableOn } from "@/lib/readable-on";
import { WriterAvatar } from "../_components/WriterAvatar";
import { COMPACT, NUMBER, appInvitePath, ensureRootDomain, loadWriterPage, readerSignupUrl, type WriterPage } from "../_lib/marketplace";

type Props = { params: Promise<{ slug: string }> };

const DATE = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });

const excerpt = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await loadWriterPage((await params).slug).catch(() => null);
  if (!data) return { title: "Escritor não encontrado · DevotionalApp" };
  const { writer, rating } = data;
  const title = `${writer.name} · Escritores · DevotionalApp`;
  const description = writer.bio
    ? excerpt(writer.bio.replace(/\s+/g, " "), 158)
    : `Devocionais, orações e livros de ${writer.name}${rating.count ? `, com nota ${formatRating(rating.avg)} de ${rating.count} leitores` : ""}.`;
  return {
    title,
    description,
    alternates: { canonical: `/escritores/${writer.slug}` },
    openGraph: { title: writer.name, description, images: writer.logoUrl ? [writer.logoUrl] : undefined, type: "profile" },
  };
}

export default async function WriterMarketplacePage({ params }: Props) {
  const { slug } = await params;
  await ensureRootDomain(`/escritores/${encodeURIComponent(slug)}`);
  const data = await loadWriterPage(slug);
  if (!data) notFound();

  const { writer, stats, rating, books, reviews } = data;
  const accent = writer.colorPrimary;
  const accentStyle = accent
    ? ({ "--reader-writer-accent": accent, "--reader-writer-on-accent": readableOn(accent) } as CSSProperties)
    : undefined;
  const firstName = writer.name.trim();
  const signup = readerSignupUrl(writer.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: writer.name,
    description: writer.bio ?? undefined,
    image: writer.logoUrl ?? undefined,
    ...(rating.count > 0 && rating.avg != null
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.avg, reviewCount: rating.count, bestRating: 5, worstRating: 1 } }
      : {}),
  };

  return (
    // A classe redefine os tokens aqui, para o acento seguir a cor do escritor.
    <div className="reader-premium" style={accentStyle}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <section className="reader-scene reader-scene-night flex min-h-[78svh] items-end">
        <Image src="/bible3d.webp" alt="" fill priority sizes="100vw" />
        <div className="animate-glass-in mx-auto w-full max-w-6xl px-5 pt-32 pb-14 sm:px-8 sm:pb-20">
          <Link
            href="/escritores"
            className="inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-white/80 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-4" aria-hidden /> Todos os escritores
          </Link>
          <div className="mt-6 flex items-center gap-4">
            <WriterAvatar name={writer.name} logoUrl={writer.logoUrl} color={accent} size={72} className="size-16 sm:size-[72px]" />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">Escritor no DevotionalApp</p>
              {rating.count > 0 && (
                <p className="mt-1.5 flex items-center gap-2 text-sm text-white/90">
                  <Stars value={rating.avg} size={15} />
                  <span className="font-semibold tabular-nums">{formatRating(rating.avg)}</span>
                  <span className="text-white/70">· {ratingCountLabel(rating.count)}</span>
                </p>
              )}
            </div>
          </div>
          <h1 className="mt-5 max-w-3xl text-[2.6rem] leading-[1.06] sm:text-6xl lg:text-7xl">{writer.name}</h1>
          {writer.bio && (
            <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-white/85 sm:text-lg">{excerpt(writer.bio, 240)}</p>
          )}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={signup}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--liquid-accent)] px-7 text-[15px] font-bold text-[var(--liquid-on-accent)] transition hover:brightness-95"
            >
              Começar a ler com {firstName}
              <ArrowRight className="size-4" aria-hidden />
            </a>
            <Link
              href={appInvitePath(writer.slug)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/40 px-7 text-[15px] font-bold text-white transition-colors hover:bg-white/10"
            >
              <Smartphone className="size-4" aria-hidden /> Baixar o app
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--border)] bg-[var(--reader-surface)]">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 px-5 sm:px-8 md:grid-cols-4">
          {[
            { label: "Leitores", value: COMPACT.format(stats.readers) },
            { label: "Devocionais", value: COMPACT.format(stats.devotionals) },
            { label: "Livros", value: NUMBER.format(stats.books) },
            { label: "Avaliação", value: rating.count ? `${formatRating(rating.avg)} ★` : "—" },
          ].map((stat, index) => (
            <div
              key={stat.label}
              className={`py-6 ${index % 2 === 1 ? "border-l border-[var(--border)] pl-5" : ""} ${index >= 2 ? "border-t border-[var(--border)] md:border-t-0" : ""} ${index === 2 ? "md:border-l md:pl-5" : ""}`}
            >
              <dt className="text-[13px] font-medium text-[var(--liquid-muted)]">{stat.label}</dt>
              <dd className="reader-serif mt-1 text-3xl tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <p className="reader-eyebrow">Sobre</p>
          <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">Conheça {firstName}</h2>
          {writer.bio ? (
            <p className="mt-5 whitespace-pre-line text-[16px] leading-[1.75] text-[var(--liquid-muted)]">{writer.bio}</p>
          ) : (
            <p className="mt-5 text-[16px] leading-relaxed text-[var(--liquid-muted)]">
              {firstName} publica devocionais, orações e leituras no DevotionalApp para acompanhar a caminhada dos seus leitores
              com Deus, todos os dias.
            </p>
          )}
          <p className="mt-5 text-sm text-[var(--liquid-muted)]">No DevotionalApp desde {DATE.format(new Date(writer.createdAt))}.</p>
        </div>

        <div className="rounded-3xl border border-[var(--border)] bg-[var(--reader-surface)] p-6 sm:p-7">
          <p className="reader-eyebrow">Avaliações dos leitores</p>
          {rating.count === 0 ? (
            <p className="mt-4 text-[15px] leading-relaxed text-[var(--liquid-muted)]">
              {firstName} ainda não recebeu avaliações. Os leitores avaliam depois de começar a acompanhar.
            </p>
          ) : (
            <RatingSummary avg={rating.avg} count={rating.count} distribution={rating.distribution} className="mt-5" />
          )}
        </div>
      </section>

      {books.length > 0 && <BooksSection books={books} />}

      {reviews.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="reader-eyebrow">Depoimentos</p>
          <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">O que dizem os leitores</h2>
          <ul className="mt-10 columns-1 gap-4 md:columns-2 lg:columns-3">
            {reviews.map((review) => (
              <li key={review.id} className="mb-4 break-inside-avoid">
                <figure className="rounded-3xl border border-[var(--border)] bg-[var(--reader-surface)] p-6">
                  <Quote className="size-5 text-[var(--reader-gold)]" aria-hidden />
                  <blockquote className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">{review.comment}</blockquote>
                  <figcaption className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{review.author}</span>
                      <span className="block text-xs text-[var(--liquid-muted)]">{DATE.format(new Date(review.createdAt))}</span>
                    </span>
                    <Stars value={review.rating} size={14} />
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-[var(--reader-surface)]">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-16 sm:px-8 sm:py-20 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="flex items-center gap-5">
            <WriterAvatar name={writer.name} logoUrl={writer.logoUrl} color={accent} size={64} className="hidden size-16 sm:grid" />
            <div>
              <h2 className="text-3xl leading-tight sm:text-4xl">Comece hoje com {firstName}.</h2>
              <p className="mt-2 text-[15px] text-[var(--liquid-muted)]">
                Crie sua conta grátis e receba a palavra do dia no site ou no app.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={signup}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-[var(--liquid-accent)] px-7 text-[15px] font-bold text-[var(--liquid-on-accent)] transition hover:brightness-95"
            >
              Começar a ler com {firstName}
            </a>
            <Link
              href={appInvitePath(writer.slug)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-7 text-[15px] font-bold transition-colors hover:bg-[var(--muted)]"
            >
              <Smartphone className="size-4" aria-hidden /> Baixar o app
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function BooksSection({ books }: { books: WriterPage["books"] }) {
  return (
    <section className="bg-[var(--reader-surface)]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <p className="reader-eyebrow">Livros</p>
        <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">Os mais lidos</h2>
        <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
          {books.map((book) => (
            <li key={book.id} className="min-w-0">
              <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[var(--muted)] shadow-[0_14px_30px_-18px_rgb(40_25_10_/_0.6)]">
                {book.coverUrl ? (
                  <OptimizedImage src={book.coverUrl} alt="" width={240} height={360} className="size-full object-cover" />
                ) : (
                  <span className="grid size-full place-items-center p-3 text-center">
                    <BookOpen className="size-7 text-[var(--liquid-muted)]" aria-hidden />
                  </span>
                )}
                <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur">
                  {book.visibility === "FREE" ? "Grátis" : "Pago"}
                </span>
              </div>
              <p className="reader-serif mt-3 line-clamp-2 text-[17px] leading-snug">{book.title}</p>
              {book.subtitle && <p className="mt-0.5 line-clamp-1 text-[13px] text-[var(--liquid-muted)]">{book.subtitle}</p>}
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--liquid-muted)]">
                {book.ratingCount > 0 ? (
                  <span className="inline-flex items-center gap-1">
                    <Stars value={book.ratingAvg} size={12} />
                    <span className="font-semibold tabular-nums text-[var(--liquid-ink)]">{formatRating(book.ratingAvg)}</span>
                    <span className="tabular-nums">({NUMBER.format(book.ratingCount)})</span>
                  </span>
                ) : (
                  <span>Sem avaliações</span>
                )}
                <span aria-hidden>·</span>
                <span className="tabular-nums">
                  {COMPACT.format(book.readers)} {book.readers === 1 ? "leitor" : "leitores"}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
