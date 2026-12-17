"use client";

import { whatsappLink } from "@/lib/whatsapp";
import { useSelectedLayoutSegment } from "next/navigation";
import HomeFooter from "./sections/closing/HomeFooter";
import Link from "next/link";
import { automacaoWhatsappPath, criacaoSitesPath } from "@/lib/services";
import { navItems, siteConfig } from "@/lib/site";
import WhatsAppIcon from "./icons/WhatsAppIcon";
import { InstagramIcon, LinkedinIcon } from "./icons/SocialIcons";
import Brand from "./Brand";

export default function Footer() {
  const segment = useSelectedLayoutSegment();
  if (segment === "planos") return null;
  if (segment === null) return <HomeFooter />;

  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-border bg-muted text-muted-fg">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        {/* Marca */}
        <div>
          <Brand />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">{siteConfig.description}</p>
        </div>

        {/* Navegação */}
        <nav aria-label="Rodapé">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-foreground">Navegação</h2>
          <ul className="mt-2">
            <li>
              <Link prefetch={false} href={criacaoSitesPath} className="inline-flex min-h-11 items-center text-sm hover:text-primary">
                Criação de sites
              </Link>
            </li>
            <li>
              <Link prefetch={false} href={automacaoWhatsappPath} className="inline-flex min-h-11 items-center text-sm hover:text-primary">
                Automação de WhatsApp com IA
              </Link>
            </li>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link prefetch={false} href={item.href} className="inline-flex min-h-11 items-center text-sm transition-colors hover:text-primary">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contato + redes */}
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-foreground">Contato</h2>
          <ul className="mt-2 text-sm">

            <li>
              <a
                {...whatsappLink("footer")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 transition-colors hover:text-primary"
              >
                <WhatsAppIcon className="h-4 w-4" />
                WhatsApp
              </a>
            </li>
          </ul>

          <div className="mt-5 flex items-center gap-3">

            <a
              href={siteConfig.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border text-muted-fg transition-colors hover:border-primary hover:text-primary"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>

            <a
              href={siteConfig.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border text-muted-fg transition-colors hover:border-primary hover:text-primary"
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>

          </div>
        </div>
      </div>

      <div className="border-t border-border px-4 py-6 text-center text-sm sm:px-6 lg:px-8">
        © {year} {siteConfig.name}. Todos os direitos reservados.
      </div>
    </footer>
  );
}
