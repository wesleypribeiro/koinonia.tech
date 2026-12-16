// Os marcos são definidos pelo espaço que existe até o fim do documento.
// Em telas altas, parte do contato já está visível no fim da montagem.
export function closingProgress(
  distance: number,
  title: number,
  button: number,
  focus: number,
) {
  const meet = Math.min(0.88 * distance, Math.max(0.68 * distance, focus));
  const cta = Math.max(meet * 0.65, Math.min(meet * 0.87, button));
  const heading = Math.max(cta * 0.32, Math.min(cta * 0.72, title));
  const stops = [
    [0, 0],
    [heading * 0.42, 0.15],
    [heading * 0.72, 0.35],
    [heading, 0.55],
    [cta, 0.75],
    [meet, 0.9],
    [distance, 1],
  ];
  return (offset: number) => {
    if (offset <= 0) return 0;
    for (let i = 1; i < stops.length; i++) {
      const [end, b] = stops[i];
      if (offset <= end) {
        const [start, a] = stops[i - 1];
        return a + ((b - a) * (offset - start)) / (end - start);
      }
    }
    return 1;
  };
}
