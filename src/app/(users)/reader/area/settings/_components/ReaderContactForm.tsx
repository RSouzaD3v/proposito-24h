"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AuthAlert } from "@/components/auth/auth-fields";
import { WhatsappField } from "@/components/auth/identity-fields";
import { Button } from "@/components/ui/button";
import { ButtonSpinner } from "@/components/ui/loading-state";
import { apiClient, errorMessage } from "@/lib/api/client";
import { formatWhatsapp, whatsappError, whatsappPayload } from "@/lib/br-identity";

type ReaderContact = { name: string | null; email: string; whatsapp: string | null };

/** WhatsApp opcional do leitor, para avisos importantes. */
export function ReaderContactForm({ initialWhatsapp }: { initialWhatsapp: string | null }) {
  const [saved, setSaved] = useState(initialWhatsapp ? formatWhatsapp(initialWhatsapp) : "");
  const [value, setValue] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const invalid = whatsappError(value);
    if (invalid) return setError(invalid);
    setSaving(true);
    setError(null);
    try {
      const contact = await apiClient<ReaderContact>("PUT", "/reader/account/contact", { whatsapp: whatsappPayload(value) });
      const formatted = contact.whatsapp ? formatWhatsapp(contact.whatsapp) : "";
      setSaved(formatted);
      setValue(formatted);
      toast.success(formatted ? "WhatsApp salvo." : "WhatsApp removido.");
    } catch (cause) {
      setError(errorMessage(cause, "Não foi possível salvar."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4 px-4 py-4" noValidate>
      <WhatsappField
        id="reader-whatsapp"
        value={value}
        onChange={setValue}
        hint="Opcional. Usado só para avisos importantes sobre sua conta e assinaturas. Para remover, apague e salve."
      />
      {error && <AuthAlert tone="error">{error}</AuthAlert>}
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={saving || value === saved}
          className="h-10 rounded-full bg-[var(--liquid-accent)] px-5 font-bold text-[var(--liquid-on-accent)] hover:bg-[var(--liquid-accent)] hover:brightness-95"
        >
          {saving ? (
            <>
              <ButtonSpinner /> Salvando…
            </>
          ) : (
            "Salvar WhatsApp"
          )}
        </Button>
      </div>
    </form>
  );
}
