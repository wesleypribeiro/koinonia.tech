import { whatsapp } from "./whatsapp";

export const siteConfig = {
  name: "Koinonia Dev",
  slogan: "Tecnologia com propósito",
  description:
    "Agência de desenvolvimento de software: sistemas sob medida, sites institucionais, e-commerces, automação com IA e consultoria.",
  // Endereço oficial. A Vercel redireciona koinoniadev.com.br para o www,
  // então canonical, sitemap e Open Graph precisam usar o www.
  url: "https://www.koinoniadev.com.br",
  email: "contato@koinoniadev.com.br", // PLACEHOLDER
  whatsapp,
  socials: {
    linkedin: "https://www.linkedin.com/company/koinonia.dev",
    instagram: "https://www.instagram.com/koinoniadev/",
    github: "https://github.com/koinonia-dev", // PLACEHOLDER
  },
} as const;

export type NavItem = { href: string; label: string };

export const navItems: NavItem[] = [
  { href: "/", label: "Início" },
  { href: "/#servicos", label: "Serviços" },
  { href: "/#portfolio", label: "Portfólio" },
  { href: "/#sobre", label: "Sobre Nós" },
  { href: "/#contato", label: "Contato" },
];
