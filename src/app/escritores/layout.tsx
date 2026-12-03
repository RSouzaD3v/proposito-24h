import Link from "next/link";
import { Header } from "@/components/Header";

const footerLink =
  "inline-flex h-9 items-center rounded-full border border-[var(--border)] px-4 font-medium transition-colors hover:bg-[var(--muted)] hover:text-[var(--liquid-ink)]";

/** Vitrine pública de escritores, no visual da página inicial. */
export default function WritersMarketplaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="reader-premium relative min-h-screen bg-[var(--reader-bg)] text-[var(--liquid-ink)]">
      <Header logo="/AppImages/ios/192.png" name="DevotionalApp" showPlatformLinks />
      {children}
      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-7 text-sm text-[var(--liquid-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>DevotionalApp</span>
          <nav className="flex flex-wrap gap-2" aria-label="Rodapé">
            <Link href="/escritores" className={footerLink}>
              Escritores
            </Link>
            <Link href="/register-writer" className={footerLink}>
              Sou escritor
            </Link>
            <Link href="/bible-onbv" className={footerLink}>
              Bíblia
            </Link>
            <Link href="/privacidade" className={footerLink}>
              Privacidade
            </Link>
            <Link href="/termos" className={footerLink}>
              Termos
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
