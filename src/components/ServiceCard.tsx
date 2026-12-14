import Link from "next/link";
import type { Service } from "@/lib/services";

type ServiceCardProps = {
  service: Service;
  /** Mostra a lista de bullets (usado na página de serviços). */
  detailed?: boolean;
  className?: string;
};

export default function ServiceCard({ service, detailed = false, className = "" }: ServiceCardProps) {
  const { icon: Icon, title, short, description, bullets } = service;

  return (
    <div className={`bento-card flex h-full flex-col p-6 lg:p-8 ${className}`}>
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-6 w-6" aria-hidden />
      </div>
      <h3 className="mt-4 text-foreground">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-fg">
        {detailed ? description : short}
      </p>

      {detailed && (
        <ul className="mt-4 space-y-2 text-sm text-muted-fg">
          {bullets.map((b) => (
            <li key={b} className="flex items-start gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              {b}
            </li>
          ))}
        </ul>
      )}
      {service.href && (
        <Link href={service.href} className="mt-6 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
          {service.linkLabel ?? service.title}
        </Link>
      )}
    </div>
  );
}
