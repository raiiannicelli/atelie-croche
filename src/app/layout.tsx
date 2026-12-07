import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: "Ateliê de Crochê — Catálogo Artesanal & WhatsApp",
  description: "Catálogo autoral de peças de crochê feitas à mão. Escolha suas peças e envie seu pedido diretamente para o WhatsApp sem precisar de cadastro.",
  keywords: "crochê, bolsas de crochê, sousplat, amigurumi, artesanato, feitas à mão, catálogo whatsapp",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-[100dvh] flex flex-col bg-[#E9E1D4] text-[#2E2E2E]">
        {children}
      </body>
    </html>
  );
}
