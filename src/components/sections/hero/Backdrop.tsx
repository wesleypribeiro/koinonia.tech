"use client";

import dynamic from "next/dynamic";
import {
  Component,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { chooseQuality, type Quality } from "@/lib/performance/quality";
import Image from "next/image";
import compactLogo from "../../../../public/assets/hero/compact.webp";
import logo from "../../../../public/assets/hero/logo.webp";
import MobileGlass from "./MobileGlass";
import Formation from "./Formation";
import styles from "./hero.module.css";

const Stage = dynamic(() => import("@/components/three/Stage"), { ssr: false });

class GraphicsBoundary extends Component<{
  children: ReactNode;
  fallback: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fallback();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Backdrop() {
  const stage = useRef<HTMLDivElement>(null);
  const touch = useRef<HTMLDivElement>(null);
  const [mobile, setMobile] = useState(false);
  // Reutilize o href já aplicado pelo parser sem reiniciar o relógio CSS.
  const [texture, setTexture] = useState(() =>
    typeof document === "undefined"
      ? ""
      : document.getElementById("kd-glass")?.getAttribute("href") ?? "",
  );
  const [formed, setFormed] = useState(false);
  const [quality, setQuality] = useState<Quality>("eco");
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const fallback = useCallback(() => setQuality("eco"), []);
  const reveal = useCallback(() => setReady(true), []);

  useEffect(() => {
    const element = stage.current!;
    const scene = element.closest("section")!;
    const menu = document.querySelector<HTMLDialogElement>("#home-menu");
    const stacked = matchMedia("(max-width: 900px)");
    const layout = () => setMobile(stacked.matches);
    layout();
    stacked.addEventListener("change", layout);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 1100px), (pointer: coarse)");
    const phone = matchMedia("(max-width: 600px) and (pointer: coarse)");
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: EventTarget & { saveData?: boolean };
    };
    // A imagem pré-renderizada cobre o tempo de compilação do WebGL.
    function skipIntro() {
      if (motion.matches || window.scrollY > 0) setFormed(true);
    }
    skipIntro();
    // Se a hidratação chegou depois de animationend, a varredura já terminou.
    if (
      !formed &&
      element
        .querySelector(`.${styles.sweep}`)
        ?.getAnimations()
        .some((animation) => animation.playState === "finished")
    ) {
      setFormed(true);
    }
    motion.addEventListener("change", skipIntro);
    let visible = false;
    let initialized = false;
    let supported: boolean | undefined;
    function configure() {
      if (!formed) return;
      const reduced = motion.matches,
        saveData = !!nav.connection?.saveData;
      const hints = {
        reduced,
        saveData,
        webgl: true,
        phone: phone.matches,
        memory: nav.deviceMemory,
        cores: nav.hardwareConcurrency,
        compact: compact.matches,
      };
      const preferred = chooseQuality(hints);
      if (preferred !== "eco" && supported === undefined) {
        const context = document.createElement("canvas").getContext("webgl2");
        supported = !!context;
        context?.getExtension("WEBGL_lose_context")?.loseContext();
      }
      setQuality(supported ? preferred : "eco");
      initialized = true;
    }
    function visibility() {
      const running = visible && !document.hidden && !menu?.open;
      // Durante o percurso, somente o pré-render e a trilha 2D estão visíveis.
      const live = running && !scene.hasAttribute("data-detached");
      setActive(live);
      if (live && !initialized) configure();
      scene.toggleAttribute("data-paused", !running);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visibility();
    });
    observer.observe(scene);
    const crossing = new MutationObserver(() => {
      if (!formed && scene.hasAttribute("data-crossing")) setFormed(true);
      visibility();
    });
    if (menu) crossing.observe(menu, { attributeFilter: ["open"] });
    crossing.observe(scene, {
      attributeFilter: ["data-crossing", "data-detached"],
    });
    document.addEventListener("visibilitychange", visibility);
    [motion, compact, phone].forEach((query) =>
      query.addEventListener("change", configure),
    );
    nav.connection?.addEventListener("change", configure);
    return () => {
      stacked.removeEventListener("change", layout);
      motion.removeEventListener("change", skipIntro);
      observer.disconnect();
      crossing.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      [motion, compact, phone].forEach((query) =>
        query.removeEventListener("change", configure),
      );
      nav.connection?.removeEventListener("change", configure);
    };
  }, [formed]);
  useEffect(() => {
    if (quality === "eco") setReady(false);
  }, [quality]);
  return (
    <div
      ref={stage}
      className={styles.stage}
      data-quality={quality}
      aria-hidden="true"
    >
      <div
        className={styles.art}
        data-forming={!formed}
        data-live={ready && quality !== "eco"}
      >
        <div className={styles.flow}>
          <div className={styles.stream} />
        </div>
        {!formed && (
          <Formation texture={texture} onFinish={() => setFormed(true)} />
        )}
        <div className={styles.material}>
          <picture className={styles.emblem}>
            <source media="(max-width: 600px)" srcSet={compactLogo.src} />
            <Image
              src={logo}
              alt=""
              unoptimized
              loading="eager"
              fetchPriority="high"
              onLoad={(event) => setTexture(event.currentTarget.currentSrc)}
              onError={() => setFormed(true)}
            />
          </picture>
          {quality !== "eco" && (
            <div className={styles.canvas}>
              <GraphicsBoundary fallback={fallback}>
                <Stage
                  quality={quality}
                  active={active}
                  onQuality={setQuality}
                  onReady={reveal}
                />
              </GraphicsBoundary>
            </div>
          )}
          {mobile && <MobileGlass touch={touch} />}
        </div>
      </div>
      {mobile && (
        <div
          className={styles.touch}
          ref={touch}
          onPointerDown={() => {
            if (!formed) setFormed(true);
          }}
        />
      )}
    </div>
  );
}
