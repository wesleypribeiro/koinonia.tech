import { whatsappLink } from "@/lib/whatsapp";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { InstagramIcon, LinkedinIcon } from "@/components/icons/SocialIcons";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import ThemeToggle from "@/components/ThemeToggle";
import { siteConfig } from "@/lib/site";
import header from "./hero.module.css";
import styles from "./mobileMenu.module.css";

const destinations = [
  ["inicio", "Início"],
  ["servicos", "Serviços"],
  ["portfolio", "Projetos"],
  ["como-trabalhamos", "Como trabalhamos"],
  ["sobre", "Sobre"],
];

function currentSection() {
  const readingLine = window.innerHeight * 0.35;
  return destinations.find(([id]) => {
    const box = document.getElementById(id)?.getBoundingClientRect();
    return box && box.top <= readingLine && box.bottom > readingLine;
  })?.[0];
}

function focusSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const temporary = !target.hasAttribute("tabindex");
  if (temporary) target.tabIndex = -1;
  target.focus({ preventScroll: true });
  if (temporary)
    target.addEventListener("blur", () => target.removeAttribute("tabindex"), {
      once: true,
    });
}

export function MenuIcon() {
  return (
    <span className={styles.icon} aria-hidden>
      <span />
      <span />
      <span />
    </span>
  );
}

function entrance(dialog: HTMLDialogElement, reduced: boolean) {
  const select = gsap.utils.selector(dialog);
  const timeline = gsap.timeline({
    paused: true,
    defaults: { ease: "power3.out" },
  });
  if (reduced) return timeline.from(dialog, { opacity: 0, duration: 0.12 });
  const bars = select("." + styles.icon + " > span");
  return timeline
    .from(select("." + styles.shade), { opacity: 0, duration: 0.25 }, 0)
    .from(
      select("." + styles.close),
      {
        borderColor: "transparent",
        backgroundColor: "transparent",
        duration: 0.24,
      },
      0,
    )
    .from(select("." + styles.icon), { x: 8, duration: 0.24 }, 0)
    .from(
      [bars[0], bars[2]],
      {
        y: (i) => (i ? 7 : -7),
        duration: 0.15,
        ease: "power2.inOut",
      },
      0,
    )
    .from(bars[1], { opacity: 1, scaleX: 1, duration: 0.13 }, 0)
    .from(
      [bars[0], bars[2]],
      {
        rotation: 0,
        duration: 0.21,
        ease: "power2.out",
      },
      0.095,
    )
    .from(
      select("." + styles.glass),
      { opacity: 0, x: 80, rotation: 3, scale: 1.08, duration: 0.42 },
      0.09,
    )
    .from(
      select("." + styles.list + " li"),
      { opacity: 0, y: 13, stagger: 0.045, duration: 0.31 },
      0.14,
    )
    .from(
      select("." + styles.rule),
      { scaleX: 0, stagger: 0.045, duration: 0.26 },
      0.17,
    )
    .from(
      select("." + styles.wave),
      { opacity: 0, y: 12, duration: 0.36 },
      0.24,
    )
    .from(
      select("." + styles.contact),
      { opacity: 0, y: 14, scale: 0.97, duration: 0.31 },
      0.34,
    )
    .from(
      select("." + styles.social),
      { opacity: 0, y: 10, duration: 0.28 },
      0.42,
    );
}

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  trigger: RefObject<HTMLButtonElement | null>;
  children: ReactNode;
};

