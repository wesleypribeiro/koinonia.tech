import gsap from "gsap";
import { useEffect, useRef, type RefObject } from "react";
import { symbol } from "@/lib/brand";
import styles from "./mobileGlass.module.css";

const tracks = [symbol.stem, ...symbol.arcs, ...symbol.branches];
const glints = [4, 16, 27, 9, 22];
const [cx, cy] = symbol.center;
const clamp = gsap.utils.clamp(-1, 1);

export default function MobileGlass({
  touch,
}: {
  touch: RefObject<HTMLDivElement | null>;
}) {
  const glass = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const hit = touch.current!;
    const svg = glass.current!;
    const plane = svg.parentElement!;
    const scene = hit.closest("section")!;
    const light = svg.querySelector<SVGGElement>("[data-light]")!;
    const pulse = svg.querySelector<SVGGElement>("[data-pulse]")!;
    const core = svg.querySelector<SVGCircleElement>("[data-core]")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    let finger:
      | { id: number; x: number; y: number; box: DOMRect; dragging: boolean }
      | undefined;

    // Uma única sequência reutilizada, mesmo em toques consecutivos.
    const flash = gsap
      .timeline({ paused: true, defaults: { immediateRender: false } })
      .fromTo(
        pulse,
        { opacity: 1, scale: 0.12, svgOrigin: "0 0" },
        { opacity: 0, scale: 1, duration: 0.62, ease: "power2.out" },
        0,
      )
      .fromTo(core, { opacity: 0.94 }, { opacity: 0, duration: 0.54 }, 0)
      .fromTo(
        plane,
        { "--tap": 1 },
        {
          "--tap": 1.022,
          duration: 0.23,
          repeat: 1,
          yoyo: true,
          ease: "sine.inOut",
        },
        0,
      );

    function reset() {
      if (finger && hit.hasPointerCapture(finger.id))
        hit.releasePointerCapture(finger.id);
      finger = undefined;
      plane.removeAttribute("data-dragging");
      plane.style.removeProperty("transform");
      light.style.removeProperty("transform");
    }
    function cancel() {
      reset();
      flash.pause(0);
      pulse.style.opacity = core.style.opacity = "0";
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary) return cancel();
      if (
        e.button ||
        motion.matches ||
        window.scrollY > 0 ||
        scene.hasAttribute("data-paused")
      )
        return;
      finger = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        box: hit.getBoundingClientRect(),
        dragging: false,
      };
      hit.setPointerCapture(e.pointerId);
    }
    // A caixa de toque não recebe as transformações da cena.
    function move(e: PointerEvent) {
      if (!finger || e.pointerId !== finger.id) return;
      const dx = e.clientX - finger.x,
        dy = e.clientY - finger.y;
      if (!finger.dragging && Math.hypot(dx, dy) < 7) return;
      if (Math.abs(dy) > Math.abs(dx)) return reset();
      finger.dragging = true;
      const { width, left, top } = finger.box;
      const x = clamp(dx / (width * 0.43)),
        y = clamp(dy / (width * 0.34));
      plane.setAttribute("data-dragging", "");
      plane.style.transform = `perspective(980px) translateX(${x * 8}px) rotateY(${x * 10}deg) rotateX(${-y * 5}deg)`;
      light.style.transform = `translate(${((e.clientX - left) * 360) / width - 180}px,${((e.clientY - top) * 360) / width - 180}px)`;
    }
    function up(e: PointerEvent) {
      if (!finger || e.pointerId !== finger.id) return;
      const { box, dragging, x, y } = finger;
      reset();
      if (dragging || Math.hypot(e.clientX - x, e.clientY - y) >= 7) return;
      const px = cx + ((x - box.left) * 360) / box.width - 180;
      const py = cy + ((y - box.top) * 360) / box.height - 180;
      const node = symbol.nodes.find(
        ([a, b]) => Math.hypot(px - a, py - b) <= symbol.radius + 4,
      );
      core.setAttribute("cx", String(node?.[0] ?? px));
      core.setAttribute("cy", String(node?.[1] ?? py));
      core.setAttribute("r", String(node ? symbol.radius : 23));
      pulse.parentElement!.setAttribute("transform", `translate(${px} ${py})`);
      flash.restart();
    }
    hit.addEventListener("pointerdown", down, options);
    hit.addEventListener("pointermove", move, options);
    hit.addEventListener("pointerup", up, options);
    hit.addEventListener("pointercancel", cancel, options);
    hit.addEventListener(
      "lostpointercapture",
      (e) => {
        if (finger?.id === e.pointerId) reset();
      },
      options,
    );
    motion.addEventListener("change", cancel, options);
    window.addEventListener("resize", cancel, options);
    window.addEventListener("blur", cancel, options);
    const observer = new MutationObserver(cancel);
    observer.observe(scene, {
      attributeFilter: ["data-paused", "data-crossing"],
    });
    return () => {
      events.abort();
      observer.disconnect();
      reset();
      flash.revert();
    };
  }, [touch]);

  return (
    <svg
      ref={glass}
      className={styles.glass}
      viewBox="44 67.5 360 360"
      overflow="visible"
      fill="none"
    >
      <defs>
        <radialGradient id="glass-key">
          <stop stopColor="#fff" />
          <stop offset=".21" stopColor="#fff5ea" stopOpacity=".88" />
          <stop offset=".48" stopColor="var(--brand-peach)" stopOpacity=".32" />
          <stop offset="1" stopColor="var(--brand-peach)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glass-light">
          <stop stopColor="white" />
          <stop offset=".34" stopColor="#46ffd3" stopOpacity=".64" />
          <stop offset="1" stopColor="var(--brand-primary)" stopOpacity="0" />
        </radialGradient>
        <mask id="glass-edge">
          {tracks.map((path) => (
            <path key={path} d={path} stroke="white" strokeWidth="12" />
          ))}
          {symbol.nodes.map(([x, y]) => (
            <circle
              key={x + "-" + y}
              cx={x}
              cy={y}
              r={symbol.radius}
              fill="white"
            />
          ))}
        </mask>
      </defs>
      {symbol.nodes.map(([x, y]) => (
        <g key={x + "-" + y} transform={`translate(${x} ${y})`}>
          <circle cx="-23" cy="-25" r="17" fill="url(#glass-key)" />
          <path
            d="M-35 -8A36 36 0 0 1 1 -36M34 10A35 35 0 0 1 5 35"
            stroke="white"
            strokeOpacity=".8"
            strokeWidth="1.65"
          />
          {x === symbol.nodes[1][0] && y === symbol.nodes[1][1] && (
            <circle
              className={styles.catchLight}
              r={symbol.radius}
              fill="url(#glass-light)"
              style={{ animationDelay: glints[0] + 0.87 + "s" }}
            />
          )}
          <circle cx="24" cy="21" r="11" fill="url(#glass-light)" />
        </g>
      ))}
      <g stroke="#ffdbb9" opacity=".73" strokeWidth="1.4" strokeLinecap="round">
        <path
          d={symbol.arcs[0]}
          transform="translate(-4 -3)"
          pathLength="1"
          strokeDasharray=".22 1"
        />
        <path
          d={symbol.arcs[1]}
          transform="translate(4 1)"
          pathLength="1"
          strokeDasharray=".17 .48 .16 1"
        />
        <path
          d={symbol.stem}
          transform="translate(-9 0)"
          pathLength="1"
          strokeDasharray=".22 .36 .13 1"
        />
        <path
          d={symbol.branches[0]}
          transform="translate(3 -12)"
          pathLength="1"
          strokeDasharray=".75 1"
        />
      </g>
      {tracks.map((path, i) => (
        <g
          key={path}
          className={styles.glint}
          style={{ animationDelay: glints[i] + "s" }}
          strokeLinecap="round"
        >
          <path
            d={path}
            pathLength="1"
            stroke="#5fffe1"
            strokeOpacity=".44"
            strokeWidth="9"
            strokeDasharray=".12 2"
          />
          <path
            d={path}
            pathLength="1"
            stroke="white"
            strokeWidth="3"
            strokeDasharray=".065 2"
          />
        </g>
      ))}
      {[symbol.nodes[1], symbol.nodes[3]].map(([x]) => (
        <g key={x} transform={`translate(${x} 430)`}>
          <ellipse rx="85" ry="6" fill="url(#glass-light)" />
          <ellipse
            cx="-22"
            cy="6"
            rx="9"
            ry="23"
            fill="url(#glass-key)"
            opacity=".66"
          />
          <ellipse
            rx="62"
            ry="3"
            cy="9"
            stroke="#64ffda"
            strokeWidth="1.2"
            className={styles.ripple}
          />
        </g>
      ))}
      <g mask="url(#glass-edge)">
        <g data-light="" className={styles.light}>
          <circle cx={cx} cy={cy} r="110" fill="url(#glass-light)" />
        </g>
      </g>
      <circle data-core="" opacity="0" fill="url(#glass-light)" />
      <g>
        <g data-pulse="" opacity="0">
          <circle
            r="80"
            fill="url(#glass-light)"
            stroke="#65ffda"
            strokeWidth="2"
          />
          {[0, 42, 96, 151, 194, 236, 290, 310].map((angle, i) => (
            <circle
              key={angle}
              transform={`rotate(${angle})`}
              cx={90 + (i % 3) * 9}
              r={(i % 2) + 1.6}
              fill={i === 2 ? "var(--brand-peach)" : "white"}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
