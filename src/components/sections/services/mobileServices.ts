import gsap from "gsap";
import styles from "./services.module.css";

function playGlass(card: HTMLElement, demo: boolean, finish: () => void) {
  const glass = card.querySelector<HTMLElement>("." + styles.glass)!;
  const image = glass.querySelector("img")!;
  if (!image.naturalWidth) return;
  glass.style.setProperty("--surface", `url("${image.currentSrc}")`);
  const art = glass.closest<HTMLElement>("[data-asset]")!;
  const select = gsap.utils.selector(glass);
  const intensity = demo ? 0.54 : 1;
  const tl = gsap.timeline({
    defaults: { ease: "power2.out" },
    onComplete: finish,
  });
  const pulse = (target: string | Element, at: number, stagger = 0) => {
    tl.fromTo(
      typeof target === "string" ? select(target) : target,
      { opacity: 0 },
      {
        opacity: intensity,
        duration: 0.17,
        repeat: 1,
        yoyo: true,
        stagger,
        ease: "sine.inOut",
      },
      at,
    );
  };
  const shine = (at: number) => {
    tl.fromTo(
      select("[data-sheen]"),
      { backgroundPosition: "110% center" },
      { backgroundPosition: "-10% center", duration: 0.63, ease: "sine.inOut" },
      at,
    );
  };
  card.setAttribute("data-playing", "");
  switch (art.dataset.asset) {
    case "sistemas": {
      const move = {
        duration: 0.39,
        repeat: 1,
        repeatDelay: 0.22,
        yoyo: true,
        ease: "power2.inOut",
      };
      tl.to(select("[data-lid]"), { ...move, y: -10 * intensity }, 0)
        .to(select("[data-base]"), { ...move, y: 6 * intensity }, 0)
        // Partindo de "none", o GSAP interpola o brilho a partir de zero (preto).
        .fromTo(
          select("[data-middle]"),
          { filter: "brightness(1)" },
          { ...move, filter: `brightness(${1 + 0.18 * intensity})` },
          0,
        );
      break;
    }
    case "sites":
      tl.to(
        glass,
        {
          transformPerspective: 900,
          rotationY: -8 * intensity,
          rotationX: 4.5 * intensity,
          scale: 1 + 0.04 * intensity,
          duration: 0.48,
          yoyo: true,
          repeat: 1,
          ease: "sine.inOut",
        },
        0,
      );
      pulse("[data-dot]", 0.08, 0.15);
      shine(0.23);
      break;
    case "ecommerce": {
      const lift = 0.34;
      const settle = { duration: 0.53, ease: "back.out(1.55)" };
      tl.to(
        glass,
        {
          y: -10 * intensity,
          rotation: -5 * intensity,
          scale: 1 + 0.04 * intensity,
          duration: lift,
        },
        0,
      )
        .to(art, { "--bag-lift": intensity, duration: lift }, 0)
        .to(glass, { y: 0, rotation: 0, scale: 1, ...settle }, lift)
        .to(art, { "--bag-lift": 0, ...settle }, lift);
      pulse("[data-inside]", 0.16);
      shine(0.13);
      break;
    }
    case "automacao-ia": {
      // Tronco e ramificações da esquerda para a direita, na ordem do SVG.
      const flow = [
        { start: 0.1, duration: 0.21 },
        { start: 0.3, duration: 0.34 },
        { start: 0.54, duration: 0.23 },
        { start: 0.59, duration: 0.34 },
      ];
      const blocks = select("[data-block]");
      pulse("[data-source]", 0);
      select("[data-wire]").forEach((wire, i) => {
        const { start, duration } = flow[i];
        const length = wire.querySelector("path")!.getTotalLength();
        tl.fromTo(
          wire,
          { strokeDasharray: `22 ${length + 24}`, strokeDashoffset: 24 },
          {
            strokeDashoffset: -length,
            duration,
            ease: "none",
          },
          start,
        );
        if (i > 0) pulse(blocks[i - 1], start + duration - 0.06);
      });
      shine(0.85);
      break;
    }
  }
  return tl.timeScale(demo ? 1.5 : 1);
}

// O próprio <details> preserva ativação por teclado, foco e semântica.
// A altura final continua intrínseca. Os ResizeObservers das pontes acompanham o li.
function animateDetails(
  card: HTMLElement,
  reduced: MediaQueryList,
  signal: AbortSignal,
) {
  const details = card.querySelector("details")!;
  const summary = details.querySelector("summary")!;
  let initial = 0;
  let resize: Animation | undefined;
  let reveal: Animation | undefined;
  function reset() {
    resize?.cancel();
    reveal?.cancel();
    card.removeAttribute("data-resizing");
  }
  summary.addEventListener(
    "click",
    () => {
      initial = reduced.matches ? 0 : card.offsetHeight;
    },
    { signal },
  );
  details.addEventListener(
    "toggle",
    () => {
      reset();
      if (!initial || reduced.matches || !card.animate) return;
      const start = initial;
      initial = 0;
      const end = card.offsetHeight;
      const style = getComputedStyle(card);
      const easing = style.getPropertyValue("--settle").trim() || "ease-out";
      const duration = parseFloat(style.getPropertyValue("--shift")) || 310;
      card.setAttribute("data-resizing", "");
      resize = card.animate(
        [{ height: start + "px" }, { height: end + "px" }],
        { duration, easing },
      );
      resize.onfinish = () => card.removeAttribute("data-resizing");
      const content = card.querySelector(
        "." + (details.open ? styles.features : styles.summary),
      );
      reveal = content?.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration,
        easing,
      });
    },
    { signal },
  );
  reduced.addEventListener("change", reset, { signal });
  signal.addEventListener("abort", reset);
}

