import type { Metadata } from "next";
import Link from "next/link";
import { WebOnly } from "@/lib/app-mode";
import { controllerLine, LEGAL } from "@/lib/legal";
import { Item, LegalDoc, linkClass, List, Mail, Section, Table } from "../_components/LegalDoc";

export const metadata: Metadata = {
  title: `Política de Privacidade | ${LEGAL.appName}`,
  description: `Como o ${LEGAL.appName} coleta, usa, compartilha e protege os seus dados pessoais.`,
  alternates: { canonical: "/privacidade" },
};

export default function PrivacyPage() {
  return (
    <LegalDoc
      title="Política de Privacidade"
      intro={
        <>
          <p>
            Esta política explica quais dados pessoais o {LEGAL.appName} coleta quando você usa o aplicativo (iOS e Android) e o
            site, para que eles servem, com quem são compartilhados e como você controla tudo isso. Ela segue a Lei Geral de
            Proteção de Dados (Lei 13.709/2018, “LGPD”).
          </p>
          <p>
            Em resumo: usamos seus dados só para fazer o app funcionar. Não vendemos dados, não exibimos anúncios e não rastreamos
            você em outros apps ou sites. Você pode baixar uma cópia dos seus dados ou excluir a conta a qualquer momento.
          </p>
        </>
      }
    >
      <Section id="controlador" title="1. Quem é responsável pelos seus dados">
        <p>
          O controlador dos dados é {controllerLine()} (“nós”), responsável pelo {LEGAL.appName}.
        </p>
        <p>
          O {LEGAL.appName} é uma plataforma onde escritores, pastores e ministérios (“escritores”) publicam devocionais, orações,
          livros e outros conteúdos para os seus leitores. Quando você se cadastra pelo convite ou pela página de um escritor, a sua
          conta fica ligada a ele, e ele recebe parte dos seus dados, como descrito na seção 5.
        </p>
      </Section>

      <Section id="dados" title="2. Quais dados coletamos">
        <Table
          head={["Categoria", "O que é", "De onde vem"]}
          rows={[
            ["Cadastro", "Nome, e-mail, senha (guardada só como hash criptográfico) e o escritor que você segue", "Você, ao criar a conta"],
            ["Contato", "WhatsApp (opcional), para avisos importantes", "Você, nas configurações"],
            [
              "Pagamento",
              "CPF ou CNPJ, plano, situação da assinatura, valores e recibos de compras. Não guardamos dados de cartão",
              "Você, no checkout, e os processadores de pagamento",
            ],
            [
              "Conteúdo que você escreve",
              "Pedidos e anotações do caderno de oração, fotos que você anexa a eles, notas e grifos na Bíblia, avaliações e reclamações sobre escritores",
              "Você, ao usar esses recursos",
            ],
            [
              "Uso do app",
              "Conteúdos concluídos, progresso de leitura de livros e planos, propósitos de oração, conquistas, respostas de quiz e jogos, data do último acesso",
              "Gerados enquanto você usa o app",
            ],
            [
              "Aparelho e notificações",
              "Token de notificação, sistema (iOS/Android), nome do aparelho, fuso horário e horários dos lembretes",
              "Seu aparelho, quando você ativa as notificações",
            ],
            ["Preferências", "Tema, tamanho e fonte do texto e outros ajustes de leitura", "Você, nas configurações"],
            [
              "Perguntas ao Chat Bíblico",
              "O texto das perguntas que você faz ao assistente com inteligência artificial",
              "Você, ao usar o recurso",
            ],
          ]}
        />
        <p>
          Também usamos o endereço IP de cada acesso, por poucos instantes, para impedir abusos (limite de tentativas) e para
          reconhecer de qual convite você veio. Ele não é guardado no nosso banco de dados.
        </p>
        <p>
          <strong className="font-semibold text-[var(--liquid-ink)]">Dado sensível.</strong> Usar um aplicativo devocional e
          escrever pedidos de oração pode revelar a sua convicção religiosa, que a LGPD trata como dado sensível (art. 5º, II).
          Tratamos esse conteúdo só para prestar o serviço que você pediu, ele fica visível apenas para você e nunca é mostrado ao
          escritor ou a outros leitores.
        </p>
      </Section>

      <Section id="finalidades" title="3. Para que usamos e com qual base legal">
        <Table
          head={["Finalidade", "Base legal (LGPD)"]}
          rows={[
            ["Criar e manter a sua conta, liberar o conteúdo do escritor e sincronizar o app com o site", "Execução de contrato (art. 7º, V)"],
            ["Cobrar assinaturas e compras, emitir recibos e cumprir obrigações fiscais", "Execução de contrato e obrigação legal (art. 7º, II e V)"],
            ["Guardar o caderno de oração, notas, grifos e progresso", "Consentimento, que você dá ao usar cada recurso (art. 11, I)"],
            ["Enviar lembretes e avisos de conteúdo novo por notificação", "Consentimento, dado na permissão do aparelho (art. 7º, I)"],
            ["Recuperar a senha por e-mail e avisar sobre a conta", "Execução de contrato (art. 7º, V)"],
            ["Prevenir fraudes, abusos e acessos indevidos; moderar avaliações e reclamações", "Legítimo interesse (art. 7º, IX)"],
            ["Mostrar ao escritor números de alcance da comunidade dele", "Legítimo interesse (art. 7º, IX)"],
          ]}
        />
        <p>Não usamos seus dados para publicidade, para traçar perfis de marketing nem para decisões automatizadas sobre você.</p>
      </Section>

      <Section id="permissoes" title="4. Permissões do aplicativo">
        <List>
          <Item label="Notificações">para os lembretes do dia, de oração e avisos de conteúdo novo. Você pode desligar cada tipo no app.</Item>
          <Item label="Câmera e fotos">só quando você escolhe anexar uma imagem a um pedido do caderno de oração.</Item>
          <Item label="Áudio em segundo plano">para continuar tocando a leitura em voz alta com a tela bloqueada.</Item>
        </List>
        <p>
          O app não usa microfone, localização, contatos nem o identificador de publicidade do aparelho, e não faz rastreamento entre
          apps de outras empresas.
        </p>
      </Section>

      <Section id="compartilhamento" title="5. Com quem compartilhamos">
        <p>
          <strong className="font-semibold text-[var(--liquid-ink)]">Com o escritor que você segue.</strong> Ele vê seu nome, e-mail,
          data de cadastro e do último acesso, a situação da sua assinatura e números de engajamento (por exemplo, quantos conteúdos
          você concluiu). Avaliações que você publica aparecem com o seu nome. O escritor nunca vê o seu caderno de oração, suas notas,
          seu CPF ou seu WhatsApp.
        </p>
        <p>
          <strong className="font-semibold text-[var(--liquid-ink)]">Com fornecedores que operam o serviço</strong>, só com os dados
          necessários para cada tarefa e sob contrato:
        </p>
        <Table
          head={["Fornecedor", "Para quê", "Dados"]}
          rows={[
            ["Asaas (Brasil)", "Cobranças em Pix, boleto e cartão", "Nome, e-mail, CPF/CNPJ, valores"],
            ["Stripe (EUA)", "Cobranças em cartão", "E-mail, valores"],
            ["Expo, Apple e Google", "Entrega das notificações no aparelho", "Token de notificação e texto do aviso"],
            ["MailerSend", "Envio do e-mail de recuperação de senha", "E-mail e nome"],
            ["Cloudflare e Amazon Web Services", "Armazenamento das fotos e arquivos", "Imagens que você envia"],
            ["Google (Gemini)", "Respostas do Chat Bíblico", "Texto das perguntas, sem nome nem e-mail"],
            ["ElevenLabs", "Leitura em voz alta dos textos", "Apenas o texto do conteúdo publicado"],
            ["Railway e Vercel", "Hospedagem do servidor, banco de dados e site", "Todos os dados, armazenados com segurança"],
          ]}
        />
        <p>
          Também podemos compartilhar dados quando a lei ou uma ordem judicial exigir, ou para defender direitos em processo. Não
          vendemos nem alugamos dados pessoais.
        </p>
      </Section>

      <Section id="internacional" title="6. Transferência internacional">
        <p>
          Alguns fornecedores acima guardam ou processam dados fora do Brasil, principalmente nos Estados Unidos. Essas transferências
          seguem o art. 33 da LGPD e ocorrem com empresas que adotam cláusulas contratuais e padrões de segurança compatíveis com a lei
          brasileira.
        </p>
      </Section>

      <Section id="retencao" title="7. Por quanto tempo guardamos">
        <List>
          <Item label="Dados da conta e conteúdo que você escreve">enquanto a conta existir. Ao excluir a conta, são apagados na hora.</Item>
          <Item label="Pedidos do caderno, notas e grifos">até você apagá-los ou excluir a conta.</Item>
          <Item label="Registros de compras e assinaturas">pelo prazo exigido pela legislação fiscal (em geral 5 anos), sem nome, e-mail ou CPF depois da exclusão da conta.</Item>
          <Item label="Perguntas ao Chat Bíblico">não são guardadas no nosso banco; ficam só na memória do servidor durante a conversa.</Item>
          <Item label="Identificação de contas banidas">o e-mail ou CPF de quem foi banido por violar os Termos é mantido para impedir um novo cadastro.</Item>
        </List>
      </Section>

      <Section id="seguranca" title="8. Como protegemos">
        <p>
          Todo o tráfego usa conexão criptografada (HTTPS). Senhas e tokens de acesso são guardados só como hash. No celular, o acesso
          fica no armazenamento seguro do sistema (Keychain no iOS e Keystore no Android). O acesso interno aos dados é restrito a
          quem precisa dele para operar o serviço. Se houver um incidente de segurança com risco relevante, avisaremos você e a ANPD.
        </p>
      </Section>

      <Section id="direitos" title="9. Seus direitos e como exercê-los">
        <p>A LGPD (art. 18) garante a você, entre outros, o direito de:</p>
        <List>
          <Item>confirmar se tratamos seus dados e acessá-los;</Item>
          <Item>corrigir dados incompletos ou desatualizados;</Item>
          <Item>receber uma cópia dos seus dados em formato legível por máquina (portabilidade);</Item>
          <Item>pedir a exclusão dos dados e revogar o consentimento a qualquer momento;</Item>
          <Item>saber com quem compartilhamos os dados;</Item>
          <Item>opor-se a um tratamento e reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</Item>
        </List>
        <p>Você faz quase tudo sozinho, sem precisar pedir:</p>
        <List>
          <Item label="No site">
            em <WebOnly fallback="Configurações › Privacidade e dados">
              <Link href="/reader/area/settings/privacy" className={linkClass}>
                Configurações › Privacidade e dados
              </Link>
            </WebOnly>: baixar
            seus dados e excluir a conta.
          </Item>
          <Item label="No app">na tela Perfil: corrigir nome e WhatsApp (Contato), ajustar notificações, ver estas políticas e excluir a conta.</Item>
          <Item label="Por e-mail">
            para qualquer outro pedido, escreva para <Mail />. Respondemos em até 15 dias.
          </Item>
        </List>
        <p>
          Veja o passo a passo da exclusão em <Link href="/excluir-conta" className={linkClass}>Como excluir sua conta</Link>.
        </p>
      </Section>

      <Section id="cookies" title="10. Cookies e armazenamento local">
        <p>
          O site usa apenas um cookie essencial, que mantém você conectado, e o armazenamento do navegador para guardar preferências
          como o tema. O app guarda no aparelho uma cópia dos conteúdos para funcionar sem internet. Não usamos cookies de publicidade
          nem ferramentas de análise de terceiros.
        </p>
      </Section>

      <Section id="ia" title="11. Chat Bíblico e inteligência artificial">
        <p>
          As perguntas feitas ao Chat Bíblico são enviadas ao serviço Gemini, do Google, para gerar a resposta. Não enviamos seu nome
          nem seu e-mail junto. Evite escrever dados pessoais seus ou de outras pessoas nas perguntas. As respostas são geradas
          automaticamente e podem conter erros; elas não substituem orientação pastoral, médica ou profissional.
        </p>
      </Section>

      <Section id="criancas" title="12. Crianças e adolescentes">
        <p>
          O {LEGAL.appName} não é direcionado a menores de 13 anos. Adolescentes devem usar o app com o conhecimento e a autorização
          dos pais ou responsáveis. Se você souber de uma conta de criança criada sem autorização, escreva para <Mail /> e ela será
          excluída.
        </p>
      </Section>

      <Section id="alteracoes" title="13. Mudanças nesta política">
        <p>
          Podemos atualizar esta política quando o serviço mudar. A data no topo mostra a versão em vigor. Se a mudança for relevante,
          avisaremos pelo app ou por e-mail antes de ela valer.
        </p>
      </Section>

      <Section id="contato" title="14. Contato e encarregado de dados">
        <p>
          Encarregado pelo tratamento de dados (DPO): {LEGAL.dpo}. E-mail: <Mail />.
        </p>
        <p>
          Para dúvidas de uso, problemas técnicos ou pagamentos, fale com o suporte: <Mail support />.
        </p>
        <p>
          Se não ficar satisfeito com a nossa resposta, você pode procurar a ANPD em{" "}
          <a href="https://www.gov.br/anpd" className={linkClass} target="_blank" rel="noreferrer">
            gov.br/anpd
          </a>
          .
        </p>
      </Section>
    </LegalDoc>
  );
}
