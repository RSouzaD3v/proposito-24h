import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { apiGet } from "@/lib/api/server";
import { GlassCard } from "@/components/ui/glass-card";
import { requireAdmin } from "../../_lib/auth";
import { formatDate, formatDateTime, INT } from "../../_lib/format";
import { PageHeader } from "../../_components/StatTile";
import { EmptyState, FilterTabs } from "../_components/bits";
import { RemoveBanButton } from "../_components/ModerationControls";
import { BAN_KIND, formatDocument, type BanEntry, type BanKind } from "../_lib/moderation";

export const metadata = { title: "Banimentos · Admin" };

type Tab = "all" | BanKind;

const TABS: { key: Tab; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "EMAIL", label: "E-mails" },
  { key: "CPF", label: "CPF" },
  { key: "CNPJ", label: "CNPJ" },
];

/** A API devolve os 500 mais recentes. */
const LIMIT = 500;

export default async function BansPage({ searchParams }: { searchParams?: Promise<{ kind?: string }> }) {
  await requireAdmin();
  const params = (await searchParams) ?? {};
  const tab = (TABS.find(({ key }) => key === params.kind)?.key ?? "all") as Tab;

  const bans = await apiGet<BanEntry[]>("/admin/moderation/bans");
  const rows = tab === "all" ? bans : bans.filter((ban) => ban.kind === tab);
  const countOf = (key: Tab) => (key === "all" ? bans.length : bans.filter((ban) => ban.kind === key).length);

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Moderação"
        title="Banimentos"
        description="E-mails, CPFs e CNPJs bloqueados. Quem está na lista não consegue criar conta de leitor nem de escritor."
      />

      <FilterTabs
        label="Tipo de bloqueio"
        items={TABS.map((item) => ({ ...item, count: countOf(item.key) }))}
        current={tab}
        hrefFor={(key) => (key === "all" ? "/admin/moderation/bans" : `/admin/moderation/bans?kind=${key}`)}
      />

      <GlassCard padding="none" className="overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="Lista de bloqueio vazia">
            Ao banir um escritor, o CPF/CNPJ e os e-mails dele entram aqui. Ao banir um leitor, o e-mail.
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-[13px]">
              <thead>
                <tr className="border-b border-[var(--admin-line)] bg-[#faf8f4] text-left text-xs text-[var(--liquid-muted)]">
                  <th className="px-5 py-2.5 font-medium">Bloqueado</th>
                  <th className="px-3 py-2.5 font-medium">Origem</th>
                  <th className="px-3 py-2.5 font-medium">Motivo</th>
                  <th className="px-3 py-2.5 font-medium">Desde</th>
                  <th className="px-5 py-2.5 text-right font-medium">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((ban) => {
                  const value = ban.kind === "EMAIL" ? ban.value : formatDocument(ban.value) ?? ban.value;
                  return (
                    <tr key={ban.id} className="border-b border-[var(--admin-line-soft)] last:border-0 hover:bg-[#faf8f4]">
                      <td className="max-w-[300px] px-5 py-2.5">
                        <span className="mr-2 inline-flex rounded-md bg-[var(--admin-sunken)] px-1.5 py-px text-[11px] font-medium text-[#4a463f]">
                          {BAN_KIND[ban.kind] ?? ban.kind}
                        </span>
                        <span className="select-all break-all font-mono text-[12.5px] text-[var(--liquid-ink)]">{value}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        {ban.writerId ? (
                          <Link href={`/admin/moderation/writer/${ban.writerId}`} className="underline-offset-4 hover:underline">
                            {ban.writerName ?? "Escritor banido"}
                          </Link>
                        ) : ban.userId ? (
                          <Link
                            href={`/admin/readers?filter=banned&q=${encodeURIComponent(ban.kind === "EMAIL" ? ban.value : "")}`}
                            className="underline-offset-4 hover:underline"
                          >
                            {ban.userName ?? "Leitor banido"}
                          </Link>
                        ) : (
                          <span className="text-[var(--liquid-muted)]">—</span>
                        )}
                      </td>
                      <td className="max-w-[280px] px-3 py-2.5">
                        {ban.reason ? (
                          <span className="line-clamp-2 break-words" title={ban.reason}>
                            {ban.reason}
                          </span>
                        ) : (
                          <span className="text-[var(--liquid-muted)]">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-[var(--liquid-muted)]" title={formatDateTime(ban.createdAt)}>
                        {formatDate(ban.createdAt)}
                      </td>
                      <td className="px-5 py-2.5 text-right">
                        <RemoveBanButton id={ban.id} label={value} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
      <p className="text-xs text-[var(--liquid-muted)]">
        Remover um item só libera novos cadastros. Para devolver o acesso a uma conta banida, use “Reativar” na ficha do escritor ou
        “Desbanir” na lista de leitores (isso também tira os itens dela desta lista).
        {bans.length >= LIMIT && ` Mostrando os ${INT.format(LIMIT)} mais recentes.`}
      </p>
    </section>
  );
}
