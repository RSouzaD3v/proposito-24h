"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

/** Volta para a página anterior; sem histórico (link aberto direto), leva ao início. */
export function BackButton({ fallbackHref, className }: { fallbackHref: string; className?: string }) {
  const router = useRouter();

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else window.location.href = fallbackHref;
  };

  return (
    <button type="button" onClick={goBack} className={className}>
      <ArrowLeft className="size-4" aria-hidden /> Voltar
    </button>
  );
}
