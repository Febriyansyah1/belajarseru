import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../public/assets/audio');

const SOUNDS = [
  { id: 'meow', url: 'https://actions.google.com/sounds/v1/animals/cat_purr_close.ogg' },
  { id: 'woof', url: 'https://actions.google.com/sounds/v1/animals/dog_barking.ogg' },
  { id: 'moo', url: 'https://actions.google.com/sounds/v1/animals/cow_moo.ogg' },
  { id: 'quack', url: 'https://actions.google.com/sounds/v1/animals/duck_quack.ogg' },
  { id: 'roar', url: 'https://actions.google.com/sounds/v1/animals/lion_roar.ogg' },
  { id: 'tweet', url: 'https://actions.google.com/sounds/v1/animals/bird_chirp.ogg' },
  { id: 'baa', url: 'https://actions.google.com/sounds/v1/animals/sheep_baa.ogg' },
  { id: 'ribbit', url: 'https://actions.google.com/sounds/v1/animals/frog_croak.ogg' },
];

async function fetchAudio() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  console.log(`Downloading real animal audio to ${OUT_DIR}...`);

  for (const item of SOUNDS) {
    const dest = path.join(OUT_DIR, `${item.id}.ogg`);
    try {
      const res = await fetch(item.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      await fs.writeFile(dest, buf);
      console.log(`  [OK] ${item.id}.ogg (${buf.length} bytes)`);
    } catch (err) {
      console.warn(`  [ERR] ${item.id}.ogg (${err.message})`);
    }
  }
}

fetchAudio();
