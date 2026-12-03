import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WebOnly } from "@/lib/app-mode";
import { LEGAL } from "@/lib/legal";

const LINKS = [
  { href: "/privacidade", label: "Privacidade" },
  { href: "/termos", label: "Termos de uso" },
  { href: "/excluir-conta", label: "Excluir conta" },
  { href: "/suporte", label: "Suporte" },
];

const footerLink =
  "inline-flex h-9 items-center rounded-full border border-[var(--border)] px-4 font-medium transition-colors hover:bg-[var(--muted)] hover:text-[var(--liquid-ink)]";

export default function LegalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="reader-premium min-h-screen bg-[var(--reader-bg)] text-[var(--liquid-ink)]">
      <header className="border-b border-[var(--border)]">
        <div className="mx-auto flex max-w-3xl items-center gap-4 px-5 py-4 sm:px-8">
          {/* Aberto pelo app (?app=1): sem link para a página inicial, que mostra planos. */}
          <WebOnly>
            <Link
              href="/"
              className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--liquid-muted)] transition-colors hover:text-[var(--liquid-ink)]"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Início
            </Link>
            <span className="h-5 w-px shrink-0 bg-[var(--border)]" aria-hidden />
          </WebOnly>
          <span className="flex min-w-0 items-center gap-2">
            <Image src="/AppImages/ios/192.png" alt="" width={32} height={32} className="size-8 rounded-lg" />
            <span className="truncate text-sm font-bold">{LEGAL.appName}</span>
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">{children}</main>
      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-5 py-7 text-sm text-[var(--liquid-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>{LEGAL.appName}</span>
          <nav className="flex flex-wrap gap-2" aria-label="Documentos legais">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={footerLink}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
