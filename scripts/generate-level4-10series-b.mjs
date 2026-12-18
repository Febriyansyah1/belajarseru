import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

const BASE_DIALOGS = [
  ['d1', 'What do you think?', 'I think it is awesome!', 'Menurutmu bagaimana? — Menurutku itu keren!', '🤔'],
  ['d2', 'May I join you?', 'Yes, please join us!', 'Bolehkah aku ikut? — Ya, silakan bergabung!', '🫂'],
  ['d3', 'How do we go there?', 'We can go by bus.', 'Bagaimana kita ke sana? — Kita bisa naik bus.', '🚌'],
  ['d4', 'Who is your favorite?', 'I like the brave hero.', 'Siapa favoritmu? — Aku suka pahlawan pemberani.', '🦸'],
  ['d5', 'When will we start?', 'We will start at nine.', 'Kapan kita mulai? — Kita mulai jam sembilan.', '🕘'],
  ['d6', 'Why are you smiling?', 'Because today is fun!', 'Kenapa kamu tersenyum? — Karena hari ini seru!', '😄'],
  ['d7', 'Could you repeat that?', 'Sure, listen carefully!', 'Bisa ulangi lagi? — Tentu, dengarkan baik-baik!', '👂'],
  ['d8', 'Have a great weekend!', 'Thank you, you too!', 'Selamat berakhir pekan! — Terima kasih, kamu juga!', '🎉'],
];

const TOPICS = [
  // 10 Seri x 12 = 120 themes with unique icons per Seri & matching topic icons
  ['Matematika', '🧮'], ['Sains', '🔬'], ['Sejarah', '🏛️'], ['Geografi', '🗺️'], ['Komputer', '💻'], ['Robotika', '🤖'], ['Astronomi', '🔭'], ['Biologi', '🧬'], ['Seni Rupa', '🖼️'], ['Teater', '🎭'], ['Ekstrakurikuler', '🏅'], ['Ujian', '📝'],
  ['Sepak Bola', '⚽'], ['Basket', '🏀'], ['Bulu Tangkis', '🏸'], ['Renang', '🏊'], ['Bersepeda', '🚴'], ['Lari Pagi', '🏃'], ['Catur', '♟️'], ['Panahan', '🏹'], ['Tenis Meja', '🏓'], ['Voli', '🏐'], ['Senam', '🤸'], ['Juara Lomba', '🏆'],
  ['Membuat Kue', '🧁'], ['Menghias Kamar', '🪴'], ['Berkemah', '⛺'], ['Memancing', '🎣'], ['Mengambil Foto', '📸'], ['Bermain Gitar', '🎸'], ['Bermain Piano', '🎹'], ['Menyanyi', '🎤'], ['Menari', '💃'], ['Membaca Komik', '📚'], ['Menulis Cerita', '✍️'], ['Puzzle', '🧩'],
  ['Kebersihan', '🧹'], ['Daur Ulang', '♻️'], ['Tanam Pohon', '🌱'], ['Hemat Listrik', '💡'], ['Hemat Air', '💧'], ['Sayang Hewan', '🐾'], ['Taman Kota', '🏞️'], ['Kebun Raya', '🌺'], ['Pantai Bersih', '🏖️'], ['Gunung Hijau', '⛰️'], ['Laut Biru', '🌊'], ['Bumi Sehat', '🌍'],
  ['Bandara', '🛫'], ['Stasiun Kereta', '🚉'], ['Pelabuhan', '⚓'], ['Terminal Bus', '🚌'], ['Hotel', '🏨'], ['Restoran', '🍽️'], ['Museum', '🏛️'], ['Bioskop', '🎬'], ['Toko Roti', '🥐'], ['Pasar Modern', '🛒'], ['Kantor Pos', '📮'], ['Rumah Sakit', '🏥'],
  ['Musim Semi', '🌸'], ['Musim Panas', '☀️'], ['Musim Gugur', '🍂'], ['Musim Dingin', '❄️'], ['Hujan Deras', '🌧️'], ['Pelangi', '🌈'], ['Petir', '⚡'], ['Angin Kencang', '💨'], ['Pagi Cerah', '🌅'], ['Senja Indah', '🌇'], ['Malam Bintang', '🌠'], ['Bulan Sabit', '🌙'],
  ['Dokter Gigi', '🦷'], ['Perawat', '🩺'], ['Pemadam', '👩‍🚒'], ['Polisi Lalu Lintas', '🚓'], ['Masinis', '🚂'], ['Nahkoda', '🚢'], ['Astronot', '👩‍🚀'], ['Ilmuwan', '👩‍🔬'], ['Arsitek', '🏗️'], ['Desainer', '🎨'], ['Penulis', '📖'], ['Guru Musik', '🎶'],
  ['Kejujuran', '✅'], ['Tanggung Jawab', '🛡️'], ['Kerja Sama', '🤝'], ['Toleransi', '🫶'], ['Disiplin', '⏰'], ['Pantang Menyerah', '💪'], ['Percaya Diri', '😎'], ['Rendah Hati', '🙏'], ['Peduli Sesama', '❤️'], ['Berbagi', '🎁'], ['Bersyukur', '🌟'], ['Sopan Santun', '😊'],
  ['Sarapan Bergizi', '🥗'], ['Bekal Sekolah', '🍱'], ['Minum Susu', '🥛'], ['Makan Buah', '🍓'], ['Makan Sayur', '🥦'], ['Cuci Tangan', '🧼'], ['Sikat Gigi', '🪥'], ['Tidur Cukup', '😴'], ['Olahraga Rutin', '🏋️'], ['Cek Kesehatan', '🌡️'], ['Vitamin', '💊'], ['Tubuh Bugar', '🤸'],
  ['Hari Kemerdekaan', '🇮🇩'], ['Tahun Baru', '🎆'], ['Hari Guru', '👩‍🏫'], ['Hari Ibu', '💐'], ['Hari Anak', '🎈'], ['Pesta Sekolah', '🎊'], ['Lomba Cerdas', '🎯'], ['Pentas Seni', '🎪'], ['Pameran Sains', '🧪'], ['Wisata Edukasi', '🚌'], ['Libur Panjang', '🧳'], ['Prestasi', '🥇'],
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

  const newEntries = [];

  for (let i = 0; i < TOPICS.length; i += 1) {
    const [name, icon] = TOPICS[i];
    const id = `l4b-s${i + 1}`;
    const [color, borderColor] = COLORS[i % COLORS.length];
    const fileName = `modul-${id}.json`;
    const filePath = path.join(DATA_DIR, fileName);

    const payload = {
      id,
      title: `Dialog ${name}`,
      titleEn: `Talk: ${name}`,
      introId: `Ayo berlatih percakapan tentang ${name.toLowerCase()}!`,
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
        title: `Dialog ${name}`,
        subtitle: `Talk: ${name}`,
        description: `Latihan percakapan tentang ${name.toLowerCase()} dalam bahasa Inggris!`,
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
  console.log(`Generated ${TOPICS.length} Level 4 module files and added ${newEntries.length} entries to modules.json.`);
}

run();
