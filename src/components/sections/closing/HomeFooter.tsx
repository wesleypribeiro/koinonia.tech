import { whatsappLink } from "@/lib/whatsapp";
import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { InstagramIcon, LinkedinIcon } from "@/components/icons/SocialIcons";
import { automacaoWhatsappPath, criacaoSitesPath } from "@/lib/services";
import { navItems, siteConfig } from "@/lib/site";
import BrandSymbol from "../hero/BrandSymbol";
import styles from "./footer.module.css";

const links = navItems.flatMap(({ href, label }) => {
  if (href === "/#sobre")
    return [
      { href: "#como-trabalhamos", label: "Como trabalhamos" },
      { href: "#sobre", label: "Sobre" },
    ];
  return [{ href: href === "/" ? "#inicio" : href.slice(1), label }];
});

export default function HomeFooter() {
  const [name, suffix] = siteConfig.name.split(" ");
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.columns} data-columns="">
          <div className={styles.identity}>
            <a href="#inicio" aria-label="Koinonia Dev — Início">
              <BrandSymbol />
              <span>
                {name}
                <br />
                {suffix}
              </span>
            </a>
            <p>{siteConfig.slogan}</p>
          </div>
          <nav aria-labelledby="footer-nav">
            <h2 id="footer-nav">Navegação</h2>
            <ul>
              {links.map(({ href, label }) => (
                <li key={href}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.contacts}>
            <h2>Contato</h2>
            <a
              {...whatsappLink("footer")}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp (abre em nova aba)"
            >
              <WhatsAppIcon /> WhatsApp <ArrowUpRight aria-hidden="true" />
            </a>
            <a href={`mailto:${siteConfig.email}`}>
              <Mail aria-hidden="true" /> E-mail{" "}
              <ArrowUpRight aria-hidden="true" />
            </a>
            <p>Segunda a sexta, das 9h às 18h</p>
          </div>
          <nav aria-labelledby="footer-social" className={styles.social}>
            <h2 id="footer-social">Redes sociais</h2>
            <div>
              <a
                href={siteConfig.socials.instagram}
                aria-label="Instagram (abre em nova aba)"
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon />
              </a>
              <a
                href={siteConfig.socials.linkedin}
                aria-label="LinkedIn (abre em nova aba)"
                target="_blank"
                rel="noopener noreferrer"
              >
                <LinkedinIcon />
              </a>
            </div>
          </nav>
          <a className={styles.top} href="#inicio" aria-label="Voltar ao topo">
            <ArrowUp aria-hidden="true" />
          </a>
        </div>
        <div className={styles.bottom}>
          <small>
            © {new Date().getFullYear()} {siteConfig.name}. Todos os direitos
            reservados.
          </small>
          <nav aria-label="Páginas de serviços">
            <Link prefetch={false} href={criacaoSitesPath}>
              Criação de sites
            </Link>
            <Link prefetch={false} href={automacaoWhatsappPath}>
              Automação de WhatsApp com IA
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
