export type Quality = "high" | "balanced" | "eco";

export function chooseQuality(hints: {
  reduced: boolean;
  saveData: boolean;
  webgl: boolean;
  memory?: number;
  cores: number;
  compact: boolean;
  phone: boolean;
}): Quality {
  if (hints.phone || hints.reduced || hints.saveData || !hints.webgl)
    return "eco";
  const scarce = (hints.memory ?? 8) <= 2;
  if (scarce && hints.cores <= 4) return "eco";
  return scarce || hints.compact || hints.cores <= 4 ? "balanced" : "high";
}

// Ignora a compilação de shaders, o retorno à aba e quedas isoladas.
export function frameBudget(quality: Quality) {
  let warmup = 1.5,
    seconds = 0,
    frames = 0,
    slow = 0;
  return (dt: number) => {
    if (warmup > 0) {
      warmup -= Math.min(dt, 0.2);
      return;
    }
    seconds += Math.min(dt, 0.35);
    frames++;
    if (seconds < 1.25) return;
    slow = frames / seconds < (quality === "high" ? 44 : 26) ? slow + 1 : 0;
    frames = seconds = 0;
    if (slow === 2) return quality === "high" ? "balanced" : "eco";
  };
}
