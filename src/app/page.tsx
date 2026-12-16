import ClosingSection from "@/components/sections/closing/ClosingSection";
import Hero from "@/components/sections/hero/Hero";
import AboutSection from "@/components/sections/about/AboutSection";
import ServicesSection from "@/components/sections/services/ServicesSection";
import ProjectCarousel from "@/components/ProjectCarousel";
import ProcessSection from "@/components/sections/process/ProcessSection";
import { portfolio } from "@/lib/portfolio";
import { siteConfig } from "@/lib/site";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: siteConfig.name,
            url: siteConfig.url,
            inLanguage: "pt-BR",
            publisher: { "@id": `${siteConfig.url}/#organization` },
          }),
        }}
      />
      <Hero />

      <ServicesSection />

      <ProjectCarousel projects={portfolio} />

      <ProcessSection />

      <AboutSection />

      <ClosingSection />
    </>
  );
}
