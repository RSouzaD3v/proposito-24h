import { redirect } from "next/navigation";

/** As cores agora são escolhidas por cada leitor (Configurações > Aparência); links antigos voltam ao painel. */
export default function AdminPersonalizationMovedPage() {
  redirect("/admin");
}
