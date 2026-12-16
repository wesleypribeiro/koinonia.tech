"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useRef } from "react";
import { processAboutBridge } from "../../transitions/ProcessAboutBridge";
import styles from "./about.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const tilt = { x: 1.6, y: 3.2, shift: 4, settle: 0.68 };

export default function AboutMotion() {
  const host = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const section = document.getElementById("sobre")!;
    const metal = section.querySelector<HTMLElement>("[data-metal]")!;
    const link = section.querySelector("a")!;
    // Se a variante escolhida pelo picture falhar, mantém a outra inteira.
    const images = Array.from(metal.querySelectorAll("img"));
    const fallback = () => {
      if (section.hasAttribute("data-metal-fallback")) return;
      section.setAttribute("data-metal-fallback", "");
      const main = images.at(-1)!;
      const compact = main.parentElement!.querySelector("source")!.srcset;
      const alternate = main.currentSrc.endsWith(compact) ? main.src : compact;
      images.forEach((img) => {
        img.parentElement!.querySelector("source")!.srcset = alternate;
        img.src = alternate;
      });
    };
    images.forEach((img) => img.addEventListener("error", fallback));
    if (images.some((img) => img.complete && !img.naturalWidth)) fallback();
    const cleanup = () =>
      images.forEach((img) => img.removeEventListener("error", fallback));
    const browser = navigator as Navigator & {
      connection?: { saveData?: boolean };
      deviceMemory?: number;
    };
    if (
      browser.connection?.saveData ||
      (browser.hardwareConcurrency <= 2 &&
        (browser.deviceMemory ?? Infinity) <= 4)
    )
      return cleanup;

    const media = gsap.matchMedia();
    let entered = false;

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const picture = metal.querySelector<HTMLImageElement>(
        ":scope > picture img",
      )!;
      let bridge: ReturnType<typeof processAboutBridge>;
      const start = () => {
        if (
          !bridge &&
          picture.naturalWidth &&
          !section.hasAttribute("data-metal-fallback")
        )
          bridge = processAboutBridge(section, host.current!);
      };
      picture.addEventListener("load", start);
      if (picture.complete) start();
      let visible = false;
      let intro: gsap.core.Timeline | undefined;
      const reveal = () => {
        if (entered || !intro) return;
        entered = true;
        intro.play();
      };
      const update = () =>
        section.toggleAttribute("data-lit", visible && !document.hidden);
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        // A abertura de detalhes em Serviços pode deslocar a seção após o cálculo inicial.
        if (visible) reveal();
        update();
      });
      observer.observe(section);
      document.addEventListener("visibilitychange", update);

      if (!entered) {
        intro = gsap.timeline({
          paused: true,
          defaults: {
            ease: "power3.out",
            opacity: 0,
            duration: 0.7,
            clearProps: "transform,opacity,clipPath",
          },
        });
        const select = gsap.utils.selector(section);
        const [first, second] = select("[data-title]");
        intro
          .from(select("[data-rule]"), { scaleX: 0, duration: 0.4 }, 0)
          .from(select("[data-label]"), { y: 10, duration: 0.45 }, 0.04)
          .from(first, { y: 25 }, 0.15)
          .from(second, { y: 22, clipPath: "inset(0 0 100% 0)" }, 0.3)
          .from(select("p"), { y: 18, stagger: 0.1 }, 0.55)
          .from(select("[data-action]"), { y: 14 }, 0.8);
        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          once: true,
          onEnter: reveal,
        });
      }
      return () => {
        picture.removeEventListener("load", start);
        bridge?.();
        observer.disconnect();
        document.removeEventListener("visibilitychange", update);
        section.removeAttribute("data-lit");
      };
    });

    media.add(
      "(min-width: 801px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const events = new AbortController();
        const options = { signal: events.signal };
        const ease = { duration: tilt.settle, ease: "power3.out" };
        const x = gsap.quickTo(metal, "x", ease);
        const pitch = gsap.quickTo(metal, "rotationX", ease);
        const yaw = gsap.quickTo(metal, "rotationY", ease);
        const reset = () => {
          x(0);
          pitch(0);
          yaw(0);
        };
        section.addEventListener(
          "pointermove",
          (event) => {
            if (
              event.pointerType !== "mouse" ||
              section.hasAttribute("data-assembling")
            )
              return;
            const horizontal = (event.clientX / window.innerWidth) * 2 - 1;
            const vertical = (event.clientY / window.innerHeight) * 2 - 1;
            x(horizontal * tilt.shift);
            pitch(-vertical * tilt.x);
            yaw(horizontal * tilt.y);
          },
          options,
        );
        section.addEventListener("pointerleave", reset, options);
        window.addEventListener("blur", reset, options);
        const nudge = gsap.quickTo(link, "x", {
          duration: 0.36,
          ease: "power2.out",
        });
        let center = 0;
        link.addEventListener(
          "pointerenter",
          () => {
            center = link.offsetWidth / 2;
          },
          options,
        );
        link.addEventListener(
          "pointermove",
          (event) => {
            if (event.pointerType === "mouse")
              nudge(gsap.utils.clamp(-3, 3, (event.offsetX - center) * 0.03));
          },
          options,
        );
        link.addEventListener("pointerleave", () => nudge(0), options);
        return () => events.abort();
      },
    );
    return () => {
      cleanup();
      media.revert();
    };
  }, []);
  return (
    <>
      <div aria-hidden="true" className={styles.haze} />
      <div aria-hidden="true" className={styles.assembly} ref={host} />
    </>
  );
}
