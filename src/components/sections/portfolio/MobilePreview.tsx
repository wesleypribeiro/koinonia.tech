import Image from "next/image";
import { Pause, Play, RotateCcw, X } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import gsap from "gsap";
import type { PortfolioProject } from "@/lib/portfolio";
import DeviceMockup from "./DeviceMockup";
import styles from "./portfolio.module.css";

const controls = {
  idle: [Play, "Percorrer site"],
  playing: [Pause, "Pausar"],
  paused: [Play, "Continuar"],
  completed: [RotateCcw, "Repetir"],
} as const;

type Mode = keyof typeof controls;

export default function MobilePreview({
  project,
  load,
  suspended,
  children,
}: {
  project: PortfolioProject;
  load: boolean;
  suspended: boolean;
  children: ReactNode;
}) {
  const [mode, setMode] = useState<Mode>("idle");
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const preview = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const player = useRef<gsap.core.Tween | null>(null);
  const active = mode !== "idle";
  const [Icon, label] = controls[mode];

  function toggle() {
    setFailed(false);
    if (mode === "completed") player.current?.restart(true);
    setMode(mode === "playing" ? "paused" : "playing");
  }
  useEffect(() => {
    if (mode !== "playing") return;
    const pause = () => setMode("paused");
    const menu = document.querySelector<HTMLDialogElement>("#home-menu");
    const check = () => {
      if (document.hidden || menu?.open) pause();
    };
    const dialog = new MutationObserver(check);
    if (menu)
      dialog.observe(menu, { attributes: true, attributeFilter: ["open"] });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    });
    observer.observe(preview.current!);
    document.addEventListener("visibilitychange", check);
    check();
    return () => {
      observer.disconnect();
      dialog.disconnect();
      document.removeEventListener("visibilitychange", check);
    };
  }, [mode]);

  // O progresso é normalizado. O CSS mede o deslocamento dentro da tela
  // (100cqh), independentemente da perspectiva ou da escala do aparelho.
  useLayoutEffect(() => {
    if (!active || !ready) return;
    const picture = image.current!;
    const screen = picture.parentElement!;
    const state = { progress: 0 };
    const tween = gsap.to(state, {
      paused: true,
      progress: 1,
      delay: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.38,
      duration: 1,
      ease: "sine.inOut",
      onUpdate: () =>
        screen.style.setProperty("--tour", String(state.progress)),
      onComplete: () => setMode("completed"),
    });
    player.current = tween;
    const size = () => {
      const distance = Math.max(0, picture.offsetHeight - screen.clientHeight);
      tween.duration(Math.max(4, distance / 42));
    };
    size();
    const observer = new ResizeObserver(size);
    observer.observe(screen);
    observer.observe(picture);
    return () => {
      observer.disconnect();
      tween.kill();
      screen.style.removeProperty("--tour");
      player.current = null;
    };
  }, [active, ready]);

  useLayoutEffect(() => {
    player.current?.paused(mode !== "playing" || suspended);
  }, [active, ready, mode, suspended]);

  return (
    <>
      <div className={styles.studio} data-tour={mode}>
        {load && (
          <div className={styles.preview} ref={preview}>
            <DeviceMockup>
              <Image
                unoptimized
                draggable={false}
                src={project.screenshot}
                data-cover
                alt={project.alt}
                fill
                loading="eager"
              />
              {active && project.extendedScreenshot && (
                <>
                  <Image
                    ref={image}
                    src={project.extendedScreenshot}
                    className={styles.tourImage}
                    width={1080}
                    height={project.extendedHeight ?? 2505}
                    unoptimized
                    loading="eager"
                    draggable={false}
                    alt=""
                    data-ready={ready}
                    onLoad={() => setReady(true)}
                    onError={() => {
                      setFailed(true);
                      setReady(false);
                      setMode("idle");
                    }}
                  />
                  <span className={styles.progress} aria-hidden />
                </>
              )}
            </DeviceMockup>
          </div>
        )}
      </div>
      <div className={styles.action}>
        {children}
        {project.extendedScreenshot && (
          <button
            type="button"
            ref={button}
            disabled={!load}
            onClick={toggle}
            aria-label={label + " — prévia de " + project.title}
          >
            <Icon
              aria-hidden
              fill={mode === "completed" ? "none" : "currentColor"}
            />
            {label}
          </button>
        )}
        {active && (
          <button
            type="button"
            className={styles.stop}
            aria-label="Encerrar demonstração e voltar ao topo da prévia"
            onClick={() => {
              setMode("idle");
              setReady(false);
              button.current?.focus({ preventScroll: true });
            }}
          >
            <X aria-hidden />
          </button>
        )}
        {failed && (
          <span role="status">Prévia indisponível. Tente novamente.</span>
        )}
      </div>
    </>
  );
}
