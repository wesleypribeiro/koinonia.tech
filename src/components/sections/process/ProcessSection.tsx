import Image from "next/image";
import { fallbackPath, steps } from "./process";
import ProcessMotion from "./ProcessMotion";
import styles from "./process.module.css";

function Fiber() {
  return (
    <svg
      className={styles.fiber}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1000 100"
      preserveAspectRatio="none"
    >
      <defs>
        <radialGradient id="process-light">
          <stop stopColor="var(--brand-white)" />
          <stop offset="0.15" stopColor="var(--spark)" stopOpacity=".85" />
          <stop offset="1" stopColor="var(--brand-primary)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="process-fade" gradientUnits="userSpaceOnUse">
          <stop stopColor="black" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
        <mask id="process-inlet" x="-25%" y="-15%" width="155%" height="135%">
          <rect
            x="-75%"
            y="-600%"
            width="250%"
            height="800%"
            fill="url(#process-fade)"
          />
        </mask>
      </defs>
      <g data-conduit="">
        <path className={styles.base} d={fallbackPath} />
        <g data-trace="">
          <path className={styles.halo} d={fallbackPath} />
          <path className={styles.glow} d={fallbackPath} />
          <path className={styles.core} d={fallbackPath} />
        </g>
      </g>
      <g className={styles.pulse}>
        {[0.13, 0.36].map((lag) => (
          <g key={lag} data-lag={lag}>
            <circle r="12" fill="url(#process-light)" />
            <circle r="2" fill="var(--brand-white)" />
          </g>
        ))}
      </g>
      <g className={styles.pulse} data-pulse="">
        <ellipse rx="40" ry="16" fill="url(#process-light)" opacity=".6" />
        <circle r="15" fill="url(#process-light)" />
        <circle r="3" fill="var(--brand-white)" />
        <circle cx="2" cy="-3" r="1.6" fill="var(--brand-peach)" />
        <g fill="var(--spark)">
          <circle cx="-9" cy="4" r="1.7" />
          <circle cx="-17" cy="-3" r="1.4" opacity=".95" />
          <circle cx="-29" cy="-9" r="1.7" opacity=".85" />
          <circle cx="-39" cy="7" r="1.3" opacity=".72" />
          <circle cx="-52" cy="-6" r="1.2" opacity=".55" />
          <circle cx="-64" cy="3" r="1" opacity=".32" />
        </g>
      </g>
    </svg>
  );
}

export default function ProcessSection() {
  return (
    <section
      id="como-trabalhamos"
      aria-labelledby="process-title"
      className={styles.section}
    >
      <div className={styles.container}>
        <header className={styles.heading}>
          <p className={styles.label}>
            <span>Nosso processo</span>
          </p>
          <h2 id="process-title">
            Como <span>trabalhamos</span>
          </h2>
          <p className={styles.subtitle}>
            Da primeira conversa ao lançamento, você acompanha cada etapa.
          </p>
        </header>
        <div className={styles.timeline} data-timeline="">
          <div className={styles.light} data-light="" aria-hidden="true" />
          <Fiber />
          <ol role="list" className={styles.list}>
            {steps.map((step, index) => (
              <li key={step.title} className={styles.step}>
                <div
                  className={styles.anchor}
                  data-anchor=""
                  aria-hidden="true"
                >
                  <div className={styles.sphere}>
                    <span className={styles.rings} />
                    <span className={styles.flare} />
                    <Image
                      src="/assets/process/glass-sphere.webp"
                      width={192}
                      height={192}
                      alt=""
                      unoptimized
                      draggable={false}
                    />
                  </div>
                </div>
                <div className={styles.copy}>
                  <span className={styles.number} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <ProcessMotion />
    </section>
  );
}
