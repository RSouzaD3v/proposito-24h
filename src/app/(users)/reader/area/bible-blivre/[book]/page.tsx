import { BibleBookPage } from "@/components/bible/BibleBookPage";

export const metadata = { title: "Bíblia (BLIVRE)" };

export default async function Page({ params }: { params: Promise<{ book: string }> }) {
  const { book } = await params;
  return <BibleBookPage version="BLIVRE" abbrev={decodeURIComponent(book)} />;
}
