"use client";

import { ChevronRight, Compass } from "lucide-react";
import { useRouter } from "next/navigation";
import { SettingsIcon } from "@/components/settings/SettingsList";
import { useAuth } from "../../_contexts/AuthContext";
import { readerTourKey } from "./steps";

/** Apaga a marca de "tour visto" e volta para a home, onde o tour recomeça. */
export function ReplayTourButton() {
  const { user } = useAuth();
  const router = useRouter();

  function replay() {
    try {
      localStorage.removeItem(readerTourKey(user.id));
    } catch {
      /* ignora */
    }
    router.push("/reader/area");
  }

  return (
    <button
      type="button"
      onClick={replay}
      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--muted)]/50"
    >
      <SettingsIcon icon={Compass} />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-[var(--liquid-ink)]">Rever tour</span>
        <span className="block truncate text-[13px] text-[var(--liquid-muted)]">Conheça de novo cada recurso</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-[var(--liquid-muted)]" aria-hidden />
    </button>
  );
}
