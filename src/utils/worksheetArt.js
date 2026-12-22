// Rich, multi-layered children's storybook SVG artwork (transparent background for crisp stickers & silhouettes)

function svgUri(inner, viewBox = '0 0 128 128') {
  const s = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}'>${inner}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(s)}`;
}

export const ART_ASSETS = {
  // Heroes
  'bunny-kiko': svgUri(`
    <ellipse cx='46' cy='28' rx='11' ry='24' fill='#fff' stroke='#334155' stroke-width='3.5' transform='rotate(-8 46 28)'/>
    <ellipse cx='46' cy='30' rx='6' ry='16' fill='#fda4af' transform='rotate(-8 46 30)'/>
    <ellipse cx='82' cy='28' rx='11' ry='24' fill='#fff' stroke='#334155' stroke-width='3.5' transform='rotate(8 82 28)'/>
    <ellipse cx='82' cy='30' rx='6' ry='16' fill='#fda4af' transform='rotate(8 82 30)'/>
    <ellipse cx='64' cy='96' rx='26' ry='22' fill='#f8fafc' stroke='#334155' stroke-width='3.5'/>
    <path d='M42 84 Q64 96 86 84 L82 94 Q64 104 46 94 Z' fill='#38bdf8' stroke='#0284c7' stroke-width='2.5'/>
    <circle cx='64' cy='62' r='27' fill='#fff' stroke='#334155' stroke-width='3.5'/>
    <circle cx='53' cy='58' r='4' fill='#1e293b'/><circle cx='54.5' cy='56.5' r='1.4' fill='#fff'/>
    <circle cx='75' cy='58' r='4' fill='#1e293b'/><circle cx='76.5' cy='56.5' r='1.4' fill='#fff'/>
    <ellipse cx='45' cy='66' rx='5' ry='3' fill='#fda4af' opacity='0.8'/>
    <ellipse cx='83' cy='66' rx='5' ry='3' fill='#fda4af' opacity='0.8'/>
    <polygon points='60,65 68,65 64,70' fill='#fb7185'/>
    <path d='M58 72 Q64 78 70 72' fill='none' stroke='#334155' stroke-width='2.8' stroke-linecap='round'/>
    <g transform='translate(84,78) rotate(22)'>
      <path d='M0 6 L14 0 L10 24 Z' fill='#fb923c' stroke='#c2410c' stroke-width='2.5'/>
      <path d='M4 2 Q8 -7 12 1' fill='none' stroke='#22c55e' stroke-width='3' stroke-linecap='round'/>
    </g>
  `),

  'doctor-hero': svgUri(`
    <circle cx='64' cy='46' r='24' fill='#fde68a' stroke='#334155' stroke-width='3.5'/>
    <path d='M38 42 Q40 16 64 16 Q88 16 90 42 Q76 30 64 32 Q52 30 38 42 Z' fill='#b45309' stroke='#334155' stroke-width='3'/>
    <rect x='50' y='12' width='28' height='14' rx='4' fill='#fff' stroke='#334155' stroke-width='2.5'/>
    <path d='M61 19 H67 M64 16 V22' stroke='#ef4444' stroke-width='3' stroke-linecap='round'/>
    <circle cx='55' cy='46' r='3.5' fill='#1e293b'/><circle cx='73' cy='46' r='3.5' fill='#1e293b'/>
    <ellipse cx='48' cy='53' rx='4.5' ry='2.5' fill='#fda4af'/>
    <ellipse cx='80' cy='53' rx='4.5' ry='2.5' fill='#fda4af'/>
    <path d='M57 55 Q64 62 71 55' fill='none' stroke='#334155' stroke-width='2.8' stroke-linecap='round'/>
    <path d='M36 116 L42 74 Q64 68 86 74 L92 116 Z' fill='#fff' stroke='#334155' stroke-width='3.5'/>
    <path d='M50 74 Q64 96 78 74' fill='none' stroke='#0ea5e9' stroke-width='4.5' stroke-linecap='round'/>
    <circle cx='64' cy='96' r='7' fill='#38bdf8' stroke='#0369a1' stroke-width='2.5'/>
  `),

  'maze-explorer': svgUri(`
    <path d='M34 114 L42 76 Q64 70 86 76 L94 114 Z' fill='#3b82f6' stroke='#1d4ed8' stroke-width='3.5'/>
    <rect x='50' y='78' width='28' height='26' rx='6' fill='#fbbf24' stroke='#b45309' stroke-width='2.5'/>
    <circle cx='64' cy='48' r='24' fill='#fed7aa' stroke='#334155' stroke-width='3.5'/>
    <path d='M38 38 Q64 16 90 38 Z' fill='#ef4444' stroke='#b91c1c' stroke-width='3'/>
    <rect x='34' y='34' width='62' height='8' rx='4' fill='#f87171' stroke='#b91c1c' stroke-width='2.5'/>
    <circle cx='55' cy='48' r='3.5' fill='#1e293b'/><circle cx='73' cy='48' r='3.5' fill='#1e293b'/>
    <path d='M57 57 Q64 63 71 57' fill='none' stroke='#334155' stroke-width='2.8' stroke-linecap='round'/>
    <circle cx='98' cy='82' r='12' fill='#e0f2fe' stroke='#475569' stroke-width='4'/>
    <line x1='106' y1='91' x2='116' y2='103' stroke='#78350f' stroke-width='5' stroke-linecap='round'/>
  `),

  // Connect-the-dots reveal characters
  'dots-dino': svgUri(`
    <path d='M26 98 Q14 82 28 70 Q42 84 44 92 Z' fill='#4ade80' stroke='#15803d' stroke-width='3.5'/>
    <ellipse cx='66' cy='84' rx='30' ry='24' fill='#4ade80' stroke='#15803d' stroke-width='3.5'/>
    <ellipse cx='66' cy='90' rx='18' ry='14' fill='#bbf7d0'/>
    <circle cx='76' cy='44' r='24' fill='#4ade80' stroke='#15803d' stroke-width='3.5'/>
    <polygon points='54,26 62,14 68,26' fill='#facc15' stroke='#ca8a04' stroke-width='2.5'/>
    <polygon points='68,20 78,10 82,24' fill='#fb923c' stroke='#c2410c' stroke-width='2.5'/>
    <circle cx='82' cy='40' r='5.5' fill='#fff'/><circle cx='84' cy='40' r='3' fill='#0f172a'/>
    <ellipse cx='74' cy='50' rx='5' ry='3' fill='#fda4af'/>
    <path d='M74 55 Q84 61 92 54' fill='none' stroke='#15803d' stroke-width='3' stroke-linecap='round'/>
    <rect x='46' y='100' width='12' height='16' rx='5' fill='#22c55e' stroke='#15803d' stroke-width='3'/>
    <rect x='74' y='100' width='12' height='16' rx='5' fill='#22c55e' stroke='#15803d' stroke-width='3'/>
  `),

  'dots-rocket': svgUri(`
    <path d='M52 96 L64 120 L76 96 Z' fill='#fb923c' stroke='#ea580c' stroke-width='3'/>
    <path d='M58 96 L64 112 L70 96 Z' fill='#fef08a'/>
    <path d='M42 74 L24 98 L44 92 Z' fill='#ef4444' stroke='#b91c1c' stroke-width='3'/>
    <path d='M86 74 L104 98 L84 92 Z' fill='#ef4444' stroke='#b91c1c' stroke-width='3'/>
    <path d='M64 12 Q92 38 84 94 L44 94 Q36 38 64 12 Z' fill='#f8fafc' stroke='#334155' stroke-width='3.5'/>
    <path d='M64 12 Q78 24 81 40 L47 40 Q50 24 64 12 Z' fill='#ef4444' stroke='#b91c1c' stroke-width='3'/>
    <circle cx='64' cy='60' r='14' fill='#38bdf8' stroke='#0284c7' stroke-width='3.5'/>
    <circle cx='59' cy='55' r='4' fill='#fff' opacity='0.7'/>
  `),

  'dots-whale': svgUri(`
    <path d='M64 26 Q54 12 44 20 M64 26 Q74 12 84 20' fill='none' stroke='#38bdf8' stroke-width='4' stroke-linecap='round'/>
    <path d='M98 76 Q118 58 118 76 Q118 92 98 84 Z' fill='#38bdf8' stroke='#0284c7' stroke-width='3.5'/>
    <ellipse cx='58' cy='74' rx='40' ry='30' fill='#38bdf8' stroke='#0284c7' stroke-width='3.5'/>
    <path d='M24 84 Q58 106 94 84 Q78 102 58 104 Q38 102 24 84 Z' fill='#e0f2fe'/>
    <circle cx='40' cy='68' r='4.5' fill='#0f172a'/><circle cx='41.5' cy='66.5' r='1.5' fill='#fff'/>
    <ellipse cx='48' cy='76' rx='5' ry='3' fill='#fda4af'/>
    <path d='M26 78 Q36 86 46 80' fill='none' stroke='#0284c7' stroke-width='3' stroke-linecap='round'/>
  `),

  'dots-cat': svgUri(`
    <polygon points='34,44 28,16 54,32' fill='#fb923c' stroke='#9a3412' stroke-width='3.5'/>
    <polygon points='94,44 100,16 74,32' fill='#fb923c' stroke='#9a3412' stroke-width='3.5'/>
    <ellipse cx='64' cy='96' rx='26' ry='22' fill='#fdba74' stroke='#9a3412' stroke-width='3.5'/>
    <circle cx='64' cy='58' r='28' fill='#fb923c' stroke='#9a3412' stroke-width='3.5'/>
    <circle cx='52' cy='54' r='4.5' fill='#0f172a'/><circle cx='76' cy='54' r='4.5' fill='#0f172a'/>
    <polygon points='60,62 68,62 64,67' fill='#fb7185'/>
    <path d='M56 70 Q64 76 72 70' fill='none' stroke='#7c2d12' stroke-width='2.8' stroke-linecap='round'/>
    <line x1='24' y1='60' x2='42' y2='62' stroke='#7c2d12' stroke-width='2.5'/>
    <line x1='104' y1='60' x2='86' y2='62' stroke='#7c2d12' stroke-width='2.5'/>
  `),

  // Animals (solid outlines & transparent bg so brightness-0 silhouette works cleanly!)
  'animal-giraffe': svgUri(`
    <rect x='46' y='88' width='9' height='30' rx='4' fill='#fbbf24' stroke='#78350f' stroke-width='3'/>
    <rect x='74' y='88' width='9' height='30' rx='4' fill='#fbbf24' stroke='#78350f' stroke-width='3'/>
    <ellipse cx='64' cy='80' rx='24' ry='18' fill='#fcd34d' stroke='#78350f' stroke-width='3.5'/>
    <rect x='54' y='30' width='16' height='46' rx='7' fill='#fcd34d' stroke='#78350f' stroke-width='3.5'/>
    <circle cx='62' cy='26' r='16' fill='#fcd34d' stroke='#78350f' stroke-width='3.5'/>
    <line x1='55' y1='12' x2='53' y2='4' stroke='#78350f' stroke-width='3.5' stroke-linecap='round'/>
    <line x1='69' y1='12' x2='71' y2='4' stroke='#78350f' stroke-width='3.5' stroke-linecap='round'/>
    <circle cx='53' cy='4' r='3.5' fill='#92400e'/><circle cx='71' cy='4' r='3.5' fill='#92400e'/>
    <circle cx='62' cy='46' r='4' fill='#b45309'/><circle cx='56' cy='76' r='5' fill='#b45309'/><circle cx='72' cy='82' r='4.5' fill='#b45309'/>
    <circle cx='57' cy='24' r='3' fill='#0f172a'/><circle cx='67' cy='24' r='3' fill='#0f172a'/>
  `),

  'animal-elephant': svgUri(`
    <ellipse cx='26' cy='58' rx='18' ry='24' fill='#93c5fd' stroke='#1e3a8a' stroke-width='3.5'/>
    <ellipse cx='102' cy='58' rx='18' ry='24' fill='#93c5fd' stroke='#1e3a8a' stroke-width='3.5'/>
    <rect x='40' y='92' width='14' height='22' rx='6' fill='#60a5fa' stroke='#1e3a8a' stroke-width='3'/>
    <rect x='74' y='92' width='14' height='22' rx='6' fill='#60a5fa' stroke='#1e3a8a' stroke-width='3'/>
    <circle cx='64' cy='64' r='32' fill='#93c5fd' stroke='#1e3a8a' stroke-width='3.5'/>
    <path d='M58 66 Q58 96 76 96 Q84 96 82 86' fill='none' stroke='#60a5fa' stroke-width='13' stroke-linecap='round'/>
    <path d='M58 66 Q58 96 76 96 Q84 96 82 86' fill='none' stroke='#1e3a8a' stroke-width='3.5' stroke-linecap='round'/>
    <circle cx='52' cy='54' r='4' fill='#0f172a'/><circle cx='76' cy='54' r='4' fill='#0f172a'/>
  `),

  'animal-lion': svgUri(`
    <circle cx='64' cy='64' r='44' fill='#ea580c' stroke='#7c2d12' stroke-width='3.5' stroke-dasharray='14 5'/>
    <circle cx='64' cy='64' r='38' fill='#f97316' stroke='#7c2d12' stroke-width='3'/>
    <circle cx='40' cy='34' r='10' fill='#fbbf24' stroke='#7c2d12' stroke-width='3'/>
    <circle cx='88' cy='34' r='10' fill='#fbbf24' stroke='#7c2d12' stroke-width='3'/>
    <circle cx='64' cy='64' r='27' fill='#fcd34d' stroke='#7c2d12' stroke-width='3'/>
    <circle cx='54' cy='58' r='4' fill='#0f172a'/><circle cx='74' cy='58' r='4' fill='#0f172a'/>
    <polygon points='59,66 69,66 64,72' fill='#7c2d12'/>
    <path d='M56 76 Q64 82 72 76' fill='none' stroke='#7c2d12' stroke-width='3' stroke-linecap='round'/>
  `),

  'animal-monkey': svgUri(`
    <circle cx='30' cy='58' r='14' fill='#d97706' stroke='#451a03' stroke-width='3.5'/>
    <circle cx='98' cy='58' r='14' fill='#d97706' stroke='#451a03' stroke-width='3.5'/>
    <ellipse cx='64' cy='96' rx='24' ry='20' fill='#b45309' stroke='#451a03' stroke-width='3.5'/>
    <circle cx='64' cy='58' r='28' fill='#b45309' stroke='#451a03' stroke-width='3.5'/>
    <ellipse cx='64' cy='64' rx='21' ry='18' fill='#fde68a'/>
    <circle cx='54' cy='56' r='4' fill='#0f172a'/><circle cx='74' cy='56' r='4' fill='#0f172a'/>
    <path d='M54 68 Q64 78 74 68' fill='none' stroke='#451a03' stroke-width='3' stroke-linecap='round'/>
  `),

  'animal-squirrel': svgUri(`
    <path d='M84 96 Q118 82 112 40 Q106 16 84 30 Q74 44 82 70 Z' fill='#b45309' stroke='#451a03' stroke-width='3.5'/>
    <ellipse cx='56' cy='86' rx='24' ry='24' fill='#d97706' stroke='#451a03' stroke-width='3.5'/>
    <ellipse cx='50' cy='90' rx='13' ry='16' fill='#fef3c7'/>
    <polygon points='40,38 36,18 52,32' fill='#d97706' stroke='#451a03' stroke-width='3'/>
    <polygon points='68,38 74,18 56,32' fill='#d97706' stroke='#451a03' stroke-width='3'/>
    <circle cx='54' cy='52' r='22' fill='#d97706' stroke='#451a03' stroke-width='3.5'/>
    <circle cx='46' cy='48' r='3.5' fill='#0f172a'/><circle cx='60' cy='48' r='3.5' fill='#0f172a'/>
    <ellipse cx='42' cy='56' rx='4' ry='2.5' fill='#fda4af'/>
  `),

  'animal-penguin': svgUri(`
    <ellipse cx='64' cy='70' rx='32' ry='40' fill='#1e293b' stroke='#0f172a' stroke-width='3.5'/>
    <ellipse cx='64' cy='76' rx='22' ry='30' fill='#f8fafc'/>
    <circle cx='52' cy='52' r='4' fill='#0f172a'/><circle cx='76' cy='52' r='4' fill='#0f172a'/>
    <polygon points='58,58 70,58 64,66' fill='#f59e0b' stroke='#b45309' stroke-width='2'/>
    <ellipse cx='48' cy='110' rx='10' ry='5' fill='#f59e0b' stroke='#b45309' stroke-width='2.5'/>
    <ellipse cx='80' cy='110' rx='10' ry='5' fill='#f59e0b' stroke='#b45309' stroke-width='2.5'/>
  `),

  'animal-butterfly': svgUri(`
    <ellipse cx='38' cy='48' rx='24' ry='20' fill='#f472b6' stroke='#9d174d' stroke-width='3.5'/>
    <ellipse cx='90' cy='48' rx='24' ry='20' fill='#f472b6' stroke='#9d174d' stroke-width='3.5'/>
    <ellipse cx='42' cy='80' rx='18' ry='16' fill='#c084fc' stroke='#6b21a8' stroke-width='3.5'/>
    <ellipse cx='86' cy='80' rx='18' ry='16' fill='#c084fc' stroke='#6b21a8' stroke-width='3.5'/>
    <circle cx='36' cy='46' r='7' fill='#fef08a'/><circle cx='92' cy='46' r='7' fill='#fef08a'/>
    <rect x='58' y='32' width='12' height='62' rx='6' fill='#334155'/>
    <path d='M60 32 Q50 14 42 18 M68 32 Q78 14 86 18' fill='none' stroke='#334155' stroke-width='3' stroke-linecap='round'/>
  `),

  // Match-3 Glossy Cakes (Capture 6)
  'cake-matcha': svgUri(`
    <polygon points='18,74 106,54 106,96 18,108' fill='#4ade80' stroke='#15803d' stroke-width='3.5'/>
    <polygon points='18,74 68,38 106,54' fill='#86efac' stroke='#15803d' stroke-width='3.5'/>
    <polygon points='18,88 106,70 106,80 18,96' fill='#fef9c3'/>
    <circle cx='66' cy='42' r='9' fill='#ef4444' stroke='#991b1b' stroke-width='2.5'/>
    <circle cx='63' cy='39' r='2.5' fill='#fff'/>
  `),

  'cake-berry': svgUri(`
    <polygon points='18,74 106,54 106,96 18,108' fill='#a78bfa' stroke='#5b21b6' stroke-width='3.5'/>
    <polygon points='18,74 68,38 106,54' fill='#ddd6fe' stroke='#5b21b6' stroke-width='3.5'/>
    <polygon points='18,88 106,70 106,80 18,96' fill='#ede9fe'/>
    <circle cx='58' cy='46' r='7' fill='#4c1d95'/><circle cx='72' cy='42' r='7' fill='#5b21b6'/>
  `),

  'cake-strawberry': svgUri(`
    <polygon points='18,74 106,54 106,96 18,108' fill='#fb7185' stroke='#9f1239' stroke-width='3.5'/>
    <polygon points='18,74 68,38 106,54' fill='#fecdd3' stroke='#9f1239' stroke-width='3.5'/>
    <polygon points='18,88 106,70 106,80 18,96' fill='#fff'/>
    <path d='M58 44 Q66 26 74 44 Z' fill='#e11d48' stroke='#881337' stroke-width='2'/>
  `),

  'cake-mango': svgUri(`
    <polygon points='18,74 106,54 106,96 18,108' fill='#fbbf24' stroke='#b45309' stroke-width='3.5'/>
    <polygon points='18,74 68,38 106,54' fill='#fef08a' stroke='#b45309' stroke-width='3.5'/>
    <polygon points='18,88 106,70 106,80 18,96' fill='#fff7ed'/>
    <rect x='58' y='36' width='14' height='12' rx='3' fill='#f97316' stroke='#c2410c' stroke-width='2'/>
  `),
};

const NANO_BANANA_FILES = new Set([
  'bunny-kiko',
  'doctor-hero',
  'maze-explorer',
  'dots-dino',
  'dots-rocket',
  'dots-whale',
  'cake-matcha',
  'cake-berry',
  'cake-strawberry',
  'cake-mango',
  'animal-giraffe',
  'animal-elephant',
  'animal-squirrel',
]);

export function getArtUrl(key) {
  if (NANO_BANANA_FILES.has(key)) {
    return `/assets/images/worksheet/${key}.webp`;
  }
  return ART_ASSETS[key] || null;
}
