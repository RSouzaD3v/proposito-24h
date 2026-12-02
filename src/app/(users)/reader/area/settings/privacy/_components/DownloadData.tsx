"use client";

import { useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { apiClient, errorMessage } from "@/lib/api/client";
import { SettingsIcon } from "@/components/settings/SettingsList";

/** Baixa um JSON com todos os dados pessoais da conta (LGPD: acesso e portabilidade). */
export function DownloadData() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const download = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient("GET", "/auth/my-data");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `meus-dados-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(errorMessage(e, "Não foi possível gerar o arquivo."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={download}
        disabled={loading}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--muted)]/50 disabled:opacity-60"
      >
        <SettingsIcon icon={Download} />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-medium text-[var(--liquid-ink)]">Baixar meus dados</span>
          <span className="block text-[13px] text-[var(--liquid-muted)]">
            Cadastro, caderno de oração, grifos, progresso e assinaturas em um arquivo
          </span>
        </span>
        {loading && <LoaderCircle className="size-4 shrink-0 animate-spin text-[var(--liquid-muted)]" aria-label="Gerando arquivo" />}
      </button>
      {error && (
        <p role="alert" className="px-4 pb-3.5 text-[13px] text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
