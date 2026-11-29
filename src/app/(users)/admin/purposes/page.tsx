// app/admin/purposes/page.tsx
import Link from "next/link";
import { AlertTriangle, CalendarCheck, ChevronRight, Flame, HandHeart, Trophy } from "lucide-react";
import { apiGet } from "@/lib/api/server";
import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";
import { requireAdmin } from "../_lib/auth";
import { INT, PCT } from "../_lib/format";
import { StatTile } from "../_components/StatTile";
import { PurposeActiveSwitch, PurposeFormDialog } from "./_components/PurposeControls";

export const dynamic = "force-dynamic";

type Purpose = {
  id: string;
  title: string;
  summary: string | null;
  coverUrl: string | null;
  active: boolean;
  sortOrder: number;
  totalDays: number;
  stats: { active: number; completed: number; abandoned: number };
};

export default async function AdminPurposesPage({ searchParams }: { searchParams?: Promise<{ novo?: string }> }) {
  await requireAdmin();
  const openCreate = (await searchParams)?.novo === "1";
  const purposes = await apiGet<Purpose[]>("/admin/prayer-purposes");

  const visible = purposes.filter((purpose) => purpose.active && purpose.totalDays > 0).length;
  const running = purposes.reduce((sum, purpose) => sum + purpose.stats.active, 0);
  const completed = purposes.reduce((sum, purpose) => sum + purpose.stats.completed, 0);
  const started = purposes.reduce((sum, purpose) => sum + purpose.stats.active + purpose.stats.completed + purpose.stats.abandoned, 0);

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 animate-glass-in sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--liquid-ink)] md:text-3xl">Propósitos de oração</h1>
          <p className="text-sm text-[var(--liquid-muted)]">
            Jornadas de oração em dias, para todos os leitores. No app, o leitor pode ligar o propósito a um pedido do caderno e ativar um lembrete.
          </p>
        </div>
        <PurposeFormDialog defaultOpen={openCreate} />
      </header>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Propósitos" value={INT.format(purposes.length)} icon={HandHeart} tone="violet" hint={`${INT.format(visible)} visíveis no app`} />
        <StatTile label="Em andamento" value={INT.format(running)} icon={Flame} tone="orange" hint="leitores orando agora" />
        <StatTile label="Concluídos" value={INT.format(completed)} icon={Trophy} tone="green" />
        <StatTile label="Taxa de conclusão" value={PCT.format(started ? completed / started : 0)} icon={CalendarCheck} tone="blue" hint="de quem começou" />
      </div>

      {purposes.length === 0 ? (
        <GlassCard strong className="flex flex-col items-center gap-3 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[var(--admin-sunken)] text-[var(--liquid-ink)]">
            <HandHeart className="size-6" aria-hidden />
          </span>
          <p className="font-medium text-[var(--liquid-ink)]">Nenhum propósito criado ainda</p>
          <p className="max-w-sm text-sm text-[var(--liquid-muted)]">Crie o primeiro (ex.: “7 dias pela família”) e escreva a reflexão e a oração de cada dia.</p>
          <PurposeFormDialog />
        </GlassCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {purposes.map((purpose, index) => {
            const total = purpose.stats.active + purpose.stats.completed + purpose.stats.abandoned;
            return (
              <GlassCard key={purpose.id} strong padding="none" className="flex flex-col overflow-hidden" style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
                <Link href={`/admin/purposes/${purpose.id}`} className="group flex flex-1 flex-col transition-colors hover:bg-white/40">
                  <div className={cn("relative h-28 overflow-hidden bg-[#e9e2d5]", !purpose.active && "grayscale")}>
                    {purpose.coverUrl && (
                       
                      <img src={purpose.coverUrl} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" aria-hidden />
                    <span className="absolute bottom-3 left-4 text-xs font-medium text-white">
                      {INT.format(purpose.totalDays)} {purpose.totalDays === 1 ? "dia" : "dias"}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="line-clamp-2 font-semibold text-[var(--liquid-ink)]">{purpose.title}</span>
                      <ChevronRight className="mt-0.5 size-4 shrink-0 text-[var(--liquid-muted)] transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </div>
                    {purpose.summary && <p className="line-clamp-2 text-sm text-[var(--liquid-muted)]">{purpose.summary}</p>}

                    <dl className="mt-auto grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-white/55 px-3 py-2">
                        <dt className="text-[11px] text-[var(--liquid-muted)]">Participantes</dt>
                        <dd className="font-bold tabular-nums text-[var(--liquid-ink)]">
                          {INT.format(total)}
                          <span className="ml-1 text-xs font-normal text-[var(--liquid-muted)]">· {INT.format(purpose.stats.active)} orando</span>
                        </dd>
                      </div>
                      <div className="rounded-xl bg-white/55 px-3 py-2">
                        <dt className="text-[11px] text-[var(--liquid-muted)]">Concluíram</dt>
                        <dd className="font-bold tabular-nums text-[var(--liquid-ink)]">{total ? PCT.format(purpose.stats.completed / total) : "—"}</dd>
                      </div>
                    </dl>

                    {purpose.active && purpose.totalDays === 0 && (
                      <p className="flex items-center gap-1.5 rounded-lg bg-amber-50/80 px-2.5 py-1.5 text-xs font-medium text-amber-800">
                        <AlertTriangle className="size-3.5 shrink-0" aria-hidden /> Sem dias: ainda não aparece no app
                      </p>
                    )}
                  </div>
                </Link>

                <div className="flex items-center justify-between gap-3 border-t border-white/60 px-5 py-3">
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", purpose.active ? "bg-emerald-100/80 text-emerald-800" : "bg-slate-200/80 text-slate-700")}>
                    {purpose.active ? "Ativo no app" : "Inativo"}
                  </span>
                  <PurposeActiveSwitch id={purpose.id} title={purpose.title} active={purpose.active} />
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </section>
  );
}
