import type { Metadata } from "next";
import Link from "next/link";
import { controllerLine, LEGAL } from "@/lib/legal";
import { Item, LegalDoc, linkClass, List, Mail, Section } from "../_components/LegalDoc";

export const metadata: Metadata = {
  title: `Termos de Uso | ${LEGAL.appName}`,
  description: `Regras de uso do aplicativo e do site ${LEGAL.appName} para leitores e escritores.`,
  alternates: { canonical: "/termos" },
};

export default function TermsPage() {
  return (
    <LegalDoc
      title="Termos de Uso"
      intro={
        <p>
          Estes termos são o contrato entre você e {controllerLine()} (“nós”), para o uso do aplicativo e do
          site {LEGAL.appName}. Ao criar uma conta ou usar o serviço, você concorda com eles e com a{" "}
          <Link href="/privacidade" className={linkClass}>
            Política de Privacidade
          </Link>
          . Se não concordar, não use o serviço.
        </p>
      }
    >
      <Section id="servico" title="1. O que é o serviço">
        <p>
          O {LEGAL.appName} é uma plataforma em que escritores, pastores e ministérios (“escritores”) publicam devocionais, orações,
          citações, versículos, livros, planos de leitura e outros conteúdos cristãos para os seus leitores. O app também oferece
          Bíblia, caderno de oração, propósitos, quizzes, jogos, leitura em voz alta e um Chat Bíblico com inteligência artificial.
        </p>
        <p>Nós fornecemos a tecnologia. O conteúdo publicado é criado e de responsabilidade de cada escritor.</p>
      </Section>

      <Section id="conta" title="2. Sua conta">
        <List>
          <Item>Você precisa ter pelo menos 13 anos. Menores de 18 anos devem usar o serviço com autorização dos responsáveis.</Item>
          <Item>As informações do cadastro devem ser verdadeiras e você deve mantê-las atualizadas.</Item>
          <Item>A conta é pessoal. Guarde sua senha em sigilo; você responde pelo que for feito com ela.</Item>
          <Item>
            Você pode excluir a conta quando quiser, pelo app ou pelo site. Veja{" "}
            <Link href="/excluir-conta" className={linkClass}>
              como excluir sua conta
            </Link>
            .
          </Item>
        </List>
      </Section>

      <Section id="assinaturas" title="3. Assinaturas e compras">
        <List>
          <Item>
            Parte do conteúdo é gratuita e parte exige uma assinatura do escritor ou a compra de um livro. Preço, periodicidade e
            eventual período de teste aparecem antes do pagamento.
          </Item>
          <Item>
            As assinaturas e compras são feitas no site, e não pelo aplicativo. O pagamento é processado pelo Asaas ou pela Stripe;
            não recebemos nem guardamos os dados do seu cartão.
          </Item>
          <Item>
            A assinatura renova automaticamente ao fim de cada período até ser cancelada. Você pode cancelar em Configurações › Minha
            assinatura; o acesso continua até o fim do período já pago.
          </Item>
          <Item label="Direito de arrependimento (7 dias)">
            como a contratação é feita pela internet, você tem o direito, garantido pelo art. 49 do Código de Defesa do Consumidor, de
            desistir de qualquer assinatura ou compra em até 7 dias corridos a partir da contratação, sem precisar justificar. Nesse
            caso, devolvemos integralmente todos os valores pagos, pelo mesmo meio de pagamento, e o acesso ao conteúdo pago é
            encerrado. Para exercer esse direito, escreva para <Mail support /> dentro do prazo, a partir do e-mail
            cadastrado. Depois dos 7 dias, valores de períodos já iniciados não são reembolsados, salvo falha nossa ou outra exigência
            legal.
          </Item>
          <Item>Se o pagamento falhar, o acesso ao conteúdo pago pode ser suspenso até a regularização.</Item>
        </List>
      </Section>

      <Section id="uso" title="4. Uso permitido">
        <p>Ao usar o serviço, você se compromete a não:</p>
        <List>
          <Item>copiar, revender ou redistribuir conteúdo pago, nem compartilhar sua conta para dar acesso a outras pessoas;</Item>
          <Item>publicar avaliações ou reclamações falsas, ofensivas, discriminatórias ou com dados pessoais de terceiros;</Item>
          <Item>tentar acessar contas, dados ou áreas sem autorização, ou atrapalhar o funcionamento do serviço;</Item>
          <Item>usar robôs ou meios automáticos para extrair conteúdo;</Item>
          <Item>usar o serviço para qualquer finalidade ilegal.</Item>
        </List>
        <p>
          Se você violar estes termos, podemos remover conteúdo, suspender ou banir a conta. Em casos graves, o e-mail ou CPF pode
          ser bloqueado para novos cadastros.
        </p>
      </Section>

      <Section id="seu-conteudo" title="5. O que você escreve">
        <p>
          Pedidos de oração, anotações, grifos e fotos do caderno continuam sendo seus e ficam visíveis só para você. Você nos
          autoriza a guardá-los e processá-los apenas para exibi-los a você e sincronizá-los entre seus aparelhos. Avaliações que
          você publica podem ser exibidas com o seu nome na página do escritor ou do livro, e podem ser ocultadas pela moderação.
        </p>
      </Section>

      <Section id="propriedade" title="6. Propriedade intelectual">
        <p>
          Os textos, áudios, imagens e livros publicados pertencem aos respectivos escritores ou a quem detém os direitos. Os textos
          bíblicos seguem as licenças de cada tradução. O app, a marca e o código do {LEGAL.appName} são nossos. O uso do serviço dá a
          você uma licença pessoal, não exclusiva e intransferível para ler o conteúdo, sem direito de reprodução comercial.
        </p>
      </Section>

      <Section id="escritores" title="7. Regras para escritores">
        <List>
          <Item>
            O escritor é o único responsável pelo que publica, inclusive por ter os direitos sobre o material e pela veracidade das
            informações dos planos que oferece.
          </Item>
          <Item>
            O escritor pode ver dados de cadastro e de engajamento dos leitores da sua comunidade, como descrito na Política de
            Privacidade, e deve usá-los apenas para se relacionar com esses leitores, respeitando a LGPD. É proibido vendê-los ou
            usá-los para envio de spam.
          </Item>
          <Item>
            Preço, comissão da plataforma, fidelidade e multa por cancelamento antecipado da assinatura do escritor aparecem na oferta
            aceita no momento da contratação.
          </Item>
          <Item>
            Podemos suspender ou remover escritores e conteúdos que violem a lei ou estes termos. A exclusão da conta de escritor é
            feita pelo suporte, para não interromper sem aviso o acesso dos leitores.
          </Item>
        </List>
      </Section>

      <Section id="ia" title="8. Chat Bíblico e recursos automáticos">
        <p>
          As respostas do Chat Bíblico e a leitura em voz alta são geradas por inteligência artificial e podem conter erros ou
          imprecisões. Elas servem como apoio ao estudo e não substituem a leitura da Bíblia, o aconselhamento pastoral nem orientação
          médica, psicológica ou jurídica.
        </p>
      </Section>

      <Section id="disponibilidade" title="9. Disponibilidade e mudanças no serviço">
        <p>
          Trabalhamos para manter o serviço no ar, mas ele pode ficar indisponível por manutenção, falhas de terceiros ou motivos
          fora do nosso controle. Podemos mudar, incluir ou retirar recursos. Se uma mudança afetar algo que você pagou, avisaremos
          com antecedência e você poderá cancelar.
        </p>
      </Section>

      <Section id="responsabilidade" title="10. Limitação de responsabilidade">
        <p>
          Na extensão permitida pela lei, não respondemos por conteúdo publicado por escritores, por decisões que você tome com base
          no conteúdo ou nas respostas automáticas, nem por danos indiretos causados por indisponibilidade do serviço. Nada nestes
          termos limita os direitos que o Código de Defesa do Consumidor garante a você.
        </p>
      </Section>

      <Section id="lojas" title="11. App Store e Google Play">
        <p>Se você baixou o app pela App Store (Apple) ou pelo Google Play (Google):</p>
        <List>
          <Item>
            este contrato é entre você e nós, e não com a Apple ou o Google, que não são responsáveis pelo app nem pelo seu conteúdo;
          </Item>
          <Item>
            a Apple e o Google não têm obrigação de prestar manutenção ou suporte ao app; o suporte é nosso, pelo e-mail <Mail support />;
          </Item>
          <Item>
            qualquer reclamação sobre o app (funcionamento, conformidade legal, propriedade intelectual ou defeito) deve ser feita a
            nós, e não à Apple ou ao Google;
          </Item>
          <Item>
            se o app não funcionar como prometido, você pode avisar a Apple, que poderá reembolsar o valor pago pelo app, se houver;
            fora isso, a Apple não tem outra obrigação de garantia;
          </Item>
          <Item>
            você declara que não está em país sujeito a embargo dos Estados Unidos nem em lista de pessoas proibidas pelo governo
            americano;
          </Item>
          <Item>
            a Apple e suas subsidiárias são terceiras beneficiárias destes termos e, ao aceitá-los, podem exigi-los de você;
          </Item>
          <Item>você também deve seguir as regras de uso da loja de onde baixou o app.</Item>
        </List>
      </Section>

      <Section id="encerramento" title="12. Encerramento">
        <p>
          Você pode parar de usar o serviço e excluir a conta a qualquer momento. Podemos encerrar contas que violem estes termos, com
          aviso por e-mail sempre que possível.
        </p>
      </Section>

      <Section id="alteracoes" title="13. Mudanças nestes termos">
        <p>
          Podemos atualizar estes termos. A data no topo mostra a versão em vigor. Mudanças relevantes serão avisadas pelo app ou por
          e-mail antes de valer; se continuar usando o serviço depois disso, você concorda com a nova versão.
        </p>
      </Section>

      <Section id="lei" title="14. Lei aplicável e contato">
        <p>
          Estes termos seguem as leis do Brasil. {LEGAL.forum
            ? `Fica eleito o foro da comarca de ${LEGAL.forum}, sem prejuízo do direito do consumidor de propor ação no foro do seu domicílio.`
            : "Eventuais disputas serão resolvidas no foro do domicílio do consumidor."}
        </p>
        <p>
          Dúvidas, suporte, reembolsos ou denúncias: <Mail support />. Assuntos de privacidade e dados pessoais: <Mail />.
        </p>
      </Section>
    </LegalDoc>
  );
}
