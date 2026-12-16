import { symbol } from "@/lib/brand";
import styles from "./hero.module.css";

const tracks = [symbol.stem, ...symbol.branches, ...symbol.arcs];
const delays = [0.87, 1.35, 1.57, 2, 2.3];
const {
  center: [cx, cy],
  radius,
  nodes,
} = symbol;
// A câmera ortográfica do pré-render cobre 720 unidades do SVG.
const frame = { x: cx - 360, y: cy - 360, width: 720, height: 720 };

export default function Formation({
  texture,
  onFinish,
}: {
  texture: string;
  onFinish: () => void;
}) {
  return (
    <svg
      className={styles.formation}
      viewBox="44 67.5 360 360"
      overflow="visible"
      fill="none"
      strokeLinecap="round"
    >
      <defs>
        <image id="kd-glass" href={texture || undefined} {...frame} />
        <clipPath id="kd-orb">
          <circle r={radius + 0.5} />
        </clipPath>
        <radialGradient id="kd-seed" cx=".42" cy=".38">
          <stop stopColor="var(--brand-white)" />
          <stop
            offset=".25"
            stopColor="var(--brand-primary)"
            stopOpacity=".85"
          />
          <stop offset="1" stopColor="var(--brand-primary)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kd-strip">
          <stop stopColor="var(--brand-primary)" stopOpacity="0" />
          <stop
            offset=".43"
            stopColor="var(--brand-primary)"
            stopOpacity=".26"
          />
          <stop offset=".56" stopColor="var(--brand-white)" stopOpacity=".59" />
          <stop offset=".62" stopColor="var(--brand-white)" stopOpacity=".14" />
          <stop offset=".71" stopColor="var(--brand-peach)" stopOpacity=".17" />
          <stop offset="1" stopColor="var(--brand-primary)" stopOpacity="0" />
        </linearGradient>
        <mask id="kd-trace" maskUnits="userSpaceOnUse" {...frame}>
          {tracks.map((path, i) => (
            <path
              key={path}
              d={path}
              pathLength={1}
              className={styles.trace}
              style={{
                animationDelay: `calc(${delays[i]}s * var(--trace-speed, 1))`,
              }}
              stroke="white"
              strokeWidth={(i < 3 ? symbol.stroke : symbol.arcStroke) + 2}
            />
          ))}
          <rect {...frame} fill="white" className={styles.develop} />
        </mask>
        <mask id="kd-surface" maskUnits="userSpaceOnUse" {...frame}>
          {tracks.map((path, i) => (
            <path
              key={path}
              d={path}
              stroke="white"
              strokeWidth={i < 3 ? symbol.stroke : symbol.arcStroke}
            />
          ))}
          {nodes.map(([x, y]) => (
            <circle key={x + "-" + y} cx={x} cy={y} r={radius} fill="white" />
          ))}
        </mask>
      </defs>
      <use href="#kd-glass" mask="url(#kd-trace)" />
      {nodes.map(([x, y], i) => (
        <g key={x + "-" + y} transform={`translate(${x} ${y})`}>
          <g
            className={styles.arrival}
            style={{
              animationDelay: `calc(var(--seed-start, 0s) + ${i} * var(--seed-gap, 0.115s))`,
            }}
          >
            <g clipPath="url(#kd-orb)">
              <use href="#kd-glass" x={-x} y={-y} />
            </g>
            <circle
              r="59"
              fill="url(#kd-seed)"
              className={styles.seed}
              style={{
                animationDelay: `calc(var(--seed-start, 0s) + ${i} * var(--seed-gap, 0.115s))`,
              }}
            />
          </g>
        </g>
      ))}
      {tracks.map((path, i) => (
        <g
          key={path}
          className={styles.beam}
          style={{
            animationDelay: `calc(${delays[i]}s * var(--trace-speed, 1))`,
          }}
        >
          <path
            d={path}
            pathLength={1}
            stroke="var(--brand-primary)"
            strokeWidth="13"
            strokeOpacity=".56"
          />
          <path
            d={path}
            pathLength={1}
            stroke="var(--brand-white)"
            strokeWidth="4"
          />
          <path
            d={path}
            pathLength={1}
            stroke="var(--brand-light)"
            strokeWidth="1.8"
            transform="translate(-3 4)"
          />
        </g>
      ))}
      <g mask="url(#kd-surface)">
        <rect
          onAnimationEnd={onFinish}
          className={styles.sweep}
          x="-140"
          y="0"
          width="116"
          height="460"
          fill="url(#kd-strip)"
        />
      </g>
      <use href="#kd-glass" className={styles.floorLight} />
    </svg>
  );
}
