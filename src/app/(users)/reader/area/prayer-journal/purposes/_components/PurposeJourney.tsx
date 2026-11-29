"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlarmClock, Check, ChevronRight, Clock, Flag, Hand, Heart, Loader2, Lock, Play, Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { GlassCard } from "@/components/ui/glass-card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  formatDay,
  localDay,
  PURPOSES_HREF,
  purposeRequest,
  type PurposeDay,
  type PurposeDayState,
  type PurposeEnrollment,
  type PurposeEnrollmentDetail,
} from "../_lib/purposes";
import { DayDots } from "./PurposeUi";

const STATE_ICON: Record<PurposeDayState, typeof Check> = { done: Check, available: Play, waiting: Clock, locked: Lock };

/** Os dias seguem a regra da API: na ordem, um por dia do calendário. */
function withDone(data: PurposeEnrollmentDetail, summary: PurposeEnrollment, day: number, on: string): PurposeEnrollmentDetail {
  const finished = summary.status === "COMPLETED";
  return {
    ...data,
    ...summary,
    days: data.days.map((item) =>
      item.day === day ? { ...item, state: "done", completedOn: on } : item.day === day + 1 && !finished ? { ...item, state: "waiting" } : item,
    ),
  };
}

export function PurposeJourney({ initial, openDay }: { initial: PurposeEnrollmentDetail; openDay?: number }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [reading, setReading] = useState<PurposeDay | null>(() => {
    const day = initial.days.find((item) => item.day === openDay);
    return day && (day.state === "done" || day.state === "available") ? day : null;
  });
  const [busy, setBusy] = useState<"complete" | "reminder" | "abandon" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmAbandon, setConfirmAbandon] = useState(false);

  const total = data.purpose.totalDays;
  const active = data.status === "ACTIVE";
  const finished = data.status === "COMPLETED";
  const next = data.days.find((day) => day.day === data.nextDay);
  const pct = total ? Math.round((data.completedCount / total) * 100) : 0;

  async function complete(day: PurposeDay) {
    setBusy("complete");
    setError(null);
    try {
      const on = localDay();
      const summary = await purposeRequest<PurposeEnrollment>(`/enrollments/${data.id}/days/${day.day}/complete`, "POST", { on });
      const updated = withDone(data, summary, day.day, on);
      setData(updated);
      setReading(updated.days.find((item) => item.day === day.day) ?? null);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function saveReminder(reminderTime: string | null) {
    setBusy("reminder");
    setError(null);
    try {
      const summary = await purposeRequest<PurposeEnrollment>(`/enrollments/${data.id}`, "PUT", { reminderTime });
      setData((current) => ({ ...current, ...summary }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function abandon() {
    setBusy("abandon");
    try {
      await purposeRequest(`/enrollments/${data.id}/abandon`, "POST");
      router.push(PURPOSES_HREF);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  }

  function open(day: PurposeDay) {
    if (day.state === "done" || day.state === "available") return setReading(day);
    setNotice(day.state === "waiting" ? `O dia ${day.day} libera amanhã. Você já orou hoje. 🙏` : "Conclua os dias anteriores para chegar aqui.");
  }

  return (
    <>
      <PageHeader
        title={data.purpose.title}
        description={finished && data.completedOn ? `Concluído em ${formatDay(data.completedOn)}` : `Começou em ${formatDay(data.startedOn)}`}
        backHref={PURPOSES_HREF}
        backLabel="Propósitos"
        actions={
          active ? (
            <Button
              variant="ghost"
              className="h-10 rounded-full text-[var(--liquid-muted)] hover:text-red-700"
              disabled={busy === "abandon"}
              onClick={() => (confirmAbandon ? abandon() : setConfirmAbandon(true))}
              onBlur={() => setConfirmAbandon(false)}
            >
              {busy === "abandon" ? <Loader2 className="size-4 animate-spin" /> : <Flag className="size-4" />}
              {confirmAbandon ? "Confirmar desistência" : "Desistir"}
            </Button>
          ) : undefined
        }
      />

      <div aria-live="polite">
        {error && <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {notice && (
          <p className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-black/[0.04] px-4 py-3 text-sm text-[var(--liquid-ink)]">
            {notice}
            <button type="button" className="text-xs font-semibold text-[var(--liquid-muted)]" onClick={() => setNotice(null)}>
              Fechar
            </button>
          </p>
        )}
      </div>

      <GlassCard strong className="mb-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-[var(--liquid-ink)]">Seu progresso</span>
          <span className="text-sm tabular-nums text-[var(--liquid-muted)]">
            {data.completedCount} de {total} dias · {pct}%
          </span>
        </div>
        <DayDots total={total} done={data.completedDays} nextDay={data.nextDay} />

        {finished ? (
          <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-900">
            <p className="flex items-center gap-2 font-semibold">
              <Trophy className="size-5 text-emerald-600" /> Propósito cumprido! 🙌
            </p>
            <p className="mt-1 text-sm">
              Foram {total} {total === 1 ? "dia" : "dias"} de oração. Continue apresentando seus pedidos e esperando no Senhor.
            </p>
          </div>
        ) : active && next ? (
          <div className="rounded-2xl bg-[color-mix(in_srgb,var(--liquid-accent)_10%,transparent)] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "var(--liquid-accent)" }}>
              {data.canCompleteToday ? "Hoje" : "Amanhã"} · Dia {next.day} de {total}
            </p>
            <p className="mt-1 text-lg font-semibold text-[var(--liquid-ink)]">{next.title}</p>
            {data.canCompleteToday ? (
              <Button variant="glass-primary" className="mt-3 h-11 rounded-full px-5" style={{ backgroundColor: "var(--liquid-accent)" }} onClick={() => setReading(next)}>
                <Play className="size-4" /> Orar o dia {next.day}
              </Button>
            ) : (
              <p className="mt-2 flex items-center gap-2 text-sm text-[var(--liquid-muted)]">
                <Check className="size-4 text-emerald-600" /> Você já orou hoje. O próximo dia libera amanhã.
              </p>
            )}
          </div>
        ) : null}
      </GlassCard>

      {data.journalEntry && (
        <Link href="/reader/area/prayer-journal" className="mb-4 block">
          <GlassCard strong className="flex items-center gap-3">
            <Heart className="size-5 shrink-0" style={{ color: "var(--liquid-accent)" }} />
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-[var(--liquid-muted)]">Pedido do caderno</span>
              <span className="block truncate font-semibold text-[var(--liquid-ink)]">{data.journalEntry.title}</span>
            </span>
            {data.journalEntry.answered ? <Sparkles className="size-5 text-emerald-600" /> : <ChevronRight className="size-5 text-[var(--liquid-muted)]" />}
          </GlassCard>
        </Link>
      )}

      {active && (
        <GlassCard strong className="mb-6 space-y-3">
          <div className="flex items-center gap-3">
            <AlarmClock className="size-5 shrink-0" style={{ color: "var(--liquid-accent)" }} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[var(--liquid-ink)]">Lembrete diário</p>
              <p className="text-xs text-[var(--liquid-muted)]">O aviso chega no app do celular, no horário escolhido.</p>
            </div>
            <Switch
              checked={!!data.reminderTime}
              disabled={busy === "reminder"}
              onCheckedChange={(on) => saveReminder(on ? "07:00" : null)}
              aria-label="Lembrete diário"
            />
          </div>
          {data.reminderTime && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-[var(--liquid-ink)]">Horário</span>
              <Input
                type="time"
                defaultValue={data.reminderTime}
                key={data.reminderTime}
                disabled={busy === "reminder"}
                onBlur={(event) => event.target.value && event.target.value !== data.reminderTime && saveReminder(event.target.value)}
                className="h-10 w-32"
                aria-label="Horário do lembrete"
              />
            </div>
          )}
        </GlassCard>
      )}

      <h2 className="mb-3 text-lg font-semibold text-[var(--liquid-ink)]">Dias</h2>
      <ol className="space-y-2">
        {data.days.map((day) => {
          const Icon = STATE_ICON[day.state];
          return (
            <li key={day.day}>
              <button
                type="button"
                onClick={() => open(day)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors",
                  day.state === "available" ? "bg-[color-mix(in_srgb,var(--liquid-accent)_12%,transparent)]" : "glass-surface hover:bg-white/60",
                )}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-black/5 text-sm font-bold text-[var(--liquid-ink)]">{day.day}</span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block font-medium", day.state === "locked" ? "text-[var(--liquid-muted)]" : "text-[var(--liquid-ink)]")}>{day.title}</span>
                  <span className="block text-xs text-[var(--liquid-muted)]">
                    {day.state === "done" && day.completedOn
                      ? `Concluído em ${formatDay(day.completedOn)}`
                      : day.state === "available"
                        ? "Liberado para hoje"
                        : day.state === "waiting"
                          ? "Libera amanhã"
                          : day.verseReference ?? "Bloqueado"}
                  </span>
                </span>
                <span
                  className={cn("flex size-8 items-center justify-center rounded-full", day.state === "done" ? "bg-emerald-500 text-white" : "text-[var(--liquid-muted)]")}
                  style={day.state === "available" ? { color: "var(--liquid-accent)" } : undefined}
                >
                  <Icon className="size-4" strokeWidth={day.state === "done" ? 3 : 2} />
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {reading && (
        <DayDialog
          day={reading}
          total={total}
          purposeTitle={data.purpose.title}
          entryTitle={data.journalEntry?.title ?? null}
          finished={finished}
          busy={busy === "complete"}
          error={error}
          onComplete={() => complete(reading)}
          onClose={() => setReading(null)}
        />
      )}
    </>
  );
}

function DayDialog({
  day,
  total,
  purposeTitle,
  entryTitle,
  finished,
  busy,
  error,
  onComplete,
  onClose,
}: {
  day: PurposeDay;
  total: number;
  purposeTitle: string;
  entryTitle: string | null;
  finished: boolean;
  busy: boolean;
  error: string | null;
  onComplete: () => void;
  onClose: () => void;
}) {
  const isLast = day.day === total;
  return (
    <Dialog open onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <p className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "var(--liquid-accent)" }}>
            Dia {day.day} de {total} · {purposeTitle}
          </p>
          <DialogTitle className="text-2xl">{day.title}</DialogTitle>
          {entryTitle && (
            <DialogDescription className="flex items-center gap-1.5">
              <Heart className="size-3.5 shrink-0" style={{ color: "var(--liquid-accent)" }} /> Orando por “{entryTitle}”
            </DialogDescription>
          )}
        </DialogHeader>

        {(day.verseText || day.verseReference) && (
          <blockquote className="rounded-2xl bg-[color-mix(in_srgb,var(--liquid-accent)_10%,transparent)] p-4">
            {day.verseText && <p className="font-serif text-lg italic leading-relaxed text-[var(--liquid-ink)]">“{day.verseText}”</p>}
            {day.verseReference && (
              <cite className="mt-2 block text-sm font-semibold not-italic" style={{ color: "var(--liquid-accent)" }}>
                {day.verseReference}
              </cite>
            )}
          </blockquote>
        )}

        <p className="whitespace-pre-line text-[17px] leading-relaxed text-[var(--liquid-ink)]">{day.content}</p>

        {day.prayer && (
          <div className="space-y-2">
            <p className="flex items-center gap-2 font-semibold text-[var(--liquid-ink)]">
              <Hand className="size-4" style={{ color: "var(--liquid-accent)" }} /> Ore comigo
            </p>
            <p className="whitespace-pre-line text-[17px] italic leading-relaxed text-[var(--liquid-ink)]">{day.prayer}</p>
          </div>
        )}

        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        {day.state === "available" ? (
          <Button variant="glass-primary" disabled={busy} className="h-12 rounded-full" style={{ backgroundColor: "var(--liquid-accent)" }} onClick={onComplete}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
            {isLast ? "Concluir o propósito" : `Concluir dia ${day.day}`}
          </Button>
        ) : day.state === "done" ? (
          <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">
            <p className="flex items-center gap-2 font-semibold">
              <Check className="size-4 text-emerald-600" strokeWidth={3} /> {day.completedOn ? `Concluído em ${formatDay(day.completedOn)}` : "Concluído"}
            </p>
            <p className="mt-1">{finished ? "Você completou todos os dias deste propósito. Glória a Deus! 🙌" : "Continue firme: um dia de cada vez."}</p>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
