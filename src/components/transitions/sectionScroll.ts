import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Scene = {
  measure: () => void;
  draw: (progress: number) => void;
  reset: () => void;
};

// Usa somente a distância entre duas âncoras. O GSAP não instala
// interceptadores de roda ou toque e não há loop enquanto o scroll para.
export function sectionScroll(
  from: HTMLElement,
  to: HTMLElement,
  scene: Scene,
) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const state = { progress: 0 };
  const paint = () => {
    if (!reduced.matches && !document.hidden) scene.draw(state.progress);
  };
  const measure = () => {
    if (!reduced.matches) scene.measure();
  };
  measure();
  const tween = gsap.to(state, {
    progress: 1,
    ease: "none",
    onUpdate: paint,
    scrollTrigger: {
      trigger: from,
      start: "top top",
      endTrigger: to,
      end: () => "top " + getComputedStyle(to).scrollMarginTop,
      scrub: 0.24,
      onRefreshInit: measure,
      onRefresh: (self) => {
        state.progress = self.progress;
        paint();
      },
      onLeave: (self) => self.getTween()?.progress(1),
      onLeaveBack: (self) => self.getTween()?.progress(1),
    },
  });
  const trigger = tween.scrollTrigger!;
  const resize = new ResizeObserver(() => trigger.refresh());
  // Desabilitar preserva a posição de rolagem que o GSAP registra ao
  // reconfigurar as outras cenas durante uma troca de preferência.
  function configure() {
    if (reduced.matches) {
      resize.disconnect();
      trigger.disable(false);
      scene.reset();
    } else {
      trigger.enable();
      resize.observe(from);
    }
  }
  configure();
  reduced.addEventListener("change", configure);
  document.addEventListener("visibilitychange", paint);
  return () => {
    document.removeEventListener("visibilitychange", paint);
    reduced.removeEventListener("change", configure);
    resize.disconnect();
    trigger.kill();
    scene.reset();
  };
}
