"use client";

import { createContext, useCallback, useContext, useMemo, useState, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { AuthAlert } from "@/components/auth/auth-fields";
import { DocumentField } from "@/components/auth/identity-fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ButtonSpinner } from "@/components/ui/loading-state";
import { apiClient, errorMessage } from "@/lib/api/client";
import { documentError } from "@/lib/br-identity";

export type WriterContact = {
  hasDocument: boolean;
  documentKind: "CPF" | "CNPJ" | null;
  documentMasked: string | null;
  whatsapp: string | null;
  bio: string | null;
};

type DocumentStatus = {
  hasDocument: boolean;
  /** Chame depois de salvar o documento em qualquer tela: some o aviso da barra e o modal. */
  markDocumentSaved: () => void;
};

const DocumentStatusContext = createContext<DocumentStatus>({ hasDocument: true, markDocumentSaved: () => {} });

export const useDocumentStatus = () => useContext(DocumentStatusContext);

export function DocumentStatusProvider({ initial, children }: { initial: boolean; children: React.ReactNode }) {
  const [hasDocument, setHasDocument] = useState(initial);
  const markDocumentSaved = useCallback(() => setHasDocument(true), []);
  const value = useMemo(() => ({ hasDocument, markDocumentSaved }), [hasDocument, markDocumentSaved]);
  return <DocumentStatusContext.Provider value={value}>{children}</DocumentStatusContext.Provider>;
}

/** Salva o CPF/CNPJ (só pode ser informado uma vez). */
export const saveWriterDocument = (cpfCnpj: string) =>
  apiClient<WriterContact>("PUT", "/writer/account/document", { cpfCnpj });

/**
 * Pedido do CPF/CNPJ a cada entrada no estúdio enquanto o escritor não informar.
 * "Agora não" só fecha até a próxima vez que a página for carregada.
 */
export function DocumentGate() {
  const { hasDocument, markDocumentSaved } = useDocumentStatus();
  const pathname = usePathname();
  const router = useRouter();
  const [dismissed, setDismissed] = useState(false);
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Nas configurações o formulário já está na tela.
  const open = !hasDocument && !dismissed && !pathname.startsWith("/writer/settings");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const invalid = documentError(value);
    if (invalid) {
      setError(invalid);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const saved = await saveWriterDocument(value);
      markDocumentSaved();
      toast.success(`${saved?.documentKind ?? "Documento"} salvo. Obrigado!`);
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause, "Não foi possível salvar. Tente novamente."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && setDismissed(true)}>
      <DialogContent className="studio-shell gap-5 sm:max-w-md" showCloseButton={false}>
        <DialogHeader className="items-start text-left">
          <span className="mb-1 grid size-11 place-items-center rounded-xl bg-[var(--admin-sunken)] text-[var(--liquid-accent)]">
            <ShieldCheck className="size-5" aria-hidden />
          </span>
          <DialogTitle className="text-xl">Informe seu CPF ou CNPJ</DialogTitle>
          <DialogDescription className="leading-relaxed">
            Agora todo escritor precisa ser identificado. Isso protege seus leitores e a sua plataforma, e é exigido para
            receber pagamentos.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="grid gap-4" noValidate>
          <DocumentField id="gate-document" value={value} onChange={setValue} autoFocus />
          <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--liquid-muted)]">
            <LockKeyhole className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            O número não aparece para leitores. Depois de salvo, só o suporte pode alterá-lo.
          </p>
          {error && <AuthAlert tone="error">{error}</AuthAlert>}
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" onClick={() => setDismissed(true)} disabled={saving}>
              Agora não
            </Button>
            <Button type="submit" disabled={saving} className="bg-[var(--liquid-ink)] text-white hover:bg-[#35312a]">
              {saving ? (
                <>
                  <ButtonSpinner /> Salvando…
                </>
              ) : (
                "Salvar documento"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
