import { projects } from "./projects";

export const flourTones = ["#fff4da", "#ffd391", "#ffb34d", "#e98a32"];

export type OvenSceneConfig = {
  type: "oven";
  assets: { meat: string; cheese: string; basil: string };
};

export type PortfolioProject = {
  id: string;
  title: string;
  category: string;
  description: string;
  url: string;
  background: string;
  screenshot: string;
  extendedScreenshot?: string;
  extendedHeight?: number;
  scene?: OvenSceneConfig;
  current?: "fabric" | "wood" | "flour";
  alt: string;
  accent: string;
  ambient: string;
  position: string;
  mobilePosition: string;
};

// Reutiliza os links publicados sem alterar o catálogo da bio e das páginas de serviço.
function client(image: string) {
  const project = projects.find((item) => item.image === image);
  if (!project?.url)
    throw new Error(`Projeto sem endereço no catálogo: ${image}`);
  return { title: project.title, url: project.url };
}

export function media(id: string) {
  const base = `/assets/portfolio/${id}`;
  return {
    id,
    background: base + "/background.webp",
    screenshot: base + "/screenshot.webp",
    extendedScreenshot: base + "/screenshot-extended.webp",
  };
}

export const portfolio: PortfolioProject[] = [
  {
    ...client("/projetos/artech-ar-sjc.png"),
    ...media("artech"),
    category: "Climatização / Site institucional",
    description:
      "Conheça os serviços de climatização, calcule a potência ideal e peça um orçamento pelo WhatsApp.",
    alt: "Página da Artech com aparelho de ar-condicionado em uma sala e acesso ao orçamento.",
    accent: "#86e3ff",
    ambient: "#145b8d",
    position: "58% 50%",
    mobilePosition: "69% 50%",
  },
  {
    ...client("/projetos/cultura-americana-school.png"),
    ...media("cultura-americana"),
    category: "Educação / Site institucional",
    description:
      "Do teste de nível à escolha do curso e ao agendamento da primeira aula pelo WhatsApp.",
    alt: "Página da Cultura Americana School com Nova York ao fundo e opções de aula grátis e teste de nível.",
    current: "fabric",
    accent: "#e52e48",
    ambient: "#1846a2",
    position: "56% 50%",
    mobilePosition: "62% 50%",
  },
  {
    ...client("/projetos/es-restauracao.png"),
    ...media("eduardo-silva"),
    title: "Eduardo Silva — Pisos de Madeira",
    category: "Restauração de pisos / Site institucional",
    description:
      "Compare o antes e o depois da restauração, veja os trabalhos realizados e solicite um orçamento.",
    alt: "Página de Eduardo Silva com comparador de um piso de madeira antes e depois da restauração.",
    current: "wood",
    accent: "#ffc989",
    ambient: "#9b501d",
    position: "65% 54%",
    mobilePosition: "74% 50%",
  },
  {
    ...media("esfihou"),
    title: "Esfihou! Delivery",
    category: "Gastronomia / Delivery",
    description:
      "Cardápio digital, pedidos online e presença no Google para uma esfiharia em Capivari, Campos do Jordão.",
    url: "https://www.esfihoudelivery.com.br/",
    alt: "Página do Esfihou! Delivery com esfihas, cardápio e opções de pedido.",
    extendedHeight: 5270,
    accent: "#ffb34d",
    ambient: "#d95a13",
    position: "90% 50%",
    mobilePosition: "93% 50%",
    current: "flour",
    scene: {
      type: "oven",
      assets: {
        meat: "/assets/portfolio/esfihou/carne.webp",
        cheese: "/assets/portfolio/esfihou/queijo.webp",
        basil: "/assets/portfolio/esfihou/manjericao.webp",
      },
    },
  },
];
