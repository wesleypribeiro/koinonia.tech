import { ArrowDown, ArrowUpRight } from "lucide-react";
import { whatsappLink } from "@/lib/whatsapp";
import Backdrop from "./Backdrop";
import Entrance from "./Entrance";
import styles from "./hero.module.css";

// O script vem depois do conteúdo para a primeira pintura já ter a altura
// final da Hero. Reutiliza a variante do picture sem aguardar a hidratação.
const startCompactFormation = `
(() => {
  const mobile = matchMedia("(max-width: 600px) and (prefers-reduced-motion: no-preference)");
  if (!mobile.matches) return;
  const hero = document.currentScript.closest("#inicio");
  const img = hero.querySelector("picture img");
  const glass = hero.querySelector("#kd-glass");
  if (!glass || !img) return;
  function start() {
    if (mobile.matches && !scrollY && img.naturalWidth && glass.isConnected && !glass.hasAttribute("href")) {
      glass.setAttribute("href", img.currentSrc);
    }
  }
  if (img.complete) start();
  else img.addEventListener("load", start, { once: true });
})();
`;

export default function Hero() {
  return (
    <section
      id="inicio"
      aria-labelledby="hero-title"
      data-scene="singularidade"
      className={styles.hero}
    >
      <Backdrop />
      <div className={styles.copy}>
        <h1 id="hero-title">
          <span data-line>Você imagina.</span>{" "}
          <span data-line>
            Nós <strong>desenvolvemos.</strong>
          </span>
        </h1>
        <p data-intro>
          Criamos sites, sistemas e aplicativos
          <br /> sob medida para o seu negócio.
        </p>
        <div className={styles.actions} data-intro>
          <a
            className={styles.main}
            {...whatsappLink("hero")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Vamos conversar <ArrowUpRight aria-hidden />
          </a>
          <a className={styles.more} href="#portfolio">
            Ver projetos <ArrowDown aria-hidden />
          </a>
        </div>
      </div>
      <a className={styles.scroll} href="#servicos">
        <ArrowDown aria-hidden /> Role para explorar
      </a>
      <script dangerouslySetInnerHTML={{ __html: startCompactFormation }} />
      <Entrance />
    </section>
  );
}
