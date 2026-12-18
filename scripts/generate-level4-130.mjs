import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

const BASE_DIALOGS = [
  ['d1', 'How was your day?', 'It was great, thank you!', 'Bagaimana harimu? — Sangat menyenangkan, terima kasih!', '😄'],
  ['d2', 'What are you doing?', 'I am reading a book.', 'Apa yang sedang kamu lakukan? — Saya sedang membaca buku.', '📖'],
  ['d3', 'Where are you going?', 'I am going to the park.', 'Mau pergi ke mana? — Saya mau pergi ke taman.', '🏞️'],
  ['d4', 'Do you like it?', 'Yes, I really love it!', 'Apakah kamu menyukainya? — Ya, saya sangat suka!', '❤️'],
  ['d5', 'Can we play together?', 'Sure, let us play now!', 'Bisakah kita bermain bersama? — Tentu, ayo main sekarang!', '🎮'],
  ['d6', 'What time is it?', 'It is four o clock.', 'Jam berapa sekarang? — Sekarang jam empat.', '⏰'],
  ['d7', 'Are you hungry?', 'Yes, let us eat lunch.', 'Apakah kamu lapar? — Ya, ayo makan siang.', '🍽️'],
  ['d8', 'See you later!', 'See you soon, bye!', 'Sampai jumpa nanti! — Sampai jumpa, dadah!', '👋'],
];

const TOPICS = [
  // 10 to finish Seri 1
  ['l4-family', 'Obrolan Keluarga', 'Family Talk', '👨‍👩‍👧‍👦'],
  ['l4-friends', 'Dengan Teman', 'With Friends', '🫂'],
  ['l4-food', 'Memesan Makanan', 'Ordering Food', '🍔'],
  ['l4-shop', 'Di Toko', 'At the Shop', '🛒'],
  ['l4-hobby', 'Berbagi Hobi', 'Sharing Hobbies', '🎨'],
  ['l4-weather', 'Membahas Cuaca', 'About Weather', '🌦️'],
  ['l4-time', 'Menanyakan Jam', 'Asking Time', '⏰'],
  ['l4-help', 'Meminta Bantuan', 'Asking Help', '🤝'],
  ['l4-sorry', 'Meminta Maaf', 'Apologizing', '🥺'],
  ['l4-praise', 'Memberi Pujian', 'Giving Praise', '🌟'],
];

const EXTRA_SERIES_NAMES = [
  'Pagi Hari', 'Sarapan', 'Sekolah', 'Perpustakaan', 'Kantin', 'Olahraga', 'Seni', 'Musik', 'Pulang', 'PR', 'Sore', 'Tidur',
  'Kucing', 'Anjing', 'Burung', 'Ikan', 'Kebun Binatang', 'Taman', 'Pantai', 'Gunung', 'Hutan', 'Sungai', 'Desa', 'Kota',
  'Pasar', 'Mal', 'Restoran', 'Kafe', 'Toko Buku', 'Toko Mainan', 'Klinik', 'Apotek', 'Bank', 'Kantor Pos', 'Stasiun', 'Bandara',
  'Mobil', 'Bus', 'Kereta', 'Pesawat', 'Kapal', 'Sepeda', 'Jalan Kaki', 'Rambu', 'Arah Kiri', 'Arah Kanan', 'Peta', 'Liburan',
  'Ulang Tahun', 'Pesta', 'Kado', 'Kue', 'Balon', 'Lagu', 'Tari', 'Foto', 'Video', 'Kamera', 'Komputer', 'Telepon',
  'Senang', 'Bangga', 'Semangat', 'Tenang', 'Berani', 'Jujur', 'Sabar', 'Ramah', 'Sopan', 'Rajin', 'Kreatif', 'Mandiri',
  'Cuaca Cerah', 'Hujan', 'Berangin', 'Salju', 'Pelangi', 'Matahari', 'Bulan', 'Bintang', 'Bumi', 'Roket', 'Musim Semi', 'Musim Panas',
  'Buah', 'Sayur', 'Roti', 'Susu', 'Air', 'Jus', 'Es Krim', 'Cokelat', 'Memasak', 'Mencuci', 'Menyapu', 'Merapikan',
  'Baju', 'Sepatu', 'Topi', 'Tas', 'Jam', 'Kacamata', 'Payung', 'Jaket', 'Kamar', 'Dapur', 'Ruang Tamu', 'Halaman',
  'Dokter', 'Guru', 'Polisi', 'Koki', 'Petani', 'Pilot', 'Pelukis', 'Pemadam', 'Cita-Cita', 'Belajar', 'Membaca', 'Juara',
];

const COLORS = [
  ['from-sky-200 to-blue-300', 'border-blue-400'],
  ['from-amber-200 to-orange-300', 'border-orange-400'],
  ['from-emerald-200 to-green-300', 'border-green-400'],
  ['from-pink-200 to-rose-300', 'border-rose-400'],
  ['from-purple-200 to-indigo-300', 'border-indigo-400'],
  ['from-teal-200 to-cyan-300', 'border-cyan-400'],
];

async function run() {
  const modulesPath = path.join(DATA_DIR, 'modules.json');
  const existing = JSON.parse(await fs.readFile(modulesPath, 'utf8'));
  const existingIds = new Set(existing.map((m) => m.id));

  const allTopics = [
    ...TOPICS,
    ...EXTRA_SERIES_NAMES.map((name, idx) => [`l4-s${idx + 1}`, `Obrolan ${name}`, `Talk: ${name}`, BASE_DIALOGS[idx % BASE_DIALOGS.length][4]]),
  ];

  const newEntries = [];

  for (let i = 0; i < allTopics.length; i += 1) {
    const [id, title, subtitle, icon] = allTopics[i];
    const [color, borderColor] = COLORS[i % COLORS.length];
    const fileName = `modul-${id}.json`;
    const filePath = path.join(DATA_DIR, fileName);

    const payload = {
      id,
      title,
      titleEn: subtitle,
      introId: `Ayo berlatih percakapan tentang ${title.toLowerCase()}!`,
      items: BASE_DIALOGS.map(([itemId, en, reply, idWord, emoji]) => ({
        id: itemId,
        en,
        reply,
        idWord,
        image: svg(emoji),
      })),
    };
    await fs.writeFile(filePath, JSON.stringify(payload, null, 2), 'utf8');

    if (!existingIds.has(id)) {
      newEntries.push({
        id,
        category: 'english',
        categoryTitle: 'Bahasa Inggris',
        categoryIcon: '🇬🇧',
        level: 'Level 4 • Daily Conversation (9–10 Thn)',
        title,
        subtitle,
        description: `Latihan percakapan ${title.toLowerCase()} dalam bahasa Inggris!`,
        dataUrl: `/data/${fileName}`,
        icon,
        color,
        borderColor,
        isPremium: true,
        comingSoon: false,
      });
    }
  }

  const firstLevel5Idx = existing.findIndex((m) => m.level && m.level.includes('Level 5'));
  const updated =
    firstLevel5Idx >= 0
      ? [...existing.slice(0, firstLevel5Idx), ...newEntries, ...existing.slice(firstLevel5Idx)]
      : [...existing, ...newEntries];

  await fs.writeFile(modulesPath, JSON.stringify(updated, null, 2), 'utf8');
  console.log(`Generated ${allTopics.length} Level 4 module files and added ${newEntries.length} entries to modules.json.`);
}

run();
