import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

// 70 Level 3 themes (10 to finish Seri 1 + 60 for Seri 2-6)
const GROUPS = [
  ['intro', 'Perkenalan', 'Introduction', '👋', [['name', 'My name', 'Nama saya', '🪪', 'My name is Budi'], ['age', 'Years old', 'Umur saya', '🎂', 'I am seven years'], ['live', 'I live', 'Saya tinggal', '🏠', 'I live in Jakarta'], ['from', 'I am from', 'Saya berasal', '🌍', 'I am from Indonesia'], ['nice', 'Nice to meet', 'Senang bertemu', '🤝', 'Nice to meet you'], ['friend', 'My friend', 'Teman saya', '🫂', 'You are my friend'], ['grade', 'First grade', 'Kelas satu', '🏫', 'I am grade one'], ['hello', 'Hello all', 'Halo semua', '👋', 'Hello my dear friends']]],
  ['family-sent', 'Keluarga Saya', 'My Family', '👨‍👩‍👧‍👦', [['mom', 'My mom', 'Ibu saya', '👩', 'I love my mom'], ['dad', 'My dad', 'Ayah saya', '👨', 'My dad is kind'], ['sister', 'My sister', 'Kakak Pr', '👧', 'She is my sister'], ['brother', 'My brother', 'Kakak Lk', '👦', 'He is my brother'], ['baby', 'Cute baby', 'Bayi lucu', '👶', 'The baby is cute'], ['grandma', 'Grandma', 'Nenek', '👵', 'Grandma cooks nice food'], ['grandpa', 'Grandpa', 'Kakek', '👴', 'Grandpa reads a book'], ['home', 'Happy home', 'Rumah bahagia', '🏠', 'We have happy home']]],
  ['school-sent', 'Di Sekolah', 'At School', '🏫', [['read', 'Read book', 'Baca buku', '📖', 'I read a book'], ['write', 'Write name', 'Tulis nama', '✍️', 'I write my name'], ['teacher', 'My teacher', 'Guru saya', '👩‍🏫', 'My teacher is nice'], ['desk', 'Clean desk', 'Meja bersih', '🪑', 'Keep your desk clean'], ['bag', 'School bag', 'Tas sekolah', '🎒', 'My bag is blue'], ['pencil', 'Sharp pencil', 'Pensil tajam', '✏️', 'I use a pencil'], ['study', 'Study hard', 'Belajar giat', '📚', 'Let us study together'], ['bell', 'School bell', 'Bel sekolah', '🔔', 'The bell is ringing']]],
  ['food-sent', 'Makanan Favorit', 'Favorite Food', '🍎', [['apple', 'Red apple', 'Apel merah', '🍎', 'I like red apples'], ['milk', 'Fresh milk', 'Susu segar', '🥛', 'I drink fresh milk'], ['bread', 'Sweet bread', 'Roti manis', '🍞', 'She eats sweet bread'], ['rice', 'Warm rice', 'Nasi hangat', '🍚', 'We eat warm rice'], ['egg', 'Boiled egg', 'Telur rebus', '🥚', 'I eat an egg'], ['water', 'Clean water', 'Air bersih', '💧', 'Drink water every day'], ['cake', 'Tasty cake', 'Kue enak', '🍰', 'The cake is sweet'], ['soup', 'Hot soup', 'Sup panas', '🍲', 'This soup is warm']]],
  ['daily-sent', 'Kegiatan Pagi', 'Morning', '🌅', [['wake', 'Wake up', 'Bangun tidur', '☀️', 'I wake up early'], ['wash', 'Wash face', 'Cuci muka', '💦', 'I wash my face'], ['brush', 'Brush teeth', 'Sikat gigi', '🪥', 'Brush teeth every morning'], ['bath', 'Take bath', 'Mandi pagi', '🛁', 'I take a bath'], ['dress', 'Get dressed', 'Pakai baju', '👕', 'Put on your shirt'], ['eat', 'Eat breakfast', 'Sarapan pagi', '🥞', 'I eat my breakfast'], ['shoes', 'Wear shoes', 'Pakai sepatu', '👟', 'Put on your shoes'], ['go', 'Go school', 'Pergi sekolah', '🚌', 'I go to school']]],
  ['play-sent', 'Waktu Bermain', 'Playtime', '⚽', [['ball', 'Kick ball', 'Tendang bola', '⚽', 'I kick the ball'], ['run', 'Run fast', 'Lari cepat', '🏃', 'We run very fast'], ['jump', 'Jump high', 'Lompat tinggi', '🤸', 'Can you jump high'], ['kite', 'Fly kite', 'Main layangan', '🪁', 'I fly a kite'], ['bike', 'Ride bike', 'Naik sepeda', '🚲', 'I ride my bike'], ['swim', 'Swim well', 'Berenang', '🏊', 'He swims very well'], ['draw', 'Draw picture', 'Gambar', '🎨', 'I draw a cat'], ['sing', 'Sing song', 'Nyanyi lagu', '🎤', 'Let us sing together']]],
  ['nature-sent', 'Alam Sekitar', 'Nature', '🌳', [['sun', 'Bright sun', 'Matahari cerah', '☀️', 'The sun is bright'], ['sky', 'Blue sky', 'Langit biru', '🌌', 'Look at the sky'], ['tree', 'Tall tree', 'Pohon tinggi', '🌳', 'That tree is tall'], ['flower', 'Pretty flower', 'Bunga cantik', '🌸', 'The flower is pretty'], ['rain', 'Rain falls', 'Hujan turun', '🌧️', 'It is raining today'], ['wind', 'Cool wind', 'Angin sejuk', '💨', 'The wind is cool'], ['moon', 'Night moon', 'Bulan malam', '🌙', 'The moon is round'], ['star', 'Shining star', 'Bintang bersinar', '⭐', 'Stars shine at night']]],
  ['animals-sent', 'Hewan Lucu', 'Cute Animals', '🐶', [['cat', 'Little cat', 'Kucing kecil', '🐱', 'The cat is sleeping'], ['dog', 'Good dog', 'Anjing baik', '🐶', 'The dog runs fast'], ['bird', 'Flying bird', 'Burung terbang', '🐦', 'A bird can fly'], ['fish', 'Swimming fish', 'Ikan berenang', '🐟', 'Fish swim in water'], ['cow', 'Big cow', 'Sapi besar', '🐮', 'The cow eats grass'], ['duck', 'Yellow duck', 'Bebek kuning', '🦆', 'The duck can swim'], ['lion', 'Strong lion', 'Singa kuat', '🦁', 'The lion is strong'], ['rabbit', 'Fast rabbit', 'Kelinci cepat', '🐰', 'Rabbits like to hop']]],
  ['home-sent', 'Di Rumah', 'At Home', '🏠', [['sofa', 'Soft sofa', 'Sofa empuk', '🛋️', 'Sit on the sofa'], ['bed', 'My bed', 'Kasur saya', '🛏️', 'I sleep on bed'], ['lamp', 'Bright lamp', 'Lampu terang', '💡', 'Turn on the lamp'], ['door', 'Open door', 'Buka pintu', '🚪', 'Please open the door'], ['window', 'Clean window', 'Jendela bersih', '🪟', 'Look out the window'], ['clock', 'Wall clock', 'Jam dinding', '⏰', 'Look at the clock'], ['table', 'Wood table', 'Meja kayu', '🪑', 'Put it on table'], ['clean', 'Clean room', 'Bersihkan kamar', '🧹', 'Keep your room clean']]],
  ['manners-sent', 'Sopan Santun', 'Polite Words', '🙏', [['please', 'Say please', 'Ucapkan tolong', '🫶', 'Please pass the book'], ['thanks', 'Thank you', 'Terima kasih', '🙏', 'Thank you very much'], ['sorry', 'Say sorry', 'Minta maaf', '🥺', 'I am very sorry'], ['excuse', 'Excuse me', 'Permisi', '🙋', 'Excuse me my friend'], ['welcome', 'Welcome', 'Sama-sama', '😊', 'You are very welcome'], ['share', 'Share toys', 'Berbagi mainan', '🧸', 'Let us share toys'], ['help', 'Help others', 'Bantu teman', '🤝', 'I can help you'], ['smile', 'Always smile', 'Selalu senyum', '😄', 'Keep a big smile']]],
];

