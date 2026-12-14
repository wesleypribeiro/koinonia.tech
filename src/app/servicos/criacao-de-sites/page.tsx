import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronDown, ChevronRight } from "lucide-react";
import Container from "@/components/Container";
import { planosCriacao, planosUrl } from "@/lib/planos";
import { criacaoSitesPath } from "@/lib/services";
import { siteConfig } from "@/lib/site";
import Showcase from "./Showcase";

const name = "Criação de sites profissionais";
const title = name + " e landing pages";
const description =
  "Conheça sites que a Koinonia Dev criou para empresas de São José dos Campos. Compare preços de landing pages e sites institucionais e peça seu orçamento.";
const url = siteConfig.url + criacaoSitesPath;
const socialTitle = title + " | " + siteConfig.name;
const images = ["/og-image.png"];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: socialTitle,
    description,
    url,
    type: "website",
    siteName: siteConfig.name,
    locale: "pt_BR",
    images,
  },
  twitter: { title: socialTitle, description, images, card: "summary_large_image" },
};

const breadcrumbs = [
  { name: "Início", item: siteConfig.url + "/" },
  { name: "Serviços", item: siteConfig.url + "/#servicos" },
  { name: "Criação de sites", item: url },
];
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      name,
      url,
      description,
      provider: { "@id": siteConfig.url + "/#organization" },
      areaServed: "BR",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((crumb, i) => ({
        "@type": "ListItem",
        position: i + 1,
        ...crumb,
      })),
    },
  ],
};

const formats = [
  "Para uma campanha com um objetivo, como agendar uma visita. Mostramos a oferta, respondemos às dúvidas e levamos o cliente ao WhatsApp.",
  "Para apresentar a empresa, os serviços e o portfólio em páginas próprias. O cliente pode pedir uma proposta pelo formulário ou pelo WhatsApp.",
  "Para quem precisa de recursos próprios, como uma calculadora de orçamento, um teste de nível ou uma integração com o sistema de vendas.",
];
const steps = [
  [
    "Primeira conversa",
    "Você conta o que vende, quem quer alcançar e o que espera que o visitante faça. Definimos as páginas, o preço e o prazo na proposta.",
  ],
  [
    "Conteúdo e design",
    "Organizamos fotos, textos e exemplos do seu trabalho. Você revisa a proposta visual com as cores e a identidade da sua marca.",
  ],
  [
    "Desenvolvimento",
    "Adaptamos o layout para celular e computador, otimizamos as imagens e configuramos títulos, descrições e links para as buscas.",
  ],
  [
    "Publicação",
    "Testamos a navegação e os canais de contato. Com a sua aprovação, conectamos o domínio e colocamos o site no ar.",
  ],
];
const faq = [
  [
    "Quanto tempo leva para criar um site?",
    "O prazo depende da quantidade de páginas, das integrações e do material disponível. Uma landing page com fotos e textos prontos costuma levar menos tempo que um site com uma calculadora personalizada. Você recebe o cronograma na proposta.",
  ],
  [
    "Já tenho domínio. Posso continuar usando?",
    "Sim. Podemos conectar o endereço atual ao novo site. Se você usa e-mail nesse domínio, avise na primeira conversa para planejarmos a mudança preservando a configuração do e-mail.",
  ],
  [
    "Hospedagem e manutenção estão incluídas?",
    "Os valores de criação são pagos uma vez. Hospedagem e manutenção têm planos separados. A hospedagem mantém o site no ar e a manutenção cobre ajustes e verificações conforme o plano escolhido.",
  ],
  [
    "Como meu site pode aparecer no Google?",
    "O projeto inclui SEO básico, com títulos descritivos, conteúdo organizado e links entre páginas. O Google decide quando indexar o site e em que posição exibi-lo.",
  ],
  [
    "Vocês atendem fora de São José dos Campos?",
    "Sim. Desenvolvemos sites para empresas de São José dos Campos, do Vale do Paraíba e de outras regiões do Brasil. As reuniões e aprovações podem ser feitas online.",
  ],
];

const action =
  "inline-flex min-h-14 items-center justify-center gap-3 bg-primary px-6 font-semibold text-primary-fg hover:bg-primary-hover";
const estimate =
  "https://wa.me/" +
  siteConfig.whatsapp.number +
  "?text=" +
  encodeURIComponent("Olá! Vi os projetos da Koinonia Dev e gostaria de um orçamento para criar um site.");

