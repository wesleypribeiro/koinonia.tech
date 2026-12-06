"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProjectCard from "./ProjectCard";
import type { Project } from "@/lib/projects";

export default function ProjectCarousel({ projects }: { projects: Project[] }) {
  // Posição 0 é a cópia da última amostra e a posição n+1 é a cópia da primeira:
  // ao parar numa cópia, pulamos sem animação para a original e o giro parece contínuo.
  const [position, setPosition] = useState(1);
  const [animate, setAnimate] = useState(true);
  const [moving, setMoving] = useState(false);
  const total = projects?.length ?? 0;

  // Fim do deslize (mesma duração do CSS). Usa temporizador em vez de transitionend,
  // que não dispara com a aba em segundo plano e travaria o carrossel.
  useEffect(() => {
    if (!moving) return;
    const timer = setTimeout(() => {
      if (position === 0 || position === total + 1) {
        setAnimate(false);
        setPosition(position === 0 ? total : 1);
      }
      setMoving(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [moving, position, total]);

  if (!projects || projects.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-dashed border-border bg-card p-12 text-center">
        <p className="text-muted-fg">Em breve, nossos projetos aqui.</p>
      </div>
    );
  }

  const loop = total > 1;
  const slides = loop ? [projects[total - 1], ...projects, projects[0]] : projects;
  const offset = loop ? position : 0;

  const go = (step: number) => {
    if (moving) return;
    setMoving(true);
    setAnimate(true);
    setPosition((p) => p + step);
  };

  return (
    <div className="relative mx-auto w-full max-w-6xl px-1 sm:px-12">
      <div className="overflow-hidden rounded-xl">
        <div
          className={`flex ${animate ? "transition-transform duration-500 ease-in-out" : ""}`}
          style={{ transform: `translateX(-${offset * 100}%)` }}
        >
          {slides.map((project, i) => {
            const hidden = loop && i !== position;
            return (
              <div
                key={`${project.title}-${i}`}
                className="w-full shrink-0"
                aria-hidden={hidden || undefined}
                inert={hidden || undefined}
              >
                <ProjectCard project={project} imageOnly />
              </div>
            );
          })}
        </div>
      </div>

      {loop && (
        <>
          <button
            onClick={() => go(-1)}
            className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-border bg-background/80 p-2 text-foreground shadow-md backdrop-blur-md transition-colors hover:bg-muted focus:outline-none sm:-left-4"
            aria-label="Projeto anterior"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={() => go(1)}
            className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-border bg-background/80 p-2 text-foreground shadow-md backdrop-blur-md transition-colors hover:bg-muted focus:outline-none sm:-right-4"
            aria-label="Próximo projeto"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}
    </div>
  );
}
