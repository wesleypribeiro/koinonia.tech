export const steps = [
  {
    title: "Descoberta",
    description: "Entendemos seu negócio e seus objetivos.",
  },
  { title: "Planejamento", description: "Definimos o escopo e os prazos." },
  {
    title: "Design e desenvolvimento",
    description: "Criamos as telas e construímos a solução.",
  },
  {
    title: "Testes e validação",
    description: "Testamos os fluxos e revisamos com você.",
  },
  {
    title: "Lançamento e evolução",
    description: "Publicamos o projeto e acompanhamos os resultados.",
  },
];

export const motion = {
  scrub: 0.38,
  start: 0.96,
  end: 0.3,
  mobileStart: 0.55,
  mobileEnd: 0.55,
  bend: 0.42,
};

type Point = { x: number; y: number };

// A tangente comum em cada junção mantém a fibra contínua nos dois eixos.
export function curve(points: Point[], vertical: boolean, incoming = false) {
  const [first, ...rest] = points;
  let d = `M${first.x} ${first.y}`;
  return rest.map(({ x, y }, i) => {
    const from = points[i];
    // A corrente chega pela margem, com tangente vertical. A partir da
    // primeira esfera, a geometria permanece a mesma em todas as etapas.
    if (incoming && i === 0 && !vertical) {
      d += ` C${from.x} ${from.y + (y - from.y) * 0.59} ${from.x + (x - from.x) * 0.35} ${y} ${x} ${y}`;
      return d;
    }
    const dx = vertical ? 0 : (x - from.x) * motion.bend;
    const dy = vertical ? (y - from.y) * motion.bend : 0;
    d += ` C${from.x + dx} ${from.y + dy} ${x - dx} ${y - dy} ${x} ${y}`;
    return d;
  });
}

// Percurso normalizado desenhado no servidor, inclusive sem JavaScript.
export const fallbackPath = curve(
  [
    { x: -100, y: 0 },
    ...steps.map((_, i) => ({
      x: ((i + 0.5) * 1000) / steps.length,
      y: i % 2 ? 0 : 100,
    })),
    { x: 1100, y: 0 },
  ],
  false,
).at(-1);

// Uma única posição de rolagem controla os dois lados da junção.
// lead é a fração percorrida até o início do SVG, first é a fração da
// fibra até Descoberta, medida com getTotalLength().
export function processFrame(
  progress: number,
  lead: number,
  first: number,
  fiberEnd = 1,
) {
  // A janela menor conserva a posição absoluta da corrente de entrada.
  const scroll = progress * (1 - (1 - lead) * (1 - fiberEnd));
  const exit = 0.085;
  const fiber = Math.max(0, Math.min(1, (scroll - lead) / (1 - lead)));
  const approach = Math.max(0, Math.min(1, scroll / lead));
  const phase =
    0.75 * approach +
    0.15 * Math.min(1, fiber / first) +
    0.1 * Math.max(0, Math.min(1, (fiber - first) / exit));
  const handoff = first + exit;
  if (fiberEnd < 1 && fiber > handoff) {
    const remaining = (fiber - handoff) / (fiberEnd - handoff);
    return {
      stage: phase,
      fiber: progress >= 1 ? 1 : handoff + remaining * (1 - handoff),
    };
  }
  return { stage: phase, fiber };
}

// No telefone, antecipa a entrega para que a primeira esfera ainda esteja
// abaixo da navegação. Limita o avanço para preservar a leitura das etapas.
export function assemblyLead(height: number, viewport: number) {
  return Math.min(
    height * 0.41,
    Math.max(viewport * 0.225, height - viewport * motion.mobileEnd + 54),
  );
}

// Marco compartilhado pela chegada da energia e pela saída das esferas.
export function processEnd(vertical: boolean, advance = 0) {
  if (advance)
    return "bottom " + (motion.mobileEnd * window.innerHeight + advance) + "px";
  return vertical
    ? "bottom " + motion.mobileEnd * 100 + "%"
    : "center " + motion.end * 100 + "%";
}
