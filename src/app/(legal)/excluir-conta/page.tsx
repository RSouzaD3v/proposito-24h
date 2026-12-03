import type { Metadata } from "next";
import Link from "next/link";
import { WebOnly } from "@/lib/app-mode";
import { LEGAL } from "@/lib/legal";
import { Item, LegalDoc, linkClass, List, Mail, Section } from "../_components/LegalDoc";

// Página pública exigida pelo Google Play: explica a exclusão sem precisar instalar o app.
export const metadata: Metadata = {
  title: `Excluir conta | ${LEGAL.appName}`,
  description: `Como excluir sua conta do ${LEGAL.appName} e o que acontece com os seus dados.`,
  alternates: { canonical: "/excluir-conta" },
};

export default function DeleteAccountPage() {
  return (
    <LegalDoc
      title="Como excluir sua conta"
      intro={
        <p>
          Você pode excluir sua conta do {LEGAL.appName} a qualquer momento, pelo app ou pelo site. A exclusão é imediata e
          definitiva: não é possível recuperar a conta depois.
        </p>
      }
    >
      <Section id="app" title="Pelo aplicativo">
        <List>
          <Item>Abra o app e toque em Perfil.</Item>
          <Item>Role até o fim, na seção Conta, e toque em Excluir conta.</Item>
          <Item>Digite sua senha e confirme.</Item>
        </List>
      </Section>

      <Section id="site" title="Pelo site">
        <List>
          <Item>
            Entre na sua conta e abra{" "}
            <WebOnly fallback="Configurações › Privacidade e dados">
              <Link href="/reader/area/settings/privacy" className={linkClass}>
                Configurações › Privacidade e dados
              </Link>
            </WebOnly>
            .
          </Item>
          <Item>Toque em Excluir conta, digite sua senha e confirme.</Item>
        </List>
        <p>
          Sem acesso à conta? Escreva para <Mail /> a partir do e-mail cadastrado pedindo a exclusão. Confirmamos que a conta é sua e
          excluímos em até 15 dias.
        </p>
      </Section>

      <Section id="o-que-acontece" title="O que acontece com os seus dados">
        <p>São apagados na hora:</p>
        <List>
          <Item>nome, e-mail, CPF/CNPJ e WhatsApp (a conta fica anônima e o e-mail fica livre para um novo cadastro);</Item>
          <Item>caderno de oração, incluindo as fotos, propósitos, notas e grifos da Bíblia;</Item>
          <Item>progresso de leitura, conteúdos concluídos, conquistas, quizzes e jogos;</Item>
          <Item>avaliações e reclamações que você publicou;</Item>
          <Item>aparelhos cadastrados para notificação e sessões abertas.</Item>
        </List>
        <p>
          Assinaturas ativas são canceladas junto com a conta, sem novas cobranças. Os registros de pagamento (valor, data e
          situação) ficam guardados, sem dados que identifiquem você, pelo prazo exigido pela legislação fiscal.
        </p>
        <p>
          Quer guardar uma cópia antes? Em Configurações › Privacidade e dados você pode baixar todos os seus dados.
        </p>
      </Section>

      <Section id="escritores" title="Contas de escritor">
        <p>
          Para não interromper o acesso dos leitores, a conta de escritor é excluída pelo suporte. Peça pelo e-mail <Mail support />.
        </p>
      </Section>
    </LegalDoc>
  );
}
