// app/admin/writers/page.tsx
import Link from "next/link";
import { CircleDollarSign, Search, ShoppingBag, UserCheck, Users2 } from "lucide-react";
import { apiGet } from "@/lib/api/server";
import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";
import { requireAdmin } from "../_lib/auth";
import { cents, INT } from "../_lib/format";
import { StatTile } from "../_components/StatTile";
import { WritersTable, type WriterRow } from "./_components/WritersTable";

type Tab = "all" | "removed";

type WritersResponse = {
  tab: Tab;
  page: number;
  pageSize: number;
  total: number;
  counts: { all: number; removed: number };
  rows: WriterRow[];
};

const TABS: { key: Tab; label: string }[] = [
  { key: "all", label: "Todos os escritores" },
  { key: "removed", label: "Removidos" },
];

export default async function AdminWritersPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string; q?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = (await searchParams) ?? {};
  const tab: Tab = params.tab === "removed" ? "removed" : "all";
  const q = params.q?.trim() ?? "";
  const page = Math.max(1, Number(params.page) || 1);

  const search = new URLSearchParams({ tab, page: String(page) });
  if (q) search.set("q", q);
  const data = await apiGet<WritersResponse>(`/admin/writers?${search.toString()}`);
  const rows = data.rows.map((row) => ({ ...row, revenue_cents: Number(row.revenue_cents) }));
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));

  const hrefWith = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const merged = { q: q || undefined, tab: tab === "all" ? undefined : tab, page: undefined, ...changes };
    for (const [key, value] of Object.entries(merged)) if (value) next.set(key, value);
    const query = next.toString();
    return query ? `?${query}` : "?";
  };

  const revenue = rows.reduce((sum, row) => sum + row.revenue_cents, 0);
  const sales = rows.reduce((sum, row) => sum + row.sales, 0);
  const subscribers = rows.reduce((sum, row) => sum + row.subscribers, 0);
  const selling = rows.filter((row) => row.sales > 0).length;

  return (
    <section className="space-y-6">
      <header className="animate-glass-in">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--liquid-ink)] md:text-3xl">Escritores</h1>
        <p className="text-sm text-[var(--liquid-muted)]">
          {tab === "removed"
            ? "Escritores excluídos pelo admin. Só o histórico de vendas fica guardado, anonimizado."
            : "Ordenados pela receita dos últimos 30 dias. Escritores removidos ficam na aba própria."}
        </p>
      </header>

      {tab === "all" && (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatTile
            label="Escritores"
            value={INT.format(data.counts.all)}
            icon={Users2}
            tone="slate"
            hint={`${INT.format(selling)} com vendas nesta página`}
          />
          <StatTile label="Receita líquida (30d)" value={cents(revenue)} icon={CircleDollarSign} tone="blue" hint="nesta página" />
          <StatTile label="Vendas (30d)" value={INT.format(sales)} icon={ShoppingBag} tone="green" hint="nesta página" />
          <StatTile label="Assinantes ativos" value={INT.format(subscribers)} icon={UserCheck} tone="violet" hint="nesta página" />
        </div>
      )}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Abas" className="-mx-1 flex gap-1 overflow-x-auto px-1">
          {TABS.map(({ key, label }) => (
            <Link
              key={key}
              href={hrefWith({ tab: key === "all" ? undefined : key })}
              aria-current={tab === key ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-baseline gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                tab === key
                  ? "bg-[var(--liquid-ink)] text-white"
                  : "text-[var(--liquid-muted)] hover:bg-[var(--admin-sunken)] hover:text-[var(--liquid-ink)]",
              )}
            >
              {label}
              <span className={cn("text-xs tabular-nums", tab === key ? "text-white/70" : "opacity-70")}>
                {INT.format(data.counts[key])}
              </span>
            </Link>
          ))}
        </nav>

        <form className="relative w-full lg:w-72" action="" method="get">
          {tab !== "all" && <input type="hidden" name="tab" value={tab} />}
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--liquid-muted)]" aria-hidden />
          <input
            name="q"
            defaultValue={q}
            placeholder="Nome ou endereço do escritor"
            aria-label="Buscar escritor"
            className="h-9 w-full rounded-md border border-[var(--admin-line)] bg-white pl-9 pr-3 text-sm outline-none transition-shadow placeholder:text-[var(--liquid-muted)] focus:border-[var(--liquid-accent)] focus:shadow-[0_0_0_3px_rgb(160_88_42_/_0.12)]"
          />
        </form>
      </div>

      <GlassCard strong padding="none" className="overflow-hidden">
        <WritersTable
          rows={rows}
          removed={tab === "removed"}
          emptyText={
            q
              ? `Nenhum escritor encontrado para “${q}”.`
              : tab === "removed"
                ? "Nenhum escritor foi removido."
                : "Nenhum escritor cadastrado."
          }
        />

        {pages > 1 && (
          <div className="flex items-center justify-between border-t border-[var(--admin-line)] px-5 py-3 text-[13px] text-[var(--liquid-muted)]">
            <span className="tabular-nums">
              {INT.format((page - 1) * data.pageSize + 1)}–{INT.format(Math.min(page * data.pageSize, data.total))} de {INT.format(data.total)}
            </span>
            <span className="flex gap-1">
              <PageLink href={hrefWith({ page: String(page - 1) })} disabled={page <= 1}>
                ← Anterior
              </PageLink>
              <PageLink href={hrefWith({ page: String(page + 1) })} disabled={page >= pages}>
                Próxima →
              </PageLink>
            </span>
          </div>
        )}
      </GlassCard>
    </section>
  );
}

function PageLink({ href, disabled, children }: { href: string; disabled: boolean; children: React.ReactNode }) {
  if (disabled) return <span className="rounded-md px-2.5 py-1 opacity-40">{children}</span>;
  return (
    <Link href={href} className="rounded-md border border-[var(--admin-line)] bg-white px-2.5 py-1 text-[var(--liquid-ink)] hover:bg-[var(--admin-sunken)]">
      {children}
    </Link>
  );
}
