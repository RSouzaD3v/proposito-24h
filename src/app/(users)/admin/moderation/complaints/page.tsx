import { MessageSquareWarning } from "lucide-react";
import { apiGet } from "@/lib/api/server";
import { GlassCard } from "@/components/ui/glass-card";
import { requireAdmin } from "../../_lib/auth";
import { INT } from "../../_lib/format";
import { PageHeader } from "../../_components/StatTile";
import { EmptyState, FilterTabs } from "../_components/bits";
import { ComplaintCard } from "../_components/Cards";
import type { ComplaintItem, ComplaintStatus } from "../_lib/moderation";

export const metadata = { title: "Reclamações · Admin" };

type Tab = ComplaintStatus | "all";

const TABS: { key: Tab; label: string }[] = [
  { key: "OPEN", label: "Abertas" },
  { key: "RESOLVED", label: "Resolvidas" },
  { key: "DISMISSED", label: "Descartadas" },
  { key: "all", label: "Todas" },
];

const EMPTY: Record<Tab, { title: string; text: string }> = {
  OPEN: { title: "Fila vazia", text: "Nenhuma reclamação esperando resposta." },
  RESOLVED: { title: "Nenhuma reclamação resolvida", text: "As reclamações resolvidas pela equipe aparecem aqui." },
  DISMISSED: { title: "Nenhuma reclamação descartada", text: "As que não procedem, depois de descartadas, aparecem aqui." },
  all: { title: "Nenhuma reclamação ainda", text: "Leitores podem reclamar do escritor pelo app ou pela web." },
};

/** A API devolve até 300 itens por consulta. */
const LIMIT = 300;

export default async function ComplaintsPage({ searchParams }: { searchParams?: Promise<{ status?: string }> }) {
  await requireAdmin();
  const params = (await searchParams) ?? {};
  const tab = (TABS.find(({ key }) => key === params.status)?.key ?? "OPEN") as Tab;

  const [all, current] = await Promise.all([
    apiGet<ComplaintItem[]>("/admin/moderation/complaints"),
    tab === "all" ? Promise.resolve(null) : apiGet<ComplaintItem[]>(`/admin/moderation/complaints?status=${tab}`),
  ]);
  const items = current ?? all;
  const countOf = (key: Tab) => (key === "all" ? all.length : all.filter((item) => item.status === key).length);
  const open = countOf("OPEN");

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Moderação"
        title="Reclamações"
        description={
          open
            ? `${INT.format(open)} ${open === 1 ? "reclamação espera" : "reclamações esperam"} resposta da equipe. Resolva ou descarte com uma nota interna.`
            : "Nenhuma reclamação em aberto. Resolva ou descarte novas reclamações com uma nota interna."
        }
      />

      <FilterTabs
        label="Status da reclamação"
        items={TABS.map((item) => ({ ...item, count: countOf(item.key) }))}
        current={tab}
        hrefFor={(key) => (key === "OPEN" ? "/admin/moderation/complaints" : `/admin/moderation/complaints?status=${key}`)}
      />

      <GlassCard padding="none" className="overflow-hidden">
        {items.length === 0 ? (
          <EmptyState icon={MessageSquareWarning} title={EMPTY[tab].title}>
            {EMPTY[tab].text}
          </EmptyState>
        ) : (
          <ul className="divide-y divide-[var(--admin-line-soft)]">
            {items.map((complaint) => (
              <ComplaintCard key={complaint.id} complaint={complaint} showWriter />
            ))}
          </ul>
        )}
      </GlassCard>
      {items.length >= LIMIT && <p className="text-xs text-[var(--liquid-muted)]">Mostrando as {INT.format(LIMIT)} mais recentes.</p>}
    </section>
  );
}
