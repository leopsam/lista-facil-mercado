import type { Metadata, Viewport } from "next";
import StyledComponentsRegistry from "./registry";
import PwaRegistration from "@/components/PwaRegistration";

export const metadata: Metadata = {
  title: "Lista Fácil Mercado 2.0",
  description: "Sua lista de compras de mercado, simples e compartilhada.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: { capable: true, title: "Lista Fácil", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#101218",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
        <PwaRegistration />
      </body>
    </html>
  );
}
