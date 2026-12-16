import { ArrowUpRight } from "lucide-react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { whatsappLink } from "@/lib/whatsapp";
import BrandSymbol from "../hero/BrandSymbol";
import ClosingMotion from "./ClosingMotion";
import styles from "./closing.module.css";

export default function ClosingSection() {
  return (
    <section
      id="contato"
      aria-labelledby="contato-titulo"
      className={styles.section}
    >
      <div className={styles.ambient} aria-hidden="true">
        <BrandSymbol className={styles.symbol} />
      </div>
      <ClosingMotion />
      <div className={styles.copy}>
        <h2 id="contato-titulo">
          <span>Grandes projetos começam</span> <span>com uma conversa.</span>
        </h2>
        <p>
          Tem uma ideia ou um desafio no seu negócio?{" "}
          <span>Vamos descobrir juntos como a tecnologia pode ajudar.</span>
        </p>
        <div className={styles.action}>
          <a
            {...whatsappLink("contact")}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Falar pelo WhatsApp (abre em nova aba)"
          >
            <WhatsAppIcon />
            Falar pelo WhatsApp
            <ArrowUpRight aria-hidden="true" strokeWidth={2.45} />
          </a>
        </div>
      </div>
      <div aria-hidden="true" className={styles.spark} />
    </section>
  );
}
