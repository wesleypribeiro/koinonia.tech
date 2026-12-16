"use client";

import { GoogleTagManager, sendGTMEvent } from "@next/third-parties/google";
import { useEffect } from "react";
import type { whatsappLink } from "@/lib/whatsapp";

type Location = ReturnType<typeof whatsappLink>["data-track-location"];

// Lista fechada: nunca encaminhar texto livre ou outros atributos do link.
const locations = {
  navbar: "navbar",
  mobile_menu: "mobile_menu",
  hero: "hero",
  services: "services",
  about: "about",
  contact: "contact",
  footer: "footer",
  floating: "floating_button",
  plans: "plans",
  bio: "bio",
  briefing: "briefing",
} as const satisfies Partial<Record<Location, string>>;

function isLocation(value: string): value is keyof typeof locations {
  return Object.hasOwn(locations, value);
}

function trackWhatsApp(event: MouseEvent) {
  if (typeof window === "undefined" || !(event.target instanceof Element)) return;
  if (event.button !== (event.type === "auxclick" ? 1 : 0)) return;

  const link = event.target.closest<HTMLAnchorElement>(
    'a[data-track-event="whatsapp_click"][href^="https://wa.me/"]',
  );
  const location = link?.dataset.trackLocation;
  if (!location || !isLocation(location)) return;

  try {
    sendGTMEvent({ event: "whatsapp_click", cta_location: locations[location] });
  } catch {
    // A navegação deve funcionar mesmo se uma extensão bloquear a dataLayer.
  }
}

export default function ConversionTracking({ gtmId }: { gtmId: string }) {
  useEffect(() => {
    document.addEventListener("click", trackWhatsApp);
    document.addEventListener("auxclick", trackWhatsApp);
    return () => {
      document.removeEventListener("click", trackWhatsApp);
      document.removeEventListener("auxclick", trackWhatsApp);
    };
  }, []);

  return <GoogleTagManager gtmId={gtmId} />;
}
