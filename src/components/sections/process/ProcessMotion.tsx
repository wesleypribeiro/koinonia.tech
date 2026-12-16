"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import {
  assemblyLead,
  curve,
  motion,
  processEnd,
  processFrame,
} from "./process";
import { portfolioProcessBridge } from "../../transitions/PortfolioProcessBridge";
import styles from "./process.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function ProcessMotion() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useGSAP(() => {
    const root = document.getElementById("como-trabalhamos")!;
    const timeline = root.querySelector<HTMLElement>("[data-timeline]")!;
    const svg = timeline.querySelector("svg")!;
    const paths = Array.from(svg.querySelectorAll("path"));
    const base = paths[0];
    const trace = svg.querySelector<SVGGElement>("[data-trace]")!;
    const pulse = svg.querySelector<SVGGElement>("[data-pulse]")!;
    const sparks = Array.from(
      svg.querySelectorAll<SVGGElement>("[data-lag]"),
      (node) => ({
        node,
        lag: Number(node.dataset.lag),
        point: null as DOMPoint | null,
        opacity: 0,
      }),
    );
    const light = timeline.querySelector<HTMLElement>("[data-light]")!;
    const items = Array.from(timeline.querySelectorAll("li"));
    const anchors = items.map((item) =>
      item.querySelector<HTMLElement>("[data-anchor]")!,
    );
    const media = gsap.matchMedia();
    const portfolio = document.getElementById("portfolio");
    let bridge: ReturnType<typeof portfolioProcessBridge> | undefined;
    let advance = 0,
      fiberEnd = 1,
      lead = 0,
      startAt = 0;

    // A geometria também é medida em modo estático, sem criar um ScrollTrigger.
    let vertical = false;
    let length = 0;
    let stops: number[] = [];
    let offset = 0;
    let current = -2;
    let trigger: ScrollTrigger | undefined;

    function measure() {
      vertical =
        getComputedStyle(timeline).getPropertyValue("--vertical").trim() ===
        "1";
      const box = svg.getBoundingClientRect();
      offset = box.top - timeline.getBoundingClientRect().top;
      const points = anchors.map((anchor) => {
        const rect = anchor.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2 - box.left,
          y: rect.top + rect.height / 2 - box.top,
        };
      });
      const first = points[0],
        last = points[points.length - 1];
      // O ponto de entrada é a única parte da fibra que muda. O mesmo
      // SVG mantém os cinco marcos, o pulso e a progressão original.
      const x = box.left,
        y = box.top - root.getBoundingClientRect().top;
      const inlet = bridge?.measure(vertical, {
        x: first.x + x,
        y: first.y + y,
      });
      if (inlet) {
        const fade = svg.querySelector("#process-fade")!;
        fade.setAttribute("x1", String(inlet.x - x));
        fade.setAttribute("x2", String(vertical ? inlet.x - x : first.x));
        fade.setAttribute("y1", String(inlet.y - y));
        fade.setAttribute("y2", String(vertical ? first.y * 0.7 : inlet.y - y));
      }
      const vh = window.innerHeight;
      const start = vertical
        ? -vh * motion.mobileStart
        : box.height / 2 - vh * motion.start;
      const end = vertical
        ? box.height - vh * motion.mobileEnd
        : box.height / 2 - vh * motion.end;
      startAt =
        portfolio && bridge
          ? Math.min(
              start - 1,
              portfolio.getBoundingClientRect().top -
                box.top -
                parseFloat(getComputedStyle(portfolio).scrollMarginTop),
            )
          : start;
      // Se a fibra já cabe na tela junto com o portfólio, reserve o
      // primeiro trecho para a corrente, sem comprimir a curva em 1 px.
      lead = Math.max(vertical ? 0 : 0.3, (start - startAt) / (end - startAt));
      // Mantém intacta a entrada do Portfólio até a entrega em Descoberta.
      // Só o trecho restante da fibra se adapta à janela de montagem do K.
      advance =
        vertical && matchMedia("(max-width: 800px)").matches
          ? assemblyLead(box.height, vh)
          : 0;
      fiberEnd = 1 - advance / (end - start);
      const segments = curve(
        [
          inlet
            ? { x: inlet.x - x, y: inlet.y - y }
            : vertical
              ? { x: last.x, y: 0 }
              : { x: -box.left, y: 0 },
          ...points,
          vertical
            ? { x: first.x, y: box.height }
            : { x: document.documentElement.clientWidth - box.left, y: 0 },
        ],
        vertical,
        !!inlet,
      );
      svg.removeAttribute("viewBox");
      // Medir os prefixos da curva uma vez por layout, sem estimar os marcos por porcentagem.
      const ruler = base.cloneNode() as SVGPathElement;
      stops = segments.map((d) => {
        ruler.setAttribute("d", d);
        return ruler.getTotalLength();
      });
      length = stops.pop()!;
      paths.forEach((path) =>
        path.setAttribute("d", segments[segments.length - 1]),
      );
      trace.setAttribute("stroke-dasharray", String(length));
      bridge?.connect(base, { x, y }, stops[0]);
    }

    root.dataset.measured = "";
    media.add("(prefers-reduced-motion: no-preference)", () => {
      if (portfolio)
        bridge = portfolioProcessBridge(portfolio, root, canvas.current!);
      measure();
      const state = { progress: 0 };
      const paint = () => {
        if (document.hidden) return;
        const frame = bridge
          ? processFrame(state.progress, lead, stops[0] / length, fiberEnd)
          : { stage: 1, fiber: state.progress };
        const progress = frame.fiber;
        const distance = progress * length;

        // A curva só muda em measure(). Consulte todos os pontos antes de
        // alterar estilos da ponte ou do SVG, sem forçar recálculos entre eles.
        const { x, y } = base.getPointAtLength(distance);
        for (const spark of sparks) {
          const delayed = progress - spark.lag;
          spark.point =
            delayed > 0 ? base.getPointAtLength(delayed * length) : null;
          spark.opacity = Math.max(
            0,
            Math.min(0.9, delayed * 18, (1 - progress) * 12),
          );
        }
        const index =
          progress === 1
            ? items.length
            : stops.filter((stop) => distance >= stop).length - 1;

        bridge?.draw(frame.stage, Math.min(1, distance / stops[0]));
        trace.setAttribute("stroke-dashoffset", String(length - distance));
        pulse.setAttribute(
          "transform",
          `translate(${x} ${y}) rotate(${vertical ? 90 : 0})`,
        );
        pulse.style.opacity = String(
          Math.min(1, progress * 30, (1 - progress) * 30),
        );
        light.style.transform = `translate3d(${x}px,${y + offset}px,0) translate(-50%,-50%)`;

        for (const { node, opacity, point } of sparks) {
          node.style.opacity = String(opacity);
          if (point) {
            node.setAttribute("transform", `translate(${point.x} ${point.y})`);
          }
        }
        if (current === index) return;
        current = index;
        items.forEach((item, i) => {
          item.dataset.state =
            i < index ? "done" : i === index ? "active" : "future";
        });
      };

      const tween = gsap.to(state, {
        progress: 1,
        ease: "none",
        onUpdate: paint,
        scrollTrigger: {
          trigger: svg,
          start: () => "top " + -startAt,
          end: () => processEnd(vertical, advance),
          scrub: motion.scrub,
          onRefreshInit: measure,
          onRefresh: (self) => {
            state.progress = self.progress;
            paint();
          },
          onLeave: (self) => self.getTween()?.progress(1),
          onLeaveBack: (self) => self.getTween()?.progress(1),
        },
      });
      trigger = tween.scrollTrigger!;
      state.progress = trigger.progress;
      paint();
      root.dataset.motion = "";
      const resume = () => {
        if (!document.hidden) paint();
      };
      document.addEventListener("visibilitychange", resume);
      return () => {
        document.removeEventListener("visibilitychange", resume);
        bridge?.destroy();
        bridge = undefined;
        trigger = undefined;
        delete root.dataset.motion;
        current = -2;
        items.forEach((item) => delete item.dataset.state);
        trace.removeAttribute("stroke-dashoffset");
        light.style.removeProperty("transform");
        measure();
      };
    });
    if (!trigger) measure();
    let raf = 0;
    const refresh = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (trigger) trigger.refresh();
        else measure();
      });
    };
    const viewportChanged = () => {
      if (advance) refresh();
    };
    window.visualViewport?.addEventListener("resize", viewportChanged);
    const resize = new ResizeObserver(refresh);
    resize.observe(root);
    resize.observe(timeline);
    // Detalhes expansíveis acima da seção deslocam o início da trajetória.
    for (const sibling of root.parentElement?.children ?? []) {
      if (sibling === root) break;
      if (sibling.tagName === "SECTION") resize.observe(sibling);
    }
    const visibility = () =>
      root.toggleAttribute("data-hidden", document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.visualViewport?.removeEventListener("resize", viewportChanged);
      resize.disconnect();
      cancelAnimationFrame(raf);
      media.revert();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return (
    <canvas
      className={styles.stream}
      ref={canvas}
      aria-hidden="true"
      hidden
      width={0}
      height={0}
    />
  );
}
