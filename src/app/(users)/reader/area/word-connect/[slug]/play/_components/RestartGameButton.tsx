"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { apiClient, errorMessage } from "@/lib/api/client";

/** Volta o jogo para o nível 1. As moedas ficam; níveis já vencidos não pagam de novo. */
export default function RestartGameButton({ slug, className, variant = "outline" }: { slug: string; className?: string; variant?: "outline" | "default" }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function restart() {
    if (!window.confirm("Recomeçar o jogo do nível 1? Suas moedas continuam com você.")) return;
    setPending(true);
    setError(null);
    try {
      await apiClient("POST", `/reader/games/${encodeURIComponent(slug)}/restart`);
      window.location.reload();
    } catch (err) {
      setError(errorMessage(err, "Não foi possível recomeçar o jogo."));
      setPending(false);
    }
  }

  return (
    <div className={className}>
      <Button type="button" variant={variant} onClick={restart} disabled={pending} className="w-full gap-2">
        <RotateCcw className="size-4" aria-hidden />
        {pending ? "Recomeçando..." : "Recomeçar jogo"}
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-center text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
