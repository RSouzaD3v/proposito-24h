import type { ReactNode } from "react";
import { LEGAL } from "@/lib/legal";

/** Tipografia dos documentos legais: leitura longa, títulos numerados com âncora. */
export function LegalDoc({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <article className="text-[16px] leading-[1.75] text-[var(--liquid-ink)]">
      <h1 className="text-4xl leading-tight sm:text-5xl">{title}</h1>
      <p className="mt-3 text-sm text-[var(--liquid-muted)]">Última atualização: {LEGAL.updatedAt}</p>
      <div className="mt-8 grid gap-4 text-[17px] text-[var(--liquid-muted)]">{intro}</div>
      <div className="mt-10 grid gap-10">{children}</div>
    </article>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-6 gap-3">
      <h2 className="text-2xl leading-snug">{title}</h2>
      {children}
    </section>
  );
}

export function List({ children }: { children: ReactNode }) {
  return <ul className="grid list-disc gap-2 pl-5 marker:text-[var(--reader-gold)]">{children}</ul>;
}

export function Item({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <li>
      {label && <strong className="font-semibold">{label}: </strong>}
      {children}
    </li>
  );
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--reader-surface)]">
      <table className="w-full min-w-[540px] text-left text-[15px] leading-snug">
        <thead>
          <tr className="border-b border-[var(--border)]">
            {head.map((cell) => (
              <th key={cell} className="px-4 py-3 font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-3 align-top text-[var(--liquid-muted)] first:font-medium first:text-[var(--liquid-ink)]">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** E-mail de privacidade (padrão) ou de suporte. */
export function Mail({ support = false }: { support?: boolean }) {
  const email = support ? LEGAL.supportEmail : LEGAL.email;
  return (
    <a href={`mailto:${email}`} className="font-semibold text-[var(--reader-gold)] underline underline-offset-2">
      {email}
    </a>
  );
}

export const linkClass = "font-semibold text-[var(--reader-gold)] underline underline-offset-2";
