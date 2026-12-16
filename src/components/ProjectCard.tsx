import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { memo, type CSSProperties } from "react";
import type { PortfolioProject } from "@/lib/portfolio";
import OvenScene from "./sections/portfolio/OvenScene";
import MobilePreview from "./sections/portfolio/MobilePreview";
import ProjectPreview from "./sections/portfolio/ProjectPreview";
import styles from "./sections/portfolio/portfolio.module.css";

type Props = {
  project: PortfolioProject;
  leaving: boolean;
  load: boolean;
  interactive: boolean;
  mobileProjects?: PortfolioProject[];
  suspended?: boolean;
};

function ProjectCard({
  project,
  leaving,
  load,
  interactive,
  mobileProjects,
  suspended = false,
}: Props) {
  const colors = {
    "--ambient": project.ambient,
    "--accent": project.accent,
    "--position": project.position,
    "--mobile-position": project.mobilePosition,
  } as CSSProperties;
  const link = (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Ver projeto ${project.title} (abre em nova aba)`}
    >
      Ver projeto <ArrowUpRight aria-hidden strokeWidth={2.3} />
    </a>
  );
  return (
    <article
      className={styles.project}
      data-project={project.id}
      data-scene={project.scene?.type}
      data-current={project.current ?? "ice"}
      data-leaving={leaving}
      inert={leaving}
      aria-hidden={leaving || undefined}
      style={colors}
    >
      {load && (
        <Image
          className={styles.backdrop}
          src={project.background}
          data-cover
          loading="eager"
          unoptimized
          alt=""
          fill
          draggable={false}
        />
      )}
      {load && mobileProjects && !project.scene && (
        <div className={styles.motes} aria-hidden />
      )}
      {load && project.scene && (
        <OvenScene scene={project.scene} interactive={interactive} />
      )}
      {/* As cópias de medida compartilham uma célula. Só o texto do
          projeto atual é exposto e nenhum outro notebook é necessário. */}
      {(mobileProjects && !leaving ? mobileProjects : [project]).map((item) => (
        <div
          key={item.id}
          className={styles.copy}
          data-oven={item.scene?.type}
          aria-hidden={item !== project || undefined}
        >
          <p className={styles.category}>{item.category}</p>
          <h3>{item.title}</h3>
          <p className={styles.description}>{item.description}</p>
        </div>
      ))}
      {mobileProjects ? (
        <MobilePreview project={project} load={load} suspended={suspended}>
          {link}
        </MobilePreview>
      ) : (
        <>
          <div className={styles.studio}>
            {load && (
              <ProjectPreview
                project={project}
                enabled={interactive && !leaving}
              />
            )}
          </div>
          <div className={styles.action}>{link}</div>
        </>
      )}
    </article>
  );
}

// Preparar o artigo vizinho não muda a mídia já visível.
export default memo(ProjectCard);
