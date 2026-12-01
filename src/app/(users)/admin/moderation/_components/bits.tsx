import Link from "next/link";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { INT } from "../../_lib/format";
import { FLAG, type AttentionFlag } from "../_lib/moderation";

export function Pill({ className, children, title }: { className: string; children: React.ReactNode; title?: string }) {
  return (
    <span title={title} className={cn("inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold", className)}>
      {children}
    </span>
  );
}

export function FlagChips({ flags, className }: { flags: AttentionFlag[]; className?: string }) {
  if (!flags.length) return <span className="text-xs text-[var(--liquid-muted)]">—</span>;
  return (
    <span className={cn("flex flex-wrap gap-1", className)}>
      {flags.map((flag) => (
        <span
          key={flag}
          title={FLAG[flag].hint}
          className={cn("inline-flex whitespace-nowrap rounded-md border px-1.5 py-px text-[11px] font-medium", FLAG[flag].className)}
        >
          {FLAG[flag].label}
        </span>
      ))}
    </span>
  );
}

/** Nota média em estrelas + contagem ("★ 4,3 · 12"). */
export function RatingInline({ avg, count }: { avg: number | null; count: number }) {
  if (!count || avg === null) return <span className="text-xs text-[var(--liquid-muted)]">sem avaliações</span>;
  const low = count >= 3 && avg < 3;
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums">
      <Star className={cn("size-3.5", low ? "fill-[var(--admin-bad)] text-[var(--admin-bad)]" : "fill-[#c9922e] text-[#c9922e]")} aria-hidden />
      <span className={cn("font-semibold", low && "text-[var(--admin-bad)]")}>{avg.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}</span>
      <span className="text-xs text-[var(--liquid-muted)]">· {INT.format(count)}</span>
    </span>
  );
}

/** Estrelas fixas de 1 a 5 (nota de uma avaliação). */
export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-px", className)} aria-label={`${value} de 5 estrelas`} role="img">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("size-3.5", n <= value ? "fill-[#c9922e] text-[#c9922e]" : "text-[#d8d1c4]")} aria-hidden />
      ))}
    </span>
  );
}

/** Abas de filtro como links (mesmo visual da lista de leitores). */
export function FilterTabs<K extends string>({
  items,
  current,
  hrefFor,
  label = "Filtro",
}: {
  items: { key: K; label: string; count?: number }[];
  current: K;
  hrefFor: (key: K) => string;
  label?: string;
}) {
  return (
    <nav aria-label={label} className="-mx-1 flex gap-1 overflow-x-auto px-1">
      {items.map(({ key, label: text, count }) => (
        <Link
          key={key}
          href={hrefFor(key)}
          scroll={false}
          aria-current={current === key ? "page" : undefined}
          className={cn(
            "flex shrink-0 items-baseline gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
            current === key
              ? "bg-[var(--liquid-ink)] text-white"
              : "text-[var(--liquid-muted)] hover:bg-[var(--admin-sunken)] hover:text-[var(--liquid-ink)]",
          )}
        >
          {text}
          {count !== undefined && (
            <span className={cn("text-xs tabular-nums", current === key ? "text-white/70" : "opacity-70")}>{INT.format(count)}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}

export function EmptyState({ icon: Icon, title, children }: { icon: React.ComponentType<{ className?: string }>; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-[var(--admin-sunken)] text-[var(--liquid-muted)]">
        <Icon className="size-5" />
      </span>
      <p className="text-sm font-semibold text-[var(--liquid-ink)]">{title}</p>
      {children && <p className="mt-1 max-w-sm text-[13px] text-[var(--liquid-muted)]">{children}</p>}
    </div>
  );
}
