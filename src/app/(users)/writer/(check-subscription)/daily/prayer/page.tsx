import { apiGet } from "@/lib/api/server";
import Link from "next/link";
import { WriterShell } from "@/components/ui/writer-shell";
import { PageHeader } from "@/components/ui/page-header";
import { GlassCard } from "@/components/ui/glass-card";
import { CreateButton } from "@/components/ui/create-button";
import { Button } from "@/components/ui/button";
import { DevotionalWindowBadge } from "@/components/writer/DevotionalWindowBadge";
import { byDayThenStart, dayInBrazil } from "@/lib/devotional-window";

interface WriterPrayer {
    id: string;
    title: string;
    content: string;
    createdAt: string;
    startMinute: number | null;
    endMinute: number | null;
}

export default async function PrayerPage() {
    // Um dia pode ter mais de um item, cada um na sua faixa de horário: lista os de hoje em ordem de horário.
    const all = await apiGet<WriterPrayer[]>("/writer/daily/prayer");
    const today = dayInBrazil();
    const items = all.filter((item) => dayInBrazil(item.createdAt) === today).sort(byDayThenStart);

    return (
        <WriterShell maxWidth="xl">
            <PageHeader
                title="Oração do Dia"
                actions={<CreateButton href="/writer/daily/prayer/new" label="Nova" />}
            />

            {items.length > 0 ? (
                <div className="space-y-4">
                    {items.map((item) => (
                        <GlassCard key={item.id} strong className="text-center">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-xs font-semibold tracking-widest text-[var(--liquid-accent)]">
                                    PROPÓSITO 24H
                                </h2>
                                <DevotionalWindowBadge item={item} />
                            </div>
                            <span className="mb-2 block text-sm font-semibold text-[var(--liquid-muted)]">
                                {item.title}
                            </span>
                            <blockquote className="mb-6">
                                <p className="whitespace-pre-line text-2xl font-light italic text-[var(--liquid-ink)]">
                                    “{item.content}”
                                </p>
                            </blockquote>
                            <Button asChild variant="glass" className="rounded-full px-4">
                                <Link href={`/writer/daily/prayer/edit/${item.id}`}>Editar</Link>
                            </Button>
                        </GlassCard>
                    ))}
                </div>
            ) : (
                <GlassCard strong className="text-center">
                    <p className="mb-4 text-[var(--liquid-muted)]">Nenhuma oração criada hoje.</p>
                    <CreateButton href="/writer/daily/prayer/new" label="Criar Nova Oração" />
                </GlassCard>
            )}
        </WriterShell>
    );
}
