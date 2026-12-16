import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { watchCover } from "./projectMedia";
import { commitSwipe, intent, wrap } from "./swipe";

type Target = { index: number; direction: number };
type Gesture = {
  id: number;
  x: number;
  y: number;
  lastX: number;
  time: number;
  velocity: number;
  width: number;
};

export function usePortfolioSwipe(
  root: RefObject<HTMLElement | null>,
  enabled: boolean,
  reduced: boolean,
  index: number,
  total: number,
  destination: RefObject<number>,
  commit: (target: Target) => void,
  fail: () => void,
) {
  const [neighbor, setNeighbor] = useState<Target | null>(null);
  const [explored, setExplored] = useState(false);
  const navigate = useRef<((target: Target) => void) | null>(null);
  const current = useRef({ index, commit, fail });
  useLayoutEffect(() => {
    current.current = { index, commit, fail };
  });

  useLayoutEffect(() => {
    if (!enabled || total < 2) return;
    const section = root.current!;
    const banner = section.querySelector<HTMLElement>("[data-moving]")!;
    const dots = section.querySelectorAll<HTMLButtonElement>("nav button");
    const abort = new AbortController();
    const options = { signal: abort.signal, passive: true };
    let touch: Gesture | undefined;
    let next: Target | null = null;
    let queued: Target | undefined;
    let settle: gsap.core.Tween | undefined;
    let catchUp: gsap.core.Tween | undefined;
    let unwatch: (() => void) | undefined;
    let released: { swipe: boolean; at: number } | undefined;
    let suppress = false;
    const motion = { x: 0, follow: 1 };

    function paint() {
      const progress = Math.abs(motion.x);
      banner.style.setProperty("--slide", String(motion.x * motion.follow));
      dots[current.current.index].style.setProperty(
        "--fill",
        String(1 - progress),
      );
      if (next) dots[next.index].style.setProperty("--fill", String(progress));
    }
    function reveal(target: Target) {
      if (target.index === next?.index) return;
      if (next) dots[next.index].style.removeProperty("--fill");
      next = target;
      // Monta só um vizinho ao definir ou inverter a direção. Os frames
      // seguintes escrevem diretamente nas variáveis de composição.
      catchUp?.kill();
      motion.follow = 1;
      unwatch?.();
      banner.dataset.waiting = "";
      flushSync(() => setNeighbor(target));
      const article = banner.querySelector<HTMLElement>(
        '[data-leaving="true"]',
      )!;
      unwatch = watchCover(article, (ok) => {
        if (target !== next) return;
        unwatch = undefined;
        delete banner.dataset.waiting;
        if (!ok) {
          touch = undefined;
          destination.current = current.current.index;
          finish(false, false);
          current.current.fail();
          return;
        }
        if (released) {
          // A soltura aconteceu antes da chegada da capa. Comece da
          // posição que realmente estava na tela, sem saltar o cartão.
          const { swipe, at } = released;
          released = undefined;
          motion.x = 0;
          paint();
          snap(true, swipe);
          // A entrega pode ter consumido o primeiro frame após o clique.
          // Retome no tempo real do comando, limitado a um único quadro
          // para nunca saltar a entrada se a rede estiver lenta.
          const elapsed = (performance.now() - at) / 1000;
          if (!swipe && elapsed > 0.001)
            settle?.time(Math.min(elapsed, 1 / 60));
        } else if (Math.abs(motion.x) > 0.12 && !reduced) {
          motion.follow = 0;
          paint();
          catchUp = gsap.to(motion, {
            follow: 1,
            duration: 0.12,
            ease: "power2.out",
            onUpdate: paint,
          });
        }
      });
    }
    function clear() {
      catchUp?.kill();
      motion.follow = 1;
      unwatch?.();
      unwatch = undefined;
      released = undefined;
      delete banner.dataset.waiting;
      settle?.kill();
      settle = undefined;
      next = null;
      motion.x = 0;
      delete banner.dataset.gesture;
      banner.style.removeProperty("--slide");
      dots.forEach((dot) => dot.style.removeProperty("--fill"));
    }
    function finish(accept: boolean, swipe: boolean) {
      const target = next;
      clear();
      flushSync(() => {
        setNeighbor(null);
        if (accept && target) {
          destination.current = queued?.index ?? target.index;
          current.current.commit(target);
          if (swipe) setExplored(true);
        }
      });
      const pending = queued;
      queued = undefined;
      if (pending) go(pending);
    }
    function snap(accept: boolean, swipe: boolean) {
      if (!next) return;
      if (unwatch) {
        if (accept) {
          released = { swipe, at: performance.now() };
          destination.current = next.index;
        } else finish(false, swipe);
        return;
      }
      catchUp?.kill();
      motion.x *= motion.follow;
      motion.follow = 1;
      const end = accept ? -next.direction : 0;
      banner.dataset.gesture = "settling";
      if (reduced || motion.x === end) {
        finish(accept, swipe);
        return;
      }
      settle = gsap.to(motion, {
        x: end,
        duration: 0.25 + Math.abs(end - motion.x) * 0.14,
        ease: "power3.out",
        onUpdate: paint,
        onComplete: () => finish(accept, swipe),
      });
    }
    function go(target: Target) {
      if (released) finish(false, false);
      if (settle || next) {
        queued = target;
        return;
      }
      touch = undefined;
      if (target.index === current.current.index) return;
      reveal(target);
      snap(true, false);
    }
    navigate.current = go;
    function cancel() {
      if (!touch) return;
      touch = undefined;
      if (!settle && !released) snap(false, true);
    }
    banner.addEventListener(
      "pointerdown",
      (e) => {
        if (!e.isPrimary) return cancel();
        suppress = !!settle;
        if (queued || e.button !== 0 || e.pointerType === "mouse") return;
        touch = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          lastX: e.clientX,
          time: e.timeStamp,
          velocity: 0,
          width: banner.clientWidth,
        };
      },
      options,
    );
    banner.addEventListener(
      "pointermove",
      (e) => {
        if (!touch || touch.id !== e.pointerId) return;
        const dx = e.clientX - touch.x;
        if (!next || settle || released) {
          const axis = intent(dx, e.clientY - touch.y);
          if (axis === "pending") return;
          if (axis === "vertical") {
            suppress = true;
            return cancel();
          }
          banner.setPointerCapture(e.pointerId);
          // Um segundo arraste confirmado assume o controle sem aguardar
          // o fim da acomodação. Um toque ou scroll vertical não a interrompe.
          if (released) {
            destination.current = current.current.index;
            finish(false, false);
          }
          settle?.progress(1);
          banner.dataset.gesture = "dragging";
          suppress = true;
        }
        const dt = e.timeStamp - touch.time;
        if (dt > 0) {
          touch.velocity = (e.clientX - touch.lastX) / dt;
          touch.time = e.timeStamp;
          touch.lastX = e.clientX;
        }
        const direction = dx < 0 ? 1 : -1;
        reveal({
          index: wrap(current.current.index + direction, total),
          direction,
        });
        motion.x = gsap.utils.clamp(-1, 1, dx / touch.width);
        paint();
      },
      options,
    );
    banner.addEventListener(
      "pointerup",
      (e) => {
        if (!touch || touch.id !== e.pointerId) return;
        if (settle || released) {
          touch = undefined;
          return;
        }
        const velocity = e.timeStamp - touch.time > 90 ? 0 : touch.velocity;
        const dx = e.clientX - touch.x;
        const accept =
          next &&
          dx * next.direction < 0 &&
          commitSwipe(dx, touch.width, velocity);
        touch = undefined;
        snap(!!accept, true);
      },
      options,
    );
    // O navegador também emite lostpointercapture no filho que cedeu a captura.
    for (const type of ["pointercancel", "lostpointercapture"] as const)
      banner.addEventListener(
        type,
        (e) => {
          if (
            e.pointerId === touch?.id &&
            (type === "pointercancel" || e.target === banner)
          )
            cancel();
        },
        options,
      );
    banner.addEventListener(
      "click",
      (e) => {
        if (suppress && e.detail) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      { capture: true, signal: abort.signal },
    );
    window.addEventListener("resize", cancel, options);
    window.addEventListener("blur", cancel, options);
    return () => {
      abort.abort();
      touch = undefined;
      navigate.current = null;
      destination.current = current.current.index;
      clear();
      setNeighbor(null);
    };
  }, [root, enabled, reduced, total, destination]);
  return { neighbor, navigate, explored };
}
