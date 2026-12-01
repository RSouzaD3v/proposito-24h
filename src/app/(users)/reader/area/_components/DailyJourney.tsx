import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { BookOpen, Check, Clock, Feather, HandHeart, Lock, Quote } from "lucide-react";
import type { DevotionalSlot, HomeCard, ReaderHome } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import AudioButton from "./devotional/devotional/AudioButton";

interface Step {
  key: string;
  label: string;
  title?: string;
  empty: string;
  href: string;
  scene: string;
  icon: LucideIcon;
  item: HomeCard | null;
  /** Faixa de horário do item ("06:00 – 12:00"), quando houver. */
  time?: string;
  /** Linha extra do estado vazio (ex.: "Próximo às 18:00: Título"). */
  emptyHint?: string;
  /** Agenda do dia do devocional por horário. */
  schedule?: DevotionalSlot[];
}

const timeRange = (startTime: string | null, endTime: string | null) =>
  startTime && endTime ? `${startTime} – ${endTime}` : undefined;

export function buildSteps(home: ReaderHome): Step[] {
  const { quote, verse, devotional, prayer } = home;
  const schedule = home.devotionalSchedule ?? [];
  const nextDevotional = home.nextDevotional ?? null;
  // Escritor com horários: fora das faixas não há devocional "agora", não "hoje".
  const timed = schedule.length > 0 || !!nextDevotional;
  return [
    { key: "quote", label: "Citação", title: quote?.nameAuthor, empty: "Nenhuma citação hoje", href: `/reader/area/quote/${quote?.id}`, scene: "reader-scene-dusk", icon: Quote, item: quote },
    { key: "verse", label: "Passagem", title: verse?.reference, empty: "Nenhum versículo hoje", href: `/reader/area/verse/${verse?.id}`, scene: "reader-scene-night", icon: BookOpen, item: verse },
    {
      key: "devotional",
      label: "Devocional",
      title: devotional?.title,
      empty: timed ? "Nenhum devocional neste horário" : "Nenhum devocional hoje",
      emptyHint: nextDevotional?.startTime ? `Próximo às ${nextDevotional.startTime}: ${nextDevotional.title}` : undefined,
      time: devotional ? timeRange(devotional.startTime, devotional.endTime) : undefined,
      schedule,
      href: `/reader/area/devotional/${devotional?.id}`,
      scene: "reader-scene-dawn",
      icon: Feather,
      item: devotional,
    },
    { key: "prayer", label: "Oração", title: prayer?.title, empty: "Nenhuma oração hoje", href: `/reader/area/prayer/${prayer?.id}`, scene: "reader-scene-olive", icon: HandHeart, item: prayer },
  ];
}

export function DailyJourney({ steps }: { steps: Step[] }) {
  const available = steps.filter((step) => step.item);
  const done = available.filter((step) => step.item!.completed).length;
  const percent = available.length ? Math.round((done / available.length) * 100) : 0;

  return (
    <section aria-labelledby="daily-journey" data-tour="journey-today">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <p className="reader-eyebrow">Passo a passo</p>
          <h2 id="daily-journey" className="mt-1 text-2xl">Sua jornada de hoje</h2>
        </div>
        {available.length > 0 && (
          <p className="shrink-0 text-sm font-semibold tabular-nums text-[var(--liquid-muted)]">
            {done} de {available.length}
          </p>
        )}
      </div>

      {available.length > 0 && (
        <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-[var(--muted)]" aria-hidden>
          <div className="h-full rounded-full bg-[var(--reader-gold)] transition-all duration-700" style={{ width: `${percent}%` }} />
        </div>
      )}

      <ol className="space-y-3">
        {steps.map((step, index) => (
          <li key={step.key} className="animate-glass-in" style={{ animationDelay: `${index * 70}ms` }}>
            <StepCard step={step} />
            {step.schedule && step.schedule.length > 0 && <DaySchedule slots={step.schedule} />}
          </li>
        ))}
      </ol>
    </section>
  );
}

