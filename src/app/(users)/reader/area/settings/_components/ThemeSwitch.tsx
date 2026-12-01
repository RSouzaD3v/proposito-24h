"use client";

import { useContext } from "react";
import { Check, Monitor, Moon, Palette, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { READER_COLOR_THEMES, type ThemeMode } from "@/lib/reader-themes";
import { ThemeWriterContext } from "../../_contexts/ThemeWriterContext";
import { SettingsIcon } from "@/components/settings/SettingsList";

const MODES: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: "system", label: "Automático", icon: Monitor },
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Escuro", icon: Moon },
];

/** Aparência: modo (automático/claro/escuro) e tema de cor — os mesmos do app, salvos na conta. */
export function ThemeSwitch() {
  const { mode, preference, setPreference, colorTheme, setColorTheme } = useContext(ThemeWriterContext);
  const dark = mode === "dark";

  return (
    <div className="divide-y divide-[var(--border)]">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3.5">
        <SettingsIcon icon={dark ? Moon : Sun} />
        <span id="mode-label" className="flex-1 text-[15px] font-medium text-[var(--liquid-ink)]">
          Modo
        </span>
        <div role="radiogroup" aria-labelledby="mode-label" className="flex rounded-xl bg-[var(--muted)] p-1">
          {MODES.map(({ value, label, icon: Icon }) => {
            const active = preference === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => !active && setPreference(value)}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold transition sm:px-3",
                  active
                    ? "bg-[var(--reader-surface)] text-[var(--liquid-ink)] shadow-sm"
                    : "text-[var(--liquid-muted)] hover:text-[var(--liquid-ink)]",
                )}
              >
                <Icon className="size-3.5" aria-hidden />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <SettingsIcon icon={Palette} />
          <span id="color-label" className="flex-1">
            <span className="block text-[15px] font-medium text-[var(--liquid-ink)]">Tema de cor</span>
            <span className="block text-xs text-[var(--liquid-muted)]">Vale aqui e no app.</span>
          </span>
        </div>
        <div role="radiogroup" aria-labelledby="color-label" className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {READER_COLOR_THEMES.map((theme) => {
            const active = theme.id === colorTheme;
            const tint = dark ? theme.dark : theme.light;
            return (
              <button
                key={theme.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={`Tema ${theme.name}`}
                onClick={() => !active && setColorTheme(theme.id)}
                className={cn(
                  "group rounded-2xl border-2 bg-[var(--reader-surface)] p-2 text-left transition",
                  active ? "border-[var(--liquid-accent)]" : "border-transparent hover:border-[var(--border)]",
                )}
              >
                {/* Miniatura: fundo, folha e pílula de destaque no modo atual. */}
                <span className="block rounded-xl p-2" style={{ backgroundColor: dark ? "#0e0d16" : "#f6f1e8" }} aria-hidden>
                  <span className="flex gap-1">
                    {[0, 1, 2, 3, 4].map((index) => (
                      <span
                        key={index}
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: index === 2 ? tint.accent : tint.accentSoft }}
                      />
                    ))}
                  </span>
                  <span className="mt-2 block space-y-1.5 rounded-lg p-2" style={{ backgroundColor: dark ? "#1a1824" : "#ffffff" }}>
                    <span className="block h-1.5 w-1/2 rounded-full" style={{ backgroundColor: tint.accentText }} />
                    <span className="block h-2.5 rounded-md" style={{ backgroundColor: tint.accentSoft }} />
                    <span className="block h-3 w-2/3 rounded-full" style={{ backgroundColor: tint.accent }} />
                  </span>
                </span>
                <span className="mt-2 flex items-center gap-1 px-0.5">
                  <span className="flex-1 truncate text-[13px] font-semibold text-[var(--liquid-ink)]">{theme.name}</span>
                  {active && <Check className="size-4 shrink-0 text-[var(--liquid-accent)]" aria-hidden />}
                </span>
                <span className="block truncate px-0.5 text-[11px] text-[var(--liquid-muted)]">{theme.description}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
