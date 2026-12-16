"use client";

import { useEffect } from "react";
import { mobileServices } from "./mobileServices";
import styles from "./services.module.css";

export default function ServiceMotion() {
  useEffect(() => {
    const section = document.getElementById("servicos");
    if (!section || !("IntersectionObserver" in window)) return;

    const cards = Array.from(
      section.querySelectorAll<HTMLElement>("[data-service]"),
    );
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const precise = matchMedia("(hover: hover) and (pointer: fine)");
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const limited =
      nav.connection?.saveData ||
      (nav.deviceMemory ?? 8) <= 2 ||
      (nav.hardwareConcurrency || 8) <= 4;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let frame = 0;
    const mobile = matchMedia("(max-width: 768px)");
    let disposeMobile: (() => void) | undefined;
    const layout = () => {
      disposeMobile?.();
      disposeMobile = mobile.matches
        ? mobileServices(section, cards, reduced)
        : undefined;
    };
    layout();
    mobile.addEventListener("change", layout, options);

    const environment = () => {
      section.toggleAttribute(
        "data-idle",
        !limited && !document.hidden && !reduced.matches,
      );
    };
    environment();
    document.addEventListener("visibilitychange", environment, options);
    reduced.addEventListener("change", environment, options);

    // O atributo do portfólio participa de :has() no body. Reutilizá-lo
    // aqui faria cada card invalidar estilos fora da seção.
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.toggleAttribute("data-art-visible", isIntersecting);
      }
    });

    for (const card of cards) {
      observer.observe(card);
      const object = card.querySelector<HTMLElement>(`.${styles.object}`)!;
      let bounds: DOMRect | undefined;
      function reset() {
        cancelAnimationFrame(frame);
        bounds = undefined;
        object.style.removeProperty("transform");
      }
      card.addEventListener(
        "pointermove",
        (event) => {
          if (
            event.pointerType !== "mouse" ||
            mobile.matches ||
            !precise.matches ||
            reduced.matches
          )
            return;
          // Coordenadas no documento continuam válidas ao rolar sem sair do cartão.
          if (!bounds) {
            bounds = card.getBoundingClientRect();
            bounds.y += window.scrollY;
          }
          const { left, top, width, height } = bounds;
          const x = ((event.clientX - left) / width) * 2 - 1;
          const y = ((event.pageY - top) / height) * 2 - 1;
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            object.style.transform = `perspective(800px) translate(${x * 4}px, ${y * 3}px) rotateY(${x * 4}deg) rotateX(${-y * 3}deg)`;
          });
        },
        options,
      );
      card.addEventListener("pointerleave", reset, options);
      card.addEventListener("pointercancel", reset, options);
      card.querySelector("details")!.addEventListener("toggle", reset, options);
      reduced.addEventListener("change", reset, options);
      precise.addEventListener("change", reset, options);
      window.addEventListener("resize", reset, options);
    }

    return () => {
      disposeMobile?.();
      observer.disconnect();
      controller.abort();
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
