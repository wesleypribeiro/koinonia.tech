import { smooth } from "./geometry";
import { dock, mobileTravel, release, type Origin } from "./sculpturePath";

// Coordenadas e pivôs do montagem.js no plano original de 1254 × 1254.
// Uma pequena sobreposição nas junções evita frestas de antialiasing.
const pontos = [
  [475, 211, 133, 132],
  [983, 212, 134, 134],
  [470, 1046, 137, 136],
  [986, 1044, 138, 138],
];
const formas = [
  ["arco-e", "M0 0H328V1254H0Z", 46, 55, -6, 0.48],
  ["arco-d", "M1025 345H1254V930H1025Z", -48, -62, 7, 0.51],
  ["haste", "M410 280H526V546L440 632 526 726V970H410Z", 0, 128, 0, 0.22],
  ["ramo-s", "M437 634L523 534 873 237 953 306 540 634Z", 90, -75, -10, 0.33],
  ["ramo-i", "M438 630H542L950 919 874 1000 522 724Z", 95, 86, 10, 0.36],
] as const;
const departure = [0.14, 0.17, 0.045, 0.09, 0.065];
const landing = [0.86, 0.91, 0.765, 0.81, 0.9];

type Attrs = Record<string, number | string>;
function el<T extends keyof SVGElementTagNameMap>(
  parent: SVGElement,
  tag: T,
  props: Attrs = {},
) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(props)) node.setAttribute(k, String(v));
  parent.append(node);
  return node;
}
function gradient(
  defs: SVGDefsElement,
  id: string,
  colors: string[],
  attrs: Attrs = {},
) {
  const g = el(defs, "radialGradient", { id, ...attrs });
  colors.forEach((color, i) =>
    el(g, "stop", { offset: i / (colors.length - 1), "stop-color": color }),
  );
  return "url(#" + id + ")";
}

function trail(
  svg: SVGSVGElement,
  defs: SVGDefsElement,
  key: string,
  index: number,
) {
  const peach = index === 4;
  const ink = peach ? "#FFB98A" : "#10B39A";
  const group = el(svg, "g", { fill: "none", "stroke-linecap": "round" });
  const widths = [13, 4, 1.2, 0.65];
  const strokes = widths.map((_, i) =>
    el(group, "path", {
      stroke: i === 3 ? "white" : peach ? ink : i === 2 ? "#43e6bb" : ink,
      opacity: [0.08, 0.21, 0.89, 0.86][i],
    }),
  );
  const dust = [ink, "white", ink].map((stroke, i) =>
    el(group, "path", {
      stroke,
      "stroke-dasharray": "none",
      "stroke-width": [1.2, 1.6, 2.3][i],
      "vector-effect": "non-scaling-stroke",
      opacity: [0.8, 0.95, 0.62][i],
    }),
  );
  // Esmaece as últimas dezenas de pixels em vez de manter uma fração
  // fixa da trajetória inteira, que varia muito entre os cinco pontos.
  const fade = el(defs, "linearGradient", {
    id: key,
    gradientUnits: "userSpaceOnUse",
  });
  const stops = [0, 0.48, 1].map((offset) =>
    el(fade, "stop", {
      offset,
      "stop-color": peach ? "#ffbd83" : "#00d8a1",
      "stop-opacity": offset,
    }),
  );
  const original = strokes.map((node) => node.getAttribute("stroke")!);
  let previous: Origin | undefined;
  return (origin: Origin, t: number, p: number) => {
    const { route, unit, mobile } = origin;
    if (previous !== origin) {
      previous = origin;
      strokes.forEach((s, i) => {
        s.setAttribute("d", route.d);
        s.setAttribute("stroke", mobile ? "url(#" + key + ")" : original[i]);
        s.setAttribute(
          "stroke-width",
          String(unit * (mobile ? [8, 3.6, 1.65, 0.7][i] : widths[i])),
        );
      });
      strokes[3].setAttribute(
        "transform",
        `translate(0 ${unit * (mobile ? 0.42 : 1.2)})`,
      );
    }
    group.style.opacity = String(
      mobile
        ? smooth(t, 0, 0.048) *
            (1 - smooth(p, dock[index] - 0.073, dock[index] + 0.012))
        : smooth(t, 0, peach ? 0.007 : 0.047) *
            (1 - smooth(p, peach ? 0.79 : 0.715, peach ? 0.95 : 0.905)),
    );
    if (!t || p >= 0.95 || (mobile && p >= dock[index] + 0.012)) return;
    // Mesmo sistema de unidades do percurso. non-scaling-stroke deslocaria
    // a ponta do tracejado em relação ao centro da esfera.
    const span = (92 * unit) / route.length;
    const tail = Math.max(0, t - (mobile ? span : 0.7));
    if (mobile) {
      const a = route.at(tail),
        b = route.at(t);
      fade.setAttribute("x1", String(a.x));
      fade.setAttribute("y1", String(a.y));
      fade.setAttribute("x2", String(b.x));
      fade.setAttribute("y2", String(b.y));
      stops[1].setAttribute(
        "stop-color",
        b.y > origin.seam ? (peach ? "#ba6b24" : "#007f63") : ink,
      );
      stops[2].setAttribute("stop-color", peach ? "#fff4c9" : "#4fffd2");
    }
    group.setAttribute(
      "stroke-dasharray",
      `${(t - tail) * route.length} ${route.length + 1}`,
    );
    group.setAttribute("stroke-dashoffset", String(-tail * route.length));
    const dots = ["", "", ""];
    const n = mobile ? 18 : 126;
    for (let j = 0; j < n; j++) {
      const f = (j / n) ** 1.4;
      const lag =
        f *
        (mobile ? Math.min(t, span * 0.85) : peach ? Math.min(t, 0.68) : 0.69);
      if (lag > t) break;
      const { x, y } = route.at(t - lag);
      const r = unit * (mobile ? 5 : 17) * Math.sin(f * Math.PI) ** 0.65;
      const dx = r * Math.sin(j * 47.22 + 12 * p);
      const dy = r * Math.cos(j * 43.9 + 9 * p);
      dots[j % 3] += `M${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}h.01`;
    }
    dust.forEach((node, i) => node.setAttribute("d", dots[i]));
  };
}

