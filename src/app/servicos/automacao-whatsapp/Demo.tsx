"use client";

import { useRef, useState } from "react";
import {
  CalendarDays,
  CheckCheck,
  GraduationCap,
  House,
  RotateCcw,
  Send,
  Stethoscope,
  Wrench,
} from "lucide-react";
import styles from "./demo.module.css";

const scenarios = [
  {
    name: "Clínica",
    icon: Stethoscope,
    brand: "Clínica Aurora",
    request: "Olá! Tem consulta para amanhã?",
    answer: "Oi! Temos dois horários para uma primeira consulta. Qual funciona melhor para você?",
    options: ["9h30", "15h"],
    confirm: "Vou separar a consulta para amanhã às",
    detail: "A primeira consulta custa R$ 180. A recepção pode confirmar se o seu convênio é aceito.",
    question: "Aceita convênio?",
    intent: /convenio|preco|custa|valor|plano/,
  },
  {
    name: "Imobiliária",
    icon: House,
    brand: "Horizonte Imóveis",
    request: "Procuro um apartamento de dois quartos em São José dos Campos.",
    answer: "Temos opções no Jardim Aquarius e na Vila Ema. Qual bairro você prefere?",
    options: ["Jardim Aquarius", "Vila Ema"],
    confirm: "Encontrei um apartamento com dois quartos e uma vaga em",
    detail: "Os aluguéis começam em R$ 2.300 por mês, sem condomínio. Quer escolher um bairro?",
    question: "Qual o aluguel?",
    intent: /aluguel|preco|custa|valor|orcamento/,
  },
  {
    name: "Oficina",
    icon: Wrench,
    brand: "Oficina Rota Sul",
    request: "Consigo trocar o óleo do carro nesta sexta?",
    answer: "Sim! Para sexta, temos estes horários livres. Qual você prefere?",
    options: ["8h", "14h30"],
    confirm: "Vou separar a troca de óleo para sexta às",
    detail:
      "O preço depende do óleo e do filtro usados no seu carro. A equipe confere o modelo antes de passar o valor.",
    question: "Quanto custa?",
    intent: /preco|custa|valor|orcamento/,
  },
  {
    name: "Escola",
    icon: GraduationCap,
    brand: "Escola Ponte",
    request: "Quero aprender inglês depois do trabalho. Tem turma para iniciantes?",
    answer: "Sim! As aulas começam às 19h. Quais dias você prefere?",
    options: ["Segunda e quarta", "Terça e quinta"],
    confirm: "Temos vaga na turma das 19h de",
    detail: "A mensalidade é de R$ 280. A aula experimental é gratuita e dura 40 minutos.",
    question: "Qual a mensalidade?",
    intent: /preco|custa|valor|mensalidade|gratuita/,
  },
];

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/(\d):/g, "$1h")
    .replace(/h00\b/g, "h");
const handoff = "Falar com a equipe";
type Message = { fromUser: boolean; text: string };

export default function Demo() {
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState(0);
  return (
    <div id="demonstracao-whatsapp" className="min-w-0 scroll-mt-28">
      <p className="mb-3 text-sm font-medium">Escolha um segmento e teste o atendimento</p>
      <div
        className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
        role="group"
        aria-label="Segmento da demonstração"
      >
        {scenarios.map(({ name }, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
            className="min-h-11 cursor-pointer rounded-full border border-border text-sm font-medium hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-fg"
          >
            {name}
          </button>
        ))}
      </div>
      <Conversation
        key={index + "-" + round}
        scenario={scenarios[index]}
        reset={() => setRound((v) => v + 1)}
      />
      <p className="mt-3 text-xs leading-relaxed text-muted-fg">
        Simulação local com respostas programadas e dados fictícios. Não informe dados pessoais.
      </p>
    </div>
  );
}

