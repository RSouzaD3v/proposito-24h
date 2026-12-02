import { apiGet } from "@/lib/api/server";
import Link from "next/link";
import { WriterShell } from "@/components/ui/writer-shell";
import { PageHeader } from "@/components/ui/page-header";
import { GlassCard } from "@/components/ui/glass-card";
import { CreateButton } from "@/components/ui/create-button";
import { Button } from "@/components/ui/button";
import { DevotionalWindowBadge } from "@/components/writer/DevotionalWindowBadge";
import { byDayThenStart, dayInBrazil } from "@/lib/devotional-window";

interface WriterVerse {
    id: string;
    reference: string;
    content: string;
    createdAt: string;
    startMinute: number | null;
    endMinute: number | null;
}

export default async function VersePage() {
    // Um dia pode ter mais de um item, cada um na sua faixa de horário: lista os de hoje em ordem de horário.
    const all = await apiGet<WriterVerse[]>("/writer/daily/verse");
    const today = dayInBrazil();
    const items = all.filter((item) => dayInBrazil(item.createdAt) === today).sort(byDayThenStart);

    return (
        <WriterShell maxWidth="xl">
            <PageHeader
                title="Versículo do Dia"
                actions={<CreateButton href="/writer/daily/verse/new" label="Novo" />}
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
                            <blockquote className="mb-2">
                                <p className="text-2xl font-light italic text-[var(--liquid-ink)]">
                                    “{item.content}”
                                </p>
                            </blockquote>
                            <span className="mb-6 block text-sm font-semibold text-[var(--liquid-muted)]">
                                {item.reference}
                            </span>
                            <Button asChild variant="glass" className="rounded-full px-4">
                                <Link href={`/writer/daily/verse/edit/${item.id}`}>Editar</Link>
                            </Button>
                        </GlassCard>
                    ))}
                </div>
            ) : (
                <GlassCard strong className="text-center">
                    <p className="mb-4 text-[var(--liquid-muted)]">Nenhuma passagem criada hoje.</p>
                    <CreateButton href="/writer/daily/verse/new" label="Criar Nova Passagem" />
                </GlassCard>
            )}
        </WriterShell>
    );
}
