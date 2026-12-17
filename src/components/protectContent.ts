// A área de colisão permanece fixa mesmo quando o atalho está saindo.
// A folga e o pequeno atraso só na volta evitam piscar entre dois alvos.
export function protectContent(contact: HTMLElement, signal: AbortSignal, selector: string) {
  let observer: IntersectionObserver | undefined;
  let timer = 0;
  function measure() {
    observer?.disconnect();
    const style = getComputedStyle(contact);
    const bottom = parseFloat(style.bottom) || 16;
    const right = parseFloat(style.right) || 16;
    const top = Math.max(0, innerHeight - bottom - contact.offsetHeight - 18);
    const left = Math.max(0, innerWidth - right - contact.offsetWidth - 10);
    const covered = new Set<Element>();
    const text = document.createRange();
    const area = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) covered.add(entry.target);
          else covered.delete(entry.target);
        }
        clearTimeout(timer);
        if (covered.size) contact.setAttribute("data-covered", "");
        else
          timer = window.setTimeout(
            () => contact.removeAttribute("data-covered"),
            140,
          );
      },
      { rootMargin: `-${top}px 0px 0px -${left}px` },
    );
    observer = area;
    // Os blocos têm a largura da coluna. Só a extensão das letras importa
    // nas etapas e na dica de swipe. A medição é independente do scroll.
    document.querySelectorAll(selector).forEach((item) => {
      if (item.matches("h3,p")) {
        text.selectNodeContents(item);
        if (text.getBoundingClientRect().right < left - 5) return;
      }
      area.observe(item);
    });
  }
  const size = new ResizeObserver(measure);
  size.observe(contact);
  window.addEventListener("resize", measure, { signal });
  document.fonts.addEventListener("loadingdone", measure, { signal });
  signal.addEventListener("abort", () => {
    clearTimeout(timer);
    size.disconnect();
    observer?.disconnect();
    contact.removeAttribute("data-covered");
  });
}
