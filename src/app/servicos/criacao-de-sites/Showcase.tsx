"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Snowflake, AudioLines, Columns2 } from "lucide-react";
import { projects } from "@/lib/projects";
import styles from "./showcase.module.css";

const demos = [
  {
    icon: Snowflake,
    brand: "Artech",
    example: "24 m²",
    image: "/projetos/artech-ar-sjc.png",
    feature: "Calculadora de BTUs",
    caption: "O visitante calcula a potência do aparelho e pede um orçamento pelo WhatsApp.",
  },
  {
    icon: AudioLines,
    brand: "Cultura Americana",
    example: "Listen & repeat",
    image: "/projetos/cultura-americana-school.png",
    feature: "Teste de inglês",
    caption: "O aluno testa o nível de inglês com áudio e vídeo antes de falar com a escola.",
  },
  {
    icon: Columns2,
    brand: "Eduardo Silva",
    example: "Piso de madeira",
    image: "/projetos/es-restauracao.png",
    feature: "Antes e depois",
    caption: "O cliente compara o piso antes e depois da restauração e vê o acabamento de perto.",
  },
].map((demo) => ({ ...demo, ...projects.find((project) => project.image === demo.image) }));

export default function Showcase() {
  const [index, setIndex] = useState(0);
  const demo = demos[index];
  return (
    <figure aria-label="Sites desenvolvidos pela Koinonia Dev" className="min-w-0">
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.laptop}>
          <Image
            src={demo.image}
            key={demo.image}
            width={1440}
            height={900}
            priority
            sizes="(min-width: 1024px) 550px, 80vw"
            alt=""
          />
        </div>
        <div className={styles.phone} data-project={index}>
          <div className={styles.screen}>
            <b>{demo.brand}</b>
            <demo.icon strokeWidth={1.5} />
            <strong>{demo.feature}</strong>
            <span>{demo.example}</span>
          </div>
        </div>
      </div>
      <figcaption className="flex items-start justify-between gap-3 border-t border-border pt-4">
        <div aria-live="polite" aria-atomic="true">
          <a
            href={demo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold hover:underline underline-offset-4"
          >
            {demo.title} <ArrowUpRight className="inline text-primary" size={18} aria-hidden />
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
          <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-fg">{demo.caption}</p>
        </div>
        <div className="flex gap-1">
          {[-1, 1].map((step) => (
            <button
              key={step}
              type="button"
              aria-label={step === 1 ? "Próximo projeto" : "Projeto anterior"}
              onClick={() => setIndex((i) => (i + step + demos.length) % demos.length)}
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-border hover:bg-primary hover:text-primary-fg"
            >
              {step === 1 ? <ArrowRight size={19} /> : <ArrowLeft size={19} />}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
