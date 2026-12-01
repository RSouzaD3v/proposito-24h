"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Estrelas de avaliação: exibição (com frações) e escolha de nota acessível.
 * A cor vem de `--star` (padrão âmbar), para cada área ajustar ao próprio tema.
 */

export const RATING_LABELS = ["Ruim", "Regular", "Bom", "Muito bom", "Excelente"] as const;

const ONE_DECIMAL = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** "4,5" — ou "—" sem avaliações. */
export const formatRating = (avg: number | null | undefined) => (avg == null ? "—" : ONE_DECIMAL.format(avg));

export const ratingCountLabel = (count: number) =>
  count === 0 ? "Sem avaliações" : `${count.toLocaleString("pt-BR")} ${count === 1 ? "avaliação" : "avaliações"}`;

const FILLED = "fill-[var(--star,#d99a1e)] text-[var(--star,#d99a1e)]";
const EMPTY = "fill-current text-[var(--star-empty,rgb(120_110_95_/_0.22))]";

export function Stars({
  value,
  size = 16,
  className,
  label,
}: {
  value: number | null | undefined;
  size?: number;
  className?: string;
  /** Texto para leitores de tela; padrão "Nota X de 5". */
  label?: string;
}) {
  const rating = Math.max(0, Math.min(5, value ?? 0));
  return (
    <span
      role="img"
      aria-label={label ?? (value == null ? "Sem avaliações" : `Nota ${formatRating(rating)} de 5`)}
      className={cn("inline-flex shrink-0 items-center gap-0.5 align-middle", className)}
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const fill = Math.max(0, Math.min(1, rating - index));
        return (
          <span key={index} className="relative inline-block" style={{ width: size, height: size }} aria-hidden>
            <Star className={cn("absolute inset-0", EMPTY)} style={{ width: size, height: size }} strokeWidth={0} />
            {fill > 0 && (
              <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className={FILLED} style={{ width: size, height: size }} strokeWidth={0} />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

/** Escolha de 1 a 5 estrelas como grupo de rádio (setas do teclado mudam a nota). */
export function StarRatingInput({
  value,
  onChange,
  size = 32,
  disabled,
  className,
  labelledBy,
  showLabel = true,
}: {
  value: number;
  onChange: (value: number) => void;
  size?: number;
  disabled?: boolean;
  className?: string;
  labelledBy?: string;
  showLabel?: boolean;
}) {
  const [hover, setHover] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = hover || value;

  const select = (next: number) => {
    const clamped = Math.max(1, Math.min(5, next));
    onChange(clamped);
    refs.current[clamped - 1]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      select((value || 0) + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      select((value || 2) - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      select(1);
    } else if (event.key === "End") {
      event.preventDefault();
      select(5);
    }
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", className)}>
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : "Sua nota"}
        className="flex items-center"
        onMouseLeave={() => setHover(0)}
      >
        {RATING_LABELS.map((label, index) => {
          const star = index + 1;
          const checked = value === star;
          // Só uma estrela recebe foco pelo Tab: a marcada, ou a primeira.
          const tabbable = value ? checked : star === 1;
          return (
            <button
              key={star}
              ref={(node) => {
                refs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={`${star} ${star === 1 ? "estrela" : "estrelas"} · ${label}`}
              tabIndex={tabbable ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(star)}
              onMouseEnter={() => setHover(star)}
              onFocus={() => setHover(0)}
              onKeyDown={onKeyDown}
              className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--star,#d99a1e)]/60 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              <Star
                className={cn("transition-colors", star <= shown ? FILLED : EMPTY)}
                style={{ width: size, height: size }}
                strokeWidth={0}
                aria-hidden
              />
            </button>
          );
        })}
      </div>
      {showLabel && (
        <span className="min-w-[5.5rem] text-sm font-semibold text-[var(--liquid-muted)]" aria-live="polite">
          {shown ? RATING_LABELS[shown - 1] : "Toque para avaliar"}
        </span>
      )}
    </div>
  );
}

export type RatingDistribution = { stars: number; count: number }[];

/** Barras de 5 a 1 estrela com a quantidade de cada nota. */
export function RatingBars({
  distribution,
  className,
  barClassName,
}: {
  distribution: RatingDistribution;
  className?: string;
  barClassName?: string;
}) {
  const byStars = new Map(distribution.map(({ stars, count }) => [stars, count]));
  const total = distribution.reduce((sum, { count }) => sum + count, 0);
  return (
    <ul className={cn("grid gap-1.5", className)} aria-label="Distribuição das notas">
      {[5, 4, 3, 2, 1].map((stars) => {
        const count = byStars.get(stars) ?? 0;
        const share = total ? count / total : 0;
        return (
          <li key={stars} className="grid grid-cols-[2.25rem_minmax(0,1fr)_2.5rem] items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1 font-medium tabular-nums text-[var(--liquid-muted)]">
              {stars}
              <Star className={cn("size-3", FILLED)} strokeWidth={0} aria-hidden />
            </span>
            <span className={cn("h-2 overflow-hidden rounded-full bg-[var(--star-track,rgb(120_110_95_/_0.14))]", barClassName)}>
              <span
                className="block h-full rounded-full bg-[var(--star,#d99a1e)] transition-[width] duration-500"
                style={{ width: `${share * 100}%` }}
              />
            </span>
            <span className="text-right tabular-nums text-[var(--liquid-muted)]">
              <span className="sr-only">{stars} estrelas: </span>
              {count.toLocaleString("pt-BR")}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Média grande + estrelas + total, ao lado das barras de distribuição. */
export function RatingSummary({
  avg,
  count,
  distribution,
  className,
}: {
  avg: number | null;
  count: number;
  distribution: RatingDistribution;
  className?: string;
}) {
  return (
    <div className={cn("grid items-center gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8", className)}>
      <div className="text-center sm:min-w-[8.5rem]">
        <p className="text-5xl font-semibold leading-none tabular-nums tracking-tight text-[var(--liquid-ink)]">{formatRating(avg)}</p>
        <Stars value={avg} size={18} className="mt-3" />
        <p className="mt-2 text-xs text-[var(--liquid-muted)]">{ratingCountLabel(count)}</p>
      </div>
      <RatingBars distribution={distribution} />
    </div>
  );
}
