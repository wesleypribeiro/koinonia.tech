// A mesma malha determinística alimenta o shader da Hero e as ondas 2D do contato.
// Cada cena escolhe suas curvas e sua densidade sem importar o outro renderizador.
type Sample = (
  group: number,
  u: number,
  v: number,
  size: number,
  depth: number,
  scatter: number,
) => void;

export function createRibbonSampler(sample: Sample) {
  let seed = 9124;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  return (group: number, rows: number, cols: number, scatter: number) => {
    for (let j = 0; j < rows; j++) {
      const v = (2 * j) / (rows - 1) - 1;
      for (let i = 0; i < cols; i++) {
        sample(
          group,
          (i + random() * (scatter ? 1 : 0.19)) / cols,
          scatter ? (random() - 0.5) * 2 : v,
          random(),
          random(),
          scatter,
        );
      }
    }
  };
}

// u cresce da borda ao foco. As três dobras de cada lado perdem
// amplitude e espessura juntas, terminando em (0.5, 1).
export function closingHeight(u: number, v: number, group: number) {
  const edge = 1 - u;
  const fold = group % 3;
  const phase = group < 3 ? 0 : 0.68;
  const ridge = [0.86, 0.57, 0.27][fold] * edge ** (fold === 0 ? 3.45 : 2.2);
  const twist = Math.sin(11.5 * u + fold * 2.7 + v * 1.25 + phase);
  const spread = v * (0.057 + 0.074 * Math.cos(11 * u + phase + fold * 1.7));
  const rise = ridge + edge * (0.092 * twist + spread + 0.035);
  return 1 - Math.hypot(rise, 0.043 * edge);
}
