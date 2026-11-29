import Link from "next/link";
import { AlarmClock, CalendarDays, CheckCircle2, ChevronRight, Flame, Heart, Sun, Trophy } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";
import { daysLabel, journeyHref, type PurposeCard, type PurposeEnrollment } from "../_lib/purposes";

/** Uma bolinha por dia: cheia = concluído, anel = o próximo. Propósitos longos viram barra. */
export function DayDots({ total, done, nextDay, className }: { total: number; done: number[]; nextDay: number | null; className?: string }) {
  if (total > 14) {
    return (
      <div className={cn("h-1.5 overflow-hidden rounded-full bg-black/[0.07]", className)} aria-label={`${done.length} de ${total} dias`}>
        <div className="h-full rounded-full bg-[var(--liquid-accent)]" style={{ width: `${total ? (done.length / total) * 100 : 0}%` }} />
      </div>
    );
  }
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)} aria-label={`${done.length} de ${total} dias`}>
      {Array.from({ length: total }, (_, index) => {
        const day = index + 1;
        return (
          <span
            key={day}
            className={cn(
              "size-2.5 rounded-full",
              done.includes(day) ? "bg-[var(--liquid-accent)]" : "bg-black/10",
              day === nextDay && "ring-2 ring-[var(--liquid-accent)] ring-offset-1 ring-offset-transparent",
            )}
          />
        );
      })}
    </div>
  );
}

function Tag({ children, tone = "accent" }: { children: React.ReactNode; tone?: "accent" | "success" | "muted" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        tone === "success" && "bg-emerald-100/80 text-emerald-800",
        tone === "muted" && "bg-black/5 text-[var(--liquid-muted)]",
      )}
      style={tone === "accent" ? { backgroundColor: "color-mix(in srgb, var(--liquid-accent) 14%, transparent)", color: "var(--liquid-accent)" } : undefined}
    >
      {children}
    </span>
  );
}

export function EnrollmentCard({ enrollment }: { enrollment: PurposeEnrollment }) {
  const { purpose } = enrollment;
  const finished = enrollment.status === "COMPLETED";
  return (
    <Link href={journeyHref(enrollment.id)} className="block">
      <GlassCard strong className="space-y-3 transition-transform hover:-translate-y-0.5">
        <div className="flex items-center justify-between gap-2">
          {finished ? (
            <Tag tone="success"><Trophy className="size-3.5" /> Concluído</Tag>
          ) : enrollment.canCompleteToday ? (
            <Tag><Sun className="size-3.5" /> Dia {enrollment.nextDay} liberado</Tag>
          ) : (
            <Tag tone="muted"><CheckCircle2 className="size-3.5" /> Feito hoje · volte amanhã</Tag>
          )}
          <span className="text-sm font-semibold tabular-nums text-[var(--liquid-muted)]">
            {enrollment.completedCount}/{purpose.totalDays}
          </span>
        </div>
        <p className="line-clamp-2 font-semibold text-[var(--liquid-ink)]">{purpose.title}</p>
        {enrollment.journalEntry && (
          <p className="flex items-center gap-1.5 text-sm text-[var(--liquid-muted)]">
            <Heart className="size-3.5 shrink-0" style={{ color: "var(--liquid-accent)" }} />
            <span className="truncate">Orando por “{enrollment.journalEntry.title}”</span>
          </p>
        )}
        <DayDots total={purpose.totalDays} done={enrollment.completedDays} nextDay={enrollment.nextDay} />
        {enrollment.reminderTime && !finished && (
          <p className="flex items-center gap-1.5 text-xs text-[var(--liquid-muted)]">
            <AlarmClock className="size-3.5" /> Lembrete no app às {enrollment.reminderTime}
          </p>
        )}
      </GlassCard>
    </Link>
  );
}

export function CatalogCard({ purpose, href, running }: { purpose: PurposeCard; href: string; running?: boolean }) {
  return (
    <Link href={href} className="group block h-full">
      <GlassCard strong padding="none" className="flex h-full flex-col overflow-hidden transition-transform group-hover:-translate-y-0.5">
        <div className="relative h-32 overflow-hidden bg-[color-mix(in_srgb,var(--liquid-accent)_14%,transparent)]">
          {purpose.coverUrl ? (
             
            <img src={purpose.coverUrl} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center" style={{ color: "var(--liquid-accent)" }}>
              <Flame className="size-9" aria-hidden />
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <div className="flex flex-wrap gap-2">
            <Tag tone="muted"><CalendarDays className="size-3.5" /> {daysLabel(purpose.totalDays)}</Tag>
            {running && <Tag><Flame className="size-3.5" /> Em andamento</Tag>}
          </div>
          <p className="line-clamp-2 font-semibold text-[var(--liquid-ink)]">{purpose.title}</p>
          {purpose.summary && <p className="line-clamp-2 text-sm text-[var(--liquid-muted)]">{purpose.summary}</p>}
          <span className="mt-auto flex items-center gap-1 pt-1 text-sm font-semibold" style={{ color: "var(--liquid-accent)" }}>
            Ver propósito <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </GlassCard>
    </Link>
  );
}

export { Tag };
