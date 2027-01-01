import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const schibstedGrotesk = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Alder | Everyday banking across USD, GBP, EUR, and NGN",
    template: "%s | Alder",
  },
  description:
    "Hold USD, GBP, EUR, and NGN in one account, organize income into Pockets, and spend abroad at the mid-market rate with instant card controls.",
  openGraph: {
    title: "Alder | Everyday banking across USD, GBP, EUR, and NGN",
    description:
      "Multi-currency consumer banking built for calm daily clarity: Pockets, transparent FX, local rails, and instant physical and virtual cards.",
    type: "website",
    siteName: "Alder",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7fafb",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${schibstedGrotesk.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas text-ink font-sans flex flex-col">
        {children}
      </body>
    </html>
  );
}
