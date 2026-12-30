import type { Metadata, Viewport } from "next";
import { PwaRegistration } from "@/components/pwa-registration";
import { CartHydration } from "@/components/cart-hydration";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl() ? new URL(siteUrl()!) : undefined,
  title: { default: "BOSSA | Accesorios de moda", template: "%s | BOSSA" },
  description: "BOSSA, tienda online de accesorios de moda en Argentina.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "BOSSA", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#080808",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body>
        <PwaRegistration />
        <CartHydration />
        {children}
      </body>
    </html>
  );
}
