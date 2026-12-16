import gsap from "gsap";
import { portfolio } from "@/lib/portfolio";
import styles from "../sections/portfolio/portfolio.module.css";
import { smooth, type Point } from "./geometry";
import { palette } from "./portfolioCurrent";
import { createProcessStream } from "./processStream";

// Esta camada não cria um relógio. Recebe a fase e a posição na fibra
// diretamente de ProcessMotion, inclusive após uma mudança de geometria.
export function portfolioProcessBridge(
  from: HTMLElement,
  root: HTMLElement,
  canvas: HTMLCanvasElement,
) {
  const stream = createProcessStream(canvas);
  const heading = root.querySelector("header")!;
  const banner = from.querySelector<HTMLElement>("[data-moving]")!;
  const navigation = from.querySelector("nav");
  function theme() {
    const active = portfolio.find((p) => p.id === from.dataset.currentProject);
    return palette(active ?? portfolio[0]);
  }
  const colors = theme();
  let transition: gsap.core.Tween | undefined;
  let phase = -1,
    coverage = 0;
  let visible = false;
  let initialIntro = 0;
  function paint() {
    if (visible && !document.hidden) stream.paint(phase, coverage, colors);
  }
  const changes = new MutationObserver(() => {
    transition?.kill();
    if (!visible || document.hidden) {
      Object.assign(colors, theme());
      return;
    }
    transition = gsap.to(colors, {
      ...theme(),
      duration: 0.72,
      ease: "power2.inOut",
      onUpdate: paint,
    });
  });
  changes.observe(from, {
    attributes: true,
    attributeFilter: ["data-current-project"],
  });

  function measure(vertical: boolean, first: Point) {
    const width = root.clientWidth;
    const top = root.getBoundingClientRect().top;
    const title = heading.getBoundingClientRect();
    const clearance = parseFloat(getComputedStyle(root).paddingTop);
    // Em telas altas o título pode estar em leitura antes da saída do
    // notebook. Considere a parte já visível na âncora do portfólio.
    const headingAtAnchor =
      top -
      from.getBoundingClientRect().top +
      clearance +
      parseFloat(getComputedStyle(from).scrollMarginTop);
    initialIntro = vertical
      ? 0
      : smooth(innerHeight, headingAtAnchor, headingAtAnchor + title.height);
    phase = -1;
    const track = banner.getBoundingClientRect();
    const names = navigation?.getBoundingClientRect() ?? track;
    const studio = banner.querySelector<HTMLElement>(
      '[data-leaving="false"] .' + styles.studio,
    )!;
    // offset* ignora as transformações da entrada e do carrossel. A origem
    // da rotação é também a âncora do feixe na base do notebook.
    const dy = getComputedStyle(studio).position === "absolute" ? 0.46 : 0.96;
    const source = {
      x: track.left + studio.offsetLeft + studio.offsetWidth * 0.95,
      y: track.top - top + studio.offsetTop + studio.offsetHeight * dy - 10,
    };
    const gutter = title.left * 0.48;
    const inlet = {
      x: gutter,
      y: vertical
        ? root.querySelector("[data-timeline]")!.getBoundingClientRect().top -
          top
        : first.y -
          Math.min(
            first.x - gutter,
            (first.y - (clearance + title.height)) * 0.83,
          ),
    };
    const pad = Math.ceil(70 - source.y);
    canvas.style.top = -pad + "px";
    const space = top - names.bottom;
    root.style.setProperty("--seam", space + "px");
    stream.measure({
      width,
      pad,
      source,
      inlet,
      first,
      gutter,
      space,
      edge: Math.max(track.right, names.right),
      nav: { top: names.top - top, right: names.right },
      title: { left: title.left, bottom: clearance + title.height },
      clearance,
      vertical,
    });
    return inlet;
  }

  function draw(stage: number, through: number) {
    if (phase === stage && (stage === 1 || stage === 0)) return;
    phase = stage;
    coverage = through;
    from.toggleAttribute("data-departing", stage > 0);
    from.style.setProperty("--retreat", String(smooth(stage, 0, 0.17)));
    root.style.setProperty("--dusk", String(smooth(stage, 0.29, 0.64)));
    root.style.setProperty(
      "--intro",
      String(Math.max(initialIntro, smooth(stage, 0.17, 0.45))),
    );
    root.style.setProperty("--glint", String(smooth(stage, 0.88, 0.99)));
    visible = stage > 0.15 && stage < 1;
    canvas.hidden = !visible;
    paint();
  }
  function destroy() {
    changes.disconnect();
    transition?.kill();
    canvas.hidden = true;
    from.removeAttribute("data-departing");
    from.style.removeProperty("--retreat");
    for (const name of ["dusk", "intro", "glint", "seam"])
      root.style.removeProperty("--" + name);
  }
  return { measure, connect: stream.connect, draw, destroy };
}
