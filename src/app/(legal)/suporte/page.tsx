import type { Metadata } from "next";
import Link from "next/link";
import { WebOnly } from "@/lib/app-mode";
import { LEGAL } from "@/lib/legal";
import { Item, LegalDoc, linkClass, List, Mail, Section } from "../_components/LegalDoc";

// URL de suporte informada na App Store e no Google Play. Pública: abre sem login.
export const metadata: Metadata = {
  title: `Suporte | ${LEGAL.appName}`,
  description: `Ajuda com o ${LEGAL.appName}: acesso, senha, assinatura, Bíblia offline, notificações e como falar com a equipe.`,
  alternates: { canonical: "/suporte" },
};

export default function SupportPage() {
  return (
    <LegalDoc
      title="Suporte"
      intro={
        <p>
          Precisa de ajuda com o {LEGAL.appName}? Veja as respostas mais comuns abaixo. Se não resolver, escreva para <Mail support />{" "}
          que a nossa equipe responde por e-mail.
        </p>
      }
    >
      <Section id="contato" title="Fale com a gente">
        <p>
          E-mail: <Mail support />
        </p>
        <p>Para agilizar, conte no e-mail:</p>
        <List>
          <Item>o e-mail da sua conta no {LEGAL.appName};</Item>
          <Item>o que aconteceu e, se puder, um print da tela;</Item>
          <Item>
            se usa o app (iPhone ou Android) ou o site. A versão do app aparece no fim da tela Perfil.
          </Item>
        </List>
      </Section>

      <Section id="acesso" title="Não consigo entrar">
        <List>
          <Item label="Esqueci a senha">
            na tela de entrada, toque em Esqueci minha senha e siga o link que chega no seu e-mail. Confira também a caixa de spam.
          </Item>
          <Item label="E-mail não reconhecido">
            confira se é o mesmo e-mail usado no cadastro. Cada conta fica ligada ao escritor escolhido no cadastro.
          </Item>
        </List>
      </Section>

      <Section id="assinatura" title="Assinatura e pagamentos">
        {/* Aberta pelo app, a página não indica onde assinar nem leva ao site (App Store 3.1.1). */}
        <WebOnly
          fallback={
            <p>
              No app, a tela Perfil › Minha assinatura mostra se a sua assinatura está ativa e até quando. Para dúvidas sobre cobranças,
              recibos ou cancelamento, escreva para <Mail support />.
            </p>
          }
        >
          <p>
            A assinatura é feita e gerenciada pelo site. Para ver a situação, os recibos ou cancelar, entre na sua conta em{" "}
            <Link href="/reader/area" className={linkClass}>
              devotionalapp.com.br
            </Link>
            . No app, a tela Perfil › Minha assinatura mostra se ela está ativa.
          </p>
        </WebOnly>
        <p>
          Pagou e o conteúdo não liberou? Escreva para <Mail support /> com o comprovante.
        </p>
      </Section>

      <Section id="app" title="Uso do aplicativo">
        <List>
          <Item label="Sem internet">
            a Bíblia, os livros baixados e os conteúdos já abertos funcionam offline. O que você fizer é enviado quando a conexão voltar
            (Perfil › Uso offline).
          </Item>
          <Item label="Notificações não chegam">
            confira se as notificações do {LEGAL.appName} estão permitidas nos ajustes do aparelho e ligadas em Perfil ›
            Notificações.
          </Item>
          <Item label="Passo a passo de cada recurso">
            veja a{" "}
            <Link href="/docs/leitor" className={linkClass}>
              Central de ajuda do leitor
            </Link>
            .
          </Item>
        </List>
      </Section>

      <WebOnly>
        <Section id="escritores" title="Para escritores">
          <p>
            Dúvidas sobre publicação, recebimentos e a sua página estão na{" "}
            <Link href="/docs/escritor" className={linkClass}>
              Central de ajuda do escritor
            </Link>
            . Para o resto, fale com <Mail support />.
          </p>
        </Section>
      </WebOnly>

      <Section id="privacidade" title="Privacidade e conta">
        <List>
          <Item>
            <Link href="/privacidade" className={linkClass}>
              Política de Privacidade
            </Link>
          </Item>
          <Item>
            <Link href="/termos" className={linkClass}>
              Termos de Uso
            </Link>
          </Item>
          <Item>
            <Link href="/excluir-conta" className={linkClass}>
              Como excluir sua conta
            </Link>
          </Item>
        </List>
        <p>
          Pedidos sobre dados pessoais (LGPD) vão para <Mail />.
        </p>
      </Section>
    </LegalDoc>
  );
}
