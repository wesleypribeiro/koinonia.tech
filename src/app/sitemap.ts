import type { MetadataRoute } from "next";
import { services } from "@/lib/services";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // Somente serviços publicados. A data do build não representa uma edição.
  const paths = services.flatMap(({ href }) => (href ? [href] : []));
  return ["/", ...paths].map((path) => ({ url: new URL(path, siteConfig.url).href }));
}
