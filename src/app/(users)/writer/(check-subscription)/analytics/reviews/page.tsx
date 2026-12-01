import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, EyeOff, MessageSquareQuote } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { KpiStrip, PageHeader, SectionTitle } from "@/components/ledger/Ledger";
import { RatingSummary, Stars, formatRating, ratingCountLabel, type RatingDistribution } from "@/components/reviews/StarRating";
import { apiFetch } from "@/lib/api/server";
import { cn } from "@/lib/utils";

export const metadata = { title: "Avaliações — Insights" };

type ReviewStatus = "PUBLISHED" | "HIDDEN";
type Review = { id: string; rating: number; comment: string | null; status: ReviewStatus; createdAt: string; author: string };
type BookReview = Review & { publication: { id: string; title: string } };
type WriterReviews = {
  rating: { avg: number | null; count: number; distribution: RatingDistribution };
  writerReviews: Review[];
  bookReviews: BookReview[];
};

const DATE = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
const INT = new Intl.NumberFormat("pt-BR");

/** Média e total por livro, só com as avaliações publicadas. */
function byBook(reviews: BookReview[]) {
  const books = new Map<string, { id: string; title: string; sum: number; count: number; hidden: number }>();
  for (const review of reviews) {
    const entry = books.get(review.publication.id) ?? { ...review.publication, sum: 0, count: 0, hidden: 0 };
    if (review.status === "PUBLISHED") {
      entry.sum += review.rating;
      entry.count += 1;
    } else entry.hidden += 1;
    books.set(review.publication.id, entry);
  }
  return [...books.values()]
    .map((book) => ({ ...book, avg: book.count ? Math.round((book.sum / book.count) * 10) / 10 : null }))
    .sort((a, b) => b.count - a.count || (b.avg ?? 0) - (a.avg ?? 0));
}

export default async function WriterReviewsPage() {
  const response = await apiFetch<WriterReviews>("/writer/reviews");
  if (!response.ok) return notFound();
  const { rating, writerReviews, bookReviews } = response.data;

  const testimonials = writerReviews.filter((review) => review.comment && review.status === "PUBLISHED").length;
  const hidden = [...writerReviews, ...bookReviews].filter((review) => review.status === "HIDDEN").length;
  const books = byBook(bookReviews);
  const publishedBookReviews = bookReviews.filter((review) => review.status === "PUBLISHED");
  const bookAvg = publishedBookReviews.length
    ? publishedBookReviews.reduce((sum, review) => sum + review.rating, 0) / publishedBookReviews.length
    : null;

  return (
    <section className="w-full space-y-8">
      <PageHeader
        eyebrow="Insights"
        title="Avaliações"
        description="O que seus leitores dizem sobre você e sobre seus livros. Os depoimentos aparecem na sua página pública."
      />

      <KpiStrip
        items={[
          { label: "Sua nota", value: formatRating(rating.avg), hint: ratingCountLabel(rating.count) },
          { label: "Depoimentos", value: INT.format(testimonials), hint: "com comentário, visíveis" },
          { label: "Nota dos livros", value: formatRating(bookAvg), hint: ratingCountLabel(publishedBookReviews.length) },
          { label: "Ocultas", value: INT.format(hidden), hint: "pela moderação" },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <GlassCard>
          <SectionTitle title="Sua nota como escritor" description="Média das avaliações publicadas dos seus leitores." />
          {rating.count === 0 ? (
            <Empty>
              Nenhuma avaliação ainda. Seus leitores podem avaliar você nas configurações da área do leitor.
            </Empty>
          ) : (
            <RatingSummary avg={rating.avg} count={rating.count} distribution={rating.distribution} />
          )}
        </GlassCard>

        <GlassCard>
          <SectionTitle title="Nota por livro" description="Leitores que começaram ou compraram o livro podem avaliá-lo." />
          {books.length === 0 ? (
            <Empty>Nenhum livro avaliado ainda.</Empty>
          ) : (
            <ul className="divide-y divide-[var(--admin-line-soft)]">
              {books.slice(0, 8).map((book) => (
                <li key={book.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <BookOpen className="size-4 shrink-0 text-[var(--liquid-muted)]" aria-hidden />
                  <Link
                    href={`/writer/analytics/books/${book.id}`}
                    className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--liquid-ink)] underline-offset-4 hover:underline"
                  >
                    {book.title}
                  </Link>
                  <Stars value={book.avg} size={13} />
                  <span className="w-20 shrink-0 text-right text-xs tabular-nums text-[var(--liquid-muted)]">
                    {formatRating(book.avg)} · {INT.format(book.count)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </div>

      <GlassCard>
        <SectionTitle
          title="Depoimentos sobre você"
          description="As avaliações com comentário aparecem na sua página pública, das melhores para as mais recentes."
        />
        {writerReviews.length === 0 ? (
          <Empty>Quando um leitor avaliar você, a avaliação aparece aqui.</Empty>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {writerReviews.map((review) => (
              <ReviewItem key={review.id} review={review} />
            ))}
          </ul>
        )}
      </GlassCard>

      <GlassCard>
        <SectionTitle title="Avaliações dos livros" description="As mais recentes primeiro." />
        {bookReviews.length === 0 ? (
          <Empty>Nenhum livro avaliado ainda.</Empty>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {bookReviews.map((review) => (
              <ReviewItem key={review.id} review={review} book={review.publication.title} />
            ))}
          </ul>
        )}
      </GlassCard>
    </section>
  );
}

function ReviewItem({ review, book }: { review: Review; book?: string }) {
  const hidden = review.status === "HIDDEN";
  return (
    <li
      className={cn(
        "flex flex-col gap-2.5 rounded-lg border border-[var(--admin-line-soft)] bg-[var(--admin-surface)] p-4",
        hidden && "border-dashed bg-[var(--admin-sunken)]",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className="grid size-8 shrink-0 place-items-center rounded-full bg-[#efe6da] text-[13px] font-semibold text-[var(--liquid-ink)]"
          aria-hidden
        >
          {review.author.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--liquid-ink)]">{review.author}</p>
          <p className="text-xs text-[var(--liquid-muted)]">{DATE.format(new Date(review.createdAt))}</p>
        </div>
        <Stars value={review.rating} size={14} className={cn(hidden && "opacity-60")} />
      </div>
      {book && (
        <p className="flex items-center gap-1.5 truncate text-xs font-medium text-[var(--liquid-muted)]">
          <BookOpen className="size-3.5 shrink-0" aria-hidden /> {book}
        </p>
      )}
      {review.comment ? (
        <p className={cn("whitespace-pre-line text-sm leading-relaxed text-[#3d3a34]", hidden && "text-[var(--liquid-muted)]")}>
          <MessageSquareQuote className="mr-1.5 inline size-3.5 -translate-y-px text-[var(--liquid-muted)]" aria-hidden />
          {review.comment}
        </p>
      ) : (
        <p className="text-xs italic text-[var(--liquid-muted)]">Só a nota, sem comentário.</p>
      )}
      {hidden && (
        <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#f6e2dd] px-2.5 py-1 text-[11px] font-semibold text-[var(--admin-bad)]">
          <EyeOff className="size-3" aria-hidden /> Oculta pela moderação
        </p>
      )}
    </li>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg bg-[var(--admin-sunken)] px-4 py-6 text-center text-sm text-[var(--liquid-muted)]">{children}</p>;
}
