import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'public', 'data');
const MODULES_JSON_PATH = path.join(DATA_DIR, 'modules.json');

function makeSvg(bg, border, mainText, subText = '') {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const m = esc(mainText);
  const sub = esc(subText);
  const len = Array.from(String(mainText)).length;
  const fontSize = len >= 6 ? 24 : len >= 5 ? 28 : len >= 3 ? 36 : 54;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><rect x='6' y='6' width='116' height='116' rx='28' fill='${bg}' stroke='${border}' stroke-width='6'/><text x='50%' y='${sub ? '46%' : '54%'}' dominant-baseline='middle' text-anchor='middle' font-size='${fontSize}' font-weight='bold' fill='#0f172a'>${m}</text>${
    sub
      ? `<text x='50%' y='84%' dominant-baseline='middle' text-anchor='middle' font-size='18' font-weight='bold' fill='#334155'>${sub}</text>`
      : ''
  }</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Renders 0..10 countable emojis in a clean multi-row grid inside 128x128 SVG
 * so NO item is ever clipped by the card border.
 */
function makeCountSvg(bg, border, emoji, count, subText = '') {
  if (count <= 0) {
    return makeSvg(bg, border, '⭕', subText || 'Kosong (0)');
  }
  if (count > 10) {
    return makeSvg(bg, border, `${count} ${emoji}`, subText);
  }
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeEmoji = esc(emoji);
  const safeSub = esc(subText);

  const LAYOUTS = {
    1: { size: 52, pts: [[64, 48]] },
    2: { size: 38, pts: [[42, 48], [86, 48]] },
    3: { size: 29, pts: [[34, 48], [64, 48], [94, 48]] },
    4: { size: 28, pts: [[44, 34], [84, 34], [44, 65], [84, 65]] },
    5: { size: 25, pts: [[34, 34], [64, 34], [94, 34], [48, 65], [80, 65]] },
    6: { size: 24, pts: [[34, 34], [64, 34], [94, 34], [34, 65], [64, 65], [94, 65]] },
    7: { size: 21, pts: [[28, 34], [52, 34], [76, 34], [100, 34], [40, 64], [64, 64], [88, 64]] },
    8: { size: 21, pts: [[28, 34], [52, 34], [76, 34], [100, 34], [28, 64], [52, 64], [76, 64], [100, 64]] },
    9: { size: 19, pts: [[36, 25], [64, 25], [92, 25], [36, 48], [64, 48], [92, 48], [36, 71], [64, 71], [92, 71]] },
    10: { size: 18, pts: [[24, 35], [44, 35], [64, 35], [84, 35], [104, 35], [24, 63], [44, 63], [64, 63], [84, 63], [104, 63]] },
  };

  const layout = LAYOUTS[count];
  const nodes = layout.pts
    .map(
      ([x, y]) =>
        `<text x='${x}' y='${y}' dominant-baseline='middle' text-anchor='middle' font-size='${layout.size}'>${safeEmoji}</text>`
    )
    .join('');

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><rect x='6' y='6' width='116' height='116' rx='28' fill='${bg}' stroke='${border}' stroke-width='6'/>${nodes}${
    safeSub
      ? `<text x='50%' y='88%' dominant-baseline='middle' text-anchor='middle' font-size='17' font-weight='bold' fill='#334155'>${safeSub}</text>`
      : ''
  }</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const NUMBER_WORDS = ['Nol', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas', 'Dua Belas', 'Tiga Belas', 'Empat Belas', 'Lima Belas', 'Enam Belas', 'Tujuh Belas', 'Delapan Belas', 'Sembilan Belas', 'Dua Puluh'];

// Each entry: [title, subtitle, icon, emojiObject, modeHint, minNum, maxNum]
const LEVEL_1_SERIES = {
  'Seri 1': [
    ['Angka Ceria 1–8', 'Numbers 1-8', '🔢', '🍎', 'count', 1, 8, 'numbers'],
    ['Kenal Angka 1–3', 'Numbers 1-3', '1️⃣', '🍓', 'count', 1, 3],
    ['Kenal Angka 4–6', 'Numbers 4-6', '4️⃣', '🍊', 'count', 4, 6],
    ['Kenal Angka 7–10', 'Numbers 7-10', '7️⃣', '⭐', 'count', 7, 10],
    ['Hitung Buah Apel', 'Count Apples', '🍎', '🍎', 'count', 1, 6],
    ['Hitung Bintang Langit', 'Count Stars', '⭐', '⭐', 'count', 1, 6],
    ['Hitung Hewan Lucu', 'Count Animals', '🐶', '🐰', 'count', 1, 6],
    ['Hitung Balon Warna', 'Count Balloons', '🎈', '🎈', 'count', 2, 7],
    ['Hitung Mobil Mainan', 'Count Cars', '🚗', '🚗', 'count', 1, 6],
    ['Hitung Kue & Donat', 'Count Donuts', '🍩', '🍩', 'count', 1, 6],
    ['Hitung Bunga Taman', 'Count Flowers', '🌸', '🌸', 'count', 2, 7],
    ['Hitung Ikan Laut', 'Count Fish', '🐠', '🐠', 'count', 1, 6],
    ['Hitung Dino Ceria', 'Count Dinos', '🦕', '🦕', 'count', 1, 5],
    ['Hitung Bola Warna', 'Count Balls', '⚽', '⚽', 'count', 2, 7],
    ['Kenal Angka Nol', 'Zero vs Many', '0️⃣', '🍪', 'compare', 0, 5],
    ['Banyak vs Sedikit', 'More or Less', '⚖️', '🍓', 'compare', 1, 6],
    ['Besar vs Kecil', 'Big & Small', '🐘', '🐘', 'logic-pair', 1, 5],
    ['Panjang vs Pendek', 'Long & Short', '📏', '🚂', 'logic-pair', 1, 5],
    ['Tinggi vs Rendah', 'Tall & Short', '🦒', '🦒', 'logic-pair', 1, 5],
    ['Hitung Jari Tangan', 'Finger Counting', '🖐️', '🖐️', 'count', 1, 5],
  ],
  'Seri 2': [
    ['Lingkaran & Segitiga', 'Circle & Triangle', '⭕', '⭕', 'shapes', 1, 5],
    ['Persegi & Bintang', 'Square & Star', '🟦', '⭐', 'shapes', 1, 5],
    ['Cocokkan Bentuk', 'Match Shapes', '🔺', '🔺', 'shapes', 1, 5],
    ['Kelompok Warna Cerah', 'Color Sorting', '🎨', '🔴', 'pattern', 1, 5],
    ['Kelompok Buah Segar', 'Fruit Sorting', '🍉', '🍌', 'pattern', 1, 5],
    ['Cari Gambar Sama', 'Find Same', '👀', '🦋', 'pattern', 1, 5],
    ['Mana yang Berbeda?', 'Odd One Out', '🔎', '🐼', 'odd', 1, 5],
    ['Pasangan Benda Harian', 'Daily Pairs', '👟', '🧦', 'logic-pair', 1, 5],
    ['Induk & Anak Hewan', 'Animal Families', '🐔', '🐣', 'logic-pair', 1, 5],
    ['Tempat Tinggal Hewan', 'Animal Homes', '🐝', '🍯', 'logic-pair', 1, 5],
    ['Siang & Malam', 'Day & Night', '☀️', '🌙', 'logic-pair', 1, 5],
    ['Panas & Dingin', 'Hot & Cold', '🔥', '🧊', 'logic-pair', 1, 5],
    ['Penuh & Kosong', 'Full & Empty', '🥛', '🥛', 'compare', 1, 5],
    ['Atas & Bawah', 'Up & Down', '⬆️', '⬇️', 'logic-pair', 1, 5],
    ['Dalam & Luar', 'In & Out', '📦', '🧸', 'logic-pair', 1, 5],
    ['Cepat & Lambat', 'Fast & Slow', '🐆', '🐢', 'logic-pair', 1, 5],
    ['Berat & Ringan', 'Heavy & Light', '🐘', '🪶', 'logic-pair', 1, 5],
    ['Utuh & Terbelah', 'Whole & Half', '🍕', '🍉', 'logic-pair', 1, 5],
    ['Urutan Kecil ke Besar', 'Order by Size', '🐣', '🐔', 'pattern', 1, 5],
    ['Teka-Teki Bayangan', 'Shadow Logic', '👤', '🦁', 'odd', 1, 5],
  ],
  'Seri 3': [
    ['Pola ABAB Buah', 'ABAB Fruit', '🍓', '🍓', 'pattern', 1, 5],
    ['Pola ABAB Bentuk', 'ABAB Shape', '🔵', '🔺', 'pattern', 1, 5],
    ['Pola ABAB Warna', 'ABAB Color', '🟡', '🟢', 'pattern', 1, 5],
    ['Pola AABB Hewan', 'AABB Animals', '🐱', '🐶', 'pattern', 1, 5],
    ['Lanjutkan Gambar', 'Next Picture', '🧩', '🌈', 'pattern', 1, 5],
    ['Mana yang Hilang?', 'What is Missing?', '❓', '🎈', 'pattern', 1, 5],
    ['Urutan Angka 1–5', 'Order 1-5', '🚂', '🔢', 'count', 1, 5],
    ['Urutan Angka 6–10', 'Order 6-10', '🚆', '🌟', 'count', 6, 10],
    ['Hitung Jari 6–10', 'Fingers 6-10', '🙌', '🙌', 'count', 6, 10],
    ['Balok Susun 1–5', 'Blocks 1-5', '🧱', '🧱', 'count', 1, 5],
    ['Kereta Angka 1–5', 'Number Train', '🚃', '🍓', 'count', 1, 5],
    ['Tangga Naik 1–5', 'Count Up 1-5', '📈', '⭐', 'count', 1, 5],
    ['Tangga Turun 5–1', 'Count Down 5-1', '📉', '🚀', 'count', 1, 5],
    ['Tebak Jumlah Benda', 'Guess Count', '🎯', '🍎', 'count', 2, 7],
    ['Pesta Balon Angka', 'Balloon Numbers', '🎈', '🎈', 'count', 3, 8],
    ['Kebun Angka Ceria', 'Number Garden', '🌻', '🐝', 'count', 2, 7],
    ['Hutan Logika Seru', 'Logic Forest', '🌲', '🦊', 'pattern', 1, 5],
    ['Lautan Berhitung', 'Ocean Counting', '🌊', '🐳', 'count', 2, 7],
    ['Permainan Dadu 1–6', 'Dice 1-6', '🎲', '🎲', 'count', 1, 6],
    ['Juara Dasar Angka', 'Level 1 Master', '🏆', '⭐', 'count', 1, 8],
  ],
};

const LEVEL_2_SERIES = {
  'Seri 1': [
    ['Kenal Angka 11–15', 'Numbers 11-15', '🔢', '⭐', 'seq', 11, 15],
    ['Kenal Angka 16–20', 'Numbers 16-20', '🌟', '🎈', 'seq', 16, 20],
    ['Lengkapi Angka 1–10', 'Missing 1-10', '🧩', '🍎', 'seq', 1, 10],
    ['Lengkapi Angka 11–20', 'Missing 11-20', '🚆', '🍓', 'seq', 11, 20],
    ['Hitung Mundur Roket', 'Rocket Countdown', '🚀', '🚀', 'seq', 1, 10],
    ['Sebelum & Sesudah 1–10', 'Before & After', '⏮️', '🐱', 'seq', 2, 9],
    ['Sebelum & Sesudah 11–20', 'Before After 11-20', '⏭️', '🐶', 'seq', 12, 19],
    ['Pola Loncat 2', 'Skip Count 2', '🦘', '🐸', 'skip', 2, 12],
    ['Pola Loncat 5', 'Skip Count 5', '✋', '🖐️', 'skip', 5, 25],
    ['Lebih Besar (>)', 'Greater Than', '🐊', '🍉', 'compare-num', 3, 15],
    ['Lebih Kecil (<)', 'Less Than', '🐥', '🍓', 'compare-num', 2, 14],
    ['Sama Dengan (=)', 'Equal To', '⚖️', '🍎', 'compare-num', 3, 10],
    ['Urutkan Terkecil', 'Smallest First', '📈', '🐣', 'compare-num', 1, 15],
    ['Urutkan Terbesar', 'Largest First', '📉', '🐘', 'compare-num', 1, 15],
    ['Ganjil vs Genap Dasar', 'Odd & Even', '🧦', '🍒', 'parity', 1, 10],
    ['Sahabat Angka 5', 'Make 5', '🖐️', '🌟', 'add', 1, 5],
    ['Sahabat Angka 10', 'Make 10', '🔟', '🎈', 'add', 1, 10],
    ['Puluhan & Satuan Awal', 'Tens & Ones', '🧱', '🧱', 'tens', 10, 19],
    ['Garis Bilangan 1–10', 'Number Line 1-10', '📏', '🐰', 'seq', 1, 10],
    ['Garis Bilangan 1–20', 'Number Line 1-20', '🗺️', '🦊', 'seq', 10, 20],
  ],
  'Seri 2': [
    ['Tambah +1 Gambar', 'Add +1', '➕', '🍎', 'add', 1, 8],
    ['Tambah +2 Buah', 'Add +2', '🍌', '🍌', 'add', 1, 8],
    ['Tambah +3 Hewan', 'Add +3', '🐣', '🐥', 'add', 1, 7],
    ['Penjumlahan Hasil 5', 'Sum to 5', '5️⃣', '⭐', 'add', 1, 5],
    ['Penjumlahan Hasil 6', 'Sum to 6', '6️⃣', '🍓', 'add', 1, 6],
    ['Penjumlahan Hasil 7', 'Sum to 7', '7️⃣', '🎈', 'add', 1, 7],
    ['Penjumlahan Hasil 8', 'Sum to 8', '8️⃣', '🍩', 'add', 1, 8],
    ['Penjumlahan Hasil 9', 'Sum to 9', '9️⃣', '🌸', 'add', 1, 9],
    ['Penjumlahan Hasil 10', 'Sum to 10', '🔟', '🍪', 'add', 1, 10],
    ['Tambah Kue Toko Roti', 'Bakery Addition', '🥐', '🥐', 'add', 2, 9],
    ['Tambah Mobil Parkir', 'Parking Addition', '🚗', '🚗', 'add', 2, 9],
    ['Tambah Bintang Angkasa', 'Space Addition', '🌟', '🌟', 'add', 2, 10],
    ['Tambah Ikan Kolam', 'Pond Addition', '🐟', '🐟', 'add', 2, 9],
    ['Tambah Bunga Kebun', 'Garden Addition', '🌻', '🌻', 'add', 2, 10],
    ['Tambah Balon Pesta', 'Party Addition', '🎈', '🎈', 'add', 2, 10],
    ['Penjumlahan Ganda', 'Doubles (2+2)', '👯', '🍒', 'add', 2, 10],
    ['Tambah Tiga Angka', 'Add 3 Numbers', '🎲', '⭐', 'add', 1, 9],
    ['Cerita Tambah Taman', 'Park Story Math', '🌳', '🦋', 'add', 2, 9],
    ['Cerita Tambah Pasar', 'Market Story Math', '🛒', '🍊', 'add', 2, 10],
    ['Master Tambah 1–10', 'Addition Master', '🏆', '💎', 'add', 2, 10],
  ],
  'Seri 3': [
    ['Kurang -1 Gambar', 'Subtract -1', '➖', '🍎', 'sub', 2, 8],
    ['Kurang -2 Balon', 'Pop -2 Balloons', '🎈', '🎈', 'sub', 3, 9],
    ['Kurang -3 Kue Enak', 'Eat -3 Cakes', '🍰', '🍰', 'sub', 4, 10],
    ['Pengurangan dari 5', 'Subtract from 5', '5️⃣', '🍪', 'sub', 1, 5],
    ['Pengurangan dari 8', 'Subtract from 8', '8️⃣', '🍓', 'sub', 1, 8],
    ['Pengurangan dari 10', 'Subtract from 10', '🔟', '⭐', 'sub', 1, 10],
    ['Sisa Apel Keranjang', 'Apples Left', '🧺', '🍎', 'sub', 2, 10],
    ['Sisa Burung di Pohon', 'Birds Left', '🐦', '🐦', 'sub', 2, 9],
    ['Sisa Ikan di Kolam', 'Fish Left', '🐠', '🐠', 'sub', 2, 10],
    ['Sisa Koin Harta', 'Coins Left', '🪙', '🪙', 'sub', 3, 10],
    ['Pola Angka Naik +1', 'Pattern +1', '📈', '🔢', 'skip', 1, 10],
    ['Pola Angka Naik +2', 'Pattern +2', '🐇', '🥕', 'skip', 2, 14],
    ['Pola Angka Turun -1', 'Pattern -1', '📉', '🚀', 'sub', 2, 10],
    ['Bangun Datar 2D', '2D Shapes', '🔷', '🟦', 'shapes', 1, 6],
    ['Hitung Sisi Bentuk', 'Count Sides', '📐', '🔺', 'shapes', 3, 6],
    ['Baca Jam Tepat 1–6', 'Clock 1-6', '🕐', '⏰', 'clock', 1, 6],
    ['Baca Jam Tepat 7–12', 'Clock 7-12', '🕖', '⏰', 'clock', 7, 12],
    ['Kenal Koin & Nilai', 'Coins Value', '🪙', '🪙', 'money', 1, 10],
    ['Logika Timbangan', 'Balance Scale', '⚖️', '🍎', 'compare-num', 2, 10],
    ['Juara Menengah', 'Level 2 Master', '🏅', '🌟', 'add', 2, 10],
  ],
};

const LEVEL_3_SERIES = {
  'Seri 1': [
    ['Tambah Hasil 11–15', 'Sum 11-15', '➕', '⭐', 'add2', 11, 15],
    ['Tambah Hasil 16–20', 'Sum 16-20', '🌟', '🎈', 'add2', 16, 20],
    ['Tambah Puluhan (10+20)', 'Add Tens', '🔟', '🧱', 'tens-add', 10, 50],
    ['Tambah 2 Digit Mudah', '2-Digit Add', '🧮', '🪙', 'add2', 12, 35],
    ['Tambah dengan Simpan', 'Add with Carry', '💡', '💎', 'add2', 18, 45],
    ['Kurang dari 15', 'Subtract from 15', '➖', '🍎', 'sub2', 5, 15],
    ['Kurang dari 20', 'Subtract from 20', '🎯', '🍓', 'sub2', 6, 20],
    ['Kurang Puluhan (50-20)', 'Sub Tens', '📉', '🧱', 'tens-sub', 10, 50],
    ['Kurang 2 Digit Mudah', '2-Digit Sub', '✏️', '🪙', 'sub2', 12, 40],
    ['Selisih Dua Angka', 'Difference', '📏', '🎈', 'sub2', 8, 25],
    ['Angka Misterius (+)', 'Missing Addend', '❓', '🎁', 'mystery-add', 3, 15],
    ['Angka Misterius (-)', 'Missing Sub', '🔎', '🔑', 'mystery-sub', 4, 16],
    ['Konsep Kali Berulang', 'Intro Multiply', '✖️', '🍒', 'mul', 2, 4],
    ['Perkalian 2 (×2)', 'Multiply by 2', '✌️', '👟', 'mul', 2, 2],
    ['Perkalian 3 (×3)', 'Multiply by 3', '☘️', '🔺', 'mul', 3, 3],
    ['Perkalian 4 (×4)', 'Multiply by 4', '🐾', '🚗', 'mul', 4, 4],
    ['Perkalian 5 (×5)', 'Multiply by 5', '🖐️', '⭐', 'mul', 5, 5],
    ['Perkalian 10 Cepat', 'Multiply by 10', '🔟', '🔟', 'mul', 10, 10],
    ['Pembagian Adil ÷2', 'Divide by 2', '➗', '🍪', 'div', 2, 2],
    ['Pembagian Adil ÷3 & ÷4', 'Divide 3 & 4', '🍕', '🍕', 'div', 3, 4],
  ],
  'Seri 2': [
    ['Mengenal Setengah (1/2)', 'Half 1/2', '🌓', '🍕', 'frac', 1, 2],
    ['Mengenal Seperempat (1/4)', 'Quarter 1/4', '🍰', '🍰', 'frac', 1, 4],
    ['Mengenal Sepertiga (1/3)', 'Third 1/3', '🥧', '🥧', 'frac', 1, 3],
    ['Bandingkan Pecahan', 'Compare Fractions', '⚖️', '🍕', 'frac', 1, 4],
    ['Jam Setengah (01.30)', 'Half Past Hour', '🕜', '⏰', 'clock', 1, 12],
    ['Jam Seperempat (15 Menit)', 'Quarter Hour', '🕒', '⌚', 'clock', 1, 12],
    ['Hitung Selisih Jam', 'Elapsed Time', '⏳', '⏰', 'clock', 1, 12],
    ['Mengenal Uang Rupiah', 'Money Notes', '💵', '💵', 'money', 1, 20],
    ['Hitung Kembalian Belanja', 'Shopping Change', '🛒', '🪙', 'sub2', 5, 20],
    ['Satuan Panjang cm & m', 'Length cm & m', '📏', '📏', 'measure', 1, 10],
    ['Satuan Berat g & kg', 'Weight g & kg', '⚖️', '🍉', 'measure', 1, 10],
    ['Keliling Persegi', 'Perimeter', '🟦', '🟦', 'geom', 2, 8],
    ['Luas Petak Satuan', 'Unit Area', '🟩', '🟩', 'geom', 2, 9],
    ['Simetri Lipat Gambar', 'Line Symmetry', '🦋', '🦋', 'logic', 1, 5],
    ['Logika Arah Kompas', 'Compass Logic', '🧭', '🧭', 'logic', 1, 5],
    ['Baca Diagram Batang', 'Bar Chart', '📊', '📊', 'data', 1, 10],
    ['Baca Tabel Skor', 'Score Table', '📋', '🏆', 'data', 1, 10],
    ['Hari & Minggu', 'Days & Weeks', '📅', '📅', 'measure', 1, 7],
    ['Urutan Waktu Kejadian', 'Time Sequence', '🌅', '🌙', 'logic', 1, 5],
    ['Detektif Angka Sulit', 'Number Detective', '🕵️', '💎', 'mystery-add', 5, 20],
  ],
  'Seri 3': [
    ['Pola Loncat 3 & 4', 'Skip 3 & 4', '🦘', '⭐', 'skip', 3, 24],
    ['Pola Loncat 5 & 10', 'Skip 5 & 10', '🚀', '🪙', 'skip', 5, 50],
    ['Pola Bentuk Berputar', 'Rotating Pattern', '🔄', '🔺', 'pattern', 1, 5],
    ['Pola Warna & Ukuran', 'Color Size Pattern', '🎨', '🔵', 'pattern', 1, 5],
    ['Timbangan Dua Sisi', 'Two-Pan Balance', '⚖️', '🍎', 'algebra', 2, 10],
    ['Teka-Teki Keseimbangan', 'Balance Puzzle', '🧩', '⚖️', 'algebra', 2, 10],
    ['Soal Cerita Belanja', 'Shopping Story', '🛍️', '🍎', 'add2', 10, 30],
    ['Soal Cerita Peternakan', 'Farm Story', '🐄', '🐔', 'mul', 2, 5],
    ['Soal Cerita Kereta', 'Train Story', '🚆', '🎫', 'sub2', 10, 30],
    ['Urutan Kejadian Logis', 'Logical Order', '📜', '🌱', 'logic', 1, 5],
    ['Silogisme Anak', 'Kids Syllogism', '🧠', '🦁', 'logic', 1, 5],
    ['Hubungan Sebab Akibat', 'Cause Effect', '💡', '🌧️', 'logic', 1, 5],
    ['Kelompok Ganda (Venn)', 'Venn Groups', '⭕', '🔵', 'logic', 1, 5],
    ['Sudoku Gambar 4×4 Mini', 'Mini 4x4 Sudoku', '🟦', '⭐', 'sudoku', 1, 4],
    ['Sandi Angka Rahasia', 'Secret Code', '🔐', '🔑', 'algebra', 1, 9],
    ['Jalur Jumlah Terbesar', 'Best Path Sum', '🗺️', '💎', 'add2', 5, 20],
    ['Penjumlahan Berantai', 'Chain Addition', '🔗', '🔢', 'add2', 5, 20],
    ['Mesin Aturan Angka', 'Number Machine', '⚙️', '🤖', 'func', 2, 10],
    ['Logika Benar vs Salah', 'True or False', '✅', '⚖️', 'logic', 1, 5],
    ['Juara Logika Sulit', 'Level 3 Master', '🏆', '💎', 'mul', 3, 5],
  ],
};

const LEVEL_4_SERIES = {
  'Seri 1': [
    ['Perkalian 6 & 7', 'Multiply 6 & 7', '✖️', '⭐', 'mul', 6, 7],
    ['Perkalian 8 & 9', 'Multiply 8 & 9', '🌟', '💎', 'mul', 8, 9],
    ['Kali 2 Digit × 1 Digit', '2x1 Digit Mul', '🧮', '🚀', 'mul2', 12, 24],
    ['Pembagian Bersisa', 'Division Remainder', '➗', '🍪', 'divrem', 3, 5],
    ['Operasi Campuran (+ & ×)', 'Order of Ops', '🔀', '🔢', 'pemdas', 2, 8],
    ['Operasi Tanda Kurung', 'Parentheses Ops', '🎯', '🧩', 'pemdas', 2, 9],
    ['Faktor Bilangan', 'Number Factors', '🧱', '🔢', 'factor', 6, 18],
    ['Kelipatan Persekutuan', 'LCM / KPK', '🔁', '🔔', 'lcm', 2, 6],
    ['Faktor Persekutuan (FPB)', 'GCF / FPB', '🤝', '🍕', 'gcd', 4, 16],
    ['Bilangan Prima Dasar', 'Prime Numbers', '💎', '🔢', 'prime', 2, 19],
    ['Pangkat Dua (Kuadrat)', 'Squares', '2️⃣', '🟦', 'square', 2, 9],
    ['Akar Kuadrat Dasar', 'Square Roots', '√', '🌱', 'sqrt', 2, 9],
    ['Bilangan Negatif & Suhu', 'Negative Numbers', '🌡️', '🧊', 'neg', -5, 10],
    ['Persentase Dasar (%)', 'Basic Percent', '💯', '🎂', 'pct', 10, 50],
    ['Desimal Dasar (0.5)', 'Basic Decimals', '0️⃣', '💧', 'dec', 1, 5],
    ['Pecahan ke Persen', 'Fraction to %', '🥧', '💯', 'pct', 25, 75],
    ['Tambah Pecahan Senilai', 'Add Fractions', '🍕', '🍕', 'frac-add', 1, 4],
    ['Rata-Rata (Mean)', 'Mean Average', '📊', '⭐', 'mean', 2, 10],
    ['Modus & Median', 'Mode & Median', '📋', '🎯', 'mean', 2, 10],
    ['Master Aritmatika', 'Arithmetic Master', '🏆', '🧮', 'pemdas', 3, 9],
  ],
  'Seri 2': [
    ['Luas Persegi & Panjang', 'Area Rectangles', '🟦', '📐', 'area', 3, 9],
    ['Luas Segitiga', 'Area Triangle', '🔺', '📐', 'area-tri', 4, 10],
    ['Keliling Bangun Gabung', 'Composite Perim', '📏', '🏠', 'geom', 3, 9],
    ['Volume Kubus & Balok', 'Cube Volume', '🧊', '📦', 'vol', 2, 5],
    ['Sudut Siku & Lancip', 'Angles', '📐', '🍕', 'angle', 45, 90],
    ['Jumlah Sudut Segitiga', 'Triangle 180°', '🔺', '🧭', 'angle', 60, 180],
    ['Jarak Kecepatan Waktu', 'Speed Distance', '🚄', '⏱️', 'speed', 10, 60],
    ['Konversi Jam & Menit', 'Time Conversion', '⏰', '⏳', 'clock', 60, 180],
    ['Skala Peta Sederhana', 'Map Scale', '🗺️', '🧭', 'ratio', 2, 10],
    ['Rasio & Perbandingan', 'Ratios', '⚖️', '🧃', 'ratio', 1, 5],
    ['Membaca Grafik Garis', 'Line Graphs', '📈', '📈', 'data', 2, 12],
    ['Peluang Dadu & Koin', 'Probability', '🎲', '🪙', 'prob', 1, 6],
    ['Koordinat Titik (X, Y)', 'XY Coordinates', '📍', '🗺️', 'coord', 1, 5],
    ['Rotasi & Pencerminan', 'Rotation Mirror', '🪞', '🦋', 'logic', 1, 5],
    ['Jaring-Jaring Kubus', 'Cube Nets', '📦', '🎲', 'logic', 1, 6],
    ['Suhu Celcius', 'Temperature', '🌡️', '☀️', 'neg', 0, 40],
    ['Liter & Mililiter', 'Liters & mL', '🧪', '💧', 'measure', 1, 5],
    ['Belanja & Diskon %', 'Shopping Discount', '🏷️', '🛍️', 'pct', 10, 50],
    ['Zona Waktu Dunia', 'Time Zones', '🌍', '⌚', 'clock', 1, 12],
    ['Arsitek Geometri', 'Geometry Pro', '🏛️', '📐', 'area', 4, 12],
  ],
  'Seri 3': [
    ['Aljabar Gambar (🍎+🍎)', 'Picture Algebra', '🍎', '🍎', 'algebra', 3, 10],
    ['Aljabar 2 Variabel', 'Two Variables', '🍌', '🍓', 'algebra', 2, 9],
    ['Mesin Fungsi f(x)=x+3', 'Function x+3', '⚙️', '🤖', 'func', 2, 10],
    ['Mesin Fungsi f(x)=2x', 'Function 2x', '🔁', '⚡', 'func2x', 2, 10],
    ['Deret Fibonacci Mini', 'Fibonacci', '🐚', '🌀', 'fibo', 1, 13],
    ['Pola Segitiga Angka', 'Number Triangle', '🔺', '🔢', 'fibo', 1, 15],
    ['Kunci Sandi Brankas', 'Vault Cipher', '🔐', '💎', 'algebra', 2, 9],
    ['Teka-Teki Timbang Koin', 'Coin Weighing', '⚖️', '🪙', 'logic', 1, 5],
    ['Jembatan & Waktu', 'Bridge Puzzle', '🌉', '🔦', 'logic', 1, 10],
    ['Logika Posisi Duduk', 'Seating Logic', '🪑', '👥', 'logic', 1, 5],
    ['Logika Urutan Lomba', 'Race Ranking', '🏁', '🏅', 'logic', 1, 5],
    ['Diagram Venn 2 Lingkar', 'Venn 2-Circle', '⭕', '🎨', 'logic', 1, 8],
    ['Kombinasi Pakaian', 'Combinations', '👕', '👖', 'combo', 2, 4],
    ['Permutasi Antrean', 'Permutations', '🚶', '🎫', 'combo', 2, 4],
    ['Kode Biner & Angka', 'Binary Numbers', '💻', '0️⃣', 'binary', 1, 8],
    ['Sudoku Angka 4×4 Pro', '4x4 Sudoku Pro', '🔢', '🧩', 'sudoku', 1, 4],
    ['Teka-Teki Cermin Jam', 'Mirror Clock', '🪞', '⏰', 'clock', 1, 12],
    ['Logika JIKA–MAKA Pro', 'Pro If-Then', '🔀', '🧠', 'logic', 1, 5],
    ['Hitung Cepat Olimpiade', 'Olympiad Sprint', '⚡', '🏆', 'pemdas', 4, 12],
    ['Grandmaster Logika', 'Grandmaster', '👑', '💎', 'algebra', 4, 12],
  ],
};

function repeatEmoji(emoji, count) {
  if (count <= 0) return '⭕';
  return Array.from({ length: count }, () => emoji).join('');
}

function buildItemsForTheme(lvlNum, themeTuple) {
  const [title, , icon, obj, mode, minN, maxN] = themeTuple;

  if (mode === 'count' || mode === 'seq') {
    let start = Math.max(0, minN);
    let end = Math.max(start, maxN);
    // Ensure at least 4 distinct items so Quiz & BubbleCatch always have 4 unique options
    if (end - start + 1 < 4) {
      start = Math.max(0, end - 3);
    }
    const vals = [];
    for (let v = start; v <= end && vals.length < 8; v += 1) {
      vals.push(v);
    }
    return vals.map((val, i) => {
      const word = NUMBER_WORDS[val] || String(val);
      return {
        id: `n-${i + 1}`,
        en: String(val),
        idWord: val === 0 ? `Nol (0 ${obj})` : `${word} (${val} ${obj})`,
        voiceHint: val === 0 ? 'Angka Nol! Tidak ada benda!' : `Angka ${val}! Mari hitung: ${word}!`,
        image: makeCountSvg(
          ['#fef3c7', '#e0f2fe', '#fce7f3', '#d1fae5'][i % 4],
          '#38bdf8',
          obj,
          val,
          `Angka ${val}`
        ),
      };
    });
  }

  if (mode === 'add' || mode === 'add2' || mode === 'tens-add' || mode === 'mystery-add') {
    const step = mode === 'tens-add' ? 10 : 1;
    return [1, 2, 3, 4, 5, 6].map((k, i) => {
      const a = (k + (minN % 3)) * step;
      const b = ((k % 3) + 1) * step;
      const res = a + b;
      return {
        id: `add-${k}`,
        en: `${a} + ${b} = ${res}`,
        idWord: `${a} ditambah ${b} sama dengan ${res}`,
        voiceHint: `${a} ditambah ${b} sama dengan ${res}!`,
        image: makeSvg(['#d1fae5', '#e0f2fe', '#fef3c7'][i % 3], '#10b981', `${a}+${b}`, `= ${res}`),
      };
    });
  }

  if (mode === 'sub' || mode === 'sub2' || mode === 'tens-sub' || mode === 'mystery-sub') {
    const step = mode === 'tens-sub' ? 10 : 1;
    return [1, 2, 3, 4, 5, 6].map((k, i) => {
      const a = (k + 4) * step;
      const b = ((k % 3) + 1) * step;
      const res = a - b;
      return {
        id: `sub-${k}`,
        en: `${a} - ${b} = ${res}`,
        idWord: `${a} dikurangi ${b} sama dengan ${res}`,
        voiceHint: `${a} dikurangi ${b} sisanya ${res}!`,
        image: makeSvg(['#fce7f3', '#fef3c7', '#e0f2fe'][i % 3], '#ec4899', `${a}-${b}`, `= ${res}`),
      };
    });
  }

  if (mode === 'mul' || mode === 'mul2') {
    const base = mode === 'mul2' ? 12 : Math.max(2, minN);
    return [1, 2, 3, 4, 5, 6].map((k, i) => {
      const res = base * k;
      return {
        id: `mul-${k}`,
        en: `${base} × ${k} = ${res}`,
        idWord: `${base} kali ${k} sama dengan ${res}`,
        voiceHint: `${base} dikali ${k} sama dengan ${res}!`,
        image: makeSvg(['#ede9fe', '#e0f2fe', '#fef3c7'][i % 3], '#8b5cf6', `${base}×${k}`, `= ${res}`),
      };
    });
  }

  if (mode === 'div' || mode === 'divrem') {
    const divisor = Math.max(2, minN);
    return [1, 2, 3, 4, 5, 6].map((k, i) => {
      const dividend = divisor * k;
      return {
        id: `div-${k}`,
        en: `${dividend} ÷ ${divisor} = ${k}`,
        idWord: `${dividend} dibagi ${divisor} sama dengan ${k}`,
        voiceHint: `${dividend} dibagi ${divisor} hasilnya ${k}!`,
        image: makeSvg(['#fef3c7', '#d1fae5', '#fce7f3'][i % 3], '#f59e0b', `${dividend}÷${divisor}`, `= ${k}`),
      };
    });
  }

  if (mode === 'frac' || mode === 'frac-add') {
    const fracs = [
      ['1/2', 'Setengah (1 dari 2 bagian)', '🌓'],
      ['1/3', 'Sepertiga (1 dari 3 bagian)', '🥧'],
      ['1/4', 'Seperempat (1 dari 4 bagian)', '🍰'],
      ['2/4', 'Dua per empat = Setengah', '🍕'],
      ['3/4', 'Tiga per empat', '🎂'],
      ['1 Utuh', 'Satu penuh', '🌕'],
    ];
    return fracs.map(([en, idWord, em], i) => ({
      id: `fr-${i}`,
      en,
      idWord,
      voiceHint: `${en}, artinya ${idWord}!`,
      image: makeSvg(['#fef3c7', '#e0f2fe', '#d1fae5'][i % 3], '#f59e0b', em, en),
    }));
  }

  if (mode === 'shapes' || mode === 'geom' || mode === 'area' || mode === 'area-tri' || mode === 'vol' || mode === 'angle') {
    const shapes = [
      ['⭕', 'Lingkaran', 'Tidak punya sudut'],
      ['🔺', 'Segitiga', 'Punya 3 sisi'],
      ['🟦', 'Persegi', 'Punya 4 sisi sama'],
      ['🟨', 'Persegi Panjang', 'Punya 4 sudut siku'],
      ['⭐', 'Bintang', 'Bentuk bintang bersudut'],
      ['💎', 'Belah Ketupat', '4 sisi miring sama'],
    ];
    return shapes.map(([em, en, idWord], i) => ({
      id: `sh-${i}`,
      en,
      idWord,
      voiceHint: `Ini ${en}! ${idWord}!`,
      image: makeSvg(['#e0f2fe', '#fef3c7', '#fce7f3'][i % 3], '#0284c7', em, en),
    }));
  }

  if (mode === 'clock') {
    const clocks = [
      ['01.00', 'Jam Satu Tepat', '🕐'],
      ['02.00', 'Jam Dua Tepat', '🕑'],
      ['03.00', 'Jam Tiga Tepat', '🕒'],
      ['06.00', 'Jam Enam Tepat', '🕕'],
      ['09.00', 'Jam Sembilan Tepat', '🕘'],
      ['12.00', 'Jam Dua Belas', '🕛'],
    ];
    return clocks.map(([en, idWord, em], i) => ({
      id: `cl-${i}`,
      en,
      idWord,
      voiceHint: `Ini pukul ${idWord}!`,
      image: makeSvg(['#e0f2fe', '#fef3c7', '#d1fae5'][i % 3], '#3b82f6', em, en),
    }));
  }

  // Logic / Pattern / Algebra / General topics
  const concepts = [
    [icon, title, 'Konsep utama tema ini'],
    [obj, 'Contoh Benda', 'Hitung dan amati polanya'],
    ['🔍', 'Amati Pola', 'Lihat urutan dengan teliti'],
    ['⚖️', 'Bandingkan', 'Mana yang lebih besar atau sama?'],
    ['🧩', 'Hubungkan', 'Cocokkan pasangan yang tepat'],
    ['🏆', 'Siap Tantangan', 'Ayo pecahkan teka-tekinya!'],
  ];
  return concepts.map(([em, en, idWord], i) => ({
    id: `lg-${i}`,
    en,
    idWord,
    voiceHint: `${en}! ${idWord}!`,
    image: makeSvg(['#ede9fe', '#fef3c7', '#d1fae5', '#e0f2fe'][i % 4], '#8b5cf6', em, en.slice(0, 10)),
  }));
}

function buildActivitiesForTheme(lvlNum, idx, themeTuple) {
  const [title, , icon, obj, mode, minN, maxN] = themeTuple;

  // Activity 1: Tap & Count (toddler & kids love tapping objects!) or Visual Equation
  const tapCountNum = Math.min(8, Math.max(2, (minN % 5) + 2 + (idx % 3)));
  const actTapCount = {
    id: 'act-count',
    type: 'tap-count',
    question: `Ketuk & hitung ada berapa ${obj}?`,
    voicePrompt: `Ayo ketuk semua gambar satu per satu, lalu pilih angkanya!`,
    countItems: Array.from({ length: tapCountNum }, () => obj),
    correctId: 'ok',
    options: [
      { id: 'ok', label: String(tapCountNum) },
      { id: 'w1', label: String(tapCountNum + 1) },
      { id: 'w2', label: String(Math.max(1, tapCountNum - 1)) },
    ],
  };

  if (lvlNum === 1) {
    return [
      actTapCount,
      {
        id: 'act-compare',
        type: 'compare',
        hideQuestionBox: true,
        question: `Mana ${obj} yang LEBIH BANYAK?`,
        voicePrompt: 'Lihat gambarnya! Kelompok mana yang lebih banyak?',
        visualTokens: [{ emoji: obj, sub: 'Bandingkan' }, { text: 'VS', bg: 'bg-amber-100 border-amber-400' }],
        correctId: 'more',
        options: [
          { id: 'more', emoji: repeatEmoji(obj, 4), label: '4 (Lebih Banyak)' },
          { id: 'less', emoji: repeatEmoji(obj, 2), label: '2 (Sedikit)' },
        ],
      },
      {
        id: 'act-pat',
        type: 'pattern',
        question: 'Lanjutkan polanya! Gambar apa selanjutnya?',
        voicePrompt: 'Lihat polanya! Gambar apa yang cocok di kotak tanda tanya?',
        visualTokens: [{ emoji: obj }, { emoji: '⭐' }, { emoji: obj }],
        correctId: 'star',
        options: [
          { id: 'star', emoji: '⭐' },
          { id: 'obj', emoji: obj },
          { id: 'moon', emoji: '🌙' },
        ],
      },
    ];
  }

  if (lvlNum === 2) {
    const a = 2 + (idx % 4);
    const b = 1 + (idx % 3);
    const isSub = mode === 'sub';
    const ans = isSub ? a + 3 - b : a + b;
    const leftVal = isSub ? a + 3 : a;
    return [
      actTapCount,
      {
        id: 'act-calc',
        type: 'calc',
        question: isSub
          ? `Ada ${leftVal} ${obj}, diambil ${b}. Sisa berapa?`
          : `${a} ${obj} ditambah ${b} ${obj} jadi berapa?`,
        voicePrompt: isSub
          ? `${leftVal} dikurangi ${b}, sisa berapa?`
          : `${a} ditambah ${b} sama dengan berapa?`,
        visualTokens: [
          { emoji: repeatEmoji(obj, Math.min(5, leftVal)), sub: String(leftVal) },
          { text: isSub ? '➖' : '➕', bg: 'bg-amber-100 border-amber-400' },
          { emoji: repeatEmoji(obj, b), sub: String(b) },
          { text: '=', bg: 'bg-emerald-100 border-emerald-400' },
        ],
        correctId: 'ans',
        options: [
          { id: 'ans', label: String(ans) },
          { id: 'w1', label: String(ans + 2) },
          { id: 'w2', label: String(Math.max(1, ans - 1)) },
        ],
      },
      {
        id: 'act-skip',
        type: 'pattern',
        question: 'Lanjutkan urutan angkanya!',
        voicePrompt: 'Lihat urutan angkanya! Angka apa selanjutnya?',
        visualTokens: [{ text: '2' }, { text: '4' }, { text: '6' }],
        correctId: '8',
        options: [
          { id: '8', label: '8' },
          { id: '7', label: '7' },
          { id: '10', label: '10' },
        ],
      },
    ];
  }

  if (lvlNum === 3) {
    const base = Math.max(2, Math.min(5, minN || 3));
    const mulAns = base * 3;
    return [
      {
        id: 'act-l3-mul',
        type: 'calc',
        question: `Ada 3 kelompok, masing-masing ${base} ${obj}. Totalnya?`,
        voicePrompt: `Tiga kali ${base} sama dengan berapa?`,
        visualTokens: [
          { text: String(base), sub: 'Isi' },
          { text: '✖️', bg: 'bg-purple-100 border-purple-400' },
          { text: '3', sub: 'Kelompok' },
          { text: '=', bg: 'bg-emerald-100 border-emerald-400' },
        ],
        correctId: 'ok',
        options: [
          { id: 'ok', label: String(mulAns) },
          { id: 'w1', label: String(mulAns + 2) },
          { id: 'w2', label: String(base + 3) },
        ],
      },
      {
        id: 'act-l3-mys',
        type: 'calc',
        question: 'Tebak angka misterius: ? + 4 = 12',
        voicePrompt: 'Angka berapa ditambah empat sama dengan dua belas?',
        visualTokens: [
          { text: '?', bg: 'bg-amber-100 border-amber-400' },
          { text: '+' },
          { text: '4' },
          { text: '=' },
          { text: '12' },
        ],
        hideQuestionBox: true,
        correctId: '8',
        options: [
          { id: '8', label: '8' },
          { id: '6', label: '6' },
          { id: '16', label: '16' },
        ],
      },
      {
        id: 'act-l3-pat',
        type: 'pattern',
        question: 'Pola loncat +3: 3, 6, 9, ...?',
        voicePrompt: 'Tiga, enam, sembilan! Angka apa selanjutnya?',
        visualTokens: [{ text: '3' }, { text: '6' }, { text: '9' }],
        correctId: '12',
        options: [
          { id: '12', label: '12' },
          { id: '10', label: '10' },
          { id: '15', label: '15' },
        ],
      },
    ];
  }

  // Level 4 Kompleks
  const val = 3 + (idx % 5);
  const dbl = val * 2;
  return [
    {
      id: 'act-l4-alg',
      type: 'calc',
      question: `Jika ${obj} + ${obj} = ${dbl}, berapa nilai 1 ${obj}?`,
      voicePrompt: `Jika dua ${obj} bernilai ${dbl}, berapa nilai satu ${obj}?`,
      visualTokens: [
        { emoji: obj },
        { text: '+' },
        { emoji: obj },
        { text: '=' },
        { text: String(dbl) },
      ],
      visualNote: `1 ${obj} = ?`,
      correctId: 'ok',
      options: [
        { id: 'ok', label: String(val) },
        { id: 'w1', label: String(val + 1) },
        { id: 'w2', label: String(dbl) },
      ],
    },
    {
      id: 'act-l4-pemdas',
      type: 'calc',
      question: 'Hitung operasi campuran: 2 + (3 × 4) = ?',
      voicePrompt: 'Kerjakan yang di dalam kurung dulu! Dua ditambah tiga kali empat berapa?',
      visualTokens: [
        { text: '2' },
        { text: '+' },
        { text: '(3 × 4)', bg: 'bg-purple-100 border-purple-400' },
        { text: '=' },
      ],
      correctId: '14',
      options: [
        { id: '14', label: '14' },
        { id: '20', label: '20' },
        { id: '9', label: '9' },
      ],
    },
    {
      id: 'act-l4-fibo',
      type: 'pattern',
      question: 'Deret Fibonacci: 1, 1, 2, 3, 5, ...?',
      voicePrompt: 'Jumlahkan dua angka sebelumnya! Satu, satu, dua, tiga, lima, selanjutnya?',
      visualTokens: [{ text: '2' }, { text: '3' }, { text: '5' }],
      correctId: '8',
      options: [
        { id: '8', label: '8' },
        { id: '7', label: '7' },
        { id: '10', label: '10' },
      ],
    },
  ];
}

function buildQuizForTheme(lvlNum, idx, themeTuple) {
  const [, , , obj] = themeTuple;

  if (lvlNum === 1) {
    const n1 = 2 + (idx % 3);
    const n2 = 3 + (idx % 3);
    return [
      {
        id: 'mq1',
        topic: `Hitung ${n1}`,
        question: `Mana yang berjumlah ${n1}?`,
        voicePrompt: `Ketuk gambar yang jumlahnya ${n1}!`,
        visualPrompt: `${n1} = ?`,
        correctId: 'c1',
        options: [
          { id: 'c1', emoji: repeatEmoji(obj, n1), label: String(n1) },
          { id: 'w1', emoji: repeatEmoji(obj, n1 + 2), label: String(n1 + 2) },
          { id: 'w2', emoji: repeatEmoji(obj, 1), label: '1' },
          { id: 'w3', emoji: repeatEmoji(obj, n1 + 3), label: String(n1 + 3) },
        ],
      },
      {
        id: 'mq2',
        topic: 'Lebih Banyak',
        question: 'Mana kelompok yang PALING BANYAK?',
        voicePrompt: 'Ketuk gambar yang paling banyak ya!',
        visualPrompt: 'Mana terbanyak?',
        correctId: 'most',
        options: [
          { id: 'a', emoji: repeatEmoji(obj, 1) },
          { id: 'most', emoji: repeatEmoji(obj, 5) },
          { id: 'b', emoji: repeatEmoji(obj, 2) },
          { id: 'c', emoji: repeatEmoji(obj, 3) },
        ],
      },
      {
        id: 'mq3',
        topic: 'Angka Sesuai',
        question: `Ada ${n2} ${obj}, mana angkanya?`,
        voicePrompt: `Hitung gambarnya lalu ketuk angka yang tepat!`,
        visualPrompt: repeatEmoji(obj, n2),
        correctId: 'ans',
        options: [
          { id: 'ans', label: String(n2) },
          { id: 'x1', label: String(n2 + 1) },
          { id: 'x2', label: String(Math.max(1, n2 - 1)) },
          { id: 'x3', label: String(n2 + 3) },
        ],
      },
    ];
  }

  if (lvlNum === 2) {
    const a = 3 + (idx % 4);
    const b = 2 + (idx % 3);
    return [
      {
        id: 'mq1',
        topic: 'Penjumlahan',
        question: `Berapa hasil ${a} + ${b}?`,
        voicePrompt: `Berapa ${a} ditambah ${b}?`,
        visualPrompt: `${a} + ${b} = ?`,
        correctId: 'ok',
        options: [
          { id: 'ok', label: String(a + b) },
          { id: 'w1', label: String(a + b + 1) },
          { id: 'w2', label: String(a + b - 1) },
          { id: 'w3', label: String(a + b + 2) },
        ],
      },
      {
        id: 'mq2',
        topic: 'Pengurangan',
        question: `Berapa hasil ${a + 4} - 2?`,
        voicePrompt: `Berapa ${a + 4} dikurangi dua?`,
        visualPrompt: `${a + 4} - 2 = ?`,
        correctId: 'ok',
        options: [
          { id: 'w1', label: String(a + 3) },
          { id: 'ok', label: String(a + 2) },
          { id: 'w2', label: String(a + 1) },
          { id: 'w3', label: String(a + 6) },
        ],
      },
      {
        id: 'mq3',
        topic: 'Bandingkan',
        question: 'Tanda apa yang tepat untuk 9 ___ 4?',
        voicePrompt: 'Sembilan lebih besar atau lebih kecil dari empat?',
        visualPrompt: '9 ❓ 4',
        correctId: 'gt',
        options: [
          { id: 'gt', label: '> (Lebih Besar)' },
          { id: 'lt', label: '< (Lebih Kecil)' },
          { id: 'eq', label: '= (Sama)' },
          { id: 'plus', label: '+ (Tambah)' },
        ],
      },
    ];
  }

  if (lvlNum === 3) {
    const k = 2 + (idx % 4);
    return [
      {
        id: 'mq1',
        topic: 'Perkalian',
        question: `Berapa hasil ${k} × 4?`,
        voicePrompt: `Berapa ${k} dikali empat?`,
        visualPrompt: `${k} × 4 = ?`,
        correctId: 'ok',
        options: [
          { id: 'ok', label: String(k * 4) },
          { id: 'w1', label: String(k * 4 + 2) },
          { id: 'w2', label: String(k + 4) },
          { id: 'w3', label: String(k * 3) },
        ],
      },
      {
        id: 'mq2',
        topic: 'Pembagian',
        question: `Berapa hasil 12 ÷ 3?`,
        voicePrompt: 'Dua belas dibagi tiga sama dengan berapa?',
        visualPrompt: '12 ÷ 3 = ?',
        correctId: '4',
        options: [
          { id: '4', label: '4' },
          { id: '3', label: '3' },
          { id: '6', label: '6' },
          { id: '9', label: '9' },
        ],
      },
      {
        id: 'mq3',
        topic: 'Pecahan',
        question: 'Satu kue dipotong 2 sama besar. Tiap bagian bernilai?',
        voicePrompt: 'Satu kue dipotong dua sama besar. Tiap bagian disebut apa?',
        visualPrompt: '🎂 ÷ 2 = ?',
        correctId: 'half',
        options: [
          { id: 'half', emoji: '🌓', label: '1/2 (Setengah)' },
          { id: 'q', emoji: '🍰', label: '1/4 (Seperempat)' },
          { id: 'two', emoji: '🎂', label: '2 Utuh' },
          { id: 'zero', emoji: '0️⃣', label: '0' },
        ],
      },
    ];
  }

  // Level 4 Kompleks
  return [
    {
      id: 'mq1',
      topic: 'Operasi Campuran',
      question: 'Berapa hasil 3 + 4 × 2?',
      voicePrompt: 'Ingat perkalian didahulukan! Tiga ditambah empat kali dua?',
      visualPrompt: '3 + 4 × 2 = ?',
      correctId: '11',
      options: [
        { id: '11', label: '11' },
        { id: '14', label: '14' },
        { id: '9', label: '9' },
        { id: '10', label: '10' },
      ],
    },
    {
      id: 'mq2',
      topic: 'Aljabar Visual',
      question: 'Jika X + 7 = 15, berapa nilai X?',
      voicePrompt: 'Jika X ditambah tujuh sama dengan lima belas, berapa X?',
      visualPrompt: 'X + 7 = 15',
      correctId: '8',
      options: [
        { id: '8', label: '8' },
        { id: '7', label: '7' },
        { id: '9', label: '9' },
        { id: '22', label: '22' },
      ],
    },
    {
      id: 'mq3',
      topic: 'Persentase',
      question: '50% dari 20 adalah?',
      voicePrompt: 'Lima puluh persen atau setengah dari dua puluh berapa?',
      visualPrompt: '50% × 20 = ?',
      correctId: '10',
      options: [
        { id: '10', label: '10' },
        { id: '5', label: '5' },
        { id: '15', label: '15' },
        { id: '20', label: '20' },
      ],
    },
  ];
}

const LEVELS = [
  {
    levelNum: 1,
    levelLabel: 'Level 1 • Dasar (2–3 Thn)',
    seriesMap: LEVEL_1_SERIES,
    colors: [
      ['from-emerald-300 to-teal-400', 'border-teal-500'],
      ['from-sky-300 to-cyan-400', 'border-cyan-500'],
      ['from-amber-300 to-orange-400', 'border-orange-500'],
      ['from-pink-300 to-rose-400', 'border-rose-500'],
    ],
  },
  {
    levelNum: 2,
    levelLabel: 'Level 2 • Menengah (4–6 Thn)',
    seriesMap: LEVEL_2_SERIES,
    colors: [
      ['from-sky-300 to-blue-400', 'border-blue-500'],
      ['from-amber-300 to-yellow-400', 'border-yellow-500'],
      ['from-emerald-300 to-green-400', 'border-green-500'],
    ],
  },
  {
    levelNum: 3,
    levelLabel: 'Level 3 • Sulit (7–9 Thn)',
    seriesMap: LEVEL_3_SERIES,
    colors: [
      ['from-purple-300 to-indigo-400', 'border-indigo-500'],
      ['from-rose-300 to-pink-400', 'border-pink-500'],
      ['from-teal-300 to-cyan-400', 'border-cyan-500'],
    ],
  },
  {
    levelNum: 4,
    levelLabel: 'Level 4 • Kompleks (10–12 Thn)',
    seriesMap: LEVEL_4_SERIES,
    colors: [
      ['from-indigo-300 to-violet-500', 'border-violet-600'],
      ['from-amber-300 to-rose-400', 'border-rose-500'],
      ['from-emerald-300 to-teal-500', 'border-teal-600'],
    ],
  },
];

function main() {
  const existingModules = JSON.parse(fs.readFileSync(MODULES_JSON_PATH, 'utf8'));
  const nonMath = existingModules.filter((m) => m.category !== 'math');

  const mathEntries = [];
  let createdFiles = 0;

  for (const lvl of LEVELS) {
    let idxInLevel = 0;
    for (const [seriesName, themes] of Object.entries(lvl.seriesMap)) {
      themes.forEach((themeTuple) => {
        const [title, subtitle, icon, , , , , fixedId] = themeTuple;
        const id = fixedId || `math-l${lvl.levelNum}-${idxInLevel + 1}-${slugify(subtitle)}`;
        const fileName = fixedId === 'numbers' ? 'modul-numbers.json' : `modul-${id}.json`;
        const dataUrl = `/data/${fileName}`;
        const [color, borderColor] = lvl.colors[idxInLevel % lvl.colors.length];

        const items = buildItemsForTheme(lvl.levelNum, themeTuple);
        const activities = buildActivitiesForTheme(lvl.levelNum, idxInLevel, themeTuple);
        const quiz = buildQuizForTheme(lvl.levelNum, idxInLevel, themeTuple);

        const doc = {
          id,
          category: 'math',
          levelNum: lvl.levelNum,
          series: seriesName,
          title,
          titleEn: subtitle,
          introId: `Ayo belajar ${title} dengan seru!`,
          items,
          activities,
          quiz,
        };

        fs.writeFileSync(path.join(DATA_DIR, fileName), JSON.stringify(doc, null, 2));
        createdFiles += 1;

        mathEntries.push({
          id,
          category: 'math',
          categoryTitle: 'Angka & Logika',
          categoryIcon: '🔢',
          level: lvl.levelLabel,
          levelNum: lvl.levelNum,
          series: seriesName,
          title,
          subtitle,
          description: `${seriesName}: ${title} — berhitung, pola, & logika seru!`,
          dataUrl,
          icon,
          color,
          borderColor,
          isPremium: idxInLevel >= 2,
          comingSoon: false,
        });

        idxInLevel += 1;
      });
    }
  }

  const combined = [...nonMath, ...mathEntries];
  fs.writeFileSync(MODULES_JSON_PATH, JSON.stringify(combined, null, 2));
  console.log(`Generated ${createdFiles} math module JSON files. Total modules: ${combined.length}`);
}

main();
