// Referência cromática única. O layout exporta as seis variáveis no elemento raiz.
export const brand = {
  primary: "#10B39A",
  deep: "#0A7E6E",
  graphite: "#1F2933",
  light: "#F2F4F5",
  peach: "#FFB98A",
  white: "#FFFFFF",
} as const;

export const brandProperties = Object.fromEntries(
  Object.entries(brand).map(([name, value]) => [`--brand-${name}`, value]),
) as Record<`--brand-${keyof typeof brand}`, string>;

// Mesmas coordenadas do viewBox 500 × 500 de public/branding/simbolo_color.svg.
// A versão branca sobre grafite tem os quatro discos preenchidos (manual, pp. 3 e 6).
export const symbol = {
  nodes: [
    [170, 105],
    [170, 390],
    [350, 105],
    [370, 365],
  ],
  stem: "M170 135V355",
  branches: ["M170 245L325 125", "M170 245L345 345"],
  arcs: ["M125 90A185 185 0 0 0 112 390", "M383 162A180 180 0 0 1 390 325"],
  stroke: 24,
  arcStroke: 14,
  radius: 37,
  center: [224, 247.5],
} as const;
