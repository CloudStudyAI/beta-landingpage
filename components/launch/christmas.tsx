import type { CSSProperties } from "react";

import { PROMO } from "../../lib/launch-pricing";

// Peças do tema de Natal usadas no site inteiro enquanto a promoção roda. Tudo é enfeite:
// fica fora da leitura de tela e some (ou para) com movimento reduzido (app/globals.css).

export const CHRISTMAS_ON = PROMO !== null;

const BULB_COLORS = ["#ff5a5f", "#ffd166", "#5ee6a8", "#8be0ff", "#ff9f6e"] as const;

function bulbs(count: number, waves: number) {
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    // O fio faz barrigas; a lâmpada fica pendurada nele.
    return { x: 1 + t * 98, y: 8 + Math.abs(Math.sin(t * Math.PI * waves)) * 20, color: BULB_COLORS[index % BULB_COLORS.length], delay: (index % 5) * 0.35 };
  });
}

/** Cordão de luzes atravessando o topo do bloco onde for colocado (o pai precisa ser `relative`). */
export function LightString({ count = 21, waves = 4, className = "h-14 sm:h-20" }: { count?: number; waves?: number; className?: string }) {
  if (!CHRISTMAS_ON) return null;
  const items = bulbs(count, waves);
  const wire = items.map((bulb, index) => `${index === 0 ? "M" : "L"}${bulb.x} ${bulb.y}`).join(" ");
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 ${className}`}>
      <svg viewBox="0 0 100 34" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d={wire} fill="none" stroke="#3b4f80" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </svg>
      {items.map((bulb, index) => (
        <span
          key={index}
          className="natal-bulb absolute h-2.5 w-2 -translate-x-1/2 rounded-b-full rounded-t-[40%] sm:h-3.5 sm:w-2.5"
          style={{ left: `${bulb.x}%`, top: `${(bulb.y / 34) * 100}%`, backgroundColor: bulb.color, boxShadow: `0 0 12px 3px ${bulb.color}99`, animationDelay: `${bulb.delay}s` }}
        />
      ))}
    </div>
  );
}

/** Neve caindo dentro do bloco onde for colocada (o pai precisa ser `relative` e cortar o excesso). */
export function Snowfall({ count = 26, tone = "#ffffff" }: { count?: number; tone?: string }) {
  if (!CHRISTMAS_ON) return null;
  // Posições fixas: o servidor e o navegador desenham a mesma neve.
  const flakes = Array.from({ length: count }, (_, index) => ({
    left: (index * 37 + 11) % 100,
    size: 3 + (index % 4) * 1.5,
    duration: 9 + (index % 6) * 2.2,
    delay: -((index * 1.7) % 12),
    drift: (index % 2 ? 1 : -1) * (10 + (index % 5) * 6),
    opacity: 0.35 + (index % 4) * 0.15,
  }));
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {flakes.map((flake, index) => (
        <span
          key={index}
          className="natal-flake"
          style={{ left: `${flake.left}%`, width: flake.size, height: flake.size, opacity: flake.opacity, backgroundColor: tone, animationDuration: `${flake.duration}s`, animationDelay: `${flake.delay}s`, "--natal-drift": `${flake.drift}px` } as CSSProperties}
        />
      ))}
    </div>
  );
}

/** Gorro de Papai Noel desenhado, para pousar em cima de um ícone. */
export function SantaHat({ className = "" }: { className?: string }) {
  if (!CHRISTMAS_ON) return null;
  return (
    <svg aria-hidden="true" viewBox="0 0 64 48" className={className}>
      <path d="M8 38C10 20 24 6 40 6c9 0 15 7 18 16-6-4-12-4-16 0 5 4 8 10 8 16z" fill="#e5383b" />
      <path d="M8 38C10 20 24 6 40 6c-12 4-20 16-22 32z" fill="#ff5a5f" />
      <rect x="4" y="34" width="50" height="11" rx="5.5" fill="#ffffff" />
      <circle cx="58" cy="23" r="5.5" fill="#ffffff" />
    </svg>
  );
}

/** Neve acumulada: borda branca ondulada para o pé de um bloco escuro. */
export function SnowDrift({ className = "", fill = "#ffffff" }: { className?: string; fill?: string }) {
  if (!CHRISTMAS_ON) return null;
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 60" preserveAspectRatio="none" className={`pointer-events-none absolute inset-x-0 bottom-0 h-8 w-full sm:h-12 ${className}`}>
      <path d="M0 60V34c60-18 120-18 180 0s120 18 200-4 150-18 230 2 140 20 220 0 150-22 230-2 130 22 200 4 120-18 180 0v26z" fill={fill} />
    </svg>
  );
}

// ---- Nimbo de Papai Noel -------------------------------------------------------------
// A arte do Nimbo é quadrada (960x960). O gorro e o cachecol são desenhados por cima, nas
// mesmas coordenadas da imagem, então acompanham qualquer tamanho em que ela for exibida.
// Cada pose tem a sua âncora: onde fica o topo da cabeça, a inclinação e o pescoço.
type NimboPose = { hat: { x: number; y: number; scale: number; tilt: number }; scarf: { x: number; y: number; width: number; tilt: number } };

export const NIMBO_POSES = {
  hero: { hat: { x: 468, y: 150, scale: 1, tilt: -4 }, scarf: { x: 470, y: 418, width: 300, tilt: -3 } },
  celebration: { hat: { x: 548, y: 168, scale: 1.02, tilt: 7 }, scarf: { x: 548, y: 446, width: 300, tilt: 6 } },
} as const satisfies Record<string, NimboPose>;

export function NimboChristmasOutfit({ pose, id }: { pose: keyof typeof NIMBO_POSES; id: string }) {
  if (!CHRISTMAS_ON) return null;
  const { hat, scarf } = NIMBO_POSES[pose];
  return (
    <svg aria-hidden="true" viewBox="0 0 960 960" className="pointer-events-none absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={`${id}-red`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff6b6f" />
          <stop offset="0.55" stopColor="#e5383b" />
          <stop offset="1" stopColor="#a4161a" />
        </linearGradient>
        <linearGradient id={`${id}-fur`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6e4f7" />
        </linearGradient>
        <radialGradient id={`${id}-pom`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9d9ef" />
        </radialGradient>
      </defs>

      {/* Cachecol: uma volta no pescoço e a ponta caindo. */}
      <g transform={`translate(${scarf.x} ${scarf.y}) rotate(${scarf.tilt})`}>
        <path d={`M${-scarf.width / 2} -6 Q0 34 ${scarf.width / 2} -6 L${scarf.width / 2 - 6} 34 Q0 76 ${-scarf.width / 2 + 6} 34Z`} fill={`url(#${id}-red)`} />
        <path d={`M${-scarf.width / 2 + 4} 8 Q0 48 ${scarf.width / 2 - 4} 8`} fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="7" strokeDasharray="16 18" />
        <path d={`M${-scarf.width * 0.2} 44 l-16 108 q26 14 56 2 l6 -104z`} fill={`url(#${id}-red)`} />
        <path d={`M${-scarf.width * 0.2 - 14} 136 l56 4`} stroke="#ffffff" strokeOpacity="0.6" strokeWidth="8" />
      </g>

      {/* Gorro: aba de pelo, corpo vermelho dobrado para o lado e pompom. */}
      <g transform={`translate(${hat.x} ${hat.y}) rotate(${hat.tilt}) scale(${hat.scale})`}>
        <path d="M-182 8 C-150 -150 -20 -218 96 -196 C196 -178 262 -96 286 14 C236 -22 190 -24 150 6 C120 -36 60 -62 -182 8Z" fill={`url(#${id}-red)`} />
        <path d="M-150 -40 C-96 -150 0 -192 96 -196 C10 -160 -60 -100 -96 -22Z" fill="#ffffff" fillOpacity="0.18" />
        <rect x="-214" y="-22" width="412" height="74" rx="37" fill={`url(#${id}-fur)`} />
        <path d="M-196 20 q22 22 46 0 q24 22 48 0 q24 22 48 0 q24 22 48 0 q24 22 48 0 q24 22 48 0 q24 22 48 0" fill="none" stroke="#b9cde8" strokeOpacity="0.55" strokeWidth="5" />
        <circle cx="290" cy="30" r="42" fill={`url(#${id}-pom)`} />
      </g>
    </svg>
  );
}

