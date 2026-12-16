import type { ServiceId } from "./whatsapp";

export type Service = {
  slug: string;
  href?: string;
  linkLabel?: string;
  title: string;
  summary: string;
  whatsappId: ServiceId;
  illustration: {
    file: string;
    width: number; // Porcentagem da largura do cartão, incluindo transparência.
    center: number;
    period: number;
    phase: number;
  };
  description: string;
  bullets: string[];
};

export const criacaoSitesPath = "/servicos/criacao-de-sites";

export const automacaoWhatsappPath = "/servicos/automacao-whatsapp";

export const services: Service[] = [
  {
    slug: "sistemas",
    title: "Sistemas sob medida",
    summary: "Organize pedidos, estoque e tarefas em um só lugar.",
    whatsappId: "sistemas",
    illustration: {
      file: "sistemas",
      width: 43,
      center: 80,
      period: 6.8,
      phase: -1.7,
    },
    description:
      "Desenvolvemos sistemas web sob medida — de painéis administrativos a plataformas completas — para automatizar processos, integrar dados e dar escala ao seu negócio.",
    bullets: [
      "Painéis e dashboards administrativos",
      "Integrações com APIs e serviços externos",
      "Automação de fluxos e relatórios",
    ],
  },
  {
    slug: "sites-institucionais",
    href: criacaoSitesPath,
    linkLabel: "Conheça a criação de sites",
    title: "Sites e landing pages",
    summary: "Apresente sua empresa e receba pedidos de orçamento.",
    whatsappId: "sites",
    illustration: {
      file: "sites",
      width: 44,
      center: 80,
      period: 7.4,
      phase: -5.2,
    },
    description:
      "Criamos sites institucionais e landing pages modernos, responsivos e otimizados para mecanismos de busca, que transmitem credibilidade e convertem visitantes em clientes.",
    bullets: [
      "Design responsivo e focado em conversão",
      "Performance e otimização para SEO",
      "Fácil de atualizar e evoluir",
    ],
  },
  {
    slug: "e-commerces",
    title: "E-commerce",
    summary: "Venda online e acompanhe cada pedido.",
    whatsappId: "ecommerce",
    illustration: {
      file: "ecommerce",
      width: 41,
      center: 79,
      period: 5.9,
      phase: -3.7,
    },
    description:
      "Construímos lojas virtuais completas, integradas a meios de pagamento, controle de estoque e gestão de pedidos, prontas para vender com segurança.",
    bullets: [
      "Integração com gateways de pagamento",
      "Gestão de produtos, estoque e pedidos",
      "Checkout rápido e seguro",
    ],
  },
  {
    slug: "automacao",
    href: automacaoWhatsappPath,
    linkLabel: "Conheça a automação de WhatsApp com IA",
    title: "Automação e IA",
    summary: "Automatize tarefas e agilize o atendimento.",
    whatsappId: "automacao_ia",
    illustration: {
      file: "automacao-ia",
      width: 39,
      center: 78,
      period: 7.9,
      phase: -0.4,
    },
    description:
      "Conectamos seus sistemas e canais com automações inteligentes: agentes e assistentes de IA, atendimento e disparos no WhatsApp e orquestração de fluxos com n8n — reduzindo trabalho manual e acelerando respostas.",
    bullets: [
      "Agentes e assistentes com IA",
      "Atendimento e automações no WhatsApp",
      "Agentes de IA que executam tarefas nos seus sistemas",
    ],
  },
];
