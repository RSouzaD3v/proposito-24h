"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { cents, INT } from "../../_lib/format";

export type WriterRow = {
  writer_id: string;
  writer_name: string;
  slug: string;
  status: "ACTIVE" | "SUSPENDED" | "BANNED" | "DELETED";
  status_changed_at: string | null;
  revenue_cents: number;
  sales: number;
  subscribers: number;
  readers: number;
};

type SortKey = "writer_name" | "revenue_cents" | "sales" | "subscribers" | "readers";

const COLUMNS: { key: SortKey; label: string; numeric?: boolean }[] = [
  { key: "writer_name", label: "Escritor" },
  { key: "revenue_cents", label: "Receita (30d)", numeric: true },
  { key: "sales", label: "Vendas (30d)", numeric: true },
  { key: "subscribers", label: "Assinantes", numeric: true },
  { key: "readers", label: "Leitores", numeric: true },
];

const STATUS: Partial<Record<WriterRow["status"], { label: string; className: string }>> = {
  SUSPENDED: { label: "Suspenso", className: "bg-amber-500/15 text-amber-800" },
  BANNED: { label: "Banido", className: "bg-[#f6e2dd] text-[var(--admin-bad)]" },
  DELETED: { label: "Removido", className: "bg-[var(--admin-sunken)] text-[var(--liquid-muted)]" },
};

const DATE = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

/** Ordena só a página atual; busca, abas e paginação são feitas no servidor. */
export function WritersTable({ rows, removed = false, emptyText }: { rows: WriterRow[]; removed?: boolean; emptyText: string }) {
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "revenue_cents", desc: true });

  const visible = useMemo(
    () =>
      [...rows].sort((a, b) => {
        const result =
          sort.key === "writer_name" ? a.writer_name.localeCompare(b.writer_name, "pt-BR") : Number(a[sort.key]) - Number(b[sort.key]);
        return sort.desc ? -result : result;
      }),
    [rows, sort],
  );

  const toggle = (key: SortKey) =>
    setSort((current) => (current.key === key ? { key, desc: !current.desc } : { key, desc: key !== "writer_name" }));

  if (rows.length === 0) {
    return <p className="px-5 py-14 text-center text-sm text-[var(--liquid-muted)]">{emptyText}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-sm">
        <thead>
          <tr className="border-b border-black/5 text-left text-xs text-[var(--liquid-muted)]">
            {COLUMNS.map((column) => {
              const active = sort.key === column.key;
              return (
                <th
                  key={column.key}
                  aria-sort={active ? (sort.desc ? "descending" : "ascending") : "none"}
                  className={cn("px-3 py-2 font-medium first:pl-5", column.numeric && "text-right")}
                >
                  <button
                    type="button"
                    onClick={() => toggle(column.key)}
                    className={cn("inline-flex items-center gap-1 hover:text-[var(--liquid-ink)]", active && "text-[var(--liquid-ink)]")}
                  >
                    {column.label}
                    {active && (sort.desc ? <ArrowDown className="size-3" aria-hidden /> : <ArrowUp className="size-3" aria-hidden />)}
                  </button>
                </th>
              );
            })}
            {removed && <th className="px-3 py-2 text-right font-medium">Removido em</th>}
            <th className="w-10 pr-5" aria-hidden />
          </tr>
        </thead>
        <tbody>
          {visible.map((row) => {
            const status = STATUS[row.status];
            return (
              <tr
                key={row.writer_id}
                className={cn(
                  "group border-b border-black/5 transition-colors last:border-0 hover:bg-white/55",
                  removed && "text-[var(--liquid-muted)]",
                )}
              >
                <td className="py-3 pl-5 pr-3">
                  <Link
                    href={`/admin/writer/${row.writer_id}`}
                    className={cn("flex items-center gap-3 font-medium", removed ? "text-[var(--liquid-muted)]" : "text-[var(--liquid-ink)]")}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--admin-sunken)] text-xs font-semibold text-[var(--liquid-ink)]">
                      {row.writer_name.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="truncate">{row.writer_name}</span>
                        {status && !removed && (
                          <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold", status.className)}>{status.label}</span>
                        )}
                      </span>
                      {!removed && <span className="block truncate text-xs font-normal text-[var(--liquid-muted)]">{row.slug}</span>}
                    </span>
                  </Link>
                </td>
                <td className="px-3 py-3 text-right font-semibold tabular-nums">{cents(row.revenue_cents)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{INT.format(row.sales)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{INT.format(row.subscribers)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{INT.format(row.readers)}</td>
                {removed && (
                  <td className="px-3 py-3 text-right tabular-nums">
                    {row.status_changed_at ? DATE.format(new Date(row.status_changed_at)) : "—"}
                  </td>
                )}
                <td className="pr-5">
                  <Link href={`/admin/writer/${row.writer_id}`} aria-label={`Abrir ${row.writer_name}`}>
                    <ChevronRight className="size-4 text-[var(--liquid-muted)] transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
