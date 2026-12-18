export default function Chip() {
  const r = (i: number) => Math.abs(Math.sin(i * 423.78) * 973) % 1;
  return (
    <svg className="chip" viewBox="0 0 900 660" aria-hidden>
      <defs>
        <linearGradient id="edge">
          <stop stopColor="#002978" />
          <stop offset=".48" stopColor="#086eff" />
          <stop offset=".51" stopColor="#65ffff" />
          <stop offset=".55" stopColor="#007aff" />
          <stop offset="1" stopColor="#001c63" />
        </linearGradient>
        <linearGradient id="top" x2="1" y2="1">
          <stop stopColor="#1173ee" />
          <stop offset=".36" stopColor="#092867" />
          <stop offset=".7" stopColor="#021439" />
          <stop offset="1" stopColor="#077bfe" />
        </linearGradient>
        <filter id="light">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <path
          id="plate"
          d="M238 284L430 182Q450 172 470 182L662 284Q690 300 662 316L470 418Q450 428 430 418L238 316Q210 300 238 284Z"
        />
      </defs>
      {Array.from({ length: 96 }, (_, i) => {
        const x = (Math.floor(i / 4) - 12) * 17,
          y = 90 + r(i) * 330;
        return (
          <g
            key={i}
            transform={`translate(450 388) scale(${i % 2 ? 1 : -1} ${i % 4 < 2 ? 0.54 : -0.54}) rotate(45)`}
          >
            <path
              d={`M${x} 120v${y}l${x > 0 ? 54 : -54} 54v280`}
              fill="none"
              stroke="#147aff"
              opacity={r(i) * 0.7}
            />
            <circle
              cx={x}
              cy={y + 120}
              r={r(i) * 4}
              fill="#49eeff"
              className="pulse"
              style={{ animationDelay: -i * 0.39 + "s" }}
            />
          </g>
        );
      })}
      {Array.from({ length: 170 }, (_, i) => (
        <circle
          key={i}
          cx={r(i) * 900}
          cy={r(i + 300) * 650}
          r={r(i + 9) * 2.1}
          fill="#51cdff"
          opacity={r(i)}
        />
      ))}
      {[116, 59, 0].map((v, i) => (
        <g key={v} transform={`translate(0 ${v - 45})`}>
          <use
            href="#plate"
            y="34"
            stroke="#00ccff"
            strokeWidth="13"
            filter="url(#light)"
          />
          {Array.from({ length: 32 }, (_, j) => (
            <use
              key={j}
              href="#plate"
              y={32 - j}
              fill="url(#edge)"
              stroke={j === 0 || j === 26 ? "#6ffaff" : "#001844"}
              strokeOpacity={j === 0 || j === 26 ? 1 : 0.23}
            />
          ))}
          <use
            href="#plate"
            fill="url(#top)"
            stroke="#75faff"
            strokeWidth="3"
          />
          <use
            href="#plate"
            transform="translate(36 24) scale(.92)"
            fill="none"
            stroke="#229bff"
          />
          {i === 2 && (
            <g transform="translate(450 300) scale(1 .62) rotate(27)">
              <image
                href="/tb.svg"
                x="-123"
                y="-88"
                width="246"
                height="176"
                filter="url(#light)"
              />
              <image
                href="/tb.svg"
                x="-123"
                y="-96"
                width="246"
                height="176"
                style={{ filter: "brightness(2)" }}
              />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
