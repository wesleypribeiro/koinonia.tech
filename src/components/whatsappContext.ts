import {
  whatsappLink,
  type ContactContext,
  type Section,
  type ServiceId,
} from "@/lib/whatsapp";

const regions: [string, Section][] = [
  ["#inicio", "hero"],
  ["#servicos", "services"],
  ["#portfolio", "portfolio"],
  ["#como-trabalhamos", "process"],
  ["#sobre", "about"],
  ["#contato", "contact"],
  ["footer", "footer"],
];

function visibleService(cards: HTMLElement[], top: number, bottom: number) {
  const visible = cards.flatMap((card) => {
    const box = card.getBoundingClientRect();
    const height = Math.min(box.bottom, bottom) - Math.max(box.top, top);
    if (height <= 0) return [];
    const id = card.querySelector<HTMLElement>("[data-track-service]")?.dataset
      .trackService as ServiceId | undefined;
    return [
      {
        id,
        open: !!card.querySelector("details[open]"),
        ratio: height / Math.min(box.height, bottom - top),
        distance: Math.abs(box.top + box.bottom - top - bottom),
      },
    ];
  });
  const expanded = visible
    .filter((item) => item.open)
    .sort((a, b) => a.distance - b.distance);
  if (expanded.length) return expanded[0].id;
  const [first, second] = visible.sort((a, b) => b.ratio - a.ratio);
  if (
    !first ||
    first.ratio < 0.5 ||
    (second && first.ratio - second.ratio < 0.12)
  )
    return;
  return first.id;
}

/** Só o link muda. O carrossel continua sendo o dono da seleção confirmada. */
export function watchWhatsApp(link: HTMLAnchorElement) {
  const header = document.querySelector<HTMLElement>("[data-home-header]");
  const sections = regions.flatMap(([selector, section]) => {
    const element = document.querySelector<HTMLElement>(selector);
    return element ? [{ element, section }] : [];
  });
  const portfolio = document.getElementById("portfolio");
  const services = document.getElementById("servicos");
  const cards = Array.from(
    document.querySelectorAll<HTMLElement>("#servicos [data-service]"),
  );
  let previous: Section | undefined;
  let lastKey = "";

  function update() {
    const top = header?.offsetHeight ?? 0;
    const middle = (top + innerHeight) / 2;
    const boxes = sections.map(({ element, section }) => ({
      box: element.getBoundingClientRect(),
      section,
    }));
    // Pequena zona de tolerância para oscilações da barra do navegador.
    const current =
      boxes.find(
        ({ box, section }) =>
          previous === section &&
          box.top <= middle + 10 &&
          box.bottom >= middle - 10,
      ) ?? boxes.find(({ box }) => box.top <= middle && box.bottom > middle);
    const section = current?.section;
    previous = section;
    const context: ContactContext = { section };
    if (section === "services")
      context.service = visibleService(cards, top, innerHeight);
    if (section === "portfolio" && portfolio?.dataset.currentProject) {
      context.project = {
        id: portfolio.dataset.currentProject,
        title: portfolio.dataset.currentProjectTitle ?? "",
      };
    }
    const key = [
      section,
      context.service,
      context.project?.id,
      context.project?.title,
    ].join("|");
    if (key === lastKey) return;
    lastKey = key;
    for (const [name, value] of Object.entries(
      whatsappLink("floating", context),
    )) {
      if (value === undefined) link.removeAttribute(name);
      else link.setAttribute(name, value);
    }
  }

  let center: IntersectionObserver | undefined;
  let visibility: IntersectionObserver | undefined;
  function observe() {
    center?.disconnect();
    visibility?.disconnect();
    const top = header?.offsetHeight ?? 0;
    const middle = Math.round((top + innerHeight) / 2);
    center = new IntersectionObserver(update, {
      rootMargin: `${12 - middle}px 0px ${middle + 12 - innerHeight}px 0px`,
    });
    for (const { element } of sections) center.observe(element);
    visibility = new IntersectionObserver(update, {
      rootMargin: `-${top}px 0px 0px 0px`,
      threshold: [0, 0.12, 0.5, 0.75, 0.88, 1],
    });
    for (const card of cards) visibility.observe(card);
    update();
  }

  const selection = new MutationObserver(update);
  if (portfolio)
    selection.observe(portfolio, {
      attributes: true,
      attributeFilter: ["data-current-project"],
    });
  const controller = new AbortController();
  const options = { signal: controller.signal, capture: true };
  window.addEventListener("resize", observe, options);
  window.addEventListener("pageshow", update, options);
  // O cabeçalho anima o padding. Recalcule apenas ao concluir a mudança de altura.
  header?.addEventListener(
    "transitionend",
    (event) => {
      if (
        event.target === header.firstElementChild &&
        event.propertyName === "padding-top"
      )
        observe();
    },
    options,
  );
  services?.addEventListener("toggle", update, options);
  // Reconfere antes da navegação nativa, inclusive por teclado e em nova aba.
  for (const event of [
    "focus",
    "pointerdown",
    "click",
    "auxclick",
    "contextmenu",
  ]) {
    link.addEventListener(event, update, options);
  }
  observe();
  return () => {
    controller.abort();
    center?.disconnect();
    visibility?.disconnect();
    selection.disconnect();
  };
}