const EXTRA_TOPICS = [
  ['colors-sent', 'Warna Benda', 'Object Colors', '🎨'],
  ['shapes-sent', 'Bentuk Benda', 'Object Shapes', '⭐'],
  ['numbers-sent', 'Berhitung', 'Counting', '🔢'],
  ['clothes-sent', 'Memakai Baju', 'Wearing Clothes', '👕'],
  ['weather-sent', 'Cuaca Hari Ini', 'Todays Weather', '🌦️'],
  ['body-sent', 'Bagian Tubuh', 'My Body', '🧒'],
  ['hobbies-sent', 'Hobi Saya', 'My Hobbies', '🎯'],
  ['transport-sent', 'Naik Kendaraan', 'Vehicles', '🚌'],
  ['park-sent', 'Di Taman', 'At the Park', '🏞️'],
  ['zoo-sent', 'Ke Kebun Binatang', 'At the Zoo', '🦁'],
  ['beach-sent', 'Ke Pantai', 'At the Beach', '🏖️'],
  ['market-sent', 'Di Pasar', 'At the Market', '🛒'],
  ['kitchen-sent', 'Di Dapur', 'In the Kitchen', '🍳'],
  ['garden-sent', 'Di Kebun', 'In the Garden', '🌱'],
  ['bedroom-sent', 'Di Kamar Tidur', 'In Bedroom', '🛏️'],
  ['bathroom-sent', 'Di Kamar Mandi', 'In Bathroom', '🛁'],
  ['library-sent', 'Di Perpustakaan', 'In Library', '📚'],
  ['hospital-sent', 'Di Klinik', 'At the Clinic', '🏥'],
  ['party-sent', 'Pesta Ulang Tahun', 'Birthday Party', '🎂'],
  ['music-sent', 'Bermain Musik', 'Playing Music', '🎵'],
  ['sports-sent', 'Berolahraga', 'Doing Sports', '⚽'],
  ['art-sent', 'Membuat Karya', 'Making Art', '🖌️'],
  ['cooking-sent', 'Memasak Bersama', 'Cooking Together', '👩‍🍳'],
  ['cleaning-sent', 'Membersihkan Rumah', 'Cleaning House', '🧹'],
  ['shopping-sent', 'Berbelanja', 'Shopping', '🛍️'],
  ['travel-sent', 'Perjalanan', 'Traveling', '🧳'],
  ['camping-sent', 'Berkemah', 'Camping', '⛺'],
  ['farm-sent', 'Di Peternakan', 'On the Farm', '🚜'],
  ['ocean-sent', 'Kehidupan Laut', 'Ocean Life', '🐳'],
  ['space-sent', 'Luar Angkasa', 'Outer Space', '🚀'],
  ['seasons-sent', 'Empat Musim', 'Four Seasons', '🍂'],
  ['time-sent', 'Menanyakan Waktu', 'Telling Time', '⏰'],
  ['days-sent', 'Hari dalam Seminggu', 'Days of Week', '📅'],
  ['months-sent', 'Bulan dalam Setahun', 'Months', '📆'],
  ['directions-sent', 'Menunjuk Arah', 'Directions', '🧭'],
  ['positions-sent', 'Letak Benda', 'Positions', '📍'],
  ['opposites-sent', 'Perbandingan', 'Comparisons', '⚖️'],
  ['feelings2-sent', 'Mengungkapkan Rasa', 'Feelings', '😄'],
  ['health-sent', 'Menjaga Kesehatan', 'Staying Healthy', '💪'],
  ['safety-sent', 'Keselamatan Jalan', 'Road Safety', '🚦'],
  ['tech-sent', 'Alat Modern', 'Technology', '💻'],
  ['jobs-sent', 'Cita-Cita', 'Future Jobs', '👩‍⚕️'],
  ['pets-sent', 'Merawat Hewan', 'Pet Care', '🐾'],
  ['fruits2-sent', 'Buah Segar', 'Fresh Fruits', '🍓'],
  ['veggies-sent', 'Makan Sayur', 'Eating Veggies', '🥕'],
  ['drinks-sent', 'Minuman Sehat', 'Healthy Drinks', '🧃'],
  ['snacks-sent', 'Camilan', 'Snacks', '🍪'],
  ['tools-sent', 'Alat Kerja', 'Using Tools', '🔨'],
  ['gifts-sent', 'Memberi Hadiah', 'Giving Gifts', '🎁'],
  ['friends-sent', 'Bermain Bersama', 'With Friends', '🫂'],
  ['questions1-sent', 'Kalimat Tanya 1', 'Questions 1', '❓'],
  ['questions2-sent', 'Kalimat Tanya 2', 'Questions 2', '🤔'],
  ['requests-sent', 'Kalimat Permintaan', 'Requests', '🙏'],
  ['commands-sent', 'Kalimat Ajakan', 'Invitations', '👉'],
  ['praise-sent', 'Kalimat Pujian', 'Giving Praise', '🌟'],
  ['routine1-sent', 'Jadwal Harian', 'Daily Routine', '🗓️'],
  ['routine2-sent', 'Sebelum Tidur', 'Before Sleep', '🌙'],
  ['story1-sent', 'Cerita Pendek 1', 'Short Story 1', '📖'],
  ['story2-sent', 'Cerita Pendek 2', 'Short Story 2', '🏰'],
  ['review-l3', 'Ulasan Level 3', 'Level 3 Review', '🎓'],
];

