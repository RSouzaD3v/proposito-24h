/** Identificadores do app do leitor (devotionalapp-mobile/app.json) usados nos links de convite. */
export const APP_PACKAGE = "com.devotionalapp.leitor";
export const APP_SCHEME = "devotionalapp";

/** A Play Store guarda `referrer` e o app lê na primeira abertura (install referrer) para já escolher o escritor. */
export const playStoreUrl = (slug: string) =>
  `https://play.google.com/store/apps/details?id=${APP_PACKAGE}&referrer=${encodeURIComponent(`writer=${slug}`)}`;

/** Endereço do app na App Store; sem ele, a página de convite não mostra o botão do iPhone. */
export const appStoreUrl = () => process.env.APP_STORE_URL || null;

export const openInAppUrl = (slug: string) => `${APP_SCHEME}://e/${encodeURIComponent(slug)}`;
