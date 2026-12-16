import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { closingProgress } from "./closingProgress";
import { closingFilaments } from "./closingFilaments";
import { closingSurface } from "./closingSurface";
import { smooth } from "./geometry";

gsap.registerPlugin(ScrollTrigger);

export function aboutClosingBridge(
  section: HTMLElement,
  waves: HTMLElement,
  canvas: HTMLCanvasElement,
  footer: HTMLElement,
) {
  const about = document.getElementById("sobre");
  const sculpture = about?.querySelector<HTMLElement>("[data-sculpture]");
  if (!about || !sculpture) return;
  const link = section.querySelector("a")!;
  const title = section.querySelector("h2")!;
  const action = link.parentElement!;
  const columns = Array.from(
    footer.querySelectorAll<HTMLElement>("[data-columns] > *"),
  );
  const media = gsap.matchMedia();
  media.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      mobile: "(max-width: 800px)",
    },
    (context) => {
      const mobile = !!context.conditions?.mobile;
      const still = !context.conditions?.motion;
      if (!mobile && still) return;
      const conversation = about.querySelector<HTMLElement>("[data-action]")!;
      const story = conversation.parentElement!;
      const copy = title.parentElement!;
      const measureSurface = () => {
        const rect = section.getBoundingClientRect();
        const metal = sculpture.getBoundingClientRect();
        const wave = waves.getBoundingClientRect();
        const contact =
          parseFloat(
            getComputedStyle(sculpture).getPropertyValue("--contact"),
          ) / 100;
        const base = metal.top + contact * metal.height;
        const floor = rect.top - base;
        const centers = [470, 986].map(
          (x) => metal.left - rect.left + (metal.width * x) / 1254,
        );
        const { width } = rect;
        if (mobile) {
          const text = story.getBoundingClientRect();
          const content = copy.getBoundingClientRect();
          const layout = {
            width,
            floor,
            story: text.top - base,
            gutter: Math.min(
              text.left - rect.left,
              rect.right - text.right,
              content.left - rect.left,
              rect.right - content.right,
            ),
            button:
              floor + copy.offsetTop + action.offsetTop + action.offsetHeight,
            focus: wave.bottom - base,
          };
          return {
            rect,
            wave,
            floor,
            create: () => closingFilaments(canvas, layout, centers, still),
          };
        }
        const geometry = {
          width,
          floor,
          waveTop: wave.top - base,
          waveHeight: wave.height,
          size: metal.width,
          compact: width <= 1100 || navigator.hardwareConcurrency <= 4,
          stacked: false,
        };
        return {
          rect,
          wave,
          floor,
          create: () => closingSurface(canvas, geometry, centers),
        };
      };
      const state = { scroll: 0 };
      let phase = (v: number) => v;
      let distance = 0;
      let travelDistance = 0;
      let surface: ReturnType<typeof closingSurface>;
      let tall = false;
      let last = -1;
      const measure = (trigger: ScrollTrigger) => {
        const { rect, wave, floor, create } = measureSurface();
        const start = rect.top + scrollY - trigger.start;
        distance = trigger.end - trigger.start;
        const vh = innerHeight;
        const y = start + copy.offsetTop;
        if (mobile) {
          // Em telas baixas, #contato pode chegar antes da entrada do rodapé.
          // Termina a luz na âncora se a onda couber na tela, sem antecipar as colunas.
          const margin = parseFloat(getComputedStyle(section).scrollMarginTop);
          const anchor = start - margin - 1;
          const visible = start + rect.height - vh;
          travelDistance = Math.min(distance, Math.max(anchor, visible));
        }
        tall = y < vh * 0.89 || distance < 60;
        phase = closingProgress(
          distance,
          y - vh * 0.97,
          y + action.offsetTop - vh * 0.98,
          start + wave.bottom - rect.top - vh * 0.92,
        );
        const depth = Math.min(
          floor,
          about.offsetHeight -
            conversation.offsetHeight -
            conversation.offsetTop,
        );
        section.style.setProperty(
          "--blend",
          Math.max(48, Math.min(depth, 195)) + "px",
        );
        // Adiar a alocação da superfície até o primeiro reflexo visível.
        if (canvas.width) canvas.width = canvas.height = 0;
        let paint: ReturnType<typeof closingSurface>;
        surface = (progress: number) => {
          if (!paint && progress > (mobile ? 0 : 0.135)) paint = create();
          paint?.(progress);
        };
        last = -1;
        state.scroll = trigger.progress;
        draw();
      };
      const draw = () => {
        if (document.hidden || still) return;
        const p = distance < 1 ? 1 : phase(state.scroll * distance);
        // O texto mantém seus marcos de leitura. A luz usa o deslocamento
        // real, do fim da montagem ao instante em que o foco entra na tela.
        if (state.scroll === last) return;
        last = state.scroll;
        const travel =
          mobile && travelDistance > 0
            ? Math.min(1, (state.scroll * distance) / travelDistance)
            : p;
        const spec = smooth(p, 0, 0.18);
        const energy = mobile
          ? smooth(travel, 0.47, 0.7)
          : smooth(p, 0.34, 0.63);
        const pulse = mobile
          ? smooth(travel, 0.943, 0.967) * (1 - smooth(travel, 0.967, 1))
          : smooth(p, 0.81, 0.905) * (1 - smooth(p, 0.905, 1));
        const dim = mobile ? 0.83 + 0.17 * pulse : 1 - 0.32 * smooth(p, 0.9, 1);
        sculpture.style.setProperty("--sweep", spec * 210 - 105 + "%");
        sculpture.style.setProperty(
          "--transfer",
          String(smooth(p, 0.15, 0.36)),
        );
        sculpture.style.setProperty(
          "--specular",
          String(Math.sin(spec * Math.PI) * 0.82),
        );
        section.style.setProperty("--mist", String(energy));
        section.style.setProperty(
          "--wave-front",
          mobile
            ? -9 +
                14 * smooth(travel, 0.81, 0.855) +
                46 * smooth(travel, 0.851, 0.955) ** 1.55 +
                "%"
            : -9 + 60 * smooth(p, 0.51, 0.955) + "%",
        );
        section.style.setProperty("--intensity", String(dim));
        section.style.setProperty(
          "--line-one",
          String(tall ? 1 : smooth(p, 0.48, 0.618)),
        );
        section.style.setProperty(
          "--line-two",
          String(tall ? 1 : smooth(p, 0.532, 0.674)),
        );
        section.style.setProperty(
          "--support",
          String(tall ? 1 : smooth(p, 0.608, 0.74)),
        );
        section.style.setProperty(
          "--button",
          String(tall ? 1 : smooth(p, 0.694, 0.825)),
        );
        section.style.setProperty(
          "--arrival",
          String(mobile ? smooth(travel, 0.91, 0.954) : smooth(p, 0.79, 0.91)),
        );
        section.style.setProperty("--pulse", String(pulse));
        if (mobile)
          section.style.setProperty(
            "--glint",
            smooth(travel, 0.943, 1) * 152 - 76 + "%",
          );
        columns.forEach((column, i) =>
          column.style.setProperty(
            "--column",
            String(smooth(p, 0.878 + i * 0.012, 0.948 + i * 0.012)),
          ),
        );
        surface?.(travel);
      };
      const tween = still
        ? undefined
        : gsap.to(state, {
            scroll: 1,
            ease: "none",
            paused: true,
          });
      const trigger = still
        ? undefined
        : ScrollTrigger.create({
            trigger: about,
            start: () => "top " + getComputedStyle(about).scrollMarginTop,
            endTrigger: footer,
            end: "clamp(top 76%)",
            animation: tween,
            scrub: mobile ? true : 0.25,
            onRefresh: measure,
            onLeave: (self) => {
              if (!mobile) self.getTween()?.progress(1);
            },
            onLeaveBack: (self) => {
              if (!mobile) self.getTween()?.progress(1);
            },
          });
      tween?.eventCallback("onUpdate", draw);
      const refresh = () => {
        if (trigger) trigger.refresh();
        else measureSurface().create()?.(1);
      };
      if (trigger) measure(trigger);
      else refresh();
      let raf = 0;
      const schedule = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(refresh);
      };
      const observer = new ResizeObserver(schedule);
      if (mobile) {
        observer.observe(story);
        observer.observe(copy);
        observer.observe(waves);
        window.visualViewport?.addEventListener("resize", schedule);
        document.fonts.addEventListener("loadingdone", schedule);
      }
      for (const sibling of about.parentElement!.children) {
        if (sibling.tagName === "SECTION") observer.observe(sibling);
      }
      observer.observe(sculpture);
      observer.observe(footer);
      if (!still) document.addEventListener("visibilitychange", draw);
      return () => {
        cancelAnimationFrame(raf);
        observer.disconnect();
        document.removeEventListener("visibilitychange", draw);
        window.visualViewport?.removeEventListener("resize", schedule);
        document.fonts.removeEventListener("loadingdone", schedule);
        trigger?.kill();
        tween?.kill();
        canvas.width = canvas.height = 0;
        canvas.style.removeProperty("height");
        canvas.style.removeProperty("top");
        surface = undefined;
        for (const key of ["sweep", "transfer", "specular"])
          sculpture.style.removeProperty("--" + key);
        for (const key of [
          "blend",
          "mist",
          "wave-front",
          "intensity",
          "line-one",
          "line-two",
          "support",
          "button",
          "arrival",
          "pulse",
          "glint",
        ])
          section.style.removeProperty("--" + key);
        columns.forEach((col) => col.style.removeProperty("--column"));
      };
    },
  );
  media.add(
    "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
    () => {
      const events = new AbortController();
      const options = { signal: events.signal };
      // A mesma transição CSS interpola a atração lateral e a elevação.
      const shift = (x: number) => link.style.setProperty("--pull", x + "px");
      let center = 0;
      link.addEventListener(
        "pointerenter",
        () => {
          const rect = link.getBoundingClientRect();
          center = rect.left + rect.width / 2;
        },
        options,
      );
      link.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType === "mouse")
            shift(gsap.utils.clamp(-4, 4, (e.clientX - center) * 0.03));
        },
        options,
      );
      link.addEventListener("pointerleave", () => shift(0), options);
      return () => {
        events.abort();
        link.style.removeProperty("--pull");
      };
    },
  );
  return () => media.revert();
}
