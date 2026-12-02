import { FileText, ScrollText, Trash2 } from "lucide-react";
import { BackButton } from "@/components/ui/back-button";
import { SettingsGroup, SettingsLink } from "@/components/settings/SettingsList";
import { DeleteAccount } from "./_components/DeleteAccount";
import { DownloadData } from "./_components/DownloadData";

export const metadata = { title: "Privacidade e dados" };

export default function PrivacySettingsPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <BackButton href="/reader/area/settings" className="mb-6" />
      <h1 className="text-[1.75rem] leading-tight text-[var(--liquid-ink)]">Privacidade e dados</h1>
      <p className="mt-2 mb-7 text-[15px] leading-relaxed text-[var(--liquid-muted)]">
        Seu caderno de oração, notas e grifos são visíveis só para você. O escritor vê apenas seu nome, e-mail e o quanto você
        acompanha o conteúdo dele.
      </p>

      <div className="grid gap-7">
        <SettingsGroup title="Seus dados">
          <DownloadData />
        </SettingsGroup>

        <SettingsGroup title="Documentos">
          <SettingsLink href="/privacidade" icon={ScrollText} title="Política de Privacidade" description="O que coletamos e por quê" />
          <SettingsLink href="/termos" icon={FileText} title="Termos de Uso" description="Regras do serviço" />
          <SettingsLink href="/excluir-conta" icon={Trash2} title="Como funciona a exclusão" description="O que é apagado e o que fica" />
        </SettingsGroup>

        <SettingsGroup title="Zona de perigo">
          <DeleteAccount />
        </SettingsGroup>
      </div>
    </div>
  );
}
