import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Play } from "lucide-react";
import { apiGet, apiGetOrNull } from "@/lib/api/server";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { PageHeader } from "@/components/ui/page-header";
import type { PrayerJournalData } from "../../_components/PrayerJournal";
import { Tag } from "../_components/PurposeUi";
import { StartPurposeDialog } from "../_components/StartPurposeDialog";
import { daysLabel, journeyHref, PURPOSES_HREF, type PurposeDetail } from "../_lib/purposes";

export const dynamic = "force-dynamic";

export default async function PurposePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams?: Promise<{ entryId?: string }> }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [purpose, journal] = await Promise.all([
    apiGetOrNull<PurposeDetail>(`/reader/prayer-purposes/${id}`),
    apiGet<PrayerJournalData>("/reader/prayer-journal"),
  ]);
  if (!purpose) notFound();
  const openEntries = journal.items.filter((item) => !item.answeredOn).map(({ id: entryId, title, daysPraying }) => ({ id: entryId, title, daysPraying }));

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-20 md:pt-10">
      <PageHeader title={purpose.title} description={purpose.summary ?? undefined} backHref={PURPOSES_HREF} backLabel="Propósitos" />

      {purpose.coverUrl && (
         
        <img src={purpose.coverUrl} alt="" className="mb-6 aspect-[16/9] w-full rounded-3xl object-cover" />
      )}

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Tag><CalendarDays className="size-3.5" /> Propósito de {daysLabel(purpose.totalDays)}</Tag>
        {purpose.activeEnrollmentId ? (
          <Button asChild variant="glass-primary" className="h-11 rounded-full px-5" style={{ backgroundColor: "var(--liquid-accent)" }}>
            <Link href={journeyHref(purpose.activeEnrollmentId)}>
              <Play className="size-4" /> Continuar propósito
            </Link>
          </Button>
        ) : (
          <StartPurposeDialog purposeId={purpose.id} purposeTitle={purpose.title} totalDays={purpose.totalDays} entries={openEntries} initialEntryId={query?.entryId} />
        )}
      </div>

      {purpose.description && <p className="mb-6 whitespace-pre-line text-[17px] leading-relaxed text-[var(--liquid-ink)]">{purpose.description}</p>}

      <GlassCard strong className="mb-6 space-y-1">
        <p className="font-semibold text-[var(--liquid-ink)]">Como funciona</p>
        <p className="text-sm text-[var(--liquid-muted)]">
          Um dia por vez: leia, ore e marque como concluído. O dia seguinte libera no outro dia. Você pode ligar o propósito a um pedido do seu caderno e, no app do celular, receber um lembrete no horário que escolher.
        </p>
      </GlassCard>

      <h2 className="mb-3 text-lg font-semibold text-[var(--liquid-ink)]">Os dias</h2>
      <ol className="space-y-2">
        {purpose.days.map((day) => (
          <li key={day.day} className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-black/5 text-sm font-bold text-[var(--liquid-ink)]">{day.day}</span>
            <span className="min-w-0">
              <span className="block font-medium text-[var(--liquid-ink)]">{day.title}</span>
              {day.verseReference && <span className="block text-xs text-[var(--liquid-muted)]">{day.verseReference}</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
