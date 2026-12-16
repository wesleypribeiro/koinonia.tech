import { ArrowUpRight } from "lucide-react";
import { whatsappLink } from "@/lib/whatsapp";
import AboutLogoScene from "./AboutLogoScene";
import AboutMotion from "./AboutMotion";
import styles from "./about.module.css";

export default function AboutSection() {
  return (
    <section
      id="sobre"
      aria-labelledby="sobre-titulo"
      className={styles.section}
    >
      <header className={styles.heading}>
        <div className={styles.label}>
          <span data-rule="" aria-hidden="true" />
          <span data-label="">SOBRE A KOINONIA DEV</span>
        </div>
        <h2 id="sobre-titulo">
          <span data-title="">Tecnologia</span>{" "}
          <span className={styles.emphasis}>
            <span data-title="">com propósito.</span>
          </span>
        </h2>
      </header>
      <AboutLogoScene />
      <div className={styles.story}>
        <p>
          <strong>Koinonia</strong> é uma palavra de origem grega que significa{" "}
          <strong>comunhão</strong>. Inspirados por esse princípio cristão,
          acreditamos que grandes projetos nascem da colaboração, da confiança e
          de um propósito em comum.
        </p>
        <p>
          Meu nome é <strong>Wesley Ribeiro</strong>, sou desenvolvedor e
          fundador da Koinonia Dev. Minha jornada na programação começou em 2017
          e, desde então, tenho dedicado meu trabalho a transformar ideias em
          soluções que facilitam a vida das pessoas e o dia a dia das empresas.
        </p>
        <div data-action="" className={styles.action}>
          <a
            {...whatsappLink("about")}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Vamos conversar pelo WhatsApp (abre em nova aba)"
          >
            Vamos conversar{" "}
            <ArrowUpRight aria-hidden="true" strokeWidth={2.35} />
          </a>
        </div>
      </div>
      <AboutMotion />
    </section>
  );
}
