import Image from "next/image";
import styles from "./about.module.css";

function MetalLogo() {
  return (
    <picture>
      <source
        media="(max-width: 800px)"
        srcSet="/assets/about/koinonia-metal-compact.webp"
      />
      <Image
        alt=""
        width={1254}
        height={1254}
        src="/assets/about/koinonia-metal.webp"
        unoptimized
        loading="lazy"
        crossOrigin="anonymous"
        draggable={false}
      />
    </picture>
  );
}

export default function AboutLogoScene() {
  return (
    <div className={styles.scene}>
      <picture className={styles.studio}>
        <source
          media="(max-width: 800px)"
          srcSet="/assets/about/studio-background-compact.webp"
        />
        <Image
          alt=""
          src="/assets/about/studio-background.webp"
          width={1585}
          height={992}
          loading="lazy"
          unoptimized
        />
      </picture>
      <div className={styles.daylight} />
      <div className={styles.sculpture} data-sculpture="">
        <div className={styles.object} data-metal="" aria-hidden="true">
          <div className={styles.shadow} />
          <div className={styles.reflection}>
            <MetalLogo />
          </div>
          <MetalLogo />
          <div className={styles.highlight} />
        </div>
        <span className={styles.side} aria-hidden="true" />
        <picture className={styles.portrait}>
          <source
            srcSet="/assets/about/wesley-ribeiro-compact.webp 640w, /assets/about/wesley-ribeiro.webp 1071w"
            sizes="(max-width: 500px) 74vw, (max-width: 800px) 370px, min(38vw, 500px)"
          />
          <Image
            src="/assets/about/wesley-ribeiro.webp"
            width={1071}
            height={1469}
            alt="Wesley Ribeiro, desenvolvedor e fundador da Koinonia Dev"
            unoptimized
            loading="lazy"
            draggable={false}
          />
        </picture>
        <span className={styles.near} aria-hidden="true" />
      </div>
    </div>
  );
}
