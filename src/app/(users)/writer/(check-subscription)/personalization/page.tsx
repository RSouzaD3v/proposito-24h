import { redirect } from "next/navigation";

/** As cores agora são escolhidas por cada leitor (Configurações > Aparência); links antigos voltam para as configurações. */
export default function PersonalizationMovedPage() {
  redirect("/writer/settings");
}
