import { symbol } from "@/lib/brand";

// O mesmo desenho produz a assinatura em negativo e os traços da formação.
export default function BrandSymbol({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      viewBox="44 67.5 360 360"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      overflow="visible"
    >
      <g strokeWidth={symbol.stroke} data-links="">
        {[symbol.stem, ...symbol.branches].map((path) => (
          <path d={path} pathLength={1} key={path} />
        ))}
      </g>
      <g strokeWidth={symbol.arcStroke} data-arcs="">
        {symbol.arcs.map((path) => (
          <path d={path} pathLength={1} key={path} />
        ))}
      </g>
      <g fill="currentColor" stroke="none">
        {symbol.nodes.map(([x, y]) => (
          <circle key={y + "-" + x} cx={x} cy={y} r={symbol.radius} />
        ))}
      </g>
    </svg>
  );
}
