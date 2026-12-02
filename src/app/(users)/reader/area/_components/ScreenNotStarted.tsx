import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";

/** Conteúdo com horário que ainda não começou (403 DEVOTIONAL_NOT_STARTED / CONTENT_NOT_STARTED). */
export function ScreenNotStarted({ message, backHref }: { message?: string; backHref: string }) {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 py-10">
      <div className="flex w-full max-w-md flex-col items-center rounded-3xl border border-[var(--border)] bg-[var(--reader-surface)] px-6 py-10 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-[var(--reader-gold)]/15 text-[var(--reader-gold)]">
          <Clock className="size-5" aria-hidden />
        </span>
        <p className="reader-eyebrow mt-5">Devocional</p>
        <h2 className="mt-2 text-2xl text-[var(--liquid-ink)]">Ainda não começou</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--liquid-muted)]">
          {message || "Este devocional ainda não está disponível."} Volte no horário para ler.
        </p>
        <Link
          href={backHref}
          className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] text-sm font-semibold text-[var(--liquid-ink)] transition hover:bg-[var(--muted)]"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Voltar
        </Link>
      </div>
    </div>
  );
}
