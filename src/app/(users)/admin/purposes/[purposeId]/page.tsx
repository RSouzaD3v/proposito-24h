// app/admin/purposes/[purposeId]/page.tsx
import { notFound } from "next/navigation";
import { BellRing, BookHeart, CalendarDays, Flame, Trophy, Users2 } from "lucide-react";
import { apiGetOrNull } from "@/lib/api/server";
import { GlassCard } from "@/components/ui/glass-card";
import { BackButton } from "@/components/ui/back-button";
import { cn } from "@/lib/utils";
import { requireAdmin } from "../../_lib/auth";
import { formatDate, INT, PCT } from "../../_lib/format";
import { SectionTitle, StatTile } from "../../_components/StatTile";
import {
  DeleteDayButton,
  DeletePurposeButton,
  MoveDayButtons,
  PurposeActiveSwitch,
  type PurposeDay,
  PurposeDayDialog,
  PurposeFormDialog,
} from "../_components/PurposeControls";

export const dynamic = "force-dynamic";

type Purpose = {
  id: string;
  title: string;
  summary: string | null;
  description: string | null;
  coverUrl: string | null;
  active: boolean;
  sortOrder: number;
  createdAt: string;
  days: PurposeDay[];
  stats: { participants: number; active: number; completed: number; abandoned: number; linkedToJournal: number; withReminder: number };
};

export default async function AdminPurposeDetailPage({ params }: { params: Promise<{ purposeId: string }> }) {
  await requireAdmin();
  const purpose = await apiGetOrNull<Purpose>(`/admin/prayer-purposes/${(await params).purposeId}`);
  if (!purpose) notFound();

  const { stats, days } = purpose;
  const settings = {
    id: purpose.id,
    title: purpose.title,
    summary: purpose.summary ?? "",
    description: purpose.description ?? "",
    coverUrl: purpose.coverUrl ?? "",
    active: purpose.active,
    sortOrder: purpose.sortOrder,
  };

  return (
    <section className="space-y-6">
      <BackButton href="/admin/purposes" label="Propósitos" />

      <header className="flex flex-col gap-4 animate-glass-in sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          {purpose.coverUrl && (
             
            <img src={purpose.coverUrl} alt="" className="hidden size-16 shrink-0 rounded-2xl object-cover shadow-sm sm:block" />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--liquid-ink)] md:text-3xl">{purpose.title}</h1>
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", purpose.active ? "bg-emerald-100/80 text-emerald-800" : "bg-slate-200/80 text-slate-700")}>
                {purpose.active ? (days.length ? "Ativo no app" : "Ativo, sem dias") : "Inativo"}
              </span>
            </div>
            <p className="text-sm text-[var(--liquid-muted)]">
              {INT.format(days.length)} {days.length === 1 ? "dia" : "dias"} · criado em {formatDate(purpose.createdAt)}
            </p>
            {purpose.summary && <p className="mt-1 max-w-2xl text-sm text-[var(--liquid-ink)]">{purpose.summary}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-2 text-sm text-[var(--liquid-muted)]">
            <PurposeActiveSwitch id={purpose.id} title={purpose.title} active={purpose.active} /> Ativo
          </span>
          <PurposeFormDialog purpose={settings} dayCount={days.length} />
          <DeletePurposeButton id={purpose.id} title={purpose.title} participants={stats.participants} />
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Participantes" value={INT.format(stats.participants)} icon={Users2} tone="blue" hint={`${INT.format(stats.abandoned)} desistiram`} />
        <StatTile label="Orando agora" value={INT.format(stats.active)} icon={Flame} tone="orange" hint={`${INT.format(stats.withReminder)} com lembrete`} />
        <StatTile
          label="Concluíram"
          value={INT.format(stats.completed)}
          icon={Trophy}
          tone="green"
          hint={stats.participants ? `${PCT.format(stats.completed / stats.participants)} de quem começou` : undefined}
        />
        <StatTile
          label="Ligados ao caderno"
          value={INT.format(stats.linkedToJournal)}
          icon={BookHeart}
          tone="violet"
          hint={stats.participants ? `${PCT.format(stats.linkedToJournal / stats.participants)} oram por um pedido` : "propósito + pedido de oração"}
        />
      </div>

      <GlassCard strong>
        <SectionTitle
          title={`Dias · ${days.length}`}
          description="Cada dia libera depois do anterior, um por dia do calendário"
          action={<PurposeDayDialog purposeId={purpose.id} number={days.length + 1} />}
        />

        {days.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <CalendarDays className="size-8 text-[var(--liquid-muted)]" aria-hidden />
            <p className="text-sm text-[var(--liquid-muted)]">Nenhum dia ainda. Adicione o dia 1 para o propósito aparecer no app.</p>
          </div>
        ) : (
          <ol className="grid gap-3">
            {days.map((day, index) => {
              const reached = stats.participants ? day.completions / stats.participants : 0;
              return (
                <li key={day.id} className="rounded-2xl border border-white/70 bg-white/55 p-4">
                  <div className="flex items-start gap-3">
                    <MoveDayButtons purposeId={purpose.id} dayId={day.id} first={index === 0} last={index === days.length - 1} />
                    <span className="flex size-9 shrink-0 flex-col items-center justify-center rounded-lg bg-[var(--admin-sunken)] leading-none text-[var(--liquid-ink)]">
                      <span className="text-[9px] font-medium uppercase tracking-wide text-[var(--liquid-muted)]">dia</span>
                      <span className="text-sm font-bold">{day.day}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[var(--liquid-ink)]">{day.title}</p>
                      {day.verseReference && <p className="text-xs font-semibold text-[#a0582a]">{day.verseReference}</p>}
                      <p className="mt-1 line-clamp-2 text-sm text-[var(--liquid-muted)]">{day.content}</p>
                      {stats.participants > 0 && (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-black/[0.06]" aria-hidden>
                            <div className="h-full rounded-full bg-[var(--liquid-accent)]" style={{ width: `${reached * 100}%` }} />
                          </div>
                          <span className="text-xs tabular-nums text-[var(--liquid-muted)]">
                            {INT.format(day.completions)} {day.completions === 1 ? "concluiu" : "concluíram"} · {PCT.format(reached)}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center">
                      {!day.prayer && <span className="mr-1 hidden rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 sm:inline">sem oração</span>}
                      <PurposeDayDialog purposeId={purpose.id} number={day.day} day={day} />
                      <DeleteDayButton purposeId={purpose.id} dayId={day.id} number={day.day} participants={stats.active} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </GlassCard>

      {purpose.description && (
        <GlassCard strong>
          <SectionTitle title="Apresentação" description="Texto que o leitor vê antes de começar" />
          <p className="whitespace-pre-line text-sm text-[var(--liquid-ink)]">{purpose.description}</p>
        </GlassCard>
      )}

      {stats.withReminder > 0 && (
        <p className="flex items-center gap-2 text-xs text-[var(--liquid-muted)]">
          <BellRing className="size-3.5" aria-hidden /> O lembrete é agendado no aparelho de cada leitor, no horário que ele escolheu.
        </p>
      )}
    </section>
  );
}
