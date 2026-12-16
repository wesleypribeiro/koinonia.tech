import Image from "next/image";
import { useEffect, useRef } from "react";
import { createRibbonSampler } from "@/lib/particles";
import { flourTones, type OvenSceneConfig } from "@/lib/portfolio";
import styles from "./oven.module.css";

// Cada nuvem ocupa apenas a área útil do efeito. Uma textura por região,
// recalculada no resize e movimentada pelo CSS sem um loop de pintura.
function dust(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  cardWidth: number,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !w || !h) return;
  const mobile = cardWidth < 700;
  const density = mobile ? 7 : cardWidth < 1000 ? 7 : 12;
  const ratio = Math.min(devicePixelRatio, mobile ? 1.25 : 1.5);
  canvas.width = Math.ceil(w * ratio);
  canvas.height = Math.ceil(h * ratio);
  ctx.scale(ratio, ratio);
  const region = canvas.dataset.region;
  const sample = createRibbonSampler((_, u, v, size, depth) => {
    let x = 0.5 + v * 0.5,
      y = u;
    if (region === "light") x = 0.65 - u * 0.32 + v * 0.35;
    if (mobile && region === "oven") {
      x = 0.27 + 0.56 * u + v * 0.26;
      y = 0.78 - 0.52 * u + v * 0.37;
    }
    if (region === "table") {
      x = u;
      y = 0.84 - 0.57 * Math.exp(-(((u - 0.57) / 0.225) ** 2)) + 0.235 * v;
    }
    const near = depth > 0.9;
    const r = (0.54 + size ** 4 * 1.36) * (near ? 1.48 : 0.85);
    const tone = flourTones[Math.floor(size * flourTones.length)];
    ctx.fillStyle = tone;
    ctx.shadowColor = tone;
    ctx.shadowBlur = near && !mobile ? 2 : 0;
    ctx.globalAlpha =
      (0.32 + 0.68 * depth) *
      (1 - v * v) *
      (region === "light" ? 1 - u : 1) *
      (near ? 0.65 : 1);
    ctx.beginPath();
    ctx.ellipse(
      x * w,
      y * h,
      r,
      r * (0.48 + 0.52 * depth),
      v * 3,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  });
  sample(0, 18, region === "oven" ? density : density * 3, 1);
}

export default function OvenScene({
  scene,
  interactive,
}: {
  scene: OvenSceneConfig;
  interactive: boolean;
}) {
  const atmosphere = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = atmosphere.current!;
    const observer = new ResizeObserver((entries) => {
      const cardWidth = layer.clientWidth;
      for (const { target, contentRect } of entries) {
        if (target instanceof HTMLCanvasElement)
          dust(target, contentRect.width, contentRect.height, cardWidth);
      }
    });
    layer.querySelectorAll("canvas").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!interactive) return;
    const card = atmosphere.current!.parentElement!;
    const fine = matchMedia(
      "(min-width: 760px) and (hover: hover) and (pointer: fine)",
    );
    const reset = () => {
      card.style.removeProperty("--pan-x");
      card.style.removeProperty("--pan-y");
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !fine.matches) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty(
        "--pan-x",
        String((2 * (event.clientX - box.left)) / box.width - 1),
      );
      card.style.setProperty(
        "--pan-y",
        String((2 * (event.clientY - box.top)) / box.height - 1),
      );
    };
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerleave", reset);
    fine.addEventListener("change", reset);
    return () => {
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", reset);
      fine.removeEventListener("change", reset);
      reset();
    };
  }, [interactive]);

  const { meat, cheese, basil } = scene.assets;
  return (
    <>
      <div ref={atmosphere} className={styles.air} aria-hidden>
        <div className={styles.flame} />
        <canvas data-region="light" />
        <canvas data-region="table" />
        <canvas data-region="oven" />
      </div>
      <div className={styles.ingredients} aria-hidden>
        <div className={styles.meat}>
          <Image src={meat} width={800} height={533} alt="" unoptimized />
        </div>
        <div className={styles.cheese}>
          <Image src={cheese} width={640} height={427} alt="" unoptimized />
        </div>
        {[styles.crown, styles.sprig, styles.edge].map((cls) => (
          <div key={cls} className={cls}>
            <Image src={basil} width={300} height={300} alt="" unoptimized />
          </div>
        ))}
      </div>
    </>
  );
}
