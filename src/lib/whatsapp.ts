const number = "5512997152029";
const fallback =
  "Olá! Conheci a Koinonia Dev pelo site e gostaria de mais informações sobre os serviços de vocês.";
const institutional =
  "Olá! Conheci a Koinonia Dev pelo site e gostaria de conversar sobre um projeto para minha empresa.";
const contact =
  "Olá! Estava navegando pelo site da Koinonia Dev e gostaria de conversar sobre um projeto. Podemos falar?";

export const serviceMessages = {
  sistemas:
    "Olá! Vi no site da Koinonia Dev que vocês desenvolvem sistemas sob medida. Gostaria de entender como poderiam me ajudar a melhorar os processos da minha empresa.",
  sites:
    "Olá! Conheci a Koinonia Dev pelo site e tenho interesse em desenvolver um site profissional para minha empresa. Gostaria de saber como funciona e solicitar um orçamento.",
  ecommerce:
    "Olá! Tenho interesse em criar uma loja virtual para vender meus produtos pela internet. Gostaria de conhecer as soluções da Koinonia Dev.",
  automacao_ia:
    "Olá! Vi as soluções de automação e inteligência artificial no site da Koinonia Dev e gostaria de entender como aplicá-las ao meu negócio.",
};

const projects = new Map([
  [
    "artech",
    "Olá! Vi o projeto que vocês desenvolveram para a Artech Ar Condicionado e gostaria de conversar sobre um site para minha empresa.",
  ],
  [
    "cultura-americana",
    "Olá! Conheci o trabalho de vocês pelo projeto da Cultura Americana School e gostaria de saber como desenvolver algo semelhante para o meu negócio.",
  ],
  [
    "eduardo-silva",
    "Olá! Vi o site que vocês desenvolveram para o Eduardo Silva Pisos de Madeira e gostaria de apresentar meus serviços profissionalmente na internet também.",
  ],
  [
    "esfihou",
    "Olá! Vi o projeto do Esfihou Delivery no portfólio de vocês e gostaria de conhecer as possibilidades para o meu negócio.",
  ],
]);

export type ServiceId = keyof typeof serviceMessages;
export type Section =
  | "hero"
  | "services"
  | "portfolio"
  | "process"
  | "about"
  | "contact"
  | "footer";
type Location =
  | Section
  | "navbar"
  | "mobile_menu"
  | "floating"
  | "plans"
  | "bio"
  | "briefing";
export type ContactContext = {
  section?: Section;
  service?: ServiceId;
  project?: { id: string; title: string };
  // Texto livre dos fluxos já existentes de orçamento e briefing, nunca usado no tracking.
  message?: string;
};

function messageFor(location: Location, context: ContactContext) {
  if (context.message) return context.message;
  switch (location === "floating" ? context.section : location) {
    case "navbar":
    case "mobile_menu":
    case "hero":
      return institutional;
    case "services":
      return context.service
        ? serviceMessages[context.service]
        : "Olá! Conheci os serviços da Koinonia Dev e gostaria de entender qual solução seria mais adequada para minha empresa.";
    case "portfolio": {
      const project = context.project;
      if (!project) return fallback;
      return (
        projects.get(project.id) ??
        (project.title.trim()
          ? `Olá! Vi o projeto que vocês desenvolveram para ${project.title.trim()} e gostaria de conversar sobre um projeto semelhante para minha empresa.`
          : fallback)
      );
    }
    case "process":
      return "Olá! Conheci o processo de desenvolvimento da Koinonia Dev pelo site e gostaria de saber como podemos iniciar um projeto juntos.";
    case "about":
      return "Olá, Wesley! Conheci um pouco da história da Koinonia Dev pelo site e gostaria de conversar sobre uma ideia que tenho para o meu negócio.";
    case "contact":
    case "footer":
      return contact;
    default:
      return fallback;
  }
}

function url(message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export const whatsapp = {
  number,
  display: "(12) 99715-2029",
  href: url(fallback),
};

export function whatsappLink(location: Location, context: ContactContext = {}) {
  const floating = location === "floating";
  const section = floating ? context.section : location;
  return {
    href: url(messageFor(location, context)),
    "data-track-event": "whatsapp_click",
    "data-track-location": location,
    "data-track-type": floating ? "floating" : "direct",
    "data-track-section": floating ? context.section : undefined,
    "data-track-service": section === "services" ? context.service : undefined,
    "data-track-project":
      section === "portfolio" ? context.project?.id : undefined,
  };
}

export function planContact(plan: string) {
  return whatsappLink("plans", {
    message: `Olá! Vim pela página de planos e tenho interesse no ${plan}.`,
  });
}

export function briefingContact(company: string) {
  return whatsappLink("briefing", {
    message: `Oi! Acabei de enviar o briefing${company ? ` da empresa ${company}` : ""}.`,
  });
}