export function mobileServices(
  section: HTMLElement,
  cards: HTMLElement[],
  reduced: MediaQueryList,
) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal, passive: true };
  const seen = new Set<HTMLElement>();
  const previewed = new Set<HTMLElement>();
  const visibleLinks = new Set<Element>();
  const animations = new Map<HTMLElement, gsap.core.Timeline>();
  const entrances = new Map<HTMLElement, gsap.core.Tween>();
  let active: HTMLElement | undefined;
  let nearest: Element | undefined;
  let timer = 0;
  let band: IntersectionObserver | undefined;
  section.setAttribute("data-mobile", "");

  function stop(card: HTMLElement) {
    animations.get(card)?.revert();
    animations.delete(card);
    card.removeAttribute("data-playing");
  }
  function play(card: HTMLElement, demo = false) {
    stop(card);
    if (
      reduced.matches ||
      document.hidden ||
      card.querySelector("details[open]")
    )
      return;
    const animation = playGlass(card, demo, () => stop(card));
    if (animation) animations.set(card, animation);
  }
  function highlight(card?: HTMLElement) {
    window.clearTimeout(timer);
    active?.removeAttribute("data-active");
    active = card;
    nearest?.toggleAttribute("data-nearest", !active);
    if (card) {
      card.setAttribute("data-active", "");
      timer = window.setTimeout(() => highlight(), 1650);
    }
  }
  // Uma faixa estreita de leitura mantém a escolha anterior durante os intervalos.
  function centerBand() {
    const height = window.innerHeight;
    // A viewport pode ficar sem altura durante rotação ou captura de página inteira.
    if (height < 10) return;
    band?.disconnect();
    const center = Math.round(height * 0.52);
    band = new IntersectionObserver(
      (entries) => {
        const item = entries.find((e) => e.isIntersecting);
        if (!item) return;
        nearest?.removeAttribute("data-nearest");
        nearest = item.target;
        nearest.toggleAttribute("data-nearest", !active);
      },
      { rootMargin: `${-center}px 0px ${center + 4 - height}px 0px` },
    );
    for (const card of cards) band.observe(card);
  }
  centerBand();
  window.addEventListener("resize", centerBand, options);

  const contact = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.98) visibleLinks.add(entry.target);
        else visibleLinks.delete(entry.target);
      }
      section.toggleAttribute("data-contact-visible", visibleLinks.size > 0);
    },
    { threshold: 0.98, rootMargin: "-76px 0px -4px" },
  );
  const view = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const card = entry.target.firstElementChild as HTMLElement;
        if (!entry.isIntersecting) {
          stop(card);
          entrances.get(card)?.progress(1);
          if (active === card) highlight();
          if (nearest === card) {
            nearest.removeAttribute("data-nearest");
            nearest = undefined;
          }
          continue;
        }
        if (!seen.has(card)) {
          seen.add(card);
          if (
            !reduced.matches &&
            !card.matches(":focus-within") &&
            !document.hidden
          ) {
            const intro = gsap.from(card, {
              opacity: 0,
              y: 26,
              scale: 0.97,
              duration: 0.52,
              ease: "power3.out",
              clearProps: "transform,opacity",
              onComplete: () => {
                entrances.delete(card);
              },
            });
            entrances.set(card, intro);
          }
        }
        if (entry.intersectionRatio >= 0.52 && !previewed.has(card)) {
          previewed.add(card);
          if (!active) play(card, true);
        }
      }
    },
    { threshold: [0, 0.52] },
  );

  function settle() {
    cards.forEach((card) => {
      entrances.get(card)?.progress(1);
      stop(card);
    });
  }
  reduced.addEventListener("change", settle, options);
  document.addEventListener("visibilitychange", settle, options);
  for (const card of cards) {
    animateDetails(card, reduced, listeners.signal);
    contact.observe(card.querySelector("." + styles.chat)!);
    // O li permanece no fluxo enquanto o article se desloca na entrada.
    view.observe(card.parentElement!);
    let start: { x: number; y: number } | undefined;
    const cancel = () => {
      start = undefined;
    };
    card.addEventListener(
      "pointerdown",
      (e) => {
        start = e.isPrimary ? { x: e.clientX, y: e.clientY } : undefined;
      },
      options,
    );
    card.addEventListener(
      "pointermove",
      (e) => {
        if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9)
          cancel();
      },
      options,
    );
    card.addEventListener("pointercancel", cancel, options);
    card.addEventListener(
      "focusin",
      () => entrances.get(card)?.progress(1),
      options,
    );
    card
      .querySelector("details")!
      .addEventListener("toggle", () => stop(card), options);
    card.addEventListener(
      "click",
      (e) => {
        if (e.detail && !start) return;
        cancel();
        const target = e.target as Element;
        if (target.closest("a,details")) return;
        entrances.get(card)?.progress(1);
        if (active && active !== card) stop(active);
        previewed.add(card);
        highlight(card);
        if (target.closest("button")) play(card);
      },
      options,
    );
  }

  return () => {
    listeners.abort();
    view.disconnect();
    band?.disconnect();
    contact.disconnect();
    settle();
    highlight();
    nearest?.removeAttribute("data-nearest");
    section.removeAttribute("data-mobile");
    section.removeAttribute("data-contact-visible");
    for (const card of cards)
      card
        .querySelector<HTMLElement>("." + styles.glass)!
        .style.removeProperty("--surface");
  };
}