const SAMPLE_ITEMS = [
  ['one', 'Look', 'Lihat', '👀', 'Look at the sky', 'Lihat ke arah langit'],
  ['two', 'Read', 'Baca', '📖', 'I read a book', 'Saya membaca sebuah buku'],
  ['three', 'Play', 'Main', '🧸', 'We play together now', 'Kita bermain bersama sekarang'],
  ['four', 'Good', 'Bagus', '👍', 'You did good job', 'Kamu melakukan tugas dengan bagus'],
  ['five', 'Happy', 'Senang', '😄', 'I am very happy', 'Saya sangat senang'],
  ['six', 'Help', 'Bantu', '🤝', 'I can help you', 'Saya bisa membantumu'],
  ['seven', 'Love', 'Sayang', '❤️', 'I love my family', 'Saya sayang keluarga saya'],
  ['eight', 'Learn', 'Belajar', '🎓', 'Let us learn English', 'Ayo kita belajar bahasa Inggris'],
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

  const allThemes = [
    ...GROUPS,
    ...EXTRA_TOPICS.map(([id, title, subtitle, icon]) => [
      id,
      title,
      subtitle,
      icon,
      SAMPLE_ITEMS.map(([sId, en, idWord, emoji, sent, sentId]) => [sId, en, idWord, emoji, sent, sentId]),
    ]),
  ];

  const newEntries = [];

  for (let i = 0; i < allThemes.length; i += 1) {
    const [id, title, subtitle, icon, items] = allThemes[i];
    const [color, borderColor] = COLORS[i % COLORS.length];
    const fileName = `modul-${id}.json`;
    const filePath = path.join(DATA_DIR, fileName);

    const payload = {
      id,
      title,
      titleEn: subtitle,
      introId: `Ayo belajar kalimat dasar tentang ${title.toLowerCase()}!`,
      items: items.map(([itemId, en, idWord, emoji, sentence, sentenceId]) => ({
        id: itemId,
        en,
        idWord,
        sentence,
        sentenceId: sentenceId || idWord,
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
  console.log(`Generated ${allThemes.length} Level 3 module files and added ${newEntries.length} entries to modules.json.`);
}

run();
