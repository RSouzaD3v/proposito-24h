"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight, Search, Users2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatDate, INT } from "../../_lib/format";
import { timeAgo } from "../../_components/ActivityFeed";
import { EmptyState, FlagChips, Pill, RatingInline } from "./bits";
import { attentionScore, WRITER_STATUS, type ModerationWriter } from "../_lib/moderation";

type SortKey = "attention" | "name" | "readers" | "lastPostAt" | "lastLoginAt" | "rating" | "openComplaints";

const COLUMNS: { key: SortKey | null; label: string; numeric?: boolean; className?: string }[] = [
  { key: "name", label: "Escritor" },
  { key: null, label: "Status" },
  { key: "readers", label: "Leitores", numeric: true },
  { key: "lastPostAt", label: "Última publicação" },
  { key: "lastLoginAt", label: "Último acesso" },
  { key: "rating", label: "Nota" },
  { key: "openComplaints", label: "Reclamações", numeric: true },
  { key: "attention", label: "Sinais" },
];

const time = (value: string | null) => (value ? new Date(value).getTime() : 0);

function compare(a: ModerationWriter, b: ModerationWriter, key: SortKey) {
  switch (key) {
    case "attention":
      return attentionScore(a) - attentionScore(b) || a.readers - b.readers;
    case "name":
      return a.name.localeCompare(b.name, "pt-BR");
    case "readers":
      return a.readers - b.readers;
    case "lastPostAt":
      return time(a.lastPostAt) - time(b.lastPostAt);
    case "lastLoginAt":
      return time(a.lastLoginAt) - time(b.lastLoginAt);
    case "rating":
      return (a.ratingAvg ?? -1) - (b.ratingAvg ?? -1) || a.reviewCount - b.reviewCount;
    case "openComplaints":
      return a.openComplaints - b.openComplaints;
  }
}

function When({ value, never }: { value: string | null; never: string }) {
  if (!value) return <span className="text-[var(--liquid-muted)]">{never}</span>;
  const old = Date.now() - new Date(value).getTime() > 30 * 86_400_000;
  return (
    <span className={cn("whitespace-nowrap", old && "text-[var(--admin-warn)]")} title={formatDate(value)}>
      {timeAgo(value)}
    </span>
  );
}

export function ModerationWritersTable({ rows, emptyText }: { rows: ModerationWriter[]; emptyText: string }) {
  const [query, setQuery] = useState("");
  // "Sinais" decrescente = quem mais precisa de atenção primeiro.
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "attention", desc: true });

  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    const filtered = term
      ? rows.filter((row) => `${row.name} ${row.slug}`.toLocaleLowerCase("pt-BR").includes(term))
      : rows;
    return [...filtered].sort((a, b) => {
      const result = compare(a, b, sort.key);
      return sort.desc ? -result : result;
    });
  }, [rows, query, sort]);

  const toggle = (key: SortKey) =>
    setSort((current) => (current.key === key ? { key, desc: !current.desc } : { key, desc: key !== "name" }));

  if (!rows.length) return <EmptyState icon={Users2} title={emptyText} />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 pb-3 md:px-5">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--liquid-muted)]" aria-hidden />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nome ou endereço"
            aria-label="Buscar escritor"
            className="bg-white pl-9"
          />
        </div>
        <p className="text-xs text-[var(--liquid-muted)]">
          {INT.format(visible.length)} de {INT.format(rows.length)} escritores
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-[13px]">
          <thead>
            <tr className="border-y border-[var(--admin-line)] bg-[#faf8f4] text-left text-xs text-[var(--liquid-muted)]">
              {COLUMNS.map((column) => {
                const active = column.key !== null && sort.key === column.key;
                return (
                  <th
                    key={column.label}
                    aria-sort={active ? (sort.desc ? "descending" : "ascending") : undefined}
                    className={cn("px-3 py-2.5 font-medium first:pl-5", column.numeric && "text-right")}
                  >
                    {column.key ? (
                      <button
                        type="button"
                        onClick={() => toggle(column.key as SortKey)}
                        className={cn("inline-flex items-center gap-1 hover:text-[var(--liquid-ink)]", active && "text-[var(--liquid-ink)]")}
                      >
                        {column.label}
                        {active && (sort.desc ? <ArrowDown className="size-3" aria-hidden /> : <ArrowUp className="size-3" aria-hidden />)}
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                );
              })}
              <th className="w-8 pr-5" aria-hidden />
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const href = `/admin/moderation/writer/${row.id}`;
              const status = WRITER_STATUS[row.status];
              return (
                <tr key={row.id} className="group border-b border-[var(--admin-line-soft)] last:border-0 hover:bg-[#faf8f4]">
                  <td className="max-w-[240px] py-2.5 pl-5 pr-3">
                    <Link href={href} className="block min-w-0">
                      <span className="block truncate font-medium text-[var(--liquid-ink)] group-hover:underline group-hover:underline-offset-4">
                        {row.name}
                      </span>
                      <span className="block truncate text-xs text-[var(--liquid-muted)]">
                        /{row.slug} · desde {formatDate(row.createdAt)}
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-2.5">
                    <Pill className={status.className}>{status.label}</Pill>
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{INT.format(row.readers)}</td>
                  <td className="px-3 py-2.5">
                    <When value={row.lastPostAt} never="nunca publicou" />
                  </td>
                  <td className="px-3 py-2.5">
                    <When value={row.lastLoginAt} never="nunca entrou" />
                  </td>
                  <td className="px-3 py-2.5">
                    <RatingInline avg={row.ratingAvg} count={row.reviewCount} />
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    {row.openComplaints > 0 ? (
                      <span className="font-semibold text-[var(--admin-bad)]" title={`${row.complaints} no total`}>
                        {INT.format(row.openComplaints)}
                      </span>
                    ) : (
                      <span className="text-[var(--liquid-muted)]" title={`${row.complaints} no total`}>
                        0
                      </span>
                    )}
                  </td>
                  <td className="max-w-[260px] px-3 py-2.5">
                    <FlagChips flags={row.flags} />
                  </td>
                  <td className="pr-5">
                    <Link href={href} aria-label={`Moderar ${row.name}`}>
                      <ChevronRight className="size-4 text-[var(--liquid-muted)] transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length + 1} className="px-5 py-10 text-center text-[var(--liquid-muted)]">
                  Nenhum escritor encontrado para “{query.trim()}”.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
