"use client";

import { useEffect, useRef } from "react";
import {
  chooseQuality,
  frameBudget,
  type Quality,
} from "@/lib/performance/quality";
import { aboutClosingBridge } from "../../transitions/AboutClosingBridge";
import { paintWaves } from "./waves";
import styles from "./closing.module.css";

export default function ClosingMotion() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = field.current!;
    const section = element.closest("section")!;
    const [base, flow] = element.querySelectorAll("canvas");
    const action = section.querySelector("a")!;
    const footer = document.querySelector("footer");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 1100px), (pointer: coarse)");
    const phone = matchMedia("(max-width: 600px) and (pointer: coarse)");
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: EventTarget & { saveData?: boolean };
    };
    let visible = false,
      frame = 0,
      previous = 0,
      elapsed = 0;
    let draw: ReturnType<typeof paintWaves>;
    let budget: ReturnType<typeof frameBudget>;
    let quality: Quality;
    let dirty = true;

    function render(now: number) {
      const dt = previous ? (now - previous) / 1000 : 0;
      previous = now;
      const lower = budget(dt);
      if (lower) {
        quality = lower;
        dirty = true;
        sync();
        return;
      }
      elapsed += Math.min(0.05, dt);
      draw?.(elapsed);
      frame = requestAnimationFrame(render);
    }
    function sync() {
      cancelAnimationFrame(frame);
      const active = visible && !document.hidden;
      section.toggleAttribute("data-running", active && quality !== "eco");
      if (!active) return;
      if (dirty) {
        section.dataset.quality = quality;
        draw = paintWaves(base, flow, quality);
        dirty = false;
      }
      if (quality === "eco" || !draw) return;
      budget = frameBudget(quality);
      previous = 0;
      frame = requestAnimationFrame(render);
    }
    function configure() {
      quality = chooseQuality({
        reduced: motion.matches,
        saveData: !!nav.connection?.saveData,
        webgl: true, // O encerramento exige apenas Canvas 2D.
        phone: phone.matches,
        compact: compact.matches,
        memory: nav.deviceMemory,
        cores: nav.hardwareConcurrency,
      });
      dirty = true;
      sync();
    }
    const scene = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const contacts = new Set<Element>();
    const floating = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) contacts.add(entry.target);
        else contacts.delete(entry.target);
      }
      section.toggleAttribute("data-contact-visible", contacts.size > 0);
    });
    const size = new ResizeObserver(() => {
      dirty = true;
      sync();
    });
    const destroyBridge = footer
      ? aboutClosingBridge(section, element, canvas.current!, footer)
      : undefined;
    configure();
    scene.observe(section);
    floating.observe(action);
    floating.observe(section.querySelector("h2")!);
    floating.observe(section.querySelector("p")!);
    const story = document.querySelector("#sobre [data-action]")?.parentElement;
    if (story) floating.observe(story);
    if (footer) floating.observe(footer);
    size.observe(element);
    document.addEventListener("visibilitychange", sync);
    const sources = [motion, compact, phone, nav.connection];
    sources.forEach((source) => source?.addEventListener("change", configure));
    return () => {
      cancelAnimationFrame(frame);
      destroyBridge?.();
      section.removeAttribute("data-running");
      section.removeAttribute("data-contact-visible");
      scene.disconnect();
      floating.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", sync);
      sources.forEach((source) =>
        source?.removeEventListener("change", configure),
      );
    };
  }, []);
  return (
    <>
      <canvas
        className={styles.surface}
        width="0"
        height="0"
        ref={canvas}
        aria-hidden="true"
      />
      <div ref={field} aria-hidden="true" className={styles.waves}>
        <canvas width="0" height="0" />
        <canvas width="0" height="0" />
      </div>
    </>
  );
}
