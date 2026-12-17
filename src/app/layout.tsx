import ConversionTracking from "@/components/ConversionTracking";
import type { Metadata, Viewport } from "next";
import { brand, brandProperties } from "@/lib/brand";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { planosUrl } from "@/lib/planos";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { Analytics } from "@vercel/analytics/next";
import { siteConfig } from "@/lib/site";

const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim();
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });

const homeTitle = `Criação de Sites, Sistemas e Automação com IA | ${siteConfig.name}`;
const homeDescription =
  "A Koinonia Dev cria sites profissionais, lojas virtuais e sistemas sob medida e automatiza o atendimento com IA. Conheça os projetos e solicite um orçamento.";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: homeTitle,
    template: `%s | ${siteConfig.name}`,
  },
  description: homeDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: homeTitle,
    description: homeDescription,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${siteConfig.name}: sites, sistemas, e-commerces e automação com IA`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/branding/favicon_32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/site.webmanifest",
  verification: {
    google: "KnrXdl1SMr35WJeehSvFCZ6w4e-FS7HZ0gWRYQHjAP8",
  },
};

export const viewport: Viewport = {
  themeColor: brand.graphite,
};

// Dados estruturados para o Google (só com informação que já está no site).
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteConfig.url}/#organization`,
  name: siteConfig.name,
  slogan: siteConfig.slogan,
  description: siteConfig.description,
  url: siteConfig.url,
  logo: `${siteConfig.url}/branding/logo_principal_horizontal_color.png`,
  image: `${siteConfig.url}/og-image.png`,
  email: siteConfig.email,
  telephone: `+${siteConfig.whatsapp.number}`,
  areaServed: "BR",
  sameAs: [siteConfig.socials.instagram, siteConfig.socials.linkedin],
};

// Roda antes do primeiro paint para evitar flash do tema (FOUC).
// O site abre escuro, a não ser que a pessoa tenha escolhido o claro.
// O briefing abre claro: é um formulário longo, preenchido no celular durante o dia.
const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var claroPorPadrao = location.pathname.indexOf('/briefing') === 0 ||
      location.hostname === '${new URL(planosUrl).hostname}' || location.pathname === '/planos';
    if (stored === 'dark' || (stored !== 'light' && !claroPorPadrao)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // As variáveis das fontes ficam no <html> para o tema (:root) conseguir usá-las.
    <html
      lang="pt-BR"
      suppressHydrationWarning
      style={brandProperties as React.CSSProperties}
      className={`${jakarta.variable} ${inter.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className="flex min-h-dvh flex-col antialiased bg-background text-foreground">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-primary focus:px-4 focus:py-3 focus:font-semibold focus:text-primary-fg"
        >
          Pular para o conteúdo
        </a>
        <Navbar />
        <main id="conteudo" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <WhatsAppFloat />
        {gtmId && <ConversionTracking gtmId={gtmId} />}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
