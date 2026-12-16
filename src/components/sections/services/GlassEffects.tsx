import styles from "./services.module.css";

// As coordenadas correspondem à imagem quadrada de 320px, incluindo o canal alfa.
export default function GlassEffects({ file }: { file: string }) {
  if (file === "sistemas") {
    return (
      <div className={styles.effects} data-plates="">
        <div className={styles.base} data-base="" />
        <div className={styles.middle} data-middle="" />
        <div className={styles.lid} data-lid="" />
      </div>
    );
  }
  return (
    <div className={styles.effects}>
      <svg viewBox="0 0 320 320" fill="none">
        <defs>
          <radialGradient id={`light-${file}`}>
            <stop stopColor="white" />
            <stop offset=".46" stopColor="#91ffe7" stopOpacity=".74" />
            <stop offset="1" stopColor="var(--brand-primary)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g fill={`url(#light-${file})`}>
          {file === "sites" &&
            [83, 105, 126].map((x, i) => (
              <circle key={x} data-dot="" cx={x} cy={90 + i * 2} r="18" />
            ))}
          {file === "ecommerce" && (
            <ellipse data-inside="" cx="160" cy="203" rx="94" ry="82" />
          )}
          {file === "automacao-ia" && (
            <>
              <defs>
                <radialGradient id="flow-peach">
                  <stop stopColor="#fff7de" />
                  <stop offset=".58" stopColor="var(--brand-peach)" />
                  <stop
                    offset="1"
                    stopColor="var(--brand-peach)"
                    stopOpacity=".35"
                  />
                </radialGradient>
              </defs>
              <rect
                data-source=""
                x="110"
                y="37"
                width="98"
                height="90"
                rx="23"
              />
              <g fill="none" strokeLinecap="round">
                {[
                  "M159 120V166",
                  "M159 166H79Q58 166 58 188V217",
                  "M159 166V217",
                  "M159 166H238Q259 166 259 188V217",
                ].map((d, i) => (
                  <g key={d} data-wire="">
                    <path
                      d={d}
                      stroke={
                        i === 3 ? "var(--brand-peach)" : "var(--brand-primary)"
                      }
                      strokeWidth="12"
                      strokeOpacity=".98"
                    />
                    <path d={d} stroke="white" strokeWidth="5.5" />
                  </g>
                ))}
              </g>
              {[60, 159, 259].map((x, i) => (
                <rect
                  key={x}
                  data-block=""
                  x={x - 39}
                  y="209"
                  width="78"
                  height="74"
                  rx="17"
                  fill={i === 2 ? "url(#flow-peach)" : undefined}
                />
              ))}
            </>
          )}
        </g>
      </svg>
      <div className={styles.sheen} data-sheen="" />
    </div>
  );
}
