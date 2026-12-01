import Link from "next/link";
import { AlertTriangle, FileWarning, MessageSquareWarning, MoonStar, X } from "lucide-react";
import { apiGet } from "@/lib/api/server";
import { GlassCard } from "@/components/ui/glass-card";
import { requireAdmin } from "../_lib/auth";
import { INT } from "../_lib/format";
import { PageHeader, StatTile } from "../_components/StatTile";
import { FilterTabs } from "./_components/bits";
import { ModerationWritersTable } from "./_components/ModerationWritersTable";
import type { ModerationWriter, ModerationWritersResponse, WriterStatus } from "./_lib/moderation";

export const metadata = { title: "Saúde dos escritores · Admin" };

type StatusTab = "all" | WriterStatus;
type Signal = "attention" | "inactive" | "reputation" | "nodoc";

const STATUS_TABS: { key: StatusTab; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "ACTIVE", label: "Ativos" },
  { key: "SUSPENDED", label: "Suspensos" },
  { key: "BANNED", label: "Banidos" },
  { key: "DELETED", label: "Excluídos" },
];

const SIGNALS: Record<Signal, { label: string; test: (writer: ModerationWriter) => boolean }> = {
  attention: { label: "Precisam de atenção", test: (w) => w.flags.length > 0 },
  inactive: { label: "Inativos ou sem conteúdo", test: (w) => w.flags.includes("INACTIVE") || w.flags.includes("NO_CONTENT") },
  reputation: { label: "Má reputação", test: (w) => w.flags.includes("LOW_RATING") || w.flags.includes("COMPLAINTS") },
  nodoc: { label: "Sem CPF/CNPJ", test: (w) => w.flags.includes("NO_DOCUMENT") },
};

export default async function ModerationWritersPage({
  searchParams,
}: {
  searchParams?: Promise<{ status?: string; signal?: string }>;
}) {
  await requireAdmin();
  const params = (await searchParams) ?? {};
  const status = (STATUS_TABS.find(({ key }) => key === params.status)?.key ?? "all") as StatusTab;
  const signal = (params.signal && params.signal in SIGNALS ? params.signal : null) as Signal | null;

  // A lista sem filtro (todos menos excluídos) alimenta os indicadores e as contagens das abas.
  const [base, deleted] = await Promise.all([
    apiGet<ModerationWritersResponse>("/admin/moderation/writers"),
    status === "DELETED" ? apiGet<ModerationWritersResponse>("/admin/moderation/writers?status=DELETED") : Promise.resolve(null),
  ]);

  const countOf = (key: StatusTab) =>
    key === "all" ? base.summary.total : key === "DELETED" ? deleted?.items.length : base.items.filter((w) => w.status === key).length;

  let rows = status === "DELETED" ? deleted?.items ?? [] : status === "all" ? base.items : base.items.filter((w) => w.status === status);
  if (signal) rows = rows.filter(SIGNALS[signal].test);

  const hrefWith = (changes: { status?: StatusTab; signal?: Signal | null }) => {
    const next = new URLSearchParams();
    const nextStatus = "status" in changes ? changes.status : status;
    const nextSignal = "signal" in changes ? changes.signal : signal;
    if (nextStatus && nextStatus !== "all") next.set("status", nextStatus);
    if (nextSignal) next.set("signal", nextSignal);
    const query = next.toString();
    return query ? `/admin/moderation?${query}` : "/admin/moderation";
  };
  const { summary } = base;

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Moderação"
        title="Saúde dos escritores"
        description="Quem está parado, quem nunca publicou e quem acumula notas baixas ou reclamações. Os que pedem atenção aparecem primeiro."
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile
          label="Precisam de atenção"
          value={INT.format(summary.needsAttention)}
          icon={AlertTriangle}
          hint={`de ${INT.format(summary.total)} escritores`}
          href={hrefWith({ status: "all", signal: "attention" })}
        />
        <StatTile
          label="Inativos ou sem conteúdo"
          value={INT.format(summary.inactive)}
          icon={MoonStar}
          hint="30 dias ou mais sem publicar"
          href={hrefWith({ status: "all", signal: "inactive" })}
        />
        <StatTile
          label="Má reputação"
          value={INT.format(summary.lowReputation)}
          icon={MessageSquareWarning}
          hint="nota < 3 ou 3+ reclamações"
          href={hrefWith({ status: "all", signal: "reputation" })}
        />
        <StatTile
          label="Sem documento"
          value={INT.format(summary.withoutDocument)}
          icon={FileWarning}
          hint="sem CPF/CNPJ cadastrado"
          href={hrefWith({ status: "all", signal: "nodoc" })}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          label="Status do escritor"
          items={STATUS_TABS.map((tab) => ({ ...tab, count: countOf(tab.key) }))}
          current={status}
          hrefFor={(key) => hrefWith({ status: key })}
        />
        {signal && (
          <Link
            href={hrefWith({ signal: null })}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--admin-line)] bg-white px-3 py-1 text-[13px] font-medium text-[var(--liquid-ink)] hover:bg-[var(--admin-sunken)]"
          >
            {SIGNALS[signal].label}
            <X className="size-3.5 text-[var(--liquid-muted)]" aria-label="Limpar filtro" />
          </Link>
        )}
      </div>

      <GlassCard padding="none" className="overflow-hidden">
        <ModerationWritersTable
          rows={rows}
          emptyText={
            signal
              ? "Nenhum escritor com este sinal. Bom sinal!"
              : status === "all"
                ? "Nenhum escritor cadastrado ainda."
                : "Nenhum escritor neste status."
          }
        />
      </GlassCard>

      <p className="text-xs text-[var(--liquid-muted)]">
        Sinais só valem para escritores ativos: <strong>Nunca publicou</strong> (mais de 30 dias de cadastro sem conteúdo),{" "}
        <strong>Inativo</strong> (30+ dias sem publicar), <strong>Nota baixa</strong> (média abaixo de 3 com 3+ avaliações),{" "}
        <strong>Muitas reclamações</strong> (3+ em aberto) e <strong>Sem documento</strong> (sem CPF/CNPJ).
      </p>
    </section>
  );
}
