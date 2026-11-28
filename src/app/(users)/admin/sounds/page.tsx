// app/admin/sounds/page.tsx
import { AudioLines, EyeOff, Leaf, Lock, Music } from "lucide-react";
import { apiGet } from "@/lib/api/server";
import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";
import { requireAdmin } from "../_lib/auth";
import { INT } from "../_lib/format";
import { PageHeader, StatTile } from "../_components/StatTile";
import {
  type AtmosphereSound,
  CATEGORY_LABEL,
  DeleteSoundButton,
  MoveSoundButtons,
  SoundActiveSwitch,
  SoundDialog,
  SoundTilePreview,
  TIER_LABEL,
} from "./_components/SoundControls";

export const dynamic = "force-dynamic";

/** Sons que já vêm no app e na web (fixos no código, sempre grátis). */
const BUILT_IN = {
  INSTRUMENTAL: ["Piano suave", "Violão acústico", "Instrumental de adoração"],
  NATURE: ["Chuva tranquila", "Pássaros ao amanhecer", "Ondas do mar"],
} as const;

const SECTIONS = [
  { key: "INSTRUMENTAL", icon: Music },
  { key: "NATURE", icon: Leaf },
] as const;

export default async function AdminSoundsPage() {
  await requireAdmin();
  const items = await apiGet<AtmosphereSound[]>("/admin/atmosphere-sounds");

  const active = items.filter((item) => item.active);
  const premium = active.filter((item) => item.defaultTier !== "FREE").length;
  const hiddenChoices = items.reduce((total, item) => total + item.hiddenByWriters, 0);

  return (
    <section className="space-y-6">
      <PageHeader
        title="Sons"
        description="Sons da Atmosfera Devocional. O áudio vai para o CDN e aparece no app e na web; cada escritor escolhe quem pode ouvir."
        actions={<SoundDialog />}
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Sons enviados" value={INT.format(items.length)} icon={AudioLines} hint={`${INT.format(active.length)} disponíveis`} />
        <StatTile label="Padrão assinantes" value={INT.format(premium)} icon={Lock} hint="dos disponíveis" />
        <StatTile label="Sons do app" value={INT.format(BUILT_IN.INSTRUMENTAL.length + BUILT_IN.NATURE.length)} icon={Music} hint="fixos, sempre grátis" />
        <StatTile label="Ocultados" value={INT.format(hiddenChoices)} icon={EyeOff} hint="escolhas de escritores" />
      </div>

      {SECTIONS.map(({ key, icon: Icon }) => {
        const list = items.filter((item) => item.category === key);
        return (
          <GlassCard key={key} strong padding="none" className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--admin-line)] px-5 py-3">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--liquid-ink)]">
                <Icon className="size-4 opacity-70" aria-hidden />
                {CATEGORY_LABEL[key]}
              </h2>
              <SoundDialog category={key} />
            </div>

            <p className="border-b border-[var(--admin-line)] bg-[var(--admin-sunken)]/50 px-5 py-2 text-xs text-[var(--liquid-muted)]">
              Já vêm no app: {BUILT_IN[key].join(", ")}. Os sons abaixo aparecem depois deles.
            </p>

            {list.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-[var(--liquid-muted)]">Nenhum som enviado nesta seção.</p>
            ) : (
              <ul className="divide-y divide-[var(--admin-line)]">
                {list.map((item, index) => (
                  <li key={item.id} className={cn("flex items-center gap-4 px-5 py-3", !item.active && "opacity-60")}>
                    <MoveSoundButtons current={item} index={index} previous={list[index - 1]} next={list[index + 1]} />
                    <SoundTilePreview label="" icon={item.icon} colors={[item.colorFrom, item.colorTo]} className="h-14 w-12 rounded-xl p-0 [&_svg]:top-3.5 [&_svg]:size-5" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-[var(--liquid-ink)]">{item.label}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--liquid-muted)]">
                        <span className="rounded bg-white/60 px-1.5 py-0.5 font-semibold">Padrão: {TIER_LABEL[item.defaultTier]}</span>
                        {item.hiddenByWriters > 0 && (
                          <span>
                            Oculto por {INT.format(item.hiddenByWriters)} escritor{item.hiddenByWriters > 1 ? "es" : ""}
                          </span>
                        )}
                        {!item.active && <span>Indisponível</span>}
                      </p>
                    </div>
                    { }
                    <audio src={item.audioUrl} controls preload="none" className="hidden h-8 w-56 md:block" />
                    <div className="flex shrink-0 items-center gap-1">
                      <SoundActiveSwitch id={item.id} active={item.active} label={item.label} />
                      <SoundDialog item={item} />
                      <DeleteSoundButton id={item.id} label={item.label} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </GlassCard>
        );
      })}
    </section>
  );
}
