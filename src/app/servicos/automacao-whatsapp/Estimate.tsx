"use client";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/lib/site";

const fields = [
  { label: "Conversas por dia", max: 10000, initial: 40 },
  { label: "Dias de atendimento por mês", max: 31, initial: 22 },
  { label: "Minutos poupados por conversa automatizada", max: 120, initial: 4 },
  { label: "Porcentagem de conversas automatizadas", max: 100, initial: 50 },
];
const goals = [
  "Agendar e confirmar horários",
  "Responder dúvidas frequentes",
  "Qualificar novos contatos",
  "Consultar pedidos",
  "Transferir para a equipe",
];
const systems = ["Agenda do Google", "CRM de vendas", "Loja virtual", "Sistema interno"];
export default function Estimate() {
  const [values, setValues] = useState(fields.map((f) => String(f.initial)));
  const [volume, days, minutes, percent] = values.map(Number);
  const valid = values.every((v, i) => v !== "" && Number.isInteger(+v) && +v >= 0 && +v <= fields[i].max);
  const hours = ((volume * days * minutes * percent) / 6000).toLocaleString("pt-BR", {
    maximumFractionDigits: 2,
  });
  const [business, setBusiness] = useState("");
  const [choices, setChoices] = useState<string[]>([]);
  const [share, setShare] = useState(false);
  const summary = [
    "Olá! Gostaria de um orçamento para automação de WhatsApp com IA.",
    business.trim() && "Segmento: " + business.trim(),
    choices.length > 0 && "Interesses: " + choices.join(", ") + ".",
    share &&
      valid &&
      "Estimativa: " +
        volume +
        " conversas por dia, " +
        days +
        " dias por mês, " +
        percent +
        "% automatizadas, " +
        minutes +
        " min poupados por conversa automatizada.",
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <>
      <section id="calculadora" className="scroll-mt-24 bg-card py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
          <div>
            <h2 className="text-4xl sm:text-5xl">Quanto tempo sua equipe pode ganhar?</h2>
            <p className="mt-5 text-muted-fg">
              Ajuste os valores de exemplo para simular um mês de atendimento.
            </p>
            <div aria-live="polite" className="my-7 font-display text-primary">
              <strong className="block break-words text-6xl tracking-tight sm:text-7xl">
                {valid ? hours + " h" : "—"}
              </strong>
              <span className="text-xl">por mês, em média</span>
            </div>
            <p className="text-sm text-muted-fg">
              {valid
                ? `${volume} conversas × ${days} dias × ${percent}% × ${minutes} min ÷ 60. A economia real depende do seu processo.`
                : "Use números inteiros de zero até o limite de cada campo."}
            </p>
          </div>
          <div className="self-center">
            {fields.map(({ label, max }, i) => (
              <label
                key={label}
                className="flex items-center justify-between gap-3 border-b border-border py-4"
              >
                <span>
                  {label}
                  <small className="block text-muted-fg">De 0 a {max}</small>
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={max}
                  required
                  value={values[i]}
                  onChange={(e) => setValues(values.map((v, j) => (j === i ? e.target.value : v)))}
                  className="w-24 rounded-lg border border-border bg-background p-3 text-center font-mono invalid:border-red-500"
                />
              </label>
            ))}
          </div>
        </div>
      </section>
      <section
        id="orcamento"
        className="mx-auto grid max-w-7xl scroll-mt-24 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8 lg:py-24"
      >
        <div>
          <h2 className="text-4xl sm:text-5xl">Seu projeto de automação</h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted-fg">
            O investimento depende do volume de conversas, das tarefas e dos sistemas envolvidos. Escolha o
            que você precisa para pedir uma proposta à Koinonia Dev.
          </p>
          <label className="mt-8 block font-semibold">
            Seu segmento
            <input
              value={business}
              maxLength={60}
              onChange={(e) => setBusiness(e.target.value)}
              placeholder="Ex. imobiliária"
              className="mt-2 block w-full rounded-lg border border-border bg-card p-3 font-normal"
            />
          </label>
          {[goals, systems].map((list, i) => (
            <fieldset key={i} className="mt-6">
              <legend className="mb-3 font-semibold">
                {i ? "Quais ferramentas quer conectar?" : "O que quer automatizar?"}
              </legend>
              <div className="flex flex-wrap gap-2">
                {list.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={choices.includes(item)}
                    className="min-h-11 cursor-pointer rounded-full border border-border px-4 text-sm hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-fg"
                    onClick={() =>
                      setChoices(
                        choices.includes(item) ? choices.filter((t) => t !== item) : [...choices, item],
                      )
                    }
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        <div className="self-center rounded-2xl border border-border bg-card p-6 sm:p-9">
          <h3 className="text-xl">Mensagem para a Koinonia</h3>
          <p className="my-6 whitespace-pre-line break-words rounded-2xl rounded-tl-none bg-muted p-5 leading-relaxed">
            {summary}
          </p>
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-primary"
              checked={share && valid}
              disabled={!valid}
              onChange={(e) => setShare(e.target.checked)}
            />
            {valid ? "Incluir os dados da calculadora" : "Corrija os valores para incluir a estimativa"}
          </label>
          <a
            href={"https://wa.me/" + siteConfig.whatsapp.number + "?text=" + encodeURIComponent(summary)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex min-h-14 items-center gap-3 bg-primary px-5 font-semibold text-primary-fg hover:bg-primary-hover"
          >
            Abrir no WhatsApp <ArrowUpRight aria-hidden size={20} />
          </a>
          <p className="mt-4 text-sm text-muted-fg">
            Você revisa e envia a mensagem no WhatsApp. A conversa de teste fica de fora.
          </p>
        </div>
      </section>
    </>
  );
}
