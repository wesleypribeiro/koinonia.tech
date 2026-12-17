import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  CalendarCheck,
  MessagesSquare,
  Workflow,
} from "lucide-react";
import Container from "@/components/Container";
import { automacaoWhatsappPath } from "@/lib/services";
import { siteConfig } from "@/lib/site";
import Demo from "./Demo";
import Estimate from "./Estimate";

const title = "Automação de WhatsApp com IA para empresas";
const description =
  "Teste uma simulação de atendimento por WhatsApp para clínicas, imobiliárias, oficinas e escolas. Estime horas poupadas e peça um orçamento à Koinonia Dev.";
const url = siteConfig.url + automacaoWhatsappPath;
const social = { title: title + " | " + siteConfig.name, description, images: ["/og-image.png"] };
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { ...social, url, locale: "pt_BR", siteName: siteConfig.name, type: "website" },
  twitter: { ...social, card: "summary_large_image" },
};
const trail = [
  ["Início", "/"],
  ["Serviços", "/#servicos"],
  ["Automação de WhatsApp", automacaoWhatsappPath],
];
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      name: title,
      description,
      url,
      provider: { "@id": siteConfig.url + "/#organization" },
      areaServed: "BR",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: trail.map(([name, path], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: siteConfig.url + path,
      })),
    },
  ],
};
const features = [
  {
    icon: MessagesSquare,
    title: "Dúvidas e vendas",
    text: "O agente pode responder com base no catálogo da empresa, perguntar o que o cliente procura e registrar o interesse no CRM.",
  },
  {
    icon: CalendarCheck,
    title: "Agenda e lembretes",
    text: "Com a agenda conectada, o assistente pode consultar horários livres, confirmar uma visita e lembrar o cliente do compromisso.",
  },
  {
    icon: Workflow,
    title: "Pedidos e suporte",
    text: "A integração com sua loja permite consultar o andamento de pedidos. Se surgir uma exceção, a equipe recebe a conversa com um resumo.",
  },
];
const faq = [
  [
    "A demonstração usa uma IA ao vivo?",
    "A prévia usa respostas programadas no navegador para ilustrar o fluxo. Na implantação, configuramos o agente com as informações da sua empresa e testamos as respostas com a sua equipe.",
  ],
  [
    "Posso continuar atendendo pessoalmente?",
    "Sim. Definimos quando transferir a conversa, por exemplo, se o cliente pedir um atendente ou se a resposta depender de uma negociação.",
  ],
  [
    "Posso usar meu número atual?",
    "Precisamos verificar como o número está cadastrado e as opções disponíveis para conectá-lo à plataforma do WhatsApp Business. Avaliamos isso antes de propor qualquer mudança.",
  ],
  [
    "Quais sistemas podem ser integrados?",
    "Podemos avaliar Google Agenda, CRMs, lojas virtuais e sistemas internos. O que o agente consegue consultar ou alterar depende das permissões e dos recursos de cada sistema.",
  ],
  [
    "Como funciona a contratação?",
    "Primeiro mapeamos as mensagens mais frequentes e as tarefas que exigem uma pessoa. A proposta detalha implantação, prazo, suporte e eventuais custos de uso do WhatsApp, do modelo de IA e das outras ferramentas.",
  ],
];
export default function AutomacaoWhatsapp() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Container>
        <nav
          aria-label="Caminho de navegação"
          className="mt-7 flex flex-wrap items-center gap-1 text-sm text-muted-fg"
        >
          {trail.map(([name, path], i) => (
            <span key={path} className="inline-flex items-center gap-1">
              {i > 0 && <ChevronRight size={14} aria-hidden />}
              {path === automacaoWhatsappPath ? (
                <span aria-current="page" className="text-foreground">
                  {name}
                </span>
              ) : (
                <Link prefetch={false} className="hover:underline" href={path}>
                  {name}
                </Link>
              )}
            </span>
          ))}
        </nav>
        <section className="grid items-center gap-10 pb-16 pt-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:py-20">
          <div className="min-w-0">
            <h1 className="text-[clamp(2rem,10.8vw,5rem)] leading-[1.01] lg:text-[clamp(3rem,5.6vw,4.65rem)]">
              Automação de <span className="block text-primary">WhatsApp</span> com IA
            </h1>
            <p className="my-7 max-w-lg text-lg leading-relaxed text-muted-fg">
              Seu cliente pergunta se tem horário amanhã. O agente consulta a agenda, oferece opções e passa a
              conversa para sua equipe quando necessário.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                href="#orcamento"
                className="inline-flex min-h-14 items-center gap-3 bg-primary px-5 font-semibold text-primary-fg hover:bg-primary-hover"
              >
                Pedir orçamento <ArrowUpRight aria-hidden size={20} />
              </a>
              <a
                href="#calculadora"
                className="inline-flex min-h-12 items-center gap-2 font-semibold hover:underline"
              >
                Calcular economia <ArrowDown size={17} aria-hidden />
              </a>
            </div>
          </div>
          <Demo />
        </section>
        <section className="border-t border-border py-16 lg:py-20">
          <h2 className="max-w-3xl text-4xl sm:text-5xl">O que automatizar no atendimento?</h2>
          <div className="mt-10 grid gap-9 md:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <article key={title}>
                <Icon className="text-primary" size={30} aria-hidden />
                <h3 className="mb-3 mt-5 text-xl">{title}</h3>
                <p className="leading-relaxed text-muted-fg">{text}</p>
              </article>
            ))}
          </div>
        </section>
      </Container>
      <Estimate />
      <Container>
        <section className="mx-auto max-w-4xl border-t border-border pt-16">
          <h2 className="mb-8 text-4xl sm:text-5xl">Dúvidas frequentes</h2>
          {faq.map(([q, a]) => (
            <details key={q} className="group border-b border-border">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-6 text-lg font-semibold">
                {q}
                <ChevronDown className="shrink-0 text-primary group-open:rotate-180" aria-hidden />
              </summary>
              <p className="max-w-3xl pb-6 leading-relaxed text-muted-fg">{a}</p>
            </details>
          ))}
          <p className="mt-8">
            Prefere explicar seu projeto por escrito?{" "}
            <Link prefetch={false} href="/#contato" className="font-semibold text-primary underline underline-offset-4">
              Use o formulário de contato
            </Link>
            .
          </p>
        </section>
      </Container>
    </>
  );
}
