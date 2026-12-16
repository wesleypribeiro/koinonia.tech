import gsap from "gsap";
import { assemblyLead, motion, processEnd } from "../sections/process/process";
import { smooth } from "./geometry";
import { montarK } from "./montarK";
import { flight, release, type Origin } from "./sculpturePath";

export function processAboutBridge(section: HTMLElement, host: HTMLElement) {
  const timeline = document.querySelector<HTMLElement>(
    "#como-trabalhamos [data-timeline]",
  );
  const fiber = timeline?.querySelector("svg");
  const sculpture = section.querySelector<HTMLElement>("[data-sculpture]");
  const picture = sculpture?.querySelector<HTMLImageElement>(
    "[data-metal] > picture img",
  );
  if (!timeline || !fiber || !sculpture || !picture) return;
  const anchors = Array.from(
    timeline.querySelectorAll<HTMLElement>("[data-anchor]"),
  );
  if (anchors.length !== 5) return;
  const state = { progress: 0 };
  const k = montarK(host, picture.currentSrc || picture.src);
  let origins: Origin[] = [];
  const phone = matchMedia("(max-width: 800px)");
  let mobile = false;
  let ready = false;
  let failed = false;
  const vertical = () =>
    getComputedStyle(timeline).getPropertyValue("--vertical").trim() === "1";
  function measure() {
    const bounds = section.getBoundingClientRect();
    const box = sculpture!.getBoundingClientRect();
    Object.assign(host.style, {
      left: box.left - bounds.left + "px",
      top: box.top - bounds.top + "px",
      width: box.width + "px",
      height: box.height + "px",
    });
    const inverse = k.svg.getScreenCTM()?.inverse();
    if (!inverse || !Number.isFinite(inverse.a) || !box.width) {
      origins = [];
      return;
    }
    const local = (x: number, y: number) =>
      new DOMPoint(x, y).matrixTransform(inverse);
    const unit = inverse.a;
    mobile = phone.matches && vertical();
    let titleRight = bounds.left;
    if (mobile) {
      const range = document.createRange();
      section.querySelectorAll("[data-title]").forEach((line) => {
        range.selectNodeContents(line);
        titleRight = Math.max(titleRight, range.getBoundingClientRect().right);
      });
    }
    const frame = {
      ...localBounds(bounds),
      titleRight: local(titleRight, 0).x,
      headerBottom: local(
        0,
        section.querySelector("header")!.getBoundingClientRect().bottom,
      ).y,
      copy: anchors.map((a) =>
        localBounds(a.parentElement!.lastElementChild!.getBoundingClientRect()),
      ),
      unit,
      mobile,
      vertical: vertical(),
    };
    function localBounds(rect: DOMRect) {
      const a = local(rect.left, rect.top),
        b = local(rect.right, rect.bottom);
      return { left: a.x, right: b.x, top: a.y, bottom: b.y };
    }
    origins = anchors.map((anchor, i) => {
      const rect = anchor.getBoundingClientRect();
      const start = local(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      );
      const [x, y] = k.pontos[i] ?? [1072, 371];
      return {
        route: flight(i, start, { x, y }, frame),
        radius: (rect.width * unit) / 2,
        seam: frame.top,
        unit,
        mobile,
      };
    });
  }

  const draw = () => {
    const p = state.progress;
    const enabled =
      ready &&
      !failed &&
      origins.length === 5 &&
      !section.hasAttribute("data-metal-fallback");
    // Troca atômica para o próprio picture estático, já carregado e com a
    // mesma caixa do SVG. Nunca há duas imagens parcialmente transparentes.
    const assembling = enabled && p < (mobile ? 0.95 : 0.96);
    section.toggleAttribute("data-mobile-assembly", mobile && enabled);
    if (mobile && enabled && p > 0.95 && p < 1) {
      const sweep = (p - 0.95) / 0.05;
      sculpture.style.setProperty(
        "--assembly-sweep",
        (sweep - 0.5) * 196 + "%",
      );
      sculpture.style.setProperty(
        "--assembly-glow",
        String(Math.sin(Math.PI * sweep)),
      );
    } else {
      sculpture.style.removeProperty("--assembly-sweep");
      sculpture.style.removeProperty("--assembly-glow");
    }
    section.toggleAttribute("data-assembling", assembling);
    anchors.forEach((a, i) =>
      a.toggleAttribute(
        "data-released",
        enabled && p > (mobile ? release : k.departure)[i],
      ),
    );
    if (assembling) {
      host.dataset.progress = p.toFixed(4);
      const reveal = smooth(p, 0.76, mobile ? 0.95 : 0.955);
      sculpture.style.opacity = String(reveal);
      sculpture.style.setProperty("--rise", String(1 - reveal));
      k.render(p, origins);
    } else {
      delete host.dataset.progress;
      sculpture.style.removeProperty("opacity");
      sculpture.style.removeProperty("--rise");
    }
  };
  const events = new AbortController();
  const options = { signal: events.signal };
  k.image.addEventListener(
    "load",
    () => {
      ready = picture.complete && !!picture.naturalWidth;
      draw();
    },
    options,
  );
  const fallback = () => {
    failed = true;
    draw();
  };
  k.svg.addEventListener("error", fallback, { ...options, capture: true });
  // <picture> pode selecionar outro arquivo quando a janela muda de largura.
  picture.addEventListener(
    "load",
    () => {
      if (picture.currentSrc !== k.image.getAttribute("href")) {
        ready = false;
        k.image.setAttribute("href", picture.currentSrc);
        draw();
      }
    },
    options,
  );
  picture.addEventListener("error", fallback, options);
  const media = gsap.matchMedia();
  let tween: gsap.core.Tween | undefined;
  media.add({ phone: phone.media, wide: "(min-width: 801px)" }, () => {
    measure();
    state.progress = 0;
    tween = gsap.to(state, {
      progress: 1,
      ease: "none",
      onUpdate: draw,
      scrollTrigger: {
        trigger: fiber,
        start: () =>
          processEnd(
            vertical(),
            mobile
              ? assemblyLead(
                  fiber.getBoundingClientRect().height,
                  window.innerHeight,
                )
              : 0,
          ),
        endTrigger: section,
        end: () => "top " + getComputedStyle(section).scrollMarginTop,
        scrub: phone.matches ? true : motion.scrub,
        onRefreshInit: measure,
        onRefresh: (self) => {
          state.progress = self.progress;
          draw();
        },
        onLeave: (self) => {
          if (!phone.matches) self.getTween()?.progress(1);
        },
        onLeaveBack: (self) => {
          if (!phone.matches) self.getTween()?.progress(1);
        },
      },
    });
    return () => {
      tween = undefined;
    };
  });
  let raf = 0;
  const refresh = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => tween?.scrollTrigger?.refresh());
  };
  const observer = new ResizeObserver(refresh);
  const resize = () => {
    if (phone.matches) refresh();
  };
  window.visualViewport?.addEventListener("resize", resize, options);
  observer.observe(sculpture);
  observer.observe(timeline);
  observer.observe(section.querySelector("header")!);
  for (const sibling of section.parentElement!.children) {
    if (sibling.tagName === "SECTION") observer.observe(sibling);
    if (sibling === section) break;
  }
  return () => {
    observer.disconnect();
    cancelAnimationFrame(raf);
    events.abort();
    media.revert();
    ready = false;
    draw();
    k.destroy();
  };
}
