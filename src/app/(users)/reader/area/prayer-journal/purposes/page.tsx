import { Flame, Heart } from "lucide-react";
import { apiGet, apiGetOrNull } from "@/lib/api/server";
import { GlassCard } from "@/components/ui/glass-card";
import { PageHeader } from "@/components/ui/page-header";
import type { PrayerJournalData } from "../_components/PrayerJournal";
import { CatalogCard, EnrollmentCard } from "./_components/PurposeUi";
import { PURPOSES_HREF, type PurposeOverview } from "./_lib/purposes";

export const dynamic = "force-dynamic";

/** Propósitos de oração: os do leitor e o catálogo do admin. Com ?entryId, o escolhido já começa ligado ao pedido. */
export default async function PurposesPage({ searchParams }: { searchParams?: Promise<{ entryId?: string }> }) {
  const entryId = (await searchParams)?.entryId;
  const [overview, journal] = await Promise.all([
    apiGet<PurposeOverview>("/reader/prayer-purposes"),
    entryId ? apiGetOrNull<PrayerJournalData>("/reader/prayer-journal") : Promise.resolve(null),
  ]);
  const entry = entryId ? journal?.items.find((item) => item.id === entryId && !item.answeredOn) : undefined;
  const running = overview.mine.filter((item) => item.status === "ACTIVE");
  const finished = overview.mine.filter((item) => item.status === "COMPLETED");
  const runningIds = new Set(running.map((item) => item.purpose.id));
  const hrefOf = (id: string) => `${PURPOSES_HREF}/${id}${entry ? `?entryId=${entry.id}` : ""}`;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-20 md:pt-10">
      <PageHeader
        title="Propósitos de oração"
        description="Dias de oração guiada, um passo por dia. Ligue a um pedido do seu caderno."
        backHref="/reader/area/prayer-journal"
        backLabel="Caderno"
      />

      {entry && (
        <GlassCard strong className="mb-6 flex items-center gap-3">
          <Heart className="size-5 shrink-0" style={{ color: "var(--liquid-accent)" }} />
          <p className="text-sm text-[var(--liquid-ink)]">
            Escolha um propósito para orar por <strong>“{entry.title}”</strong>.
          </p>
        </GlassCard>
      )}

      {running.length > 0 && !entry && (
        <section className="mb-8 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--liquid-muted)]">Em andamento</h2>
          {running.map((item) => (
            <EnrollmentCard key={item.id} enrollment={item} />
          ))}
        </section>
      )}

      <section className="mb-8 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--liquid-muted)]">Escolha um propósito</h2>
        {overview.purposes.length ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {overview.purposes.map((purpose) => (
              <CatalogCard key={purpose.id} purpose={purpose} href={hrefOf(purpose.id)} running={runningIds.has(purpose.id)} />
            ))}
          </div>
        ) : (
          <GlassCard strong className="flex flex-col items-center gap-2 py-12 text-center">
            <Flame className="size-8 text-[var(--liquid-muted)]" aria-hidden />
            <p className="font-semibold text-[var(--liquid-ink)]">Em breve</p>
            <p className="text-sm text-[var(--liquid-muted)]">Novos propósitos de oração vão aparecer aqui.</p>
          </GlassCard>
        )}
      </section>

      {finished.length > 0 && !entry && (
        <section className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--liquid-muted)]">Concluídos</h2>
          {finished.map((item) => (
            <EnrollmentCard key={item.id} enrollment={item} />
          ))}
        </section>
      )}
    </div>
  );
}
