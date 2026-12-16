import DeviceMockup from "./DeviceMockup";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { PortfolioProject } from "@/lib/portfolio";
import styles from "./portfolio.module.css";

export default function ProjectPreview({
  project,
  enabled,
}: {
  project: PortfolioProject;
  enabled: boolean;
}) {
  const [intent, setIntent] = useState(false);
  const [ready, setReady] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const extended = project.extendedScreenshot;
  const interactive = !!extended && enabled;
  const running = interactive && intent;

  useEffect(() => {
    if (!running) {
      setIntent(false);
      setScrolling(false);
      return;
    }
    const timer = window.setTimeout(() => setScrolling(true), 400);
    return () => window.clearTimeout(timer);
  }, [running]);

  return (
    <div
      className={styles.preview}
      data-scroll={running && scrolling && ready}
      onPointerEnter={(event) => {
        if (
          interactive &&
          event.pointerType === "mouse" &&
          matchMedia("(hover: hover) and (pointer: fine)").matches
        )
          setIntent(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setIntent(false);
      }}
    >
      <DeviceMockup>
        <Image
          unoptimized
          draggable={false}
          src={project.screenshot}
          data-cover
          loading="eager"
          alt={project.alt}
          fill
        />
        {extended && (running || ready) && (
          <Image
            unoptimized
            draggable={false}
            className={styles.extended}
            src={extended}
            alt=""
            loading="eager"
            width={1080}
            height={project.extendedHeight ?? 2505}
            onLoad={() => setReady(true)}
            onError={() => setIntent(false)}
          />
        )}
      </DeviceMockup>
      {extended && (
        <button
          type="button"
          className={styles.demo}
          disabled={!interactive}
          aria-pressed={intent}
          aria-label={`${intent ? "Voltar ao topo" : "Percorrer site"} — prévia de ${project.title}`}
          onClick={() => setIntent(!intent)}
        >
          {intent ? "Voltar ao topo" : "Percorrer site"}
        </button>
      )}
    </div>
  );
}
