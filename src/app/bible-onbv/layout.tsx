// bible/layout.tsx
import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/ui/back-button";
import { ReactNode } from "react";
import { BibleCredits } from "@/components/bible/BibleCredits";

export default function BibleLayout({ children }: { children: ReactNode }) {
    return (
        <main className="mx-auto max-w-5xl px-4 py-8">
            <header className="mb-8">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <BackButton href="/" label="Ir para início" />
                </div>
                <h1 className="text-3xl font-bold mt-2">Nova Bíblia Viva (ONBV)</h1>
                <p className="text-sm text-muted-foreground">
                    Navegue por livros, capítulos e versículos.
                </p>
                <Button asChild variant="outline" size="sm" className="mt-2 rounded-full">
                    <Link href="/bible-blivre">
                        <ArrowLeftRight />
                        Ir para Bíblia Livre (BLIVRE)
                    </Link>
                </Button>
            </header>
            {children}
            <BibleCredits className="mt-12 border-t pt-6" />
        </main>
    );
}