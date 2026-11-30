export type Project = {
  title: string;
  category: string;
  description: string;
  image?: string; // PLACEHOLDER: caminho em /public (ex.: "/projetos/exemplo.png")
  url?: string; // PLACEHOLDER: link do projeto, se houver
};

// PLACEHOLDER: substitua pelos projetos reais da Koinonia Dev.
export const projects: Project[] = [
  {
    title: "Cultura Americana School",
    category: "Plataforma Educacional & Lead Capture",
    description:
      "Plataforma educacional moderna com teste interativo de nivelamento em inglês (com áudio e vídeo), modais glassmórficos de captura e qualificação de leads e integração com WhatsApp.",
    image: "/projetos/cultura-americana-school.png",
    url: "https://culturaamericanaschool.com.br/",
  },
  {
    title: "Eduardo Silva Pisos de Madeira",
    category: "Site Institucional & Negócio Local",
    description:
      "Site de uma página para restauração de pisos de madeira em São José dos Campos, com comparador interativo de antes e depois, galerias de trabalhos e vídeos do serviço, SEO local e orçamento direto pelo WhatsApp.",
    image: "/projetos/es-restauracao.png",
    url: "https://www.esrestauracao.com.br/",
  },
];
