"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Entrance() {
  useGSAP(() => {
    const scene = document.getElementById("inicio")!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      // O HTML permanece legível antes da hidratação, inclusive em redes lentas.
      const timeline = gsap.timeline({
        defaults: {
          duration: 0.82,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      });
      timeline
        .from(
          scene.querySelectorAll("[data-line]"),
          { opacity: 0.93, y: 15, stagger: 0.17 },
          0.32,
        )
        .from(
          scene.querySelectorAll("[data-intro]"),
          { opacity: 0.96, y: 13, stagger: 0.12 },
          0.74,
        );
      const scroll = ScrollTrigger.create({
        trigger: scene,
        start: "top top",
        end: "bottom top",
        onLeave: () => timeline.pause(),
        onEnterBack: () => timeline.resume(),
      });
      const observer = new MutationObserver(pause);
      observer.observe(scene, { attributeFilter: ["data-paused"] });
      function pause() {
        timeline.paused(
          scene.hasAttribute("data-paused") ||
            document.hidden ||
            (!scroll.isActive && scroll.progress === 1),
        );
      }
      document.addEventListener("visibilitychange", pause);
      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", pause);
      };
    });
    media.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const listeners = new AbortController();
        scene.querySelectorAll<HTMLElement>("[data-intro] a").forEach((el) => {
          const x = gsap.quickTo(el, "x", {
            duration: 0.42,
            ease: "power3.out",
          });
          const y = gsap.quickTo(el, "y", {
            duration: 0.42,
            ease: "power3.out",
          });
          el.addEventListener(
            "pointermove",
            (e) => {
              const box = el.getBoundingClientRect();
              x(((e.clientX - box.left) / box.width - 0.5) * 7);
              y(((e.clientY - box.top) / box.height - 0.5) * 5);
            },
            { signal: listeners.signal },
          );
          el.addEventListener(
            "pointerleave",
            () => {
              x(0);
              y(0);
            },
            { signal: listeners.signal },
          );
        });
        return () => listeners.abort();
      },
    );
    return () => media.revert();
  }, []);
  return null;
}
