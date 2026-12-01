"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { AuthAlert, AuthField } from "@/components/auth/auth-fields";
import { DocumentField, WhatsappField } from "@/components/auth/identity-fields";
import { Button } from "@/components/ui/button";
import { ButtonSpinner } from "@/components/ui/loading-state";
import { Textarea } from "@/components/ui/textarea";
import { apiClient, errorMessage } from "@/lib/api/client";
import { documentError, formatWhatsapp, whatsappError, whatsappPayload } from "@/lib/br-identity";
import { saveWriterDocument, useDocumentStatus, type WriterContact } from "../../../_components/DocumentStatus";

const BIO_MAX = 2000;

const primaryButton = "bg-[var(--liquid-ink)] text-white hover:bg-[#35312a]";

function Spinning({ busy, label, busyLabel }: { busy: boolean; label: string; busyLabel: string }) {
  return busy ? (
    <>
      <ButtonSpinner /> {busyLabel}
    </>
  ) : (
    <>{label}</>
  );
}

/** CPF/CNPJ (uma vez só), WhatsApp e apresentação da página pública. */
export function IdentityContactSection({ initial, publicUrl }: { initial: WriterContact | null; publicUrl: string | null }) {
  const [contact, setContact] = useState<WriterContact | null>(initial);

  if (!contact) {
    return (
      <p className="px-4 py-5 text-sm text-[var(--liquid-muted)]">
        Não foi possível carregar seus dados agora. Recarregue a página para tentar de novo.
      </p>
    );
  }

  return (
    <>
      <DocumentRow contact={contact} onSaved={setContact} />
      <ContactForm contact={contact} onSaved={setContact} publicUrl={publicUrl} />
    </>
  );
}

function DocumentRow({ contact, onSaved }: { contact: WriterContact; onSaved: (contact: WriterContact) => void }) {
  const router = useRouter();
  const { markDocumentSaved } = useDocumentStatus();
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (contact.hasDocument) {
    return (
      <div className="flex items-start gap-3 px-4 py-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--muted)] text-[var(--admin-good)]">
          <ShieldCheck className="size-[18px]" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium text-[var(--liquid-ink)]">{contact.documentKind ?? "Documento"}</p>
          <p className="font-mono text-sm tabular-nums text-[var(--liquid-muted)]">{contact.documentMasked}</p>
          <p className="mt-1 text-xs text-[var(--liquid-muted)]">Para alterar, fale com o suporte.</p>
        </div>
      </div>
    );
  }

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
      onSaved(saved);
      markDocumentSaved();
      toast.success(`${saved.documentKind ?? "Documento"} salvo.`);
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause, "Não foi possível salvar o documento."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4 px-4 py-5" noValidate>
      <div className="flex items-start gap-3 rounded-xl border border-[#ecd3a6] bg-[#fbf1df] px-3.5 py-3 text-sm text-[#5c4318]">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-[var(--admin-warn)]" aria-hidden />
        <p>
          <b className="font-semibold">CPF ou CNPJ obrigatório.</b> Todo escritor precisa ser identificado para manter a
          plataforma segura para os leitores. O número não aparece para ninguém além da equipe.
        </p>
      </div>
      <DocumentField id="settings-document" value={value} onChange={setValue} />
      {error && <AuthAlert tone="error">{error}</AuthAlert>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-xs text-[var(--liquid-muted)]">
          <LockKeyhole className="size-3.5" aria-hidden /> Só pode ser informado uma vez.
        </p>
        <Button type="submit" disabled={saving} className={primaryButton}>
          <Spinning busy={saving} label="Salvar documento" busyLabel="Salvando…" />
        </Button>
      </div>
    </form>
  );
}

function ContactForm({
  contact,
  onSaved,
  publicUrl,
}: {
  contact: WriterContact;
  onSaved: (contact: WriterContact) => void;
  publicUrl: string | null;
}) {
  const [whatsapp, setWhatsapp] = useState(contact.whatsapp ? formatWhatsapp(contact.whatsapp) : "");
  const [bio, setBio] = useState(contact.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = whatsapp !== (contact.whatsapp ? formatWhatsapp(contact.whatsapp) : "") || bio !== (contact.bio ?? "");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const invalid = whatsappError(whatsapp);
    if (invalid) {
      setError(invalid);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const saved = await apiClient<WriterContact>("PUT", "/writer/account/contact", {
        whatsapp: whatsappPayload(whatsapp),
        bio: bio.trim() ? bio.trim() : null,
      });
      onSaved(saved);
      setWhatsapp(saved.whatsapp ? formatWhatsapp(saved.whatsapp) : "");
      setBio(saved.bio ?? "");
      toast.success("Dados salvos.");
    } catch (cause) {
      setError(errorMessage(cause, "Não foi possível salvar."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-5 px-4 py-5" noValidate>
      <WhatsappField
        id="settings-whatsapp"
        value={whatsapp}
        onChange={setWhatsapp}
        hint="Usado só pela equipe do DevotionalApp para avisos importantes sobre a sua conta."
      />
      <AuthField
        id="settings-bio"
        label="Apresentação"
        hint={
          <span className="flex flex-wrap justify-between gap-2">
            <span>
              Aparece na sua página pública
              {publicUrl ? (
                <>
                  {" "}
                  (
                  <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-2 hover:text-[var(--liquid-ink)]">
                    ver página
                  </a>
                  )
                </>
              ) : null}
              . Conte quem você é e o que os leitores vão encontrar.
            </span>
            <span className="tabular-nums" aria-live="polite">
              {bio.length}/{BIO_MAX}
            </span>
          </span>
        }
      >
        <Textarea
          id="settings-bio"
          value={bio}
          onChange={(event) => setBio(event.target.value.slice(0, BIO_MAX))}
          maxLength={BIO_MAX}
          rows={5}
          placeholder="Ex.: Pastor há 15 anos, escrevo devocionais curtos para começar o dia com a Palavra…"
          className="min-h-32 rounded-xl border-[var(--input)] bg-[var(--reader-surface)] px-4 py-3 text-[15px] leading-relaxed"
        />
      </AuthField>
      {error && <AuthAlert tone="error">{error}</AuthAlert>}
      <div className="flex justify-end">
        <Button type="submit" disabled={saving || !dirty} className={primaryButton}>
          <Spinning busy={saving} label="Salvar contato e apresentação" busyLabel="Salvando…" />
        </Button>
      </div>
    </form>
  );
}
