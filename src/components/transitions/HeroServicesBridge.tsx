"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { symbol } from "@/lib/brand";
import { choreography, cubic, range, smooth } from "./geometry";
import { sectionScroll } from "./sectionScroll";
import { createTrail } from "./trail";
import styles from "./bridge.module.css";

export default function HeroServicesBridge() {
  const layer = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const root = layer.current!;
    const hero = document.getElementById("inicio")!;
    const services = root.closest("section")!;
    const stage = hero.querySelector<HTMLElement>("[data-quality]")!;
    const mark = stage.querySelector("picture")!;
    const heading = services.querySelector("header")!;
    const grid = services.querySelector("ul")!;
    const cards = Array.from(grid.children) as HTMLElement[];
    const orb = root.querySelector<HTMLElement>("[data-orb]")!;
    const pool = root.querySelector<HTMLElement>("[data-reflection]")!;
    const canvas = root.querySelector("canvas")!;
    const trail = createTrail(canvas);
    const planes = root.querySelectorAll<HTMLElement>("[data-depth]");
    const [nx, ny] = symbol.nodes[3];
    let w = 0,
      h = 0,
      distance = 0,
      compact = false;
    let cx = 0,
      cy = 0,
      unit = 0,
      canvasX = 0,
      canvasY = 0,
      free = 0;
    let textStart = 0,
      textEnd = 0;
    let phase: ReturnType<typeof choreography> | undefined;
    function measure() {
      w = hero.clientWidth;
      h = hero.clientHeight;
      compact = w <= 900;
      distance = h - parseFloat(getComputedStyle(services).scrollMarginTop);
      const start = h - window.innerHeight;
      const inset =
        heading.offsetParent!.getBoundingClientRect().top -
        services.getBoundingClientRect().top;
      phase = choreography(
        distance,
        window.innerHeight,
        start + inset + heading.offsetTop,
        start + inset + grid.offsetTop,
      );
      const copy = hero.querySelector("h1")!.parentElement!;
      textStart = copy.offsetTop;
      textEnd = textStart + copy.offsetHeight;
      // A câmera ortográfica da Hero cobre 720 unidades do símbolo.
      unit = mark.offsetWidth / 720;
      cx = stage.offsetLeft + mark.offsetLeft;
      cy = stage.offsetTop + mark.offsetTop;
      free = Math.max(0, h * 0.84 - cy - unit * 180);
      canvasX = compact ? w * 0.59 : w * 0.36;
      canvasY = cy;
      canvas.style.left = canvasX + "px";
      canvas.style.top = canvasY - h + "px";
      canvas.style.width = w - canvasX + "px";
      canvas.style.height = h - canvasY + Math.min(260, w * 0.24) + "px";
      trail.resize(w - canvasX, h - canvasY + Math.min(260, w * 0.24), compact);
      root.style.setProperty("--height", h + "px");
    }
    function draw(scroll: number) {
      // Ao sair do modo reduzido o scrub pode atualizar antes do primeiro refresh.
      if (!phase) return;
      const p = phase(scroll * distance);
      const take = smooth(p, 0.15, 0.64);
      const depart = smooth(p, 0.72, 0.99);
      const blend = smooth(p, 0.025, 0.145);
      const active = p > 0 && p < 1;
      const visible = smooth(p, 0.01, 0.14) * (1 - smooth(p, 0.87, 0.985));
      const size = unit * symbol.radius * 2;
      const zoom = compact ? 1 : 1 - 0.23 * take;
      const lift = compact ? 0 : (free + h * 0.082) * take;
      const source = {
        x: cx + (nx - symbol.center[0]) * unit * zoom,
        y: cy + (ny - symbol.center[1]) * unit * zoom + lift,
      };
      hero.style.setProperty("--glass-blend", String(blend));
      hero.style.setProperty(
        "--copy-scale",
        String(compact ? 1 : 1 - 0.105 * take),
      );
      hero.style.setProperty("--glass-lift", lift + "px");
      hero.style.setProperty("--glass-zoom", String(zoom));
      hero.style.setProperty(
        "--copy-shift",
        compact ? "0px" : Math.min(h * 0.179, distance * scroll * 0.58) + "px",
      );
      hero.toggleAttribute("data-crossing", p > 0);
      hero.toggleAttribute("data-detached", p > 0.15);
      root.style.setProperty(
        "--mist",
        String(smooth(p, 0, 0.32) * (1 - smooth(p, 0.85, 1))),
      );
      root.style.setProperty("--arrival", String(visible));
      root.style.setProperty(
        "--veil",
        String(p === 0 ? 0 : 0.42 + 0.58 * smooth(p, 0, 0.2)),
      );
      root.style.setProperty("--dusk", String(1 - smooth(p, 0, 0.13)));
      root.style.setProperty("--clear", String(smooth(p, 0.89, 1)));
      root.style.setProperty("--glint", (p / 0.15) * 170 - 85 + "%");
      heading.style.setProperty("--reveal", String(smooth(p, 0.47, 0.75)));
      cards.forEach((card, i) => {
        const t =
          w <= 768
            ? range(p, 0.64, 0.76)
            : range(p, 0.745 + i * 0.03, 0.91 + i * 0.03);
        card.style.setProperty("--reveal", String(1 - (1 - t) ** 3));
      });
      if (!active) return;
      const max = compact
        ? Math.min(w * 0.205, size * 1.45)
        : Math.min(w * 0.174, size * 2.82);
      const approach = compact ? take : smooth(p, 0.16, 0.69);
      const diameter = size + (max - size) * approach;
      orb.style.setProperty("--light", String(approach * (1 - depart * 0.65)));
      const leftLimit = compact ? w - 0.55 * diameter : w - 0.68 * diameter;
      const dest = { x: leftLimit, y: h - (compact ? 0 : diameter * 0.19) };
      const edge = compact ? w : w - size * 0.76;
      const center = cubic(
        source,
        { x: edge, y: source.y + size * (compact ? 0.13 : 0.04) },
        { x: edge, y: dest.y - size * (compact ? 1.16 : 0.86) },
        dest,
        take,
      );
      if (compact) {
        // A borda interna contorna a caixa de leitura até passar pelos CTAs.
        const clearance =
          smooth(center.y, source.y, textStart - diameter * 0.45) *
          (1 - smooth(center.y, textEnd + diameter * 0.25, h));
        center.x += (w + diameter * 0.34 - center.x) * clearance;
      }
      center.x += depart * (w - leftLimit + max * 0.8);
      center.y += depart * (compact ? max * 0.74 : max * 0.76);
      const position =
        "translate3d(" + center.x + "px," + (center.y - h) + "px,0)";
      orb.style.transform = position + " scale(" + diameter / 100 + ")";
      pool.style.transform =
        position +
        " translateY(" +
        diameter * 0.53 +
        "px) scale(" +
        diameter / 100 +
        ")";
      pool.style.opacity = String(
        smooth(p, 0.39, 0.67) * (1 - smooth(p, 0.8, 0.94)),
      );
      orb.style.opacity = String(p > 0.15 ? visible : blend);
      canvas.style.opacity = String(
        smooth(p, 0.17, 0.32) * (1 - smooth(p, 0.69, 0.86)),
      );
      if (p > 0.17 && p < 0.86) {
        trail.draw(
          {
            x: source.x - canvasX - size * zoom * 0.4,
            y: source.y - canvasY - size * zoom * 0.32,
          },
          { x: center.x - canvasX, y: center.y - canvasY },
          p,
          compact,
        );
      }
      planes.forEach((el, i) => {
        const speed = [0.185, 0.074, 0.047][i];
        el.style.transform = "translateY(" + (p - 0.6) * h * speed + "px)";
      });
    }
    function reset() {
      phase = undefined;
      hero.removeAttribute("data-crossing");
      hero.removeAttribute("data-detached");
      for (const key of [
        "--glass-blend",
        "--glass-lift",
        "--glass-zoom",
        "--copy-scale",
        "--copy-shift",
      ])
        hero.style.removeProperty(key);
      for (const el of [heading, ...cards]) el.style.removeProperty("--reveal");
      root.removeAttribute("style");
    }
    return sectionScroll(hero, services, { measure, draw, reset });
  }, []);
  return (
    <div ref={layer} aria-hidden="true" className={styles.bridge}>
      <div className={styles.haze} />
      <div className={styles.flight}>
        <canvas width="0" height="0" />
        <div data-depth="" className={styles.near} />
        <div data-depth="" className={styles.mid} />
        <div data-depth="" className={styles.far} />
        <div data-reflection="" className={styles.reflection} />
        <div data-orb="" className={styles.orb} />
      </div>
    </div>
  );
}
