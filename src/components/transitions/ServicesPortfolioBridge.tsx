"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { PortfolioProject } from "@/lib/portfolio";
import services from "../sections/services/services.module.css";
import portfolio from "../sections/portfolio/portfolio.module.css";
import { smooth } from "./geometry";
import { sectionScroll } from "./sectionScroll";
import { arrival } from "./portfolioPath";
import { createCurrent, palette } from "./portfolioCurrent";
import styles from "./passage.module.css";

const lift = [26, 33, 20, 27];
const turn = [-8, 9, 7, -10];

// Coordenadas de layout. O hover e a entrada anterior transformam a imagem,
// mas não devem mudar o percurso durante um recálculo de ScrollTrigger.
function offset(element: HTMLElement, section: HTMLElement) {
  let x = 0,
    y = 0;
  for (
    let node: HTMLElement | null = element;
    node && node !== section;
    node = node.offsetParent as HTMLElement | null
  ) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y };
}

export default function ServicesPortfolioBridge({
  project,
}: {
  project: PortfolioProject;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const colors = useRef(palette(project));
  const repaint = useRef<(() => void) | null>(null);
  useGSAP(() => {
    const root = layer.current!;
    const from = document.getElementById("servicos");
    const to = root.closest("section")!;
    if (!from) return;
    const cards = Array.from(
      from.querySelectorAll<HTMLElement>("[data-service]"),
    );
    const art = cards.map((card) =>
      card.querySelector<HTMLElement>("." + services.art)!,
    );
    const bag = cards.findIndex(
      (card) => card.dataset.service === "e-commerces",
    );
    const automation = cards.findIndex(
      (card) => card.dataset.service === "automacao",
    );
    if (bag < 0 || automation < 0) return;
    const banner = to.querySelector<HTMLElement>("." + portfolio.banner)!;
    const heading = to.querySelector("h2")!;
    const controls = to.querySelector<HTMLElement>("." + portfolio.controls);
    const canvas = root.querySelector("canvas")!;
    const current = createCurrent(canvas);
    let distance = 0,
      viewport = 0,
      phase = 0,
      mobile = false;
    let heights: number[] = [];
    let active = false;

    function texture() {
      art.forEach((el, i) => {
        const url = el.querySelector("img")?.currentSrc;
        if (!url) return;
        el.style.setProperty("--surface", 'url("' + url + '")');
        if (i === automation)
          root.style.setProperty("--tile", 'url("' + url + '")');
      });
    }
    const measure = () => {
      const width = to.clientWidth;
      mobile = width <= 768;
      const margin = parseFloat(getComputedStyle(to).scrollMarginTop);
      distance = from.offsetHeight - margin;
      viewport = window.innerHeight - margin;
      const top = offset(banner, to).y;
      const right = banner.offsetWidth + offset(banner, to).x;
      const title = offset(heading, to).y;
      const buttons = controls ? offset(controls, to) : { x: right, y: title };
      heights = art.map((el, i) =>
        mobile
          ? Math.min(i < 2 ? 5 : 9, el.offsetWidth * 0.06)
          : Math.min(lift[i] ?? 22, el.offsetWidth * 0.118),
      );
      const anchor = (i: number) => {
        const el = art[i],
          card = cards[i],
          pos = offset(el, from);
        const bottom = offset(card, from).y + card.offsetHeight;
        if (
          !el.offsetWidth ||
          card.querySelector("details[open]") ||
          (!mobile && card.offsetWidth <= 320)
        ) {
          return {
            x: offset(card, from).x + card.offsetWidth * 0.79,
            y: bottom - 5 - from.offsetHeight,
          };
        }
        return {
          x: pos.x,
          y:
            pos.y +
            el.offsetWidth * (mobile && i === automation ? 0.385 : 0.39) -
            heights[i] -
            from.offsetHeight,
        };
      };
      const a = anchor(bag),
        b = anchor(automation);
      const above = Math.ceil(Math.max(-a.y, -b.y) + 64);
      const height =
        above + top + Math.min(100, banner.offsetWidth * 0.075) + 60;
      root.style.setProperty(
        "--above",
        Math.max(above, from.offsetHeight * 0.66) + "px",
      );
      root.style.setProperty("--below", height - above + "px");
      canvas.style.height = height + "px";
      current.measure(
        {
          width,
          mobile,
          bag: { x: a.x, y: a.y + above },
          automation: { x: b.x, y: b.y + above },
          title: title + above,
          controls: {
            top: buttons.y + above,
            right: buttons.x + (controls?.offsetWidth ?? 0),
          },
          banner: { top: top + above, right, width: banner.offsetWidth },
        },
        height,
      );
      texture();
    };
    function paint() {
      if (active && !document.hidden) current.paint(phase, colors.current);
    }
    repaint.current = paint;
    function draw(raw: number) {
      // O scrub do GSAP arredonda a seis casas. Normalize também o refresh
      // para restaurar as mesmas partículas ao recarregar no meio do caminho.
      const progress = Math.round(raw * 1e6) / 1e6;
      const state = arrival(progress, distance, viewport);
      phase = state.phase;
      const underway = progress > 0 && progress < 1;
      to.toggleAttribute("data-arriving", progress < 1);
      to.style.setProperty("--heading-in", String(state.header));
      to.style.setProperty("--controls-in", String(state.controls));
      to.style.setProperty("--banner-in", String(state.banner));
      to.style.setProperty("--copy-in", String(state.copy));
      to.style.setProperty("--notebook-in", String(state.notebook));
      art.forEach((el, i) => {
        el.toggleAttribute("data-lifting", underway);
        if (!underway) return;
        // Em uma coluna as bases já devem estar no ponto medido quando
        // a corrente se acende (fase 0.20), inclusive em telas altas.
        const start = 0.032 * i;
        const t = mobile
          ? smooth(phase, start, 0.2)
          : smooth(progress, start, start + 0.32);
        el.style.setProperty("--lift", -heights[i] * t + "px");
        el.style.setProperty("--turn", (turn[i] ?? 6) * t + "deg");
        el.style.setProperty("--pitch", 5 * t + "deg");
        el.style.setProperty("--zoom", String(1 + t * 0.022));
        el.style.setProperty("--shine", 130 - t * 160 + "%");
      });
      const fade = 1 - smooth(phase, 0.9, 0.998);
      if (mobile)
        art[automation].style.setProperty(
          "--outflow",
          String(smooth(phase, 0.2, 0.36) * fade),
        );
      active = underway && phase > 0.2 && fade > 0;
      root.hidden = !active;
      if (!active) return;
      canvas.style.opacity = String(fade * smooth(phase, 0.2, 0.34));
      root.style.setProperty("--travel", String(phase));
      root.style.setProperty("--edge", String(smooth(phase, 0.2, 0.43) * fade));
      paint();
    }
    function reset() {
      active = false;
      root.hidden = true;
      to.removeAttribute("data-arriving");
      for (const key of ["heading", "controls", "banner", "copy", "notebook"])
        to.style.removeProperty("--" + key + "-in");
      for (const el of art) {
        el.removeAttribute("data-lifting");
        for (const name of [
          "lift",
          "turn",
          "pitch",
          "zoom",
          "shine",
          "surface",
          "outflow",
        ])
          el.style.removeProperty("--" + name);
      }
    }
    from.addEventListener("load", texture, true);
    const dispose = sectionScroll(from, to, { measure, draw, reset });
    return () => {
      from.removeEventListener("load", texture, true);
      repaint.current = null;
      dispose();
    };
  }, []);
  useEffect(() => {
    const next = palette(project);
    if (!layer.current || layer.current.hidden || document.hidden) {
      Object.assign(colors.current, next);
      return;
    }
    const tween = gsap.to(colors.current, {
      ...next,
      duration: 0.72,
      ease: "power2.inOut",
      onUpdate: () => repaint.current?.(),
    });
    return () => {
      tween.kill();
    };
  }, [project]);
  return (
    <div className={styles.passage} ref={layer} aria-hidden="true" hidden>
      <canvas width="0" height="0" />
      <div className={styles.near} />
      <div className={styles.far} />
    </div>
  );
}
