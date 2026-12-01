"use client";

import { useId, useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { AuthAlert } from "@/components/auth/auth-fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ButtonSpinner } from "@/components/ui/loading-state";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { StarRatingInput } from "./StarRating";

export type MyReview = {
  id: string;
  rating: number;
  comment: string | null;
  status: "PUBLISHED" | "HIDDEN";
  createdAt: string;
  updatedAt?: string;
};

const COMMENT_MAX = 1500;

type ReviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  commentLabel?: string;
  commentPlaceholder?: string;
  commentHint?: string;
  review: MyReview | null;
  onSave: (input: { rating: number; comment: string | null }) => Promise<void>;
  onDelete?: () => Promise<void>;
  className?: string;
};

/** Nota de 1 a 5 com comentário opcional; serve para escritor e livro. */
export function ReviewDialog({ open, onOpenChange, title, description, className, ...form }: ReviewDialogProps) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className={cn("max-h-[90dvh] gap-5 overflow-y-auto rounded-3xl sm:max-w-md", className)}>
        <DialogHeader className="text-left">
          <DialogTitle className="text-xl">{title}</DialogTitle>
          {description && <DialogDescription className="leading-relaxed">{description}</DialogDescription>}
        </DialogHeader>
        {/* O conteúdo só existe aberto: cada abertura começa da avaliação salva. */}
        <ReviewForm {...form} onBusyChange={setBusy} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function ReviewForm({
  commentLabel = "Comentário (opcional)",
  commentPlaceholder,
  commentHint,
  review,
  onSave,
  onDelete,
  onBusyChange,
  onDone,
}: Omit<ReviewDialogProps, "open" | "onOpenChange" | "title" | "description" | "className"> & {
  onBusyChange: (busy: boolean) => void;
  onDone: () => void;
}) {
  const ids = useId();
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [comment, setComment] = useState(review?.comment ?? "");
  const [busy, setBusyState] = useState<"save" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const setBusy = (value: "save" | "delete" | null) => {
    setBusyState(value);
    onBusyChange(!!value);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!rating) {
      setError("Escolha de 1 a 5 estrelas.");
      return;
    }
    setBusy("save");
    setError(null);
    try {
      await onSave({ rating, comment: comment.trim() ? comment.trim() : null });
      setBusy(null);
      onDone();
    } catch (cause) {
      setError(errorMessage(cause, "Não foi possível salvar a avaliação."));
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!onDelete) return;
    setBusy("delete");
    setError(null);
    try {
      await onDelete();
      setBusy(null);
      onDone();
    } catch (cause) {
      setError(errorMessage(cause, "Não foi possível remover a avaliação."));
      setBusy(null);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-5" noValidate>
      <div className="grid gap-2">
        <span id={`${ids}-stars`} className="text-[13px] font-semibold text-[var(--liquid-ink)]">
          Sua nota
        </span>
        <StarRatingInput value={rating} onChange={setRating} labelledBy={`${ids}-stars`} disabled={!!busy} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor={`${ids}-comment`} className="text-[13px] font-semibold text-[var(--liquid-ink)]">
          {commentLabel}
        </Label>
        <Textarea
          id={`${ids}-comment`}
          value={comment}
          onChange={(event) => setComment(event.target.value.slice(0, COMMENT_MAX))}
          maxLength={COMMENT_MAX}
          rows={4}
          placeholder={commentPlaceholder}
          disabled={!!busy}
          className="min-h-28 rounded-xl border-[var(--input)] bg-[var(--reader-surface)] px-4 py-3 text-[15px] leading-relaxed"
        />
        <p className="flex justify-between gap-3 text-xs text-[var(--liquid-muted)]">
          <span>{commentHint}</span>
          <span className="shrink-0 tabular-nums">
            {comment.length}/{COMMENT_MAX}
          </span>
        </p>
      </div>

      {review?.status === "HIDDEN" && (
        <p className="rounded-xl bg-[var(--muted)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--liquid-muted)]">
          Sua avaliação anterior foi ocultada pela moderação. Se editar, ela continua oculta até nova revisão.
        </p>
      )}

      {error && <AuthAlert tone="error">{error}</AuthAlert>}

      <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        {review && onDelete ? (
          <Button
            type="button"
            variant="ghost"
            onClick={remove}
            disabled={!!busy}
            className="text-red-700 hover:bg-red-600/10 hover:text-red-700 dark:text-red-300"
          >
            {busy === "delete" ? <ButtonSpinner /> : <Trash2 className="size-4" aria-hidden />}
            Remover
          </Button>
        ) : (
          <span />
        )}
        <Button
          type="submit"
          disabled={!!busy || !rating}
          className="h-11 rounded-full bg-[var(--liquid-accent)] px-6 font-bold text-[var(--liquid-on-accent)] hover:bg-[var(--liquid-accent)] hover:brightness-95"
        >
          {busy === "save" ? (
            <>
              <ButtonSpinner /> Enviando…
            </>
          ) : review ? (
            "Atualizar avaliação"
          ) : (
            "Enviar avaliação"
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}