// ---- Cena de Natal -------------------------------------------------------------------
// Noite com lua, morros de neve, pinheiros enfeitados e presentes. Fica no pé do bloco e
// corta pelas laterais em tela estreita (preserveAspectRatio slice).
function Pine({ x, y, scale = 1, lights = true }: { x: number; y: number; scale?: number; lights?: boolean }) {
  const bulbs = [
    [-22, -52, "#ffd166"], [16, -70, "#ff5a5f"], [-8, -98, "#8be0ff"], [26, -30, "#5ee6a8"], [-34, -18, "#ff9f6e"], [4, -128, "#ffd166"],
  ] as const;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-7" y="-6" width="14" height="22" rx="3" fill="#3b2a20" />
      <path d="M0 -176 L44 -112 H22 L58 -62 H30 L72 -4 H-72 L-30 -62 H-58 L-22 -112 H-44Z" fill="#0f4d3a" />
      <path d="M0 -176 L44 -112 H22 L58 -62 H30 L72 -4 H0Z" fill="#0b3d2e" />
      <path d="M0 -176 L20 -146 Q0 -138 -20 -146Z M-44 -112 Q-22 -98 0 -110 Q22 -98 44 -112 L22 -112 Q0 -104 -22 -112Z M-58 -62 Q-28 -46 0 -58 Q28 -46 58 -62 L30 -62 Q0 -52 -30 -62Z" fill="#ffffff" fillOpacity="0.92" />
      {lights ? bulbs.map(([bx, by, color], index) => <circle key={index} className="natal-bulb" cx={bx} cy={by} r="5" fill={color} style={{ filter: `drop-shadow(0 0 6px ${color})`, animationDelay: `${index * 0.4}s` }} />) : null}
      {lights ? <path d="M0 -190 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z" fill="#ffd166" style={{ filter: "drop-shadow(0 0 8px #ffd166)" }} /> : null}
    </g>
  );
}

