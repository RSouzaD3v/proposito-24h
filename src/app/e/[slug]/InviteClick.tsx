"use client";

import { useEffect } from "react";

/**
 * No iPhone, registra a visita para o app reconhecer o escritor na primeira abertura
 * (mesmo IP, até 2 horas). O IP chega à API pelo proxy do Next.
 */
export function InviteClick({ slug }: { slug: string }) {
  useEffect(() => {
    void fetch("/api/v1/public/invite-clicks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug }),
      keepalive: true,
    }).catch(() => undefined);
  }, [slug]);
  return null;
}
