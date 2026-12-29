import type { Metadata } from "next";
import { Montserrat, Inter } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

const display = Montserrat({
  weight: "700",
  subsets: ["latin"],
  variable: "--display",
});
const body = Inter({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name + " | Siembra directa",
  description:
    "Barre-rastrojos, cuerpos acondicionadores y repuestos para sembradoras. Fabricación nacional en Río Tercero, Córdoba. Cotizá tu equipo.",
  robots: { index: !site.prototype, follow: !site.prototype },
  ...(!site.prototype && {
    alternates: { canonical: "/" },
    openGraph: {
      title: site.name,
      url: site.url,
      locale: "es_AR",
      type: "website",
      images: ["/editorial/lote.webp"],
    },
  }),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={display.variable + " " + body.variable}>
      <body>{children}</body>
    </html>
  );
}
