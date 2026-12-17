"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { whatsapp, whatsappLink } from "@/lib/whatsapp";
import { automacaoWhatsappPath, criacaoSitesPath } from "@/lib/services";
import { protectContent } from "./protectContent";
import { watchWhatsApp } from "./whatsappContext";
import WhatsAppIcon from "./icons/WhatsAppIcon";

/** Botão flutuante de WhatsApp, fixo no canto inferior direito em todas as páginas. */
export default function WhatsAppFloat() {
  const link = useRef<HTMLAnchorElement>(null);
  const pathname = usePathname();
  const segment = useSelectedLayoutSegment();
  const protectControls = pathname === criacaoSitesPath;
  useEffect(() => {
    const contact = link.current;
    if (!contact) return;
    if (segment === null) return watchWhatsApp(contact);
    if (!protectControls) return;

    const controller = new AbortController();
    protectContent(contact, controller.signal, "main figcaption, main a[href], main summary");
    return () => controller.abort();
  }, [pathname, segment, protectControls]);
  // Planos já tem contato permanente no cabeçalho próprio.
  if (segment === "planos") return null;

  const service =
    pathname === criacaoSitesPath
      ? "sites"
      : pathname === automacaoWhatsappPath
        ? "automacao_ia"
        : undefined;

  return (
    <a
      key={pathname}
      ref={link}
      {...whatsappLink(
        "floating",
        service ? { section: "services", service } : {},
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Conversar no WhatsApp: ${whatsapp.display}`}
      data-whatsapp-float
      data-protect-controls={protectControls || undefined}
      className="group fixed right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-fg shadow-lg shadow-black/25 transition-transform duration-200 ease-out hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none sm:right-6 bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-6"
    >
      <WhatsAppIcon className="h-7 w-7" />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-md bg-foreground px-3 py-1.5 text-sm font-medium text-background opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 md:block">
        Fale com a gente
      </span>
    </a>
  );
}
