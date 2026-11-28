"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AudioLines, Check, CloudOff, Loader2, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { atmosphereIcon } from "@/lib/atmosphere/icons";
import { cn } from "@/lib/utils";

type Access = "FREE" | "SUBSCRIPTION" | "PAID_PATRON" | "HIDDEN";
type SaveState = "idle" | "saving" | "saved" | "error";

type Sound = {
  id: string;
  label: string;
  category: "instrumental" | "nature";
  icon: string;
  colorFrom: string;
  colorTo: string;
  audioUrl: string;
  access: Access;
  isDefault: boolean;
};

const OPTIONS: { value: Access; label: string; description: string }[] = [
  { value: "FREE", label: "Grátis", description: "Qualquer leitor com conta" },
  { value: "SUBSCRIPTION", label: "Assinantes", description: "Só quem tem um plano ativo" },
  { value: "PAID_PATRON", label: "Plano ou compra", description: "Plano ativo ou alguma compra avulsa" },
  { value: "HIDDEN", label: "Não oferecer", description: "O som não aparece para os seus leitores" },
];

const SECTIONS = [
  { key: "instrumental", title: "Músicas instrumentais" },
  { key: "nature", title: "Sons da criação" },
] as const;

/** Escolha, por som enviado pelo admin, quem entre os seus leitores pode ouvir. */
export function AtmosphereSoundsAccess() {
  const [sounds, setSounds] = useState<Sound[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [playing, setPlaying] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const resp = await fetch("/api/v1/writer/atmosphere-sounds", { cache: "no-store" });
      if (!resp.ok) throw new Error();
      setSounds((await resp.json()) as Sound[]);
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    return () => audio.current?.pause();
  }, [load]);

  const choose = async (sound: Sound, access: Access) => {
    if (sound.access === access && !sound.isDefault) return;
    const previous = sounds;
    setSounds((list) => list.map((item) => (item.id === sound.id ? { ...item, access, isDefault: false } : item)));
    setSaveState("saving");
    try {
      const resp = await fetch(`/api/v1/writer/atmosphere-sounds/${sound.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ access }),
      });
      if (!resp.ok) throw new Error();
      setSaveState("saved");
    } catch {
      setSounds(previous);
      setSaveState("error");
    }
  };

  const togglePreview = (sound: Sound) => {
    if (playing === sound.id) {
      audio.current?.pause();
      setPlaying(null);
      return;
    }
    audio.current?.pause();
    const element = new Audio(sound.audioUrl);
    element.loop = true;
    element.onpause = () => setPlaying((current) => (current === sound.id ? null : current));
    audio.current = element;
    void element.play().then(
      () => setPlaying(sound.id),
      () => setPlaying(null),
    );
  };

  if (!loading && !loadFailed && sounds.length === 0) return null;

  return (
    <section aria-labelledby="atmosphere-access-title" className="grid gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <h2 id="atmosphere-access-title" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-[var(--liquid-ink)]">
            <AudioLines className="size-[18px] text-[var(--reader-gold)]" aria-hidden />
            Sons da Atmosfera Devocional
          </h2>
          <p className="text-sm text-[var(--liquid-muted)]">
            Sons extras da plataforma. Os sons que já vêm no app continuam grátis para todos.
          </p>
        </div>
        <SaveIndicator state={saveState} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--reader-surface)]">
        {loading ? (
          <div className="divide-y divide-[var(--border)]">
            {[0, 1, 2].map((key) => (
              <div key={key} className="flex items-center gap-3 p-4">
                <div className="size-10 animate-pulse rounded-xl bg-[var(--muted)]" />
                <div className="h-4 w-32 animate-pulse rounded bg-[var(--muted)]" />
              </div>
            ))}
          </div>
        ) : loadFailed ? (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-red-800">
            Não foi possível carregar os sons.
            <Button variant="outline" size="sm" className="rounded-full" onClick={() => void load()}>
              Tentar de novo
            </Button>
          </div>
        ) : (
          SECTIONS.map(({ key, title }) => {
            const list = sounds.filter((sound) => sound.category === key);
            if (!list.length) return null;
            return (
              <div key={key} className="border-b border-[var(--border)] last:border-b-0">
                <p className="bg-[var(--muted)]/40 px-4 py-2 text-xs font-semibold tracking-wide text-[var(--liquid-muted)] uppercase">{title}</p>
                <ul className="divide-y divide-[var(--border)]">
                  {list.map((sound) => {
                    const Icon = atmosphereIcon(sound.icon);
                    const isPlaying = playing === sound.id;
                    return (
                      <li key={sound.id} className="grid gap-3 p-4 lg:grid-cols-[minmax(160px,1fr)_auto] lg:items-center">
                        <span className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => togglePreview(sound)}
                            aria-label={isPlaying ? `Parar ${sound.label}` : `Ouvir ${sound.label}`}
                            className="group relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl text-white"
                            style={{ backgroundImage: `linear-gradient(to bottom, ${sound.colorFrom}, ${sound.colorTo})` }}
                          >
                            <Icon className={cn("size-[18px] transition-opacity", isPlaying ? "opacity-0" : "group-hover:opacity-0")} aria-hidden />
                            <span className={cn("absolute inset-0 grid place-items-center bg-black/30 transition-opacity", isPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100")}>
                              {isPlaying ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
                            </span>
                          </button>
                          <span className="min-w-0">
                            <span id={`sound-${sound.id}`} className="block truncate text-[15px] font-medium text-[var(--liquid-ink)]">
                              {sound.label}
                            </span>
                            {sound.isDefault && <span className="text-xs text-[var(--liquid-muted)]">Padrão da plataforma</span>}
                          </span>
                        </span>
                        <div role="radiogroup" aria-labelledby={`sound-${sound.id}`} className="grid grid-cols-2 gap-1 rounded-2xl bg-[var(--muted)]/70 p-1 sm:grid-cols-4 sm:rounded-full">
                          {OPTIONS.map((option) => {
                            const selected = sound.access === option.value;
                            return (
                              <button
                                key={option.value}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                title={option.description}
                                onClick={() => void choose(sound, option.value)}
                                className={cn(
                                  "h-9 rounded-full px-3 text-xs font-semibold leading-tight whitespace-nowrap transition-all sm:text-[13px]",
                                  selected ? "bg-white text-[var(--liquid-ink)] shadow-sm dark:bg-white/15" : "text-[var(--liquid-muted)] hover:text-[var(--liquid-ink)]",
                                )}
                              >
                                {option.label}
                              </button>
                            );
                          })}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })
        )}
      </div>

      <p className="px-1 text-[13px] leading-relaxed text-[var(--liquid-muted)]">
        Quem não tem acesso vê o som com cadeado e o convite para assinar. “Não oferecer” tira o som da tela dos seus leitores.
      </p>
    </section>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  if (state === "idle") return null;
  const config = {
    saving: { icon: Loader2, text: "Salvando...", className: "text-[var(--liquid-muted)]", spin: true },
    saved: { icon: Check, text: "Salvo", className: "text-emerald-700 dark:text-emerald-400", spin: false },
    error: { icon: CloudOff, text: "Não foi possível salvar", className: "text-red-700", spin: false },
  }[state];
  const Icon = config.icon;
  return (
    <span role="status" className={cn("flex items-center gap-1.5 text-xs font-medium", config.className)}>
      <Icon className={cn("size-3.5", config.spin && "animate-spin")} aria-hidden />
      {config.text}
    </span>
  );
}