export function montarK(host: HTMLElement, src: string) {
  const id = "k" + Math.random().toString(36).slice(2);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 1254 1254");
  svg.setAttribute("aria-hidden", "true");
  const defs = el(svg, "defs");
  const image = el(defs, "image", {
    id,
    crossorigin: "anonymous",
    href: src,
    width: 1254,
    height: 1254,
  });
  const mask = el(defs, "mask", {
    id: id + "m",
    maskUnits: "userSpaceOnUse",
    x: 0,
    y: 0,
    width: 1254,
    height: 1254,
  });
  el(mask, "rect", { width: 1254, height: 1254, fill: "white" });
  pontos.forEach(([cx, cy, rx, ry]) =>
    el(mask, "ellipse", { cx, cy, rx: rx + 4, ry: ry + 4, fill: "black" }),
  );
  const grupos: SVGGElement[] = [];
  function grupo(nome: string, tag: "path" | "ellipse", props: Attrs) {
    const key = id + nome,
      clip = el(defs, "clipPath", { id: key });
    el(clip, tag, props);
    const g = el(svg, "g", { "data-peca": nome });
    const inner = el(g, "g", { "clip-path": "url(#" + key + ")" });
    if (tag === "path") inner.setAttribute("mask", "url(#" + id + "m)");
    el(inner, "use", { href: "#" + id });
    grupos.push(g);
    return inner;
  }
  const trails = departure.map((_, i) => trail(svg, defs, id + "trail" + i, i));
  formas.forEach(([name, d]) => grupo(name, "path", { d }));
  const glass = gradient(
    defs,
    id + "glass",
    ["#033b34", "#04634f", "#07b888", "#cefff1"],
    { cx: ".46", cy: ".39", r: ".62" },
  );
  const gleam = gradient(defs, id + "warm", [
    "white",
    "#ffdfac",
    "#FFB98A66",
    "#FFB98A00",
  ]);
  const disks = pontos.map(([cx, cy, rx, ry], i) => {
    const metal = grupo(["sup-e", "sup-d", "inf-e", "inf-d"][i], "ellipse", {
      cx,
      cy,
      rx: rx + 6,
      ry: ry + 6,
    });
    const shell = el(grupos[i + 5], "g", {
      transform: `translate(${cx} ${cy})`,
    });
    el(shell, "circle", {
      r: rx,
      fill: glass,
      stroke: "#d4fff4",
      "stroke-width": 5,
    });
    // A área útil do vidro ocupa 165 dos 192 px, como na timeline.
    const rim = (rx * 192) / 165;
    el(shell, "image", {
      href: "/assets/process/glass-sphere.webp",
      x: -rim,
      y: -rim,
      width: 2 * rim,
      height: 2 * rim,
      style: "mix-blend-mode:screen",
    });
    el(shell, "ellipse", {
      cx: -50,
      cy: -92,
      rx: 23,
      ry: 8,
      fill: "#fff",
      transform: "rotate(-14)",
    });
    el(shell, "path", {
      d: "M-36 113 Q23 139 80 84 Q53 127 -36 113",
      fill: "white",
      opacity: 0.84,
    });
    return { metal, shell };
  });
  host.append(svg);

  // O quinto vidro é transitório. Não tem recorte metálico próprio.
  const fifth = el(svg, "g");
  const last = disks[0].shell.cloneNode(true) as SVGGElement;
  last.removeAttribute("transform");
  fifth.append(last);
  const light = el(svg, "g", { fill: gleam });
  el(light, "circle", { r: 87 });
  el(light, "ellipse", { rx: 129, ry: 8 });
  const aura = gradient(defs, id + "aura", [
    "#afffdf",
    "#28ffc580",
    "#00ce9844",
    "#10b39a00",
  ]);
  const glassDetails = [...disks.map((d) => d.shell), last].map((shell, i) => {
    const r = pontos[i]?.[2] ?? pontos[0][2];
    const glow = el(shell, "g");
    el(glow, "circle", { r: r * 1.97, fill: aura });
    const edge = el(glow, "circle", {
      r: r * 1.025,
      stroke: "#005649",
      "stroke-width": 10,
      fill: "none",
    });
    shell.prepend(glow);
    const spark = el(shell, "g");
    el(spark, "path", {
      d: "M-94 -44 Q-42 -128 41 -87 Q-24 -111 -94 -44 M-84 38 Q-4 104 92 32 Q17 139 -84 38",
      fill: "#cafff1",
      opacity: 0.72,
    });
    el(spark, "ellipse", {
      cx: -48,
      cy: -81,
      rx: 53,
      ry: 29,
      fill: gleam,
      transform: "rotate(-18)",
    });
    return { glow, edge, spark };
  });
  const arcs = formas.slice(0, 2).map(([name]) => {
    const key = id + "reveal" + name;
    // Borda difusa: não corta o metal com uma linha horizontal durante a formação.
    const fade = el(defs, "linearGradient", {
      id: key + "fade",
      x1: 0,
      x2: 0,
      y1: 0,
      y2: 1,
    });
    el(fade, "stop", { offset: 0, "stop-color": "white" });
    el(fade, "stop", { offset: 1, "stop-color": "white", "stop-opacity": 0 });
    const mask = el(defs, "mask", {
      id: key,
      maskUnits: "userSpaceOnUse",
      x: 0,
      y: 0,
      width: 1254,
      height: 1254,
    });
    const reveal = el(mask, "g");
    el(reveal, "rect", { width: 1254, height: 1254, y: -1254, fill: "white" });
    el(reveal, "rect", {
      width: 1254,
      height: 96,
      fill: "url(#" + key + "fade)",
    });
    return { key, reveal };
  });
  let wasMobile: boolean | undefined;
  function mobileFrame(p: number, origins: Origin[]) {
    const times = origins.map(({ route }, i) => mobileTravel(route, i, p));
    const spark = origins[4].route.at(times[4]);
    const phases = [
      [0.665, 0.905],
      [0.65, 0.91],
      [0.35, 0.6],
      [0.45, 0.7],
      [0.5, 0.75],
    ];
    formas.forEach(([, , dx, dy, degrees], i) => {
      const [start, end] = phases[i];
      const t = smooth(p, start, end);
      const part = grupos[i];
      if (i < 2) {
        // A borda de revelação do arco direito acompanha o centro da luz.
        const front =
          i === 0 ? 90 + 1000 * t : spark.y - 48 + 92 * smooth(p, 0.885, 0.942);
        arcs[i].reveal.setAttribute("transform", `translate(0 ${front})`);
        part.style.opacity = String(smooth(p, start - 0.02, start + 0.04));
        part.removeAttribute("transform");
      } else {
        part.style.opacity = String(t);
        part.setAttribute(
          "transform",
          `translate(${dx * (1 - t)} ${dy * (1 - t)}) rotate(${degrees * (1 - t)} 627 627)`,
        );
      }
    });
    origins.forEach((origin, i) => {
      const t = times[i];
      const { x, y } = origin.route.at(t);
      const warm = i === 4;
      const [cx, cy, rx] = pontos[i] ?? [0, 0, pontos[0][2]];
      const group = warm ? fifth : grupos[i + 5];
      const { glow, edge, spark } = glassDetails[i];
      const age = p - release[i];
      const charge = smooth(age, 0, 0.022) * (1 - smooth(age, 0.022, 0.085));
      const settle = p - dock[i];
      const pulse =
        smooth(settle, -0.032, 0.007) * (1 - smooth(settle, 0.007, 0.05));
      const day = smooth(
        y,
        origin.seam - 45 * origin.unit,
        origin.seam + 38 * origin.unit,
      );
      const cruising = 10 * origin.unit;
      const leaving = origin.radius * (1 + 0.115 * charge);
      const transit = leaving + (cruising - leaving) * smooth(age, 0.026, 0.12);
      const radius = warm
        ? transit * (1 - smooth(p, 0.58, 0.713))
        : (transit +
            (rx - transit) * smooth(settle, i === 1 ? -0.085 : -0.107, 0.006)) *
          (1 + 0.026 * pulse);
      group.style.opacity = age > 0 ? "1" : "0";
      group.setAttribute(
        "transform",
        `translate(${x} ${y}) scale(${radius / rx}) translate(${-cx} ${-cy})`,
      );
      glow.style.opacity = String(
        0.58 + 0.25 * day + 0.4 * charge + 0.22 * pulse,
      );
      edge.style.opacity = String(day * 0.91);
      spark.style.opacity = String(0.45 + 0.48 * charge + 0.5 * pulse);
      trails[i](origin, t, p);
      if (warm) {
        light.setAttribute("transform", `translate(${x} ${y})`);
        light.style.opacity = String(
          smooth(p, 0.58, 0.675) * (1 - smooth(p, 0.884, 0.944)),
        );
      } else {
        const metalStart = 0.835 + [0.035, 0.013, 0.025, 0][i];
        const { metal, shell } = disks[i];
        metal.style.opacity = String(smooth(p, metalStart, metalStart + 0.038));
        shell.style.opacity = String(
          1 - smooth(p, metalStart + 0.008, metalStart + 0.078),
        );
      }
    });
  }

  function render(p: number, origens: Origin[]) {
    const mobile = origens[0].mobile;
    if (wasMobile !== mobile) {
      wasMobile = mobile;
      fifth.style.display = mobile ? "" : "none";
      glassDetails.forEach(({ glow, spark }) => {
        glow.style.display = spark.style.display = mobile ? "" : "none";
      });
      arcs.forEach(({ key }, i) => {
        if (mobile) grupos[i].setAttribute("mask", "url(#" + key + ")");
        else grupos[i].removeAttribute("mask");
      });
    }
    if (mobile) return mobileFrame(p, origens);
    formas.forEach(([, , x, y, r, start], i) => {
      const t = smooth(p, start, start + 0.39);
      grupos[i].style.opacity = String(t);
      grupos[i].setAttribute(
        "transform",
        `translate(${x * (1 - t)} ${y * (1 - t)}) rotate(${r * (1 - t)} 627 627)`,
      );
    });
    origens.forEach((origin, i) => {
      const t = smooth(p, departure[i], landing[i]);
      const { x, y } = origin.route.at(t);
      trails[i](origin, t, p);
      if (i === 4) {
        light.setAttribute("transform", `translate(${x} ${y})`);
        light.style.opacity = String(
          smooth(t, 0.78, 0.93) * (1 - smooth(p, 0.885, 0.95)),
        );
        return;
      }
      const [cx, cy, rx] = pontos[i];
      const { metal, shell } = disks[i];
      const small = Math.min(origin.radius, 14 * origin.unit);
      const radius =
        origin.radius +
        (small - origin.radius) * smooth(t, 0, 0.11) +
        (rx - small) * smooth(t, 0.54, 0.973);
      grupos[i + 5].style.opacity = t > 0 ? "1" : "0";
      grupos[i + 5].setAttribute(
        "transform",
        `translate(${x} ${y}) scale(${radius / rx}) translate(${-cx} ${-cy})`,
      );
      metal.style.opacity = String(smooth(t, 0.92, 0.967));
      shell.style.opacity = String(1 - smooth(t, 0.967, 1));
    });
  }
  return {
    render,
    pontos,
    svg,
    grupos,
    image,
    departure,
    destroy: () => svg.remove(),
  };
}
