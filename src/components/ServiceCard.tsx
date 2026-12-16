import { ArrowUpRight, Plus } from "lucide-react";
import Link from "next/link";
import { type Service } from "@/lib/services";
import { whatsappLink } from "@/lib/whatsapp";
import ServiceIllustration from "./sections/services/ServiceIllustration";
import styles from "./sections/services/services.module.css";

export default function ServiceCard({ service }: { service: Service }) {
  const { title, summary, description, bullets, illustration } = service;

  return (
    <article className={styles.card} data-service={service.slug}>
      <details className={styles.details}>
        <summary aria-label={`${title} — detalhes do serviço`}>
          <h3>
            {title}
            <Plus aria-hidden strokeWidth={2} />
          </h3>
        </summary>
        <div className={styles.features}>
          <p>{description}</p>
          <ul>
            {bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {service.href && (
            <Link href={service.href} prefetch={false}>
              {service.linkLabel ?? title}
            </Link>
          )}
        </div>
      </details>
      <p className={styles.summary}>{summary}</p>
      <a
        className={styles.chat}
        {...whatsappLink("services", { service: service.whatsappId })}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Conversar sobre ${title} no WhatsApp (abre em nova aba)`}
      >
        Conversar <ArrowUpRight aria-hidden strokeWidth={2.35} />
      </a>
      <ServiceIllustration illustration={illustration} title={title} />
    </article>
  );
}
