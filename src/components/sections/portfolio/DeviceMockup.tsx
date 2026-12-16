import Image from "next/image";
import type { ReactNode } from "react";
import styles from "./portfolio.module.css";

export const frame = "/assets/portfolio/devices/notebook.webp";

// A tela aceita qualquer mídia. O recorte se move junto com a moldura.
export default function DeviceMockup({ children }: { children: ReactNode }) {
  return (
    <div className={styles.device}>
      <div className={styles.screen}>{children}</div>
      <Image
        className={styles.frame}
        src={frame}
        data-cover
        loading="eager"
        alt=""
        width={1536}
        height={1024}
        unoptimized
        draggable={false}
      />
    </div>
  );
}
