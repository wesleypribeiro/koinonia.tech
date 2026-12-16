"use client";

import { ArrowLeft, ArrowRight, MoveHorizontal } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { PortfolioProject } from "@/lib/portfolio";
import ProjectCard from "./ProjectCard";
import { mobileLayout } from "./sections/mobileFeedback";
import { usePortfolioLayout } from "./sections/portfolio/usePortfolioLayout";
import { usePortfolioSwipe } from "./sections/portfolio/usePortfolioSwipe";
import {
  canAnticipate,
  prepareCover,
  prepareScene,
  watchCover,
  needsHeadStart,
} from "./sections/portfolio/projectMedia";
import ServicesPortfolioBridge from "./transitions/ServicesPortfolioBridge";
import styles from "./sections/portfolio/portfolio.module.css";

const duration = 780;
const number = (n: number) => String(n).padStart(2, "0");

function allowHint() {
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  return canAnticipate(connection);
}

export default function ProjectCarousel({
  projects,
}: {
  projects: PortfolioProject[];
}) {
  const total = projects.length;
  const section = useRef<HTMLElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const hint = useRef<{
    project: PortfolioProject;
    ready: ReturnType<typeof prepareCover>;
  } | null>(null);
  const target = useRef(0);
  const [destination, setDestination] = useState({ index: 0, direction: 1 });
  const [mobile, setMobile] = useState(false);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [error, setError] = useState(false);
  const [view, setView] = useState({ index: 0, previous: -1, direction: 1 });
  const { index, previous, direction } = view;
  const active = projects[index];
  const moving = !mobile && previous >= 0;
  usePortfolioLayout(section, mobile);
  const { neighbor, navigate, explored } = usePortfolioSwipe(
    section,
    mobile,
    reduced,
    index,
    total,
    target,
    (choice) => {
      setError(false);
      setView({ ...choice, previous: -1 });
      setDestination(choice);
    },
    () => setError(true),
  );

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const compact = matchMedia(mobileLayout);
    const layout = () => {
      swipe.current = null;
      setMobile(compact.matches);
    };
    layout();
    compact.addEventListener("change", layout);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(motion.matches);
    change();
    motion.addEventListener("change", change);
    // A âncora já é uma solicitação explícita da capa. Não dependa de
    // um cruzamento de viewport durante a restauração da navegação.
    if (window.location.hash === "#" + root.id) setNear(true);
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          preload.disconnect();
        }
      },
      { rootMargin: "480px 0px" },
    );
    const observe = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setNear(true);
    });
    // A seção inclui controles e margens. Pause só a decoração recortada
    // pelo banner, com uma barra de antecedência para retomar na volta.
    const banner = root.querySelector<HTMLElement>("." + styles.banner)!;
    const scenery = new IntersectionObserver(
      (entries) => {
        const last = entries[entries.length - 1];
        banner.toggleAttribute("data-pause-scenery", !last.isIntersecting);
      },
      { rootMargin: "64px 0px" },
    );
    scenery.observe(banner);
    const visibility = () =>
      root.toggleAttribute("data-hidden", document.hidden);
    function retry() {
      root
        ?.querySelectorAll<HTMLImageElement>("img[data-failed]")
        .forEach((image) => {
          image.src = image.src;
        });
    }
    window.addEventListener("online", retry);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    preload.observe(root);
    observe.observe(root);
    return () => {
      window.removeEventListener("online", retry);
      compact.removeEventListener("change", layout);
      preload.disconnect();
      observe.disconnect();
      scenery.disconnect();
      banner.removeAttribute("data-pause-scenery");
      motion.removeEventListener("change", change);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [total]);

  useEffect(() => {
    if (!moving) return;
    const timer = window.setTimeout(
      () => setView((v) => ({ ...v, previous: -1 })),
      reduced || !visible ? 0 : duration,
    );
    return () => window.clearTimeout(timer);
  }, [view, moving, reduced, visible]);

  // Uma intenção específica pode adiantar a capa. Não há varredura do
  // catálogo, timer de vizinhos nem uma segunda preparação do artigo ativo.
  const anticipate = useCallback(
    (next: number) => {
      const project = projects[next];
      if (
        !visible ||
        document.hidden ||
        next === index ||
        hint.current?.project === project ||
        !allowHint()
      )
        return;
      const ready = prepareCover(project);
      hint.current = { project, ready };
      ready.catch(() => {
        if (hint.current?.ready === ready) hint.current = null;
      });
    },
    [index, projects, visible],
  );

  // Em uma transferência mais longa, o tempo entre pressionar e soltar
  // pode não cobrir a próxima capa. Só na primeira leitura em tela tátil,
  // depois da mídia visível, reserve uma direção e nenhum adorno.
  const firstVisit = useRef(true);
  const costlyCover = useRef(false);
  const reserveReturn = useRef(false);
  useEffect(() => {
    if (index !== 0) firstVisit.current = false;
    const root = section.current;
    if (
      !root ||
      !near ||
      !mobile ||
      !visible ||
      !firstVisit.current ||
      total < 2
    )
      return;
    const article = root.querySelector<HTMLElement>('[data-leaving="false"]')!;
    let timer: number | undefined;
    const stop = watchCover(article, (ok) => {
      if (!ok || !costlyCover.current) return;
      timer = window.setTimeout(() => {
        if (
          hint.current ||
          target.current !== 0 ||
          root.querySelector("[data-leaving=true]")
        )
          return;
        firstVisit.current = false;
        if (!allowHint()) return;
        reserveReturn.current = total > 2;
        anticipate(1);
      }, 450);
    });
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, [index, near, mobile, visible, total, anticipate]);

  // Se o visitante de fato usou a reserva, proteja também a volta
  // circular pela outra ponta. Somente em entregas caras, uma vez e
  // após a confirmação. A decoração cede a vez a uma escolha mais nova.
  useEffect(() => {
    if (!reserveReturn.current || index === 0) return;
    reserveReturn.current = false;
    if (
      !mobile ||
      !visible ||
      index !== 1 ||
      target.current !== index ||
      document.hidden ||
      !allowHint()
    )
      return;
    const other = projects[projects.length - 1];
    let disposed = false;
    prepareCover(other, "low").then(
      () => {
        if (
          !disposed &&
          target.current === index &&
          !document.hidden &&
          allowHint()
        )
          prepareScene(other, "low");
      },
      () => {
        /* A seleção explícita pode tentar de novo. */
      },
    );
    return () => {
      disposed = true;
    };
  }, [index, mobile, projects, visible]);

  // Em controles de toque o destino já é conhecido no pointerdown.
  // O mesmo artigo inerte será reutilizado pelo swipe no clique. Um
  // toque cancelado ou longo demais não deixa um segundo artigo montado.
  const [pressed, setPressed] = useState<typeof neighbor>(null);
  const pressFrame = useRef(0);
  function cancelPress() {
    cancelAnimationFrame(pressFrame.current);
    setPressed(null);
  }
  useEffect(() => () => cancelAnimationFrame(pressFrame.current), []);
  const incoming =
    neighbor ??
    (mobile && visible && pressed?.index !== index ? pressed : null);
  useEffect(() => {
    if (!pressed) return;
    const expiry = window.setTimeout(() => setPressed(null), 900);
    return () => window.clearTimeout(expiry);
  }, [pressed]);

  function intention(i: number, step = false) {
    const next = () => (step ? (target.current + i + total) % total : i);
    return {
      onPointerEnter: (event: React.PointerEvent) => {
        if (event.pointerType === "mouse") anticipate(next());
      },
      onPointerDown: (event: React.PointerEvent) => {
        if (!event.isPrimary || event.button !== 0) return;
        const id = next();
        if (!mobile) return anticipate(id);
        if (hint.current?.project === projects[id]) return;
        if (!neighbor && id !== index && allowHint()) {
          // Deixe a pressão pintar antes de montar a mídia do destino.
          cancelAnimationFrame(pressFrame.current);
          pressFrame.current = requestAnimationFrame(() => {
            setPressed({ index: id, direction: step ? i : id < index ? -1 : 1 });
          });
        }
      },
      onPointerCancel: cancelPress,
      onFocus: (event: React.FocusEvent) => {
        if (event.target.matches(":focus-visible")) anticipate(next());
      },
    };
  }

  // Durante uma troca, reter só a última escolha. Nunca sobrepor uma terceira camada.
  useEffect(() => {
    const next = destination.index;
    if (moving || next === index) return;
    let cancelled = false;
    const project = projects[next];
    const ready =
      hint.current?.project === project
        ? hint.current.ready
        : prepareCover(project);
    hint.current = null;
    prepareScene(project);
    ready.then(
      () => {
        if (cancelled) return;
        setNear(true);
        setView({ ...destination, previous: reduced ? -1 : index });
      },
      () => {
        if (cancelled) return;
        target.current = index;
        setDestination({ index, direction: 1 });
        setError(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [destination, index, moving, projects, reduced]);

  function select(next: number, dir: number) {
    firstVisit.current = false;
    cancelPress();
    target.current = next;
    setError(false);
    const choice = { index: next, direction: dir };
    if (mobile && navigate.current) {
      hint.current = null;
      navigate.current(choice);
    } else setDestination(choice);
  }
  function step(dir: number) {
    if (total > 1) select((target.current + dir + total) % total, dir);
  }
  function key(event: KeyboardEvent<HTMLElement>) {
    if (
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      !["ArrowLeft", "ArrowRight"].includes(event.key)
    )
      return;
    event.preventDefault();
    const dir = event.key === "ArrowRight" ? 1 : -1;
    step(dir);
    if (mobile && (event.target as HTMLElement).closest("[data-project]")) {
      section.current
        ?.querySelectorAll<HTMLButtonElement>("nav button")
        [target.current]?.focus({ preventScroll: true });
    }
    if ((event.target as HTMLElement).closest("nav")) {
      event.currentTarget
        .querySelectorAll<HTMLButtonElement>("button")
        [target.current]?.focus({ preventScroll: true });
    }
  }
  if (!active) return null;
  return (
    <section
      ref={section}
      id="portfolio"
      data-current-project={active.id}
      data-current-project-title={active.title}
      className={styles.section}
      data-visible={visible}
      aria-labelledby="portfolio-heading"
      style={
        {
          "--duration": duration + "ms",
          "--direction": direction,
        } as CSSProperties
      }
    >
      <ServicesPortfolioBridge project={active} />
      <div className={styles.container}>
        <header className={styles.heading}>
          <div>
            <p className={styles.label}>
              <span>Portfólio</span>
            </p>
            <h2 id="portfolio-heading">
              Projetos <span>em destaque</span>
            </h2>
          </div>
          {total > 1 && (
            <div className={styles.controls} onKeyDown={key}>
              <span aria-hidden>
                {mobile ? (
                  <b key={index}>{number(index + 1)}</b>
                ) : (
                  number(index + 1)
                )}{" "}
                / {number(total)}
              </span>
              <button
                type="button"
                aria-label="Projeto anterior"
                {...intention(-1, true)}
                onClick={() => step(-1)}
              >
                <ArrowLeft aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Próximo projeto"
                {...intention(1, true)}
                onClick={() => step(1)}
              >
                <ArrowRight aria-hidden />
              </button>
            </div>
          )}
        </header>
        <div
          className={styles.banner}
          data-moving={moving}
          onErrorCapture={({ target }) => {
            if (target instanceof HTMLImageElement) target.dataset.failed = "";
          }}
          onLoadCapture={({ target }) => {
            if (!(target instanceof HTMLImageElement)) return;
            delete target.dataset.failed;
            if (
              firstVisit.current &&
              !costlyCover.current &&
              target.matches('[data-leaving="false"] img[data-cover]')
            )
              costlyCover.current = needsHeadStart(target);
          }}
          style={
            incoming
              ? ({
                  "--side": incoming.direction,
                  "--from-accent": active.accent,
                  "--to-accent": projects[incoming.index].accent,
                } as CSSProperties)
              : undefined
          }
          onKeyDown={mobile ? key : undefined}
          onTouchStart={(e) => {
            if (mobile) return;
            const touch = e.touches[0];
            swipe.current =
              e.touches.length === 1
                ? { x: touch.clientX, y: touch.clientY }
                : null;
          }}
          onTouchCancel={() => (swipe.current = null)}
          onTouchEnd={(e) => {
            const start = swipe.current;
            swipe.current = null;
            if (!start) return;
            const touch = e.changedTouches[0];
            const dx = touch.clientX - start.x,
              dy = touch.clientY - start.y;
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5)
              step(dx < 0 ? 1 : -1);
          }}
        >
          {mobile && incoming && (
            <ProjectCard
              key={projects[incoming.index].id}
              project={projects[incoming.index]}
              leaving
              load
              interactive={false}
              mobileProjects={projects}
              suspended
            />
          )}
          {moving && (
            <ProjectCard
              key={projects[previous].id}
              project={projects[previous]}
              leaving
              load
              interactive={false}
            />
          )}
          <ProjectCard
            key={active.id}
            project={active}
            leaving={false}
            load={near}
            interactive={visible && !reduced && !moving && !mobile}
            mobileProjects={mobile ? projects : undefined}
            suspended={!!neighbor}
          />
        </div>
        <p className="sr-only" role="status" aria-atomic="true">
          {error
            ? "Não foi possível carregar o projeto. Tente novamente."
            : `Projeto ${index + 1} de ${total}. ${active.title}`}
        </p>
        {error && (
          <p className={styles.error}>
            Não foi possível carregar o projeto. Tente novamente.
          </p>
        )}
        {total > 1 && (
          <nav
            aria-label="Selecionar projeto"
            className={styles.names}
            onKeyDown={key}
          >
            {projects.map((project, i) => (
              <button
                key={project.id}
                type="button"
                aria-label={
                  mobile ? number(i + 1) + " — " + project.title : undefined
                }
                {...intention(i)}
                aria-current={i === index ? "true" : undefined}
                onClick={() => select(i, i < index ? -1 : 1)}
              >
                {!mobile && (
                  <>
                    <span>{number(i + 1)}</span>
                    {project.title}
                  </>
                )}
              </button>
            ))}
            {mobile && (
              <p className={styles.hint} data-explored={explored}>
                <MoveHorizontal aria-hidden /> Deslize para explorar
              </p>
            )}
          </nav>
        )}
        <noscript>
          <ul className={styles.staticLinks}>
            {projects.slice(1).map((p) => (
              <li key={p.id}>
                <h3>
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    {p.title} (abre em nova aba)
                  </a>
                </h3>
                <p>{p.description}</p>
              </li>
            ))}
          </ul>
        </noscript>
      </div>
    </section>
  );
}