export default function CriacaoDeSites() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Container>
        <nav
          aria-label="Caminho de navegação"
          className="mt-7 flex flex-wrap items-center gap-1 text-sm text-muted-fg"
        >
          {breadcrumbs.map(({ name, item }, i) => (
            <span key={item} className="inline-flex items-center gap-1">
              {i > 0 && <ChevronRight size={14} aria-hidden />}
              {item === url ? (
                <span aria-current="page" className="text-foreground">
                  {name}
                </span>
              ) : (
                <Link className="hover:underline" href={item}>
                  {name}
                </Link>
              )}
            </span>
          ))}
        </nav>
        <section className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[.95fr_1.05fr] lg:py-20">
          <div>
            <h1 className="text-[clamp(1.85rem,9.4vw,4.6rem)] leading-[1.03] lg:text-[clamp(2.75rem,4.7vw,4.25rem)]">
              Criação de sites <span className="block text-primary">profissionais</span>
            </h1>
            <p className="my-7 max-w-lg text-lg leading-relaxed text-muted-fg">
              Do primeiro clique ao pedido de orçamento, criamos um site que mostra seu trabalho e facilita o
              contato com a sua empresa.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <a className={action} href={estimate}>
                Pedir orçamento <ArrowUpRight size={20} aria-hidden />
              </a>
              <a
                href="#formatos"
                className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"
              >
                Ver preços <ArrowDown size={17} aria-hidden />
              </a>
            </div>
          </div>
          <Showcase />
        </section>
      </Container>

      <section id="formatos" className="scroll-mt-20 border-y border-border bg-card py-16 sm:py-24">
        <Container>
          <h2 className="max-w-3xl">Qual site faz sentido para sua empresa?</h2>
          <div className="my-10 grid gap-8 md:grid-cols-3">
            {planosCriacao.map((plan, i) => (
              <article key={plan.nome} className="flex flex-col border-t-2 border-primary pt-6">
                <h3 className="text-2xl">{plan.preco ? plan.nome : "Site personalizado"}</h3>
                <p className="my-5 flex-1 leading-relaxed text-muted-fg">{formats[i]}</p>
                <p className="font-display text-3xl font-bold">{plan.preco ?? "Sob orçamento"}</p>
                <p className="mt-1 text-sm text-muted-fg">
                  {plan.periodo ?? "Valor conforme os recursos escolhidos"}
                </p>
              </article>
            ))}
          </div>
          <a
            className="inline-flex items-center gap-2 font-semibold text-primary underline underline-offset-4"
            href={planosUrl}
          >
            Comparar planos de criação, hospedagem e manutenção{" "}
            <ArrowUpRight className="shrink-0" size={18} aria-hidden />
          </a>
        </Container>
      </section>
      <Container>
        <section className="grid gap-10 py-16 sm:py-24 lg:grid-cols-[2fr_3fr]">
          <h2>Da ideia ao site no ar</h2>
          <ol>
            {steps.map(([step, detail], i) => (
              <li key={step} className="flex gap-5 border-b border-border py-6 first:pt-0">
                <span aria-hidden className="font-mono text-xl text-primary">
                  0{i + 1}
                </span>
                <div>
                  <h3 className="text-xl">{step}</h3>
                  <p className="mt-2 leading-relaxed text-muted-fg">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="mx-auto max-w-4xl pb-16 sm:pb-24">
          <h2 className="mb-8">Dúvidas frequentes</h2>
          {faq.map(([question, answer]) => (
            <details key={question} className="group border-b border-border">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-6 text-lg font-semibold">
                {question}
                <ChevronDown className="shrink-0 text-primary group-open:rotate-180" aria-hidden />
              </summary>
              <p className="max-w-3xl pb-6 leading-relaxed text-muted-fg">{answer}</p>
            </details>
          ))}
        </section>
        <section className="bg-card p-8 text-center sm:p-16">
          <h2>Como podemos ajudar?</h2>
          <p className="mx-auto my-6 max-w-xl text-muted-fg">
            Conte o que sua empresa faz e o que o cliente precisa encontrar no seu site. Se tiver uma
            referência, envie o link também.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <a className={action} href={estimate}>
              Falar no WhatsApp <ArrowUpRight aria-hidden size={20} />
            </a>
            <Link href="/#contato" className="underline underline-offset-4">
              Usar o formulário
            </Link>
          </div>
        </section>
      </Container>
    </>
  );
}
