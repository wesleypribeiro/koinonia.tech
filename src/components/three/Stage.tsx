"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { createEmblem } from "./logo/emblem";
import { createWave } from "./particles/wave";
import { frameBudget, type Quality } from "@/lib/performance/quality";

type Props = {
  quality: Quality;
  active: boolean;
  onQuality: (quality: Quality) => void;
  onReady: () => void;
};

function Studio({ quality, active, onReady, onQuality }: Props) {
  const gl = useThree((s) => s.gl);
  const high = quality === "high";
  const logo = useMemo(() => createEmblem(high), [high]);
  const wave = useMemo(() => createWave(high), [high]);
  const check = useMemo(
    () => (active ? frameBudget(quality) : null),
    [quality, active],
  );
  const motion = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    t: 0,
    influence: 0,
    tracking: false,
    ready: false,
  });

  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      // O R3F chama forceContextLoss no descarte, inclusive após perder o contexto.
      const release = gl.forceContextLoss.bind(gl);
      gl.forceContextLoss = () => {
        if (!gl.getContext().isContextLost()) release();
      };
      onQuality("eco");
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl, onQuality]);

  useEffect(() => {
    const m = motion.current;
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const box = gl.domElement.getBoundingClientRect();
      if (e.clientY < box.top || e.clientY > box.bottom) return reset();
      m.targetX = (2 * (e.clientX - box.left)) / box.width - 1;
      m.targetY = (2 * (e.clientY - box.top)) / box.height - 1;
      m.tracking = true;
    }
    const reset = () => {
      m.targetX = m.targetY = 0;
      m.tracking = false;
    };
    if (!active) return;
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      reset();
    };
  }, [active, gl]);

  useEffect(
    () => () => {
      logo.dispose();
      wave.dispose();
    },
    [logo, wave],
  );

  // A formação, a cena WebGL e a esfera que se desprende compartilham
  // a caixa do mesmo picture. Meça só quando o Canvas mudar de tamanho.
  const size = useThree((state) => state.size);
  useLayoutEffect(() => {
    const mark = gl.domElement
      .closest("[data-quality]")
      ?.querySelector("picture");
    if (!mark) return;
    logo.root.scale.setScalar(mark.offsetWidth / 720);
    logo.root.position.set(
      mark.offsetLeft - size.width / 2,
      size.height / 2 - mark.offsetTop,
      0,
    );
  }, [gl, logo, size.width, size.height]);

  useFrame(({ viewport }, delta) => {
    const m = motion.current;
    const dt = Math.min(delta, 0.06);
    const { width: w, height: h } = size;
    const stacked = w <= 900;
    m.t += dt;
    const inertia = 1 - Math.exp(-dt * 3.6);
    m.x += (m.targetX - m.x) * inertia;
    m.y += (m.targetY - m.y) * inertia;
    m.influence += (Number(m.tracking) - m.influence) * inertia;
    logo.update(m.t, m.x, m.y);
    wave.update(m.t, m.x, m.y, w, h, viewport.dpr, stacked, m.influence);
    if (!m.ready && m.t > 0.05) {
      m.ready = true;
      onReady();
    }
    const next = check?.(delta);
    if (next) onQuality(next);
  });
  return (
    <>
      <primitive object={logo.root} />
      <primitive object={wave.root} />
    </>
  );
}

export default function Stage(props: Props) {
  const high = props.quality === "high";
  return (
    <Canvas
      resize={{ scroll: false, offsetSize: true }}
      orthographic
      camera={{ position: [0, 0, 1800], near: 1, far: 4000, zoom: 1 }}
      gl={{ alpha: false, antialias: true, powerPreference: "default" }}
      dpr={high ? [1, 1.5] : 1}
      frameloop={props.active ? "always" : "never"}
      aria-hidden="true"
    >
      <Studio {...props} />
    </Canvas>
  );
}
