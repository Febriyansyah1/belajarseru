import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../public/assets/images');

// Twemoji SVG codepoints (open-source CC-BY 4.0)
const ANIMALS = [
  { id: 'cat', codepoint: '1f431', emoji: '🐱', label: 'Cat' },
  { id: 'dog', codepoint: '1f436', emoji: '🐶', label: 'Dog' },
  { id: 'bird', codepoint: '1f426', emoji: '🐦', label: 'Bird' },
  { id: 'fish', codepoint: '1f41f', emoji: '🐟', label: 'Fish' },
  { id: 'rabbit', codepoint: '1f430', emoji: '🐰', label: 'Rabbit' },
  { id: 'duck', codepoint: '1f986', emoji: '🦆', label: 'Duck' },
  { id: 'cow', codepoint: '1f42e', emoji: '🐮', label: 'Cow' },
  { id: 'lion', codepoint: '1f981', emoji: '🦁', label: 'Lion' },
];

const TWEMOJI_BASE = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg';

function createFallbackSvg(emoji) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="96">${emoji}</text>
</svg>`;
}

async function fetchAssets() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  console.log(`Downloading animal SVGs to ${OUT_DIR}...`);

  for (const item of ANIMALS) {
    const url = `${TWEMOJI_BASE}/${item.codepoint}.svg`;
    const dest = path.join(OUT_DIR, `${item.id}.svg`);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const svg = await res.text();
      await fs.writeFile(dest, svg, 'utf8');
      console.log(`  [OK] ${item.id}.svg`);
    } catch (err) {
      console.warn(`  [FALLBACK] ${item.id}.svg (${err.message})`);
      await fs.writeFile(dest, createFallbackSvg(item.emoji), 'utf8');
    }
  }

  console.log('Done!');
}

fetchAssets();