function Conversation({ scenario: s, reset }: { scenario: (typeof scenarios)[number]; reset: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { fromUser: true, text: s.request },
    { fromUser: false, text: s.answer },
  ]);
  const [selection, setSelection] = useState("");
  const [done, setDone] = useState(false);
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const confirm =
    s.name === "Imobiliária"
      ? "Agendar visita"
      : s.name === "Escola"
        ? "Pedir aula experimental"
        : "Confirmar horário";
  const options = done
    ? ["Recomeçar"]
    : selection
      ? [confirm, "Mudar escolha", handoff]
      : [...s.options, s.question];
  function send(value: string) {
    const text = value.trim();
    if (!text) return;
    if (done) {
      reset();
      return;
    }
    const input = normalize(text);
    const choice = s.options.find((o) => input.includes(normalize(o)) || normalize(o) === input + "h");
    let reply: string;
    if (/humano|atendente|equipe|pessoa|corretor|recepcao/.test(input)) {
      reply =
        "Aqui a equipe receberia a conversa" +
        (selection ? " com sua escolha (" + selection + ")" : "") +
        " e continuaria o atendimento. Nenhuma mensagem foi enviada.";
      setDone(true);
    } else if (/mudar|trocar horario|cancelar|voltar/.test(input)) {
      setSelection("");
      reply = s.answer;
    } else if (s.intent.test(input)) {
      reply = s.detail;
    } else if (choice) {
      setSelection(choice);
      reply =
        s.confirm +
        " " +
        (s.name === "Escola" ? choice.toLowerCase() : choice) +
        ". " +
        (s.name === "Imobiliária"
          ? "Quer agendar uma visita?"
          : s.name === "Escola"
            ? "Quer uma aula experimental?"
            : "Posso confirmar?");
    } else if (selection && /^(sim|ok|confirm|agendar|pedir|pode|quero)/.test(input)) {
      reply =
        "Na simulação, a equipe recebeu seu pedido (" +
        selection +
        ") e o histórico da conversa. Nenhuma reserva real foi feita.";
      setDone(true);
    } else if (/horario|vaga|turma|bairro|dispon|agenda|ola|^oi/.test(input)) {
      setSelection("");
      reply = s.answer + " " + s.options.join(" ou ") + "?";
    } else {
      reply =
        "Neste exemplo, posso ajudar com " +
        s.options.join(" ou ") +
        ". Você também pode escrever “falar com a equipe”.";
    }
    setMessages((prev) => [...prev.slice(-18), { fromUser: true, text }, { fromUser: false, text: reply }]);
    setDraft("");
    requestAnimationFrame(() => {
      if (log.current) log.current.scrollTop = log.current.scrollHeight;
    });
  }
  return (
    <div className={styles.chat}>
      <div className="flex items-center gap-3 bg-[#183941] px-4 py-3">
        <span className="grid size-11 place-items-center rounded-full bg-[#abf1d9] text-[#123a3b]">
          <s.icon aria-hidden size={23} />
        </span>
        <div>
          <strong>{s.brand}</strong>
          <div className="text-xs text-[#a4decf]">Atendimento simulado</div>
        </div>
        <button
          type="button"
          aria-label="Reiniciar conversa"
          onClick={reset}
          className="ml-auto grid size-11 cursor-pointer place-items-center rounded-full hover:bg-white/10"
        >
          <RotateCcw size={19} />
        </button>
      </div>
      <div className={styles.thread} ref={log} role="log" aria-label="Conversa de demonstração" tabIndex={0}>
        {messages.map(({ fromUser, text }, i) => (
          <div key={i} className={fromUser ? styles.sent : styles.received}>
            <span className="sr-only">{fromUser ? "Você" : "Assistente"}. </span>
            {text}
            {fromUser && <CheckCheck size={16} className="ml-2 inline text-[var(--brand-light)]" aria-hidden />}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 px-4 pb-4">
        {options.map((o) => (
          <button key={o} type="button" className={styles.option} onClick={() => send(o)}>
            {o === "Confirmar horário" && <CalendarDays size={15} aria-hidden />}
            {o}
          </button>
        ))}
      </div>
      <form
        className="flex items-center gap-2 bg-[#183941] p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <input
          className="min-w-0 flex-1 rounded-full bg-[#10282f] px-4 py-3 text-base placeholder:text-[#b1c3ca]"
          aria-label="Mensagem de teste"
          disabled={done}
          placeholder={done ? "Simulação encerrada" : "Mensagem de teste"}
          value={draft}
          maxLength={180}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button
          className="grid size-12 cursor-pointer place-items-center rounded-full bg-[#59e3c7] text-[#0d343b] disabled:opacity-60"
          aria-label="Enviar mensagem de teste"
          disabled={!draft.trim() || done}
        >
          <Send size={21} />
        </button>
      </form>
    </div>
  );
}
