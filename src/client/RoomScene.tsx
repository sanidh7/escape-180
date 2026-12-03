type RoomProps = {
  won: boolean;
  clock: number;
  stars: number;
  onInspect: (name: string) => void;
};

export function RoomScene({ won, onInspect, clock, stars }: RoomProps) {
  const hotspots = [
    { name: 'Clock', left: '27.5%', top: '31%' },
    { name: 'Book', left: '27.5%', top: '66%' },
    { name: 'Painting', left: '75%', top: '38%' },
  ];

  return (
    <div className="room-frame relative w-full aspect-video overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950">
      <svg
        viewBox="0 0 640 360"
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="A shadowy escape room with an exit door, clock, book and star painting"
      >
        <defs>
          <pattern id="room-wall-texture"
            width="47" height="39"
            patternUnits="userSpaceOnUse">
            <path d="M3 4 L8 15 L5 23 M31 12 L26 19"
              stroke="#ceb08a" strokeOpacity=".07"
              fill="none" strokeWidth=".7" />
            <circle cx="15" cy="9" r="1"
              fill="#000" opacity=".18" />
            <circle cx="36" cy="30" r="1.6"
              fill="#000" opacity=".13" />
          </pattern>

          <pattern id="room-wood-texture"
            width="13" height="70"
            patternUnits="userSpaceOnUse">
            <path d="M3 0 Q8 18 3 35 T3 70"
              stroke="#d5ad78" strokeOpacity=".12"
              fill="none" />
            <path d="M10 0 Q5 20 10 45 T10 70"
              stroke="#120c08" strokeOpacity=".22"
              fill="none" />
          </pattern>

          <radialGradient id="room-ceiling-glow">
            <stop stopColor="#ffdb93" stopOpacity=".28" />
            <stop offset="1" stopColor="#ffdb93"
              stopOpacity="0" />
          </radialGradient>

          <linearGradient id="room-wall" x1="0" y1="0" x2="0.15" y2="1">
            <stop stopColor="#514031" />
            <stop offset="0.52" stopColor="#30241c" />
            <stop offset="1" stopColor="#1c1714" />
          </linearGradient>
          <linearGradient id="room-left-wall" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#171513" />
            <stop offset="1" stopColor="#30271f" />
          </linearGradient>
          <linearGradient id="room-right-wall" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#29221c" />
            <stop offset="1" stopColor="#11100f" />
          </linearGradient>
          <linearGradient id="room-floor" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#463326" />
            <stop offset="1" stopColor="#17120f" />
          </linearGradient>
          <linearGradient id="room-door" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#26190f" />
            <stop offset="0.45" stopColor="#63472e" />
            <stop offset="1" stopColor="#352317" />
          </linearGradient>
          <linearGradient id="room-exit-light" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#ffd88c" stopOpacity="0.1" />
            <stop offset="0.5" stopColor="#d8a84d" stopOpacity="0.8" />
            <stop offset="1" stopColor="#fff0c2" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="room-canvas" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#30384b" />
            <stop offset="1" stopColor="#111723" />
          </linearGradient>
          <radialGradient id="room-lamplight" cx="50%" cy="0%" r="100%">
            <stop stopColor="#e5b86a" stopOpacity="0.24" />
            <stop offset="1" stopColor="#e5b86a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="room-vignette" cx="50%" cy="43%" r="70%">
            <stop offset="0.42" stopColor="#050404" stopOpacity="0" />
            <stop offset="1" stopColor="#050404" stopOpacity="0.66" />
          </radialGradient>
          <filter id="room-soft-shadow" x="-30%" y="-30%" width="160%" height="170%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="7" />
            <feOffset dy="5" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.42" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width="640" height="360" fill="#100e0c" />
        <path d="M0 0 H640 L530 38 H110 Z" fill="#171310" />
        <path d="M110 38 H530 V280 H110 Z" fill="url(#room-wall)" />
        <path d="M0 0 L110 38 V280 L0 360 Z" fill="url(#room-left-wall)" />
        <path d="M640 0 L530 38 V280 L640 360 Z" fill="url(#room-right-wall)" />
        <path d="M110 280 H530 L640 360 H0 Z" fill="url(#room-floor)" />
        <rect x="110" y="38" width="420" height="242"
          fill="url(#room-wall-texture)" />

        <path d="M0 0 L110 38 V280 L0 360 Z"
          fill="url(#room-wall-texture)" />

        <path d="M640 0 L530 38 V280 L640 360 Z"
          fill="url(#room-wall-texture)" />

        <ellipse cx="320" cy="40" rx="160" ry="115"
          fill="url(#room-ceiling-glow)" />

        <path d="M110 251 H530" stroke="#89704f" strokeOpacity="0.28" strokeWidth="7" />
        <path d="M110 255 H530" stroke="#100e0c" strokeOpacity="0.65" strokeWidth="2" />

        <ellipse cx="318" cy="71" rx="230" ry="110" fill="url(#room-lamplight)" />
        <path d="M105 70 V249 M535 70 V249" stroke="#91785a" strokeOpacity="0.12" strokeWidth="2" />
        <path d="M119 83 V239 M521 83 V239" stroke="#c9a06a" strokeOpacity="0.1" />

        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={`floor-line-${i}`}
            d={`M${i * 96 - 24} 360 L${140 + i * 52} 280`}
            stroke="#9b7550"
            strokeOpacity="0.18"
          />
        ))}
        <path d="M0 326 Q320 292 640 326" fill="none" stroke="#a7845e" strokeOpacity="0.13" />
        <path d="M0 345 Q320 315 640 345" fill="none" stroke="#a7845e" strokeOpacity="0.1" />

        <path d="M237 290 L405 290 L451 360 L188 360 Z" fill="#120e0c" fillOpacity="0.35" />
        <path d="M248 292 L393 292 L428 345 L214 345 Z" fill="#493423" fillOpacity="0.2" />

        <rect x="253" y="71" width="134" height="218" fill="#100c09" stroke="#8b6c48" strokeWidth="5" filter="url(#room-soft-shadow)" />
        <rect x="263" y="81" width="114" height="198" fill="#090807" />
        <rect x="271" y="88" width="98" height="187" fill="url(#room-exit-light)" opacity={won ? 1 : 0.2} />
        <g className={won ? 'room-door room-door--open' : 'room-door'}>
          <rect x="263" y="81" width="114" height="198" fill="url(#room-door)" stroke="#8c6745" strokeWidth="2" />
          <rect x="263" y="81" width="114" height="198"
            fill="url(#room-wood-texture)" />
          <rect x="275" y="96" width="90" height="71" rx="2" fill="none" stroke="#261a12" strokeWidth="5" />
          <rect x="275" y="181" width="90" height="82" rx="2" fill="none" stroke="#261a12" strokeWidth="5" />
          <path d="M282 102 H358 M282 187 H358" stroke="#bd9461" strokeOpacity="0.23" />
          <circle cx="353" cy="181" r="5" fill="#e2bd70" />
          <circle cx="352" cy="181" r="2" fill="#fff0bb" />
        </g>
        <rect x="281" y="49" width="78" height="18" rx="3" fill={won ? '#166534' : '#7f1d1d'} />
        <text x="320" y="62" textAnchor="middle" fill="#fff4df" fontSize="9" fontWeight="700" letterSpacing="2">
          {won ? 'UNLOCKED' : 'EXIT'}
        </text>

        <g filter="url(#room-soft-shadow)">
          <circle cx="176" cy="119" r="32" fill="#211a15" stroke="#a5865a" strokeWidth="4" />
          <circle cx="176" cy="119" r="25" fill="#cabb9b" />
          {Array.from({ length: 12 }, (_, i) => {
            const angle = i * Math.PI / 6;
            const innerRadius = i % 3 === 0 ? 18 : 20;
            const outerRadius = 22;
            return (
              <line
                key={`clock-mark-${i}`}
                x1={176 + innerRadius * Math.sin(angle)}
                y1={119 - innerRadius * Math.cos(angle)}
                x2={176 + outerRadius * Math.sin(angle)}
                y2={119 - outerRadius * Math.cos(angle)}
                stroke="#564838"
                strokeWidth={i % 3 === 0 ? 1.7 : 1}
              />
            );
          })}
          <line
            x1="176"
            y1="119"
            x2={176 + 14 * Math.sin(clock * Math.PI / 6)}
            y2={119 - 14 * Math.cos(clock * Math.PI / 6)}
            stroke="#211d19"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line x1="176" y1="119" x2="176" y2="100" stroke="#211d19" strokeWidth="2" strokeLinecap="round" />
          {[12, 3, 6, 9].map((hour) => (
            <text
              key={hour}
              x={176 + 17 * Math.sin(hour * Math.PI / 6)}
              y={119 - 17 * Math.cos(hour * Math.PI / 6) + 2}
              fill="#211d19"
              textAnchor="middle"
              fontSize="5.5"
              fontWeight="bold"
            >
              {hour}
            </text>
          ))}

          <circle cx="176" cy="119" r="2.5" fill="#9e3e2f" />
        </g>

        <g filter="url(#room-soft-shadow)">
          <rect x="111" y="228" width="126" height="13" rx="2" fill="#8a613d" />
          <path d="M119 241 H229 L222 317 H126 Z" fill="#4b3321" stroke="#77553a" strokeWidth="2" />
          <rect x="132" y="250" width="84" height="24" rx="2" fill="#2b2018" stroke="#866343" strokeWidth="2" />
          <rect x="132" y="281" width="84" height="24" rx="2" fill="#302219" stroke="#76563a" strokeWidth="2" />
          <circle cx="174" cy="262" r="2.5" fill="#d0ad67" />
          <circle cx="174" cy="293" r="2.5" fill="#d0ad67" />
          <path d="M152 215 H202 L198 228 H156 Z" fill="#6b2524" />
          <path d="M157 220 H197" stroke="#d2c2aa" strokeWidth="4" />
        </g>

        <g filter="url(#room-soft-shadow)">
          <rect x="438" y="76" width="84" height="111" rx="2" fill="#17120e" stroke="#a17d4c" strokeWidth="6" />
          <rect x="447" y="85" width="66" height="93" fill="url(#room-canvas)" />
          <path d="M447 155 Q480 127 513 150 V178 H447 Z" fill="#171c28" fillOpacity="0.8" />
          {Array.from({ length: stars }, (_, i) => (
            <g key={`star-${i}`}>
              <circle
                cx={459 + (i % 3) * 20}
                cy={99 + Math.floor(i / 3) * 17}
                r={i % 2 === 0 ? 2.8 : 2}
                fill="#f1e3b9"
              />
              <circle
                cx={459 + (i % 3) * 20}
                cy={99 + Math.floor(i / 3) * 17}
                r="5"
                fill="#f1e3b9"
                fillOpacity="0.14"
              />
            </g>
          ))}
          <path d="M481 89 V174" stroke="#c4a26c" strokeOpacity="0.18" />
        </g>

        <path d="M404 158 Q419 148 429 158 L424 174 H409 Z" fill="#9a7344" />
        <path d="M409 166 H424 L419 183 H414 Z" fill="#d6ac67" fillOpacity="0.46" />
        <path d="M411 163 L402 202 M422 163 L439 202" stroke="#dfbd80" strokeOpacity="0.13" strokeWidth="9" />

        <g className="room-dust" pointerEvents="none">
          {Array.from({ length: 24 }, (_, i) => (
            <circle
              key={i}
              cx={70 + (i * 137 % 500)}
              cy={35 + (i * 73 % 260)}
              r={0.5 + (i % 3) * 0.4}
              fill="#ffe4b5"
              opacity={0.08 + (i % 4) * 0.035}
            />
          ))}
        </g>

        <rect width="640" height="360" fill="url(#room-vignette)" />
        {won && (
          <text x="320" y="329" textAnchor="middle" fill="#f5d68e" fontSize="10" letterSpacing="4" opacity="0.9">
            THE WAY IS OPEN
          </text>
        )}
      </svg>

      {!won && hotspots.map((object) => (
        <button
          key={object.name}
          onClick={() => onInspect(object.name)}
          style={{ left: object.left, top: object.top }}
          className="room-hotspot absolute -translate-x-1/2 -translate-y-1/2"
          aria-label={`Inspect ${object.name}`}
        >
          <span className="room-hotspot__ring" aria-hidden="true" />
          <span className="room-hotspot__label" aria-hidden="true">{object.name}</span>
        </button>
      ))}
    </div>
  );
}
