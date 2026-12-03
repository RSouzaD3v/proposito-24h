/**
 * Passos do tour de primeiro acesso da área do leitor.
 * `target` aponta para um elemento com `data-tour="<target>"`; sem target, o passo
 * aparece centralizado. Passos cujo alvo não está na tela são pulados.
 */
export interface TourStep {
  target?: string;
  title: string;
  body: string;
}

export const READER_TOUR_VERSION = "v1";

export const READER_TOUR_STEPS: TourStep[] = [
  {
    title: "Boas-vindas ao seu tempo com Deus",
    body: "Em um minuto mostramos onde fica cada recurso. Você pode pular agora e rever o tour quando quiser em Configurações.",
  },
  {
    target: "journey-today",
    title: "Sua jornada de hoje",
    body: "Todo dia chegam quatro passos: uma citação, uma passagem, o devocional e uma oração. Toque em um passo para ler. Quando houver áudio, dá para ouvir ali mesmo. O círculo fica verde quando você conclui.",
  },
  {
    target: "week",
    title: "Perdeu um dia?",
    body: "Você pode voltar e fazer a jornada de ontem. Os outros dias da semana ficam bloqueados.",
  },
  {
    target: "explore",
    title: "Explore",
    body: "Atalhos para o Caderno de Oração, o plano Bíblia em 365 Dias, a Biblioteca de ebooks e o Dashboard Bíblico com o seu progresso.",
  },
  {
    target: "nav-bible",
    title: "Bíblia",
    body: "A Bíblia completa na Nova Bíblia Viva e na Bíblia Livre. Busque passagens, marque destaques e peça ao chat bíblico a explicação de um versículo.",
  },
  {
    target: "nav-journal",
    title: "Caderno de oração",
    body: "Anote seus pedidos e marque como respondidos quando Deus agir. Eles ficam guardados para você relembrar.",
  },
  {
    target: "nav-journey",
    title: "Jornada",
    body: "Acompanhe quantos devocionais, versículos e citações você já leu e veja suas conquistas.",
  },
  {
    target: "nav-games",
    title: "Games",
    body: "Quiz bíblico e Conectar Palavras para aprender enquanto se diverte.",
  },
  {
    target: "atmosphere",
    title: "Atmosfera devocional",
    body: "Sons ambientes para acompanhar a leitura. O som continua tocando enquanto você navega pelo app.",
  },
  {
    target: "theme",
    title: "Tema claro ou escuro",
    body: "Troque o tema para ler com conforto de dia ou à noite.",
  },
  {
    target: "bible-chat",
    title: "Chat bíblico",
    body: "Tire dúvidas sobre passagens e temas da Bíblia a qualquer momento.",
  },
  {
    target: "settings",
    title: "Seu perfil",
    body: "Aqui ficam sua assinatura, a aparência, a senha e a central de ajuda. É aqui também que você revê este tour.",
  },
];

export function readerTourKey(userId: string) {
  return `reader-tour:${READER_TOUR_VERSION}:${userId}`;
}