export default function MobileMenu({
  open,
  setOpen,
  trigger,
  children,
}: Props) {
  const panel = useRef<HTMLDialogElement>(null);
  const motion = useRef<gsap.core.Timeline | null>(null);
  const destination = useRef<string | null>(null);
  const [pressed, setPressed] = useState<string>();
  const [active, setActive] = useState<string>();

  useLayoutEffect(() => {
    if (!open) return;
    const dialog = panel.current!;
    const button = trigger.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    destination.current = null;
    setActive(currentSection());
    setPressed(undefined);
    // Cancela uma rolagem nativa ainda em curso, sem reposicionar a página.
    window.scrollTo({ top: window.scrollY, behavior: "instant" });
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog
      .querySelector<HTMLButtonElement>("." + styles.close)!
      .focus({ preventScroll: true });
    function finish() {
      if (!dialog.open) return;
      dialog.close();
      setOpen(false);
      if (destination.current) focusSection(destination.current);
      else button.focus({ preventScroll: true });
    }
    const context = gsap.context(() => {
      motion.current = entrance(dialog, reduced.matches)
        .eventCallback("onReverseComplete", finish)
        .play();
    }, dialog);
    // O breakpoint é o do próprio acionador, inclusive ao girar o aparelho.
    const resize = new ResizeObserver(() => {
      if (!button.offsetWidth) {
        destination.current = null;
        finish();
      }
    });
    resize.observe(button);
    function skipMotion() {
      const timeline = motion.current;
      if (!timeline || !reduced.matches) return;
      if (timeline.reversed()) finish();
      else timeline.progress(1).pause();
    }
    reduced.addEventListener("change", skipMotion);
    return () => {
      resize.disconnect();
      reduced.removeEventListener("change", skipMotion);
      context.revert();
      motion.current = null;
      dialog.close();
    };
  }, [open, setOpen, trigger]);

  function close(id: string | null = null) {
    const timeline = motion.current;
    if (!timeline) return;
    destination.current = id;
    setPressed(id ?? undefined);
    if (!timeline.time()) timeline.time(0.001);
    timeline.timeScale(2.15).reverse();
  }
  function toggle() {
    const timeline = motion.current;
    if (timeline?.reversed()) {
      destination.current = null;
      setPressed(undefined);
      timeline.timeScale(1).play();
    } else close();
  }
  function choose(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    // A âncora nativa já começa a mover a página durante a saída.
    // O foco só pode sair do diálogo depois de dialog.close().
    window.location.assign(event.currentTarget.hash);
    close(event.currentTarget.hash.slice(1));
  }
  function trap(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]"),
    ).filter((el) => el.offsetWidth);
    const first = items[0],
      last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  return (
    <dialog
      id="home-menu"
      ref={panel}
      className={styles.panel}
      aria-label="Menu de navegação"
      aria-modal="true"
      onKeyDown={trap}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      {open && (
        <div className={styles.layout}>
          <div className={styles.shade} aria-hidden />
          <div className={styles.top}>
            <a
              className={header.brand}
              href="#inicio"
              onClick={choose}
              aria-label="Koinonia Dev — Início"
            >
              {children}
            </a>
            <div className={header.theme}>
              <ThemeToggle />
            </div>
            <button
              type="button"
              className={styles.close}
              aria-label="Fechar menu"
              onClick={toggle}
            >
              <MenuIcon />
            </button>
          </div>
          <div className={styles.middle}>
            <div className={styles.visual} aria-hidden>
              <div className={styles.glass}>
                <div className={styles.symbol} />
              </div>
              <div className={styles.wave} />
            </div>
            <nav className={styles.list} aria-label="Seções">
              <ol>
                {destinations.map(([id, title], i) => (
                  <li key={id}>
                    <a
                      className={styles.item}
                      href={"#" + id}
                      onClick={choose}
                      data-pressed={pressed === id || undefined}
                      aria-current={active === id ? "location" : undefined}
                    >
                      <span className={styles.index} aria-hidden>
                        0{i + 1}
                      </span>
                      <span className={styles.title}>{title}</span>
                      {i < destinations.length - 1 && (
                        <span aria-hidden className={styles.rule} />
                      )}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          <div className={styles.bottom}>
            <div className={styles.contact}>
              <a
                {...whatsappLink("mobile_menu")}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => close()}
                aria-label="Falar pelo WhatsApp (abre em nova aba)"
              >
                <WhatsAppIcon /> Falar pelo WhatsApp{" "}
                <ArrowUpRight aria-hidden strokeWidth={2.4} />
              </a>
            </div>
            <div className={styles.social}>
              <a
                href={siteConfig.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => close()}
                aria-label="Instagram (abre em nova aba)"
              >
                <InstagramIcon />
              </a>
              <a
                href={siteConfig.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => close()}
                aria-label="LinkedIn (abre em nova aba)"
              >
                <LinkedinIcon />
              </a>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
