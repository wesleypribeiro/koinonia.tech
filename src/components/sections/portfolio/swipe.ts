// Espera a intenção do gesto antes de capturar o ponteiro. Na diagonal
// a prioridade continua sendo da rolagem vertical do navegador.
export function intent(dx: number, dy: number) {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return "pending";
  return Math.abs(dx) > 1.3 * Math.abs(dy) ? "horizontal" : "vertical";
}

export function commitSwipe(dx: number, width: number, velocity: number) {
  const travel = Math.abs(dx);
  const speed = velocity * Math.sign(dx);
  return (
    speed > -0.35 && (travel >= width * 0.22 || (travel >= 22 && speed >= 0.55))
  );
}

export function wrap(index: number, count: number) {
  return (index + count) % count;
}
