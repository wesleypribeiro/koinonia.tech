import Image from "next/image";
import type { CSSProperties } from "react";
import type { Service } from "@/lib/services";
import GlassEffects from "./GlassEffects";
import styles from "./services.module.css";

export default function ServiceIllustration({
  title,
  illustration: { file, width, center, period, phase },
}: Pick<Service, "illustration" | "title">) {
  const src = `/assets/services/${file}`;
  const style = {
    "--size": `${width}%`,
    "--center": `${center}%`,
    "--period": `${period}s`,
    "--phase": `${phase}s`,
  } as CSSProperties;

  return (
    <div className={styles.art} style={style} data-asset={file}>
      <div className={styles.float} aria-hidden="true">
        <div className={styles.object}>
          <div className={styles.glass}>
            <picture>
              <source
                type="image/webp"
                sizes="(max-width: 759px) 42vw, (max-width: 1532px) 20vw, 312px"
                srcSet={`${src}-320.webp 320w, ${src}-480.webp 480w, ${src}.webp 640w`}
              />
              <Image
                unoptimized
                loading="lazy"
                src={`${src}.webp`}
                width={640}
                height={640}
                alt=""
              />
            </picture>
            <GlassEffects file={file} />
          </div>
          {file === "automacao-ia" && (
            <svg viewBox="0 0 1254 1254" fill="none" className={styles.pulse}>
              <path d="M625 490V575Q625 652 702 652H948Q1018 652 1018 722V823" />
              <circle cx="1018" cy="945" r="135" />
            </svg>
          )}
        </div>
      </div>
      <button
        type="button"
        className={styles.touch}
        aria-label={`Destacar ilustração de ${title}`}
      />
    </div>
  );
}
