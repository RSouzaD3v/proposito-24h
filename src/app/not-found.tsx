import type { Metadata } from "next";
import Image from "next/image";
import { BookOpen, Home, LogIn, PenLine, UserRound } from "lucide-react";
import { BackButton } from "./_components/BackButton";
import { siteUrl } from "@/lib/site-url";
import { getWriterFromHost } from "@/lib/writer-host";

export const metadata: Metadata = {
  title: "Página não encontrada · DevotionalApp",
  robots: { index: false },
};

const primaryButton =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1d1b17] px-6 text-[15px] font-bold text-white transition hover:bg-[#35312a]";
const secondaryButton =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#e4dfd5] bg-white px-6 text-[15px] font-semibold text-[#1d1b17] transition-colors hover:bg-[#f5f3ee]";

export default async function NotFound() {
  // Sem a API, a 404 ainda precisa aparecer: cai no visual da plataforma.
  const { subdomain, writer } = await getWriterFromHost().catch(() => ({ subdomain: "", writer: null }));

  // Subdomínio que não pertence a nenhum escritor: os links precisam levar ao domínio principal.
  const unknownAddress = Boolean(subdomain) && !writer;
  const base = unknownAddress ? siteUrl() : "";
  const brandName = writer?.name ?? "DevotionalApp";
  const brandLogo = writer?.logoUrl ?? "/AppImages/ios/192.png";

  const title = unknownAddress ? "Este endereço não existe" : "Página não encontrada";
  const text = unknownAddress
    ? `Não encontramos nenhum espaço em “${subdomain}”. Confira se o link foi digitado certinho ou peça o endereço correto a quem enviou o convite.`
    : "O link pode estar incompleto, ter mudado de lugar ou ter sido removido. Use os atalhos abaixo para seguir.";

  return (
    <main className="reader-scene reader-scene-night flex min-h-svh flex-col font-[family-name:var(--font-reader-sans)]">
      <Image src="/bible3d.webp" alt="" fill priority sizes="100vw" className="opacity-40" />

      <header className="mx-auto flex w-full max-w-5xl items-center px-5 py-5 sm:px-8">
        <a href={`${base}/`} className="flex min-w-0 items-center gap-3 rounded-xl">
          <img src={brandLogo} alt="" className="size-11 shrink-0 rounded-xl bg-white/95 object-contain p-1 shadow-lg shadow-black/20" />
          <span className="truncate text-lg font-bold text-white">{brandName}</span>
        </a>
      </header>

      <div className="mx-auto grid w-full max-w-5xl flex-1 place-items-center px-5 pb-12 pt-4 sm:px-8">
        <section className="animate-glass-in w-full max-w-xl overflow-hidden rounded-3xl bg-[#fffdf9] text-[#1d1b17] shadow-2xl shadow-black/30">
          <div className="px-6 pb-7 pt-9 text-center sm:px-10">
            <p className="text-[64px] font-bold leading-none tracking-tight text-[#a0582a] sm:text-[80px]">404</p>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-[28px]">{title}</h1>
            <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-[#6e685e]">{text}</p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <a href={`${base}/`} className={primaryButton}>
                <Home className="size-4" aria-hidden /> Ir para o início
              </a>
              {unknownAddress ? (
                <a href={`${base}/login`} className={secondaryButton}>
                  <LogIn className="size-4" aria-hidden /> Entrar
                </a>
              ) : (
                <BackButton fallbackHref="/" className={secondaryButton} />
              )}
            </div>
          </div>

          <div className="border-t border-[#eeeae2] bg-[#f5f3ee] px-6 py-6 sm:px-10">
            <h2 className="text-sm font-semibold">Como entrar na sua conta</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              <li className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#a0582a]/12 text-[#a0582a]">
                  <UserRound className="size-4" aria-hidden />
                </span>
                <span className="text-[13.5px] leading-relaxed text-[#6e685e]">
                  <strong className="block font-semibold text-[#1d1b17]">Sou leitor</strong>
                  Use o link que seu escritor compartilhou ou abra o app DevotionalApp e entre com seu e-mail.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#a0582a]/12 text-[#a0582a]">
                  <PenLine className="size-4" aria-hidden />
                </span>
                <span className="text-[13.5px] leading-relaxed text-[#6e685e]">
                  <strong className="block font-semibold text-[#1d1b17]">Sou escritor</strong>
                  Entre pelo{" "}
                  <a href={`${siteUrl()}/login`} className="font-medium text-[#1d1b17] underline underline-offset-4">
                    login da plataforma
                  </a>{" "}
                  para abrir seu estúdio.
                </span>
              </li>
            </ul>
          </div>
        </section>
      </div>

      <footer className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-3 px-5 pb-6 text-sm text-white/70 sm:flex-row sm:px-8">
        <span>{brandName}</span>
        <nav className="flex gap-5" aria-label="Rodapé">
          <a href={`${base}/bible-onbv`} className="inline-flex items-center gap-1.5 transition-colors hover:text-white">
            <BookOpen className="size-4" aria-hidden /> Bíblia
          </a>
          <a href={`${siteUrl()}/register-writer`} className="transition-colors hover:text-white">
            Criar minha plataforma
          </a>
        </nav>
      </footer>
    </main>
  );
}