function GiftBox({ x, y, size, color, ribbon }: { x: number; y: number; size: number; color: string; ribbon: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-size / 2} y={-size * 0.78} width={size} height={size * 0.78} rx="5" fill={color} />
      <rect x={-size / 2 - 4} y={-size * 0.98} width={size + 8} height={size * 0.24} rx="5" fill={color} />
      <rect x={-size / 2 - 4} y={-size * 0.98} width={size + 8} height={size * 0.24} rx="5" fill="#000000" fillOpacity="0.14" />
      <rect x={-size * 0.09} y={-size * 0.98} width={size * 0.18} height={size * 0.98} fill={ribbon} />
      <path d={`M0 ${-size * 0.98} q${-size * 0.34} ${-size * 0.34} ${-size * 0.3} ${-size * 0.04} q${size * 0.06} ${size * 0.1} ${size * 0.3} ${size * 0.04} q${size * 0.34} ${-size * 0.34} ${size * 0.3} ${-size * 0.04} q${-size * 0.06} ${size * 0.1} ${-size * 0.3} ${size * 0.04}z`} fill={ribbon} />
    </g>
  );
}

export function ChristmasScene({ className = "" }: { className?: string }) {
  if (!CHRISTMAS_ON) return null;
  const stars = Array.from({ length: 28 }, (_, index) => ({ x: (index * 173 + 40) % 1440, y: 14 + ((index * 61) % 150), r: 1 + (index % 3) * 0.6 }));
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" className={`pointer-events-none absolute inset-x-0 bottom-0 w-full ${className}`}>
      <defs>
        <radialGradient id="natal-moon" cx="0.4" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfe2ff" />
        </radialGradient>
        <linearGradient id="natal-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfe0f7" />
        </linearGradient>
      </defs>

      {stars.map((star, index) => <circle key={index} className={index % 4 === 0 ? "natal-bulb" : undefined} cx={star.x} cy={star.y} r={star.r} fill="#ffffff" fillOpacity="0.8" />)}
      <circle cx="1180" cy="92" r="92" fill="#8bb8ff" fillOpacity="0.14" />
      <circle cx="1180" cy="92" r="52" fill="url(#natal-moon)" />
      <circle cx="1162" cy="78" r="9" fill="#b9d2f5" fillOpacity="0.7" />
      <circle cx="1196" cy="108" r="6" fill="#b9d2f5" fillOpacity="0.7" />

      <path d="M0 300 C180 220 320 232 480 276 S780 330 960 262 S1300 214 1440 268 V420 H0Z" fill="#12295c" />
      <Pine x={210} y={290} scale={0.62} lights={false} />
      <Pine x={292} y={298} scale={0.5} lights={false} />
      <Pine x={1010} y={282} scale={0.56} lights={false} />
      <Pine x={1300} y={270} scale={0.66} lights={false} />

      <path d="M0 348 C200 286 380 300 560 336 S900 378 1080 318 S1340 292 1440 322 V420 H0Z" fill="#1d3f86" />
      <Pine x={120} y={352} scale={1.08} />
      <Pine x={420} y={346} scale={0.78} />
      <Pine x={1356} y={340} scale={0.92} />

      <path d="M0 388 C220 344 420 352 640 378 S980 404 1160 366 S1360 350 1440 364 V420 H0Z" fill="url(#natal-snow)" />
      <GiftBox x={236} y={392} size={46} color="#e5383b" ribbon="#ffd166" />
      <GiftBox x={286} y={398} size={34} color="#1479ff" ribbon="#ffffff" />
      <GiftBox x={204} y={400} size={28} color="#0f9d6c" ribbon="#ff5a5f" />
    </svg>
  );
}
