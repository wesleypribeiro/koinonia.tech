import type { PortfolioProject } from "@/lib/portfolio";

type Connection = { saveData?: boolean; effectiveType?: string };

export function canAnticipate(connection?: Connection) {
  return (
    !connection?.saveData &&
    // A latência, sozinha, também pode classificar um link como 3g.
    // Ainda exigimos intenção ou entrega cara observada na capa ativa.
    connection?.effectiveType !== "slow-2g" &&
    connection?.effectiveType !== "2g"
  );
}

// Só compartilha trabalho pendente. As superfícies e a validade das URLs
// ficam a cargo do navegador, inclusive após a desmontagem do carrossel.
const decoding = new Map<string, Promise<void>>();

type Priority = "auto" | "low";
function prepare(src: string, priority: Priority) {
  const pending = decoding.get(src);
  if (pending) return pending;
  const image = new Image();
  image.fetchPriority = priority;
  image.src = src;
  const task = image.decode().finally(() => decoding.delete(src));
  decoding.set(src, task);
  return task;
}

export function prepareCover(
  project: PortfolioProject,
  priority: Priority = "auto",
) {
  return Promise.all([
    prepare(project.screenshot, priority),
    prepare(project.background, priority),
  ]);
}

export function prepareScene(
  project: PortfolioProject,
  priority: Priority = "auto",
) {
  for (const src of Object.values(project.scene?.assets ?? {}))
    void prepare(src, priority).catch(() => undefined);
}

// No arraste usamos as próprias imagens do artigo de destino. Cancelar
// a observação não interrompe requisições compartilhadas com outro artigo.
export function watchCover(article: HTMLElement, done: (ok: boolean) => void) {
  const images = Array.from(
    article.querySelectorAll<HTMLImageElement>("img[data-cover]"),
  );
  const listeners = new AbortController();
  const cancel = () => listeners.abort();
  const check = () => {
    if (listeners.signal.aborted) return;
    const failed = images.some(
      (image) => image.complete && !image.naturalWidth,
    );
    if (!failed && !images.every((image) => image.complete)) return;
    cancel();
    done(!failed);
  };
  for (const image of images) {
    image.addEventListener("load", check, { signal: listeners.signal });
    image.addEventListener("error", check, { signal: listeners.signal });
  }
  // O chamador termina de registrar a direção antes de receber um cache hit.
  queueMicrotask(check);
  return cancel;
}

// A fila da thread principal também afeta quando a imagem fica disponível.
// Medir no evento load do próprio elemento, antes da eventual espera por scroll.
export function needsHeadStart(image: HTMLImageElement) {
  const resource = performance
    .getEntriesByName(image.currentSrc || image.src, "resource")
    .at(-1);
  return !!resource && performance.now() - resource.startTime > 100;
}
