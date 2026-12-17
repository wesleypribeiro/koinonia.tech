import { protectContent } from "../protectContent";

// Mesma faixa do carrossel, inclusive nos celulares deitados.
export const mobileLayout =
  "(max-width: 768px), (max-width: 960px) and (max-height: 500px) and (pointer: coarse)";

function listen() {
  const controller = new AbortController();
  const { signal } = controller;
  const events = { passive: true, capture: true, signal };
  document.body.setAttribute("data-home-touch", "");
  const contact = document.querySelector<HTMLElement>("[data-whatsapp-float]");
  const obstacles = [
    "#servicos header",
    "[data-service]",
    "#portfolio header",
    "#portfolio [data-moving]",
    "#portfolio nav button",
    "#portfolio nav p",
    "#como-trabalhamos header",
    "[data-timeline] li :is(h3,p)",
    "#sobre",
  ];
  if (contact) protectContent(contact, signal, obstacles.join(","));

  let press:
    | {
        id: number;
        target: HTMLElement;
        x: number;
        y: number;
        start: number;
        released: boolean;
      }
    | undefined;
  let timer = 0;
  let returning = false;
  function clear() {
    clearTimeout(timer);
    press?.target.removeAttribute("data-hold");
    press = undefined;
  }
  function cancel(e: PointerEvent) {
    if (press?.id === e.pointerId && !press.released) clear();
  }
  // O navegador continua responsável pelas âncoras e pela rolagem suave.
  document.addEventListener(
    "click",
    (event) => {
      returning =
        event.target instanceof Element &&
        !!event.target.closest('footer a[href="#inicio"]');
    },
    events,
  );
  document.addEventListener(
    "scrollend",
    () => {
      returning = false;
    },
    events,
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (returning) {
        returning = false;
        window.scrollTo({ top: scrollY, behavior: "instant" });
      }
      clear();
      if (!e.isPrimary || e.button !== 0 || !(e.target instanceof Element))
        return;
      const target = e.target.closest<HTMLElement>(
        "a[href], button:enabled, summary",
      );
      if (!target) return;
      const surface = target.closest<HTMLElement>("[data-service]") ?? target;
      if (
        surface.hasAttribute("data-service") ||
        target.matches(
          ':is(#inicio, #home-menu, #sobre, #contato) a[href^="https://wa.me/"]',
        )
      ) {
        const box = surface.getBoundingClientRect();
        surface.style.setProperty("--finger-x", e.clientX - box.left + "px");
        surface.style.setProperty("--finger-y", e.clientY - box.top + "px");
      }
      press = {
        target,
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        start: performance.now(),
        released: false,
      };
      target.setAttribute("data-hold", "");
    },
    events,
  );
  document.addEventListener(
    "pointermove",
    (e) => {
      if (
        press?.id === e.pointerId &&
        Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8
      )
        clear();
    },
    events,
  );
  document.addEventListener(
    "pointerup",
    (e) => {
      if (press?.id !== e.pointerId) return;
      // O toque rápido permanece visível por pelo menos 90 ms. O clique segue imediatamente.
      press.released = true;
      const remaining = 90 - (performance.now() - press.start);
      if (remaining > 0) timer = window.setTimeout(clear, remaining);
      else clear();
    },
    events,
  );
  document.addEventListener("pointercancel", cancel, events);
  document.addEventListener("lostpointercapture", cancel, events);
  document.addEventListener(
    "scroll",
    () => {
      if (press && !press.released) clear();
    },
    events,
  );
  document.addEventListener("visibilitychange", clear, events);
  window.addEventListener("blur", clear, events);
  window.addEventListener("resize", clear, events);
  return () => {
    controller.abort();
    clear();
    document.body.removeAttribute("data-home-touch");
  };
}

export function mobileFeedback() {
  const media = matchMedia(mobileLayout);
  let dispose: (() => void) | undefined;
  function sync() {
    dispose?.();
    dispose = media.matches ? listen() : undefined;
  }
  sync();
  media.addEventListener("change", sync);
  return () => {
    media.removeEventListener("change", sync);
    dispose?.();
  };
}
