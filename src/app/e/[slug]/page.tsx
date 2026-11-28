import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { AuthHeading, AuthShell } from "@/components/auth/auth-shell";
import { apiPublicGet } from "@/lib/api/server";
import { appStoreUrl, openInAppUrl, playStoreUrl } from "@/lib/mobile-app";
import { InviteClick } from "./InviteClick";

type InviteWriter = { id: string; name: string; slug: string; logoUrl: string | null };
type Props = { params: Promise<{ slug: string }> };

const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/i;

async function loadWriter(slug: string) {
  if (!SLUG.test(slug)) return null;
  return apiPublicGet<InviteWriter>(`/public/writers/by-slug/${encodeURIComponent(slug)}`, 600);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const writer = await loadWriter((await params).slug).catch(() => null);
  if (!writer) return { title: "DevotionalApp" };
  const title = `${writer.name} no DevotionalApp`;
  const description = `Baixe o app e receba os devocionais de ${writer.name} todos os dias.`;
  return { title, description, openGraph: { title, description, images: writer.logoUrl ? [writer.logoUrl] : undefined } };
}

/**
 * Link de convite do escritor para o app. Com o app instalado, o próprio sistema abre o app
 * (App Links / Universal Links) e esta página nem aparece; sem o app, leva à loja certa.
 */
export default async function WriterInvitePage({ params }: Props) {
  const { slug } = await params;
  const writer = await loadWriter(slug);
  if (!writer) notFound();

  const agent = (await headers()).get("user-agent") ?? "";
  const isIos = /iPhone|iPad|iPod/i.test(agent);
  const isAndroid = /Android/i.test(agent);
  const ios = appStoreUrl();
  const stores = [
    { key: "android", label: "Baixar na Google Play", href: playStoreUrl(writer.slug), show: !isIos },
    { key: "ios", label: "Baixar na App Store", href: ios, show: !isAndroid && !!ios },
  ].filter((store): store is typeof store & { href: string } => store.show && !!store.href);

  return (
    <AuthShell
      image="/bible3d.webp"
      hideSceneOnMobile
      sceneEyebrow="Salmos 119:105"
      sceneTitle="A tua palavra é lâmpada que ilumina os meus passos."
      brandName={writer.name}
      brandLogoUrl={writer.logoUrl}
    >
      {isIos && <InviteClick slug={writer.slug} />}
      <AuthHeading
        title={`Acompanhe ${writer.name} no app`}
        description="Devocional, oração e versículo todos os dias, com a Bíblia completa e o seu caderno de oração."
      />
      <div className="mt-8 grid gap-3">
        {stores.map((store, index) => (
          <a
            key={store.key}
            href={store.href}
            className={
              index === 0
                ? "flex h-12 items-center justify-center rounded-xl bg-[var(--reader-writer-accent,var(--liquid-ink))] px-5 font-semibold text-[var(--reader-writer-on-accent,#fff)] transition-opacity hover:opacity-90"
                : "flex h-12 items-center justify-center rounded-xl border border-[var(--border)] px-5 font-semibold text-[var(--liquid-ink)] transition-colors hover:bg-[var(--muted)]"
            }
          >
            {store.label}
          </a>
        ))}
        <a
          href={openInAppUrl(writer.slug)}
          className="flex h-12 items-center justify-center rounded-xl border border-[var(--border)] px-5 font-semibold text-[var(--liquid-ink)] transition-colors hover:bg-[var(--muted)]"
        >
          Já tenho o app · abrir
        </a>
      </div>
      <p className="mt-6 text-sm leading-relaxed text-[var(--liquid-muted)]">
        {isIos
          ? `Abra o app logo depois de instalar, na mesma rede (Wi-Fi ou dados), e o cadastro já vem com ${writer.name} escolhido. Se não vier, volte aqui e toque em “Já tenho o app”.`
          : `Ao abrir o app pela primeira vez, o cadastro já vem com ${writer.name} escolhido.`}
      </p>
    </AuthShell>
  );
}
