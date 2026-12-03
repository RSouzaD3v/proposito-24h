"use client";

import { useSyncExternalStore, type ReactNode } from "react";

/**
 * "Modo app": páginas públicas (ajuda, suporte, termos) abertas pelo app com ?app=1.
 * A App Store não aceita que o app leve, mesmo por links, a telas de assinatura ou compra no site
 * (diretriz 3.1.1). Nesse modo somem a navegação e os links para a área logada e a página inicial.
 * A marca fica na sessão do navegador do app, então vale também nas páginas abertas a partir dali.
 */
const KEY = "devotionalapp:app-mode";

function readAppMode() {
  try {
    if (new URLSearchParams(window.location.search).get("app") === "1") {
      sessionStorage.setItem(KEY, "1");
      return true;
    }
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

const subscribe = () => () => {};

/** true dentro do app; false no navegador; null enquanto o servidor renderiza (ainda não se sabe). */
export function useAppMode(): boolean | null {
  return useSyncExternalStore(subscribe, readAppMode, () => null);
}

/** Só no navegador comum. Enquanto não se sabe, mostra o fallback (o conteúdo seguro para o app). */
export function WebOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return useAppMode() === false ? children : fallback;
}

/** Só dentro do app. */
export function AppOnly({ children }: { children: ReactNode }) {
  return useAppMode() ? children : null;
}
