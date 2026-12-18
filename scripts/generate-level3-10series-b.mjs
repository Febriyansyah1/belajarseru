import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

const SENTENCE_TEMPLATES = [
  ['s1', 'Wake up', 'Bangun', '☀️', 'I wake up early', 'Saya bangun pagi-pagi'],
  ['s2', 'Breakfast', 'Sarapan', '🥞', 'We eat healthy breakfast', 'Kita makan sarapan sehat'],
  ['s3', 'School', 'Sekolah', '🏫', 'I walk to school', 'Saya berjalan ke sekolah'],
  ['s4', 'Read', 'Baca', '📖', 'She reads a story', 'Dia membaca sebuah cerita'],
  ['s5', 'Write', 'Tulis', '✍️', 'He writes his name', 'Dia menulis namanya'],
  ['s6', 'Play', 'Main', '⚽', 'They play football outside', 'Mereka bermain bola di luar'],
  ['s7', 'Help', 'Bantu', '🤝', 'I help my mother', 'Saya membantu ibu saya'],
  ['s8', 'Sleep', 'Tidur', '😴', 'We sleep at night', 'Kita tidur di malam hari'],
];

const TOPIC_NAMES = [
  // 120 themes (10 Seri x 12)
  ['l3c-01', 'Bangun Pagi', 'Waking Up', '☀️'], ['l3c-02', 'Sarapan Sehat', 'Breakfast', '🥞'], ['l3c-03', 'Berangkat Sekolah', 'Going School', '🚌'], ['l3c-04', 'Di Kelas', 'In Class', '🏫'],
  ['l3c-05', 'Istirahat', 'Break Time', '⏰'], ['l3c-06', 'Pulang Sekolah', 'Going Home', '🏡'], ['l3c-07', 'Makan Siang', 'Lunch Time', '🍱'], ['l3c-08', 'Mengerjakan PR', 'Homework', '📝'],
  ['l3c-09', 'Bermain Sore', 'Afternoon Play', '⚽'], ['l3c-10', 'Mandi Sore', 'Evening Bath', '🛁'], ['l3c-11', 'Makan Malam', 'Dinner Time', '🍽️'], ['l3c-12', 'Tidur Nyenyak', 'Bedtime', '😴'],

  ['l3c-13', 'Keluarga Inti', 'Core Family', '👨‍👩‍👧‍👦'], ['l3c-14', 'Kakek & Nenek', 'Grandparents', '👴'], ['l3c-15', 'Saudara Sepupu', 'Cousins', '🫂'], ['l3c-16', 'Teman Sebangku', 'Classmate', '🎒'],
  ['l3c-17', 'Tetangga Baik', 'Neighbors', '🏘️'], ['l3c-18', 'Guru Favorit', 'Favorite Teacher', '👩‍🏫'], ['l3c-19', 'Dokter Ramah', 'Kind Doctor', '👩‍⚕️'], ['l3c-20', 'Polisi Hebat', 'Brave Police', '👮'],
  ['l3c-21', 'Petani Rajin', 'Hardworking Farmer', '👩‍🌾'], ['l3c-22', 'Koki Handal', 'Great Chef', '👩‍🍳'], ['l3c-23', 'Pilot Terbang', 'Flying Pilot', '👩‍✈️'], ['l3c-24', 'Pelukis Kreatif', 'Creative Artist', '👩‍🎨'],

  ['l3c-25', 'Hewan Peliharaan', 'My Pets', '🐶'], ['l3c-26', 'Kucing Lucu', 'Cute Cat', '🐱'], ['l3c-27', 'Burung Berkicau', 'Singing Bird', '🐦'], ['l3c-28', 'Ikan di Kolam', 'Fish in Pond', '🐟'],
  ['l3c-29', 'Kelinci Melompat', 'Hopping Rabbit', '🐰'], ['l3c-30', 'Sapi di Padang', 'Cow on Field', '🐮'], ['l3c-31', 'Bebek Berenang', 'Swimming Duck', '🦆'], ['l3c-32', 'Singa Gagah', 'Mighty Lion', '🦁'],
  ['l3c-33', 'Gajah Besar', 'Big Elephant', '🐘'], ['l3c-34', 'Jerapah Tinggi', 'Tall Giraffe', '🦒'], ['l3c-35', 'Monyet Lincah', 'Active Monkey', '🐒'], ['l3c-36', 'Lumba-lumba', 'Smart Dolphin', '🐬'],

  ['l3c-37', 'Buah Apel', 'Sweet Apple', '🍎'], ['l3c-38', 'Pisang Kuning', 'Yellow Banana', '🍌'], ['l3c-39', 'Jeruk Segar', 'Fresh Orange', '🍊'], ['l3c-40', 'Semangka Merah', 'Red Watermelon', '🍉'],
  ['l3c-41', 'Wortel Sehat', 'Healthy Carrot', '🥕'], ['l3c-42', 'Jagung Manis', 'Sweet Corn', '🌽'], ['l3c-43', 'Roti & Keju', 'Bread & Cheese', '🍞'], ['l3c-44', 'Susu Hangat', 'Warm Milk', '🥛'],
  ['l3c-45', 'Air Putih', 'Pure Water', '💧'], ['l3c-46', 'Jus Buah', 'Fruit Juice', '🧃'], ['l3c-47', 'Kue Ulang Tahun', 'Birthday Cake', '🎂'], ['l3c-48', 'Es Krim Manis', 'Sweet Ice Cream', '🍦'],

  ['l3c-49', 'Baju Baru', 'New Shirt', '👕'], ['l3c-50', 'Sepatu Olahraga', 'Sport Shoes', '👟'], ['l3c-51', 'Topi Pantai', 'Sun Hat', '👒'], ['l3c-52', 'Jaket Hangat', 'Warm Jacket', '🧥'],
  ['l3c-53', 'Payung Hujan', 'Rain Umbrella', '☂️'], ['l3c-54', 'Kacamata Hitam', 'Sunglasses', '🕶️'], ['l3c-55', 'Tas Sekolah', 'School Bag', '🎒'], ['l3c-56', 'Jam Tangan', 'Wrist Watch', '⌚'],
  ['l3c-57', 'Buku Cerita', 'Story Book', '📖'], ['l3c-58', 'Pensil Warna', 'Color Pencils', '🖍️'], ['l3c-59', 'Bola Sepak', 'Soccer Ball', '⚽'], ['l3c-60', 'Sepeda Baru', 'New Bicycle', '🚲'],

  ['l3c-61', 'Matahari Terbit', 'Sunrise', '🌅'], ['l3c-62', 'Langit Biru', 'Blue Sky', '🌌'], ['l3c-63', 'Awan Putih', 'White Cloud', '☁️'], ['l3c-64', 'Hujan Turun', 'Rainy Day', '🌧️'],
  ['l3c-65', 'Pelangi Indah', 'Pretty Rainbow', '🌈'], ['l3c-66', 'Angin Sejuk', 'Cool Wind', '💨'], ['l3c-67', 'Bulan Purnama', 'Full Moon', '🌕'], ['l3c-68', 'Bintang Malam', 'Night Stars', '⭐'],
  ['l3c-69', 'Gunung Tinggi', 'High Mountain', '⛰️'], ['l3c-70', 'Sungai Mengalir', 'Flowing River', '🏞️'], ['l3c-71', 'Pantai Pasir', 'Sandy Beach', '🏖️'], ['l3c-72', 'Hutan Hijau', 'Green Forest', '🌲'],

  ['l3c-73', 'Naik Mobil', 'By Car', '🚗'], ['l3c-74', 'Naik Bus', 'By Bus', '🚌'], ['l3c-75', 'Naik Kereta', 'By Train', '🚆'], ['l3c-76', 'Naik Pesawat', 'By Airplane', '✈️'],
  ['l3c-77', 'Naik Kapal', 'By Ship', '🚢'], ['l3c-78', 'Lampu Merah', 'Traffic Light', '🚦'], ['l3c-79', 'Di Taman Kota', 'City Park', '🏞️'], ['l3c-80', 'Di Toko Buku', 'Bookstore', '📚'],
  ['l3c-81', 'Di Pasar Segar', 'Fresh Market', '🛒'], ['l3c-82', 'Di Kebun Raya', 'Botanical Garden', '🌷'], ['l3c-83', 'Di Museum', 'At Museum', '🏛️'], ['l3c-84', 'Di Stasiun', 'At Station', '🚉'],

  ['l3c-85', 'Perasaan Senang', 'Feeling Happy', '😄'], ['l3c-86', 'Rasa Bangga', 'Feeling Proud', '😎'], ['l3c-87', 'Semangat Baru', 'New Spirit', '🤩'], ['l3c-88', 'Sikap Tenang', 'Stay Calm', '😌'],
  ['l3c-89', 'Berani Mencoba', 'Be Brave', '🦁'], ['l3c-90', 'Jujur Selalu', 'Always Honest', '✅'], ['l3c-91', 'Rajin Belajar', 'Study Hard', '📚'], ['l3c-92', 'Suka Membantu', 'Helpful', '🤝'],
  ['l3c-93', 'Berbagi Mainan', 'Sharing Toys', '🧸'], ['l3c-94', 'Mengantre Rapi', 'Wait in Line', '🧍'], ['l3c-95', 'Buang Sampah', 'Keep Clean', '🗑️'], ['l3c-96', 'Hemat Air', 'Save Water', '💧'],

  ['l3c-97', 'Kata Tanya: Apa', 'What is this?', '❓'], ['l3c-98', 'Kata Tanya: Siapa', 'Who is that?', '👤'], ['l3c-99', 'Kata Tanya: Di mana', 'Where is it?', '📍'], ['l3c-100', 'Kata Tanya: Kapan', 'When is it?', '⏰'],
  ['l3c-101', 'Kata Tanya: Mengapa', 'Why is that?', '🤔'], ['l3c-102', 'Kata Tanya: Bagaimana', 'How are you?', '👋'], ['l3c-103', 'Kalimat Ajakan 1', 'Let us go!', '🚀'], ['l3c-104', 'Kalimat Ajakan 2', 'Let us play!', '🎮'],
  ['l3c-105', 'Kalimat Izin', 'May I go?', '🙋'], ['l3c-106', 'Kalimat Tolong', 'Help me please', '🫶'], ['l3c-107', 'Kalimat Maaf', 'I am sorry', '🥺'], ['l3c-108', 'Kalimat Pujian', 'You did great!', '🌟'],

  ['l3c-109', 'Hobi Membaca', 'Reading Hobby', '📖'], ['l3c-110', 'Hobi Menggambar', 'Drawing Hobby', '🎨'], ['l3c-111', 'Hobi Menyanyi', 'Singing Hobby', '🎤'], ['l3c-112', 'Hobi Berenang', 'Swimming Hobby', '🏊'],
  ['l3c-113', 'Hobi Bersepeda', 'Cycling Hobby', '🚲'], ['l3c-114', 'Hobi Berkebun', 'Gardening Hobby', '🌱'], ['l3c-115', 'Hobi Memasak', 'Cooking Hobby', '👩‍🍳'], ['l3c-116', 'Hobi Berkemah', 'Camping Hobby', '⛺'],
  ['l3c-117', 'Cerita Pagi', 'Morning Story', '🌅'], ['l3c-118', 'Cerita Sekolah', 'School Story', '🏫'], ['l3c-119', 'Cerita Liburan', 'Holiday Story', '🏖️'], ['l3c-120', 'Juara Level 3', 'Level 3 Hero', '🏆'],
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

  for (let i = 0; i < TOPIC_NAMES.length; i += 1) {
    const [id, title, subtitle, icon] = TOPIC_NAMES[i];
    const [color, borderColor] = COLORS[i % COLORS.length];
    const fileName = `modul-${id}.json`;
    const filePath = path.join(DATA_DIR, fileName);

    const payload = {
      id,
      title,
      titleEn: subtitle,
      introId: `Ayo belajar kalimat dasar tentang ${title.toLowerCase()}!`,
      items: SENTENCE_TEMPLATES.map(([itemId, en, idWord, emoji, sentence, sentenceId]) => ({
        id: itemId,
        en,
        idWord,
        sentence,
        sentenceId,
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
        level: 'Level 3 • Kalimat Dasar (6–8 Thn)',
        title,
        subtitle,
        description: `Belajar menyusun kalimat ${title.toLowerCase()} dalam bahasa Inggris!`,
        dataUrl: `/data/${fileName}`,
        icon,
        color,
        borderColor,
        isPremium: true,
        comingSoon: false,
      });
    }
  }

  const firstLevel4Idx = existing.findIndex((m) => m.level && m.level.includes('Level 4'));
  const updated =
    firstLevel4Idx >= 0
      ? [...existing.slice(0, firstLevel4Idx), ...newEntries, ...existing.slice(firstLevel4Idx)]
      : [...existing, ...newEntries];

  await fs.writeFile(modulesPath, JSON.stringify(updated, null, 2), 'utf8');
  console.log(`Generated ${TOPIC_NAMES.length} Level 3 module files and added ${newEntries.length} entries to modules.json.`);
}

run();
