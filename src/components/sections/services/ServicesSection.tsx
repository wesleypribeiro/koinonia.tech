import HeroServicesBridge from "@/components/transitions/HeroServicesBridge";
import ServiceCard from "@/components/ServiceCard";
import { services } from "@/lib/services";
import ServiceMotion from "./ServiceMotion";
import styles from "./services.module.css";

export default function ServicesSection() {
  return (
    <section
      id="servicos"
      aria-labelledby="services-title"
      className={styles.section}
    >
      <HeroServicesBridge />
      <div className={styles.container}>
        <header className={styles.heading}>
          <p>
            <span>Serviços</span>
          </p>
          <h2 id="services-title">
            O que podemos criar <span>juntos?</span>
          </h2>
        </header>
        <ul className={styles.grid}>
          {services.map((service) => (
            <li key={service.slug}>
              <ServiceCard service={service} />
            </li>
          ))}
        </ul>
      </div>
      <ServiceMotion />
    </section>
  );
}