function StepCard({ step }: { step: Step }) {
  const { item, icon: Icon } = step;
  const imageUrl = item?.imageUrl;

  const body = (
    <>
      <span className={cn("reader-scene flex size-16 shrink-0 items-center justify-center rounded-2xl", step.scene)}>
        {imageUrl && <img src={imageUrl} alt="" />}
        <Icon className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="reader-eyebrow flex flex-wrap items-center gap-x-2">
          {step.label}
          {item && step.time && (
            <span className="inline-flex items-center gap-1 normal-case tracking-normal tabular-nums">
              <Clock className="size-3" aria-hidden />
              {step.time}
            </span>
          )}
        </span>
        <span className="reader-serif mt-1 line-clamp-2 text-[1.0625rem] leading-snug text-[var(--liquid-ink)]">
          {item ? step.title : step.empty}
        </span>
        {!item && step.emptyHint && (
          <span className="mt-1 flex items-center gap-1 text-sm text-[var(--liquid-muted)]">
            <Clock className="size-3.5 shrink-0" aria-hidden />
            <span className="line-clamp-1">{step.emptyHint}</span>
          </span>
        )}
      </span>
    </>
  );

  if (!item) {
    return <div className="glass-surface flex items-center gap-4 p-3 pr-4 opacity-60">{body}</div>;
  }

  return (
    <div className="glass-surface-strong flex items-center gap-2 p-3 pr-4 transition-transform motion-safe:hover:-translate-y-0.5">
      <Link href={step.href} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl">
        {body}
      </Link>
      <AudioButton src={item.locked ? null : item.audioUrl} />
      {item.locked ? (
        <span title="Conteúdo exclusivo" className="flex size-8 shrink-0 items-center justify-center text-[var(--liquid-muted)]">
          <Lock className="size-4" aria-label="Conteúdo exclusivo" />
        </span>
      ) : (
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full border-2",
            item.completed ? "border-emerald-500 bg-emerald-500 text-white" : "border-[var(--input)] text-transparent",
          )}
        >
          <Check className="size-4" strokeWidth={3} aria-label={item.completed ? "Concluído" : "Pendente"} />
        </span>
      )}
    </div>
  );
}

/** Agenda do devocional por horário: passadas (concluídas no tempo), a atual em destaque e as próximas bloqueadas. */
function DaySchedule({ slots }: { slots: DevotionalSlot[] }) {
  return (
    <ol aria-label="Devocionais do dia" className="mt-2 space-y-1.5 pl-3">
      {slots.map((slot) => {
        const time = `${slot.startTime} – ${slot.endTime}`;
        const content = (
          <>
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full",
                slot.completed && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
                !slot.completed && slot.status === "past" && "bg-[var(--muted)] text-[var(--liquid-muted)]",
                !slot.completed && slot.status === "current" && "bg-[var(--reader-gold)] text-white",
                slot.status === "upcoming" && "border border-[var(--input)] text-[var(--liquid-muted)]",
              )}
            >
              {slot.completed ? (
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
              ) : slot.status === "past" ? (
                <span className="size-1.5 rounded-full bg-current" aria-hidden />
              ) : slot.status === "current" ? (
                <Feather className="size-3.5" aria-hidden />
              ) : (
                <Lock className="size-3" aria-hidden />
              )}
            </span>
            <span className="w-[6.75rem] shrink-0 text-xs font-semibold tabular-nums">{time}</span>
            <span className="min-w-0 flex-1 truncate">{slot.title}</span>
            <span className="sr-only">
              {slot.status === "past" ? "(encerrado)" : slot.status === "current" ? "(agora)" : `(começa às ${slot.startTime})`}
              {slot.completed ? " (concluído)" : ""}
            </span>
            {slot.status === "current" && (
              <span className="shrink-0 rounded-full bg-[var(--reader-gold)]/15 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-[var(--reader-gold)]">
                Agora
              </span>
            )}
          </>
        );
        const base = "flex items-center gap-3 rounded-2xl px-3 py-2 text-sm";

        if (slot.status === "upcoming") {
          return (
            <li key={slot.id} className={cn(base, "cursor-not-allowed text-[var(--liquid-muted)] opacity-70")}>
              {content}
            </li>
          );
        }
        return (
          <li key={slot.id}>
            <Link
              href={`/reader/area/devotional/${slot.id}`}
              className={cn(
                base,
                "transition-colors",
                slot.status === "current"
                  ? "glass-surface font-medium text-[var(--liquid-ink)] ring-1 ring-[var(--reader-gold)]"
                  : "text-[var(--liquid-muted)] hover:bg-[var(--muted)]",
              )}
            >
              {content}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
