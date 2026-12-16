import { useEffect, type RefObject } from "react";

export function usePortfolioLayout(
  root: RefObject<HTMLElement | null>,
  mobile: boolean,
) {
  useEffect(() => {
    const section = root.current;
    if (!mobile || !section) return;
    const hint = section.querySelector("nav p");
    const teach = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      hint?.setAttribute("data-teach", "true");
      teach.disconnect();
    });
    if (hint) teach.observe(hint);
    return () => teach.disconnect();
  }, [root, mobile]);
}
