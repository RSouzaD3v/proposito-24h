"use client";

import { useCallback, useEffect, useState } from "react";
import { PenLine, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ReviewDialog, type MyReview } from "@/components/reviews/ReviewDialog";
import { Stars, formatRating, ratingCountLabel } from "@/components/reviews/StarRating";
import { apiClient } from "@/lib/api/client";

type BookReviewState = { review: MyReview | null; canReview: boolean; ratingAvg: number | null; ratingCount: number };

/** Nota do livro e a avaliação do próprio leitor ("Avaliar este livro"). */
export function BookReview({ bookId, title }: { bookId: string; title: string }) {
  const path = `/reader/publications/${encodeURIComponent(bookId)}/review`;
  const [state, setState] = useState<BookReviewState | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  const load = useCallback(
    () =>
      apiClient<BookReviewState>("GET", path).then(
        (data) => setState(data),
        () => setFailed(true),
      ),
    [path],
  );

  useEffect(() => {
    void load();
  }, [load]);

  if (failed) return null;

  if (!state) {
    return (
      <section aria-busy="true" aria-label="Carregando avaliações">
        <Skeleton className="h-6 w-32 rounded-md" />
        <Skeleton className="mt-3 h-24 w-full rounded-2xl" />
      </section>
    );
  }

  const { review, canReview, ratingAvg, ratingCount } = state;

  const save = async (input: { rating: number; comment: string | null }) => {
    await apiClient("PUT", path, input);
    toast.success(review ? "Avaliação atualizada." : "Obrigado por avaliar!");
    await load();
  };

  const remove = async () => {
    await apiClient("DELETE", path);
    toast.success("Avaliação removida.");
    await load();
  };

  return (
    <section>
      <h2 className="mb-3 text-xl">Avaliações</h2>
      <div className="glass-surface-strong grid gap-4 p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-6">
        <div className="flex items-center gap-4 sm:block sm:text-center">
          <p className="reader-serif text-4xl leading-none tabular-nums">{formatRating(ratingAvg)}</p>
          <div className="sm:mt-2">
            <Stars value={ratingAvg} size={15} />
            <p className="mt-1 text-xs text-[var(--liquid-muted)]">{ratingCountLabel(ratingCount)}</p>
          </div>
        </div>

        <div className="grid gap-3 border-t border-[var(--border)] pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          {review ? (
            <>
              <div>
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                  Sua avaliação <Stars value={review.rating} size={14} />
                </p>
                {review.comment && (
                  <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-[var(--liquid-muted)]">“{review.comment}”</p>
                )}
                {review.status === "HIDDEN" && (
                  <p className="mt-1 text-xs text-[var(--liquid-muted)]">Oculta pela moderação.</p>
                )}
              </div>
              <Button variant="glass" onClick={() => setOpen(true)} className="h-10 w-fit rounded-full px-4 text-sm font-semibold">
                <PenLine className="size-4" aria-hidden /> Editar avaliação
              </Button>
            </>
          ) : canReview ? (
            <>
              <p className="text-sm text-[var(--liquid-muted)]">O que você achou deste livro? Sua nota ajuda outros leitores.</p>
              <Button
                variant="glass-primary"
                onClick={() => setOpen(true)}
                className="h-11 w-full rounded-full text-sm font-bold sm:w-fit sm:px-6"
              >
                <Star className="size-4" aria-hidden /> Avaliar este livro
              </Button>
            </>
          ) : (
            <p className="text-sm text-[var(--liquid-muted)]">Comece a ler para poder avaliar este livro.</p>
          )}
        </div>
      </div>

      <ReviewDialog
        open={open}
        onOpenChange={setOpen}
        className="reader-premium"
        title={review ? "Sua avaliação" : "Avaliar este livro"}
        description={title}
        commentPlaceholder="O que marcou você nesta leitura?"
        review={review}
        onSave={save}
        onDelete={remove}
      />
    </section>
  );
}
