import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');
const MODULES_PATH = path.join(DATA_DIR, 'modules.json');

const COLORS = [
  { color: 'from-purple-300 to-fuchsia-400', borderColor: 'border-fuchsia-500' },
  { color: 'from-emerald-300 to-teal-400', borderColor: 'border-teal-500' },
  { color: 'from-sky-300 to-blue-400', borderColor: 'border-blue-500' },
  { color: 'from-amber-300 to-orange-400', borderColor: 'border-orange-500' },
  { color: 'from-rose-300 to-pink-400', borderColor: 'border-pink-500' },
  { color: 'from-indigo-300 to-violet-400', borderColor: 'border-violet-500' },
];

function emojiSvg(emoji) {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='56%' dominant-baseline='middle' text-anchor='middle' font-size='84'>${encodeURIComponent(emoji)}</text></svg>`;
}

// 11 Series: Series 1 already has 2 themes, so Series 1 needs 10 more; Series 2-11 need 12 each.
const SERIES = [
  {
    seriesNum: 1,
    seriesIcon: '⏳',
    themes: [
      ['Liburan Musim Panas', 'Summer Vacation', '🏖️', 'Yesterday we visited the sunny beach.', 'Kemarin kami mengunjungi pantai yang cerah.', 'went', ['go', 'went', 'going', 'goes'], 'Gunakan "went" (Verb 2) karena ada kata "Yesterday".'],
      ['Catatan Harian', 'Daily Journal', '📓', 'I wrote about my school day in my diary.', 'Aku menulis tentang hari sekolahku di buku harian.', 'wrote', ['write', 'wrote', 'writing', 'writes'], 'Gunakan "wrote" (Verb 2) untuk menceritakan kejadian yang sudah lewat.'],
      ['Akhir Pekan Seru', 'Fun Weekend', '🎢', 'Last Sunday, my family went to the theme park.', 'Minggu lalu, keluargaku pergi ke taman hiburan.', 'visited', ['visit', 'visited', 'visiting', 'visits'], 'Tambahkan "-ed" (visited) untuk kata kerja lampau beraturan.'],
      ['Pagi yang Sibuk', 'Busy Morning', '⏰', 'I woke up early and packed my backpack.', 'Aku bangun pagi dan menyiapkan tas punggungku.', 'woke', ['wake', 'woke', 'waking', 'wakes'], 'Bentuk lampau dari "wake" adalah "woke".'],
      ['Kenangan Kecil', 'Childhood Memory', '🧸', 'When I was six, I loved riding my red bike.', 'Saat berumur enam tahun, aku suka naik sepeda merahku.', 'was', ['am', 'is', 'was', 'were'], 'Untuk "I" di masa lampau, gunakan "was".'],
      ['Hujan di Sore Hari', 'Rainy Afternoon', '🌧️', 'It rained heavily while we drank warm tea.', 'Hujan turun deras saat kami minum teh hangat.', 'rained', ['rain', 'rained', 'raining', 'rains'], 'Gunakan "rained" untuk kejadian hujan yang sudah berlalu.'],
      ['Ulang Tahun Kejutan', 'Surprise Birthday', '🎂', 'My friends hid behind the sofa and shouted surprise.', 'Teman-temanku bersembunyi di balik sofa dan berteriak kejutan.', 'hid', ['hide', 'hid', 'hiding', 'hides'], 'Bentuk lampau dari "hide" adalah "hid".'],
      ['Perjalanan Kereta', 'Train Journey', '🚆', 'The fast train arrived at the station on time.', 'Kereta cepat tiba di stasiun tepat waktu.', 'arrived', ['arrive', 'arrived', 'arriving', 'arrives'], 'Kata kerja beraturan "arrive" menjadi "arrived" di masa lampau.'],
      ['Malam Berkemah', 'Camping Night', '⛺', 'We told funny stories around the bright campfire.', 'Kami bercerita lucu di sekitar api unggun yang terang.', 'told', ['tell', 'told', 'telling', 'tells'], 'Bentuk lampau dari "tell" adalah "told".'],
      ['Rencana Liburan', 'Holiday Plan', '🗺️', 'Next month, we will explore a new island together.', 'Bulan depan, kami akan menjelajahi pulau baru bersama.', 'will', ['will', 'did', 'was', 'were'], 'Gunakan "will" untuk rencana di masa depan ("Next month").'],
    ],
  },
  {
    seriesNum: 2,
    seriesIcon: '🌍',
    themes: [
      ['Keajaiban Dunia', 'World Wonders', '🗼', 'Many tourists visit the tall Eiffel Tower every year.', 'Banyak wisatawan mengunjungi Menara Eiffel yang tinggi setiap tahun.', 'visit', ['visit', 'visits', 'visiting', 'visited'], 'Subjek jamak "Many tourists" memakai kata kerja dasar "visit".'],
      ['Paspor & Bandara', 'Passport & Airport', '🛂', 'Passengers must show their passports before boarding.', 'Penumpang harus menunjukkan paspor sebelum naik pesawat.', 'must', ['must', 'did', 'was', 'are'], 'Gunakan "must" untuk menyatakan keharusan atau aturan.'],
      ['Budaya Jepang', 'Japanese Culture', '🗾', 'People in Japan bow politely when they greet others.', 'Orang di Jepang membungkuk sopan saat menyapa orang lain.', 'bow', ['bow', 'bows', 'bowed', 'bowing'], 'Subjek jamak "People" memakai "bow" tanpa -s.'],
      ['Kuliner Nusantara', 'Indonesian Cuisine', '🍛', 'Rendang is famous around the world for its rich spices.', 'Rendang terkenal di seluruh dunia karena rempahnya yang kaya.', 'is', ['is', 'am', 'are', 'were'], 'Subjek tunggal "Rendang" berpasangan dengan "is".'],
      ['Musim Gugur', 'Autumn Season', '🍁', 'Leaves turn orange and fall gently from the trees.', 'Daun berubah jingga dan jatuh perlahan dari pohon.', 'turn', ['turn', 'turns', 'turned', 'turning'], 'Subjek jamak "Leaves" memakai "turn".'],
      ['Pulau Tropis', 'Tropical Island', '🏝️', 'Clear blue water surrounds the peaceful tropical island.', 'Air biru jernih mengelilingi pulau tropis yang damai.', 'surrounds', ['surround', 'surrounds', 'surrounding', 'surrounded'], 'Subjek tunggal "Clear blue water" memakai kata kerja + s ("surrounds").'],
      ['Festival Lentera', 'Lantern Festival', '🏮', 'Hundreds of glowing lanterns floated into the night sky.', 'Ratusan lentera bercahaya melayang ke langit malam.', 'floated', ['float', 'floats', 'floated', 'floating'], 'Gunakan "floated" untuk menceritakan festival yang sudah terjadi.'],
      ['Peta & Kompas', 'Map & Compass', '🧭', 'A compass always points north to guide travelers.', 'Kompas selalu menunjuk ke utara untuk memandu pelancong.', 'points', ['point', 'points', 'pointing', 'pointed'], 'Subjek tunggal "A compass" memakai "points".'],
      ['Gurun Pasir', 'Sandy Desert', '🐪', 'Camels can walk across hot deserts without water for days.', 'Unta bisa berjalan melintasi gurun panas tanpa air berhari-hari.', 'can', ['can', 'is', 'has', 'does'], 'Gunakan "can" untuk menyatakan kemampuan.'],
      ['Kutub Utara', 'Arctic Pole', '🐧', 'Polar bears have thick fur to stay warm in snow.', 'Beruang kutub punya bulu tebal agar tetap hangat di salju.', 'have', ['have', 'has', 'is', 'was'], 'Subjek jamak "Polar bears" memakai "have".'],
      ['Kota Modern', 'Modern City', '🏙️', 'Skyscrapers reach high above the busy city streets.', 'Gedung pencakar langit menjulang tinggi di atas jalanan kota yang ramai.', 'reach', ['reach', 'reaches', 'reached', 'reaching'], 'Subjek jamak "Skyscrapers" memakai "reach".'],
      ['Bahasa Dunia', 'World Languages', '🗣️', 'Learning English helps us talk with friends everywhere.', 'Belajar bahasa Inggris membantu kita berbicara dengan teman di mana saja.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Learning English" memakai "helps".'],
    ],
  },
  {
    seriesNum: 3,
    seriesIcon: '🔬',
    themes: [
      ['Tata Surya', 'Solar System', '🪐', 'Eight planets orbit around the bright Sun.', 'Delapan planet mengorbit mengelilingi Matahari yang terang.', 'orbit', ['orbit', 'orbits', 'orbited', 'orbiting'], 'Subjek jamak "Eight planets" memakai "orbit".'],
      ['Eksperimen Sains', 'Science Experiment', '🧪', 'We mixed baking soda and vinegar to make bubbles.', 'Kami mencampur soda kue dan cuka untuk membuat gelembung.', 'mixed', ['mix', 'mixed', 'mixing', 'mixes'], 'Gunakan "mixed" untuk eksperimen yang sudah dilakukan.'],
      ['Gaya Gravitasi', 'Gravity Force', '🍎', 'Gravity pulls everything down toward the Earth.', 'Gravitasi menarik segala sesuatu ke bawah menuju Bumi.', 'pulls', ['pull', 'pulls', 'pulled', 'pulling'], 'Subjek tunggal "Gravity" memakai "pulls".'],
      ['Mikroskop Mini', 'Mini Microscope', '🔬', 'A microscope makes tiny cells look much bigger.', 'Mikroskop membuat sel-sel kecil terlihat jauh lebih besar.', 'makes', ['make', 'makes', 'made', 'making'], 'Subjek tunggal "A microscope" memakai "makes".'],
      ['Energi Surya', 'Solar Energy', '☀️', 'Solar panels turn sunlight into clean electricity.', 'Panel surya mengubah sinar matahari menjadi listrik bersih.', 'turn', ['turn', 'turns', 'turned', 'turning'], 'Subjek jamak "Solar panels" memakai "turn".'],
      ['Gunung Berapi', 'Volcano Eruption', '🌋', 'Hot lava flows out when a volcano erupts.', 'Lava panas mengalir keluar saat gunung berapi meletus.', 'flows', ['flow', 'flows', 'flowed', 'flowing'], 'Subjek tunggal "Hot lava" memakai "flows".'],
      ['Siklus Air', 'Water Cycle', '💧', 'Water evaporates from the ocean and forms clouds.', 'Air menguap dari lautan dan membentuk awan.', 'evaporates', ['evaporate', 'evaporates', 'evaporated', 'evaporating'], 'Subjek tunggal "Water" memakai "evaporates".'],
      ['Magnet Ajaib', 'Magic Magnet', '🧲', 'Magnets attract iron nails and paper clips easily.', 'Magnet menarik paku besi dan penjepit kertas dengan mudah.', 'attract', ['attract', 'attracts', 'attracted', 'attracting'], 'Subjek jamak "Magnets" memakai "attract".'],
      ['Fosil Dinosaurus', 'Dinosaur Fossils', '🦕', 'Scientists found giant dinosaur bones underground.', 'Ilmuwan menemukan tulang dinosaurus raksasa di bawah tanah.', 'found', ['find', 'found', 'finding', 'finds'], 'Bentuk lampau dari "find" adalah "found".'],
      ['Cahaya Pelangi', 'Rainbow Light', '🌈', 'Sunlight splits into seven colors through raindrops.', 'Sinar matahari terpecah menjadi tujuh warna melalui tetesan hujan.', 'splits', ['split', 'splits', 'splitting', 'splited'], 'Subjek tunggal "Sunlight" memakai "splits".'],
      ['Robot Pintar', 'Smart Robot', '🤖', 'Engineers build helpful robots to assist humans.', 'Insinyur membangun robot bermanfaat untuk membantu manusia.', 'build', ['build', 'builds', 'built', 'building'], 'Subjek jamak "Engineers" memakai "build".'],
      ['Oksigen & Pohon', 'Oxygen & Trees', '🌳', 'Green trees produce fresh oxygen for us to breathe.', 'Pohon hijau menghasilkan oksigen segar untuk kita hirup.', 'produce', ['produce', 'produces', 'produced', 'producing'], 'Subjek jamak "Green trees" memakai "produce".'],
    ],
  },
  {
    seriesNum: 4,
    seriesIcon: '🏅',
    themes: [
      ['Lomba Lari', 'Running Race', '🏃', 'She ran faster than anyone and won the gold medal.', 'Dia berlari lebih cepat dari siapa pun dan memenangkan medali emas.', 'ran', ['run', 'ran', 'running', 'runs'], 'Bentuk lampau dari "run" adalah "ran".'],
      ['Sepak Bola', 'Soccer Match', '⚽', 'Our team scored two goals in the second half.', 'Tim kami mencetak dua gol di babak kedua.', 'scored', ['score', 'scored', 'scoring', 'scores'], 'Gunakan "scored" untuk pertandingan yang sudah selesai.'],
      ['Berenang Sehat', 'Healthy Swimming', '🏊', 'Swimming strengthens our muscles and keeps us fit.', 'Berenang menguatkan otot kita dan menjaga tubuh tetap bugar.', 'strengthens', ['strengthen', 'strengthens', 'strengthened', 'strengthening'], 'Subjek tunggal "Swimming" memakai "strengthens".'],
      ['Bulu Tangkis', 'Badminton Game', '🏸', 'He hit the shuttlecock high over the net.', 'Dia memukul kok tinggi melewati net.', 'hit', ['hit', 'hits', 'hitting', 'hitted'], 'Bentuk lampau dari "hit" tetap "hit".'],
      ['Kerja Sama Tim', 'Teamwork Spirit', '🤝', 'Good players pass the ball and support each other.', 'Pemain yang baik mengoper bola dan saling mendukung.', 'pass', ['pass', 'passes', 'passed', 'passing'], 'Subjek jamak "Good players" memakai "pass".'],
      ['Bersepeda Pagi', 'Morning Cycling', '🚴', 'We always wear helmets when riding our bikes.', 'Kami selalu memakai helm saat mengendarai sepeda.', 'wear', ['wear', 'wears', 'wore', 'wearing'], 'Subjek "We" memakai "wear".'],
      ['Pemanasan Otot', 'Warm Up', '🤸', 'Stretching before exercise prevents painful injuries.', 'Peregangan sebelum olahraga mencegah cedera yang menyakitkan.', 'prevents', ['prevent', 'prevents', 'prevented', 'preventing'], 'Subjek tunggal "Stretching" memakai "prevents".'],
      ['Makanan Bergizi', 'Healthy Food', '🥗', 'Fresh vegetables give athletes plenty of energy.', 'Sayuran segar memberi atlet banyak energi.', 'give', ['give', 'gives', 'gave', 'giving'], 'Subjek jamak "Fresh vegetables" memakai "give".'],
      ['Tidur Cukup', 'Enough Sleep', '😴', 'Kids need nine hours of sleep every night.', 'Anak-anak membutuhkan sembilan jam tidur setiap malam.', 'need', ['need', 'needs', 'needed', 'needing'], 'Subjek jamak "Kids" memakai "need".'],
      ['Minum Air Putih', 'Drink Water', '🚰', 'Drinking water keeps your body cool and hydrated.', 'Minum air menjaga tubuhmu tetap sejuk dan terhidrasi.', 'keeps', ['keep', 'keeps', 'kept', 'keeping'], 'Subjek tunggal "Drinking water" memakai "keeps".'],
      ['Basket Seru', 'Basketball Fun', '🏀', 'She jumped high and threw the ball into the hoop.', 'Dia melompat tinggi dan melempar bola ke dalam ring.', 'threw', ['throw', 'threw', 'thrown', 'throws'], 'Bentuk lampau dari "throw" adalah "threw".'],
      ['Sikap Sportif', 'Fair Play', '🏆', 'True champions shake hands after every single match.', 'Juara sejati berjabat tangan setelah setiap pertandingan.', 'shake', ['shake', 'shakes', 'shook', 'shaking'], 'Subjek jamak "True champions" memakai "shake".'],
    ],
  },
  {
    seriesNum: 5,
    seriesIcon: '🎨',
    themes: [
      ['Melukis Kanvas', 'Canvas Painting', '🖌️', 'She painted a bright sunset with warm colors.', 'Dia melukis matahari terbenam yang cerah dengan warna hangat.', 'painted', ['paint', 'painted', 'painting', 'paints'], 'Gunakan "painted" untuk karya yang sudah selesai dibuat.'],
      ['Konser Musik', 'Music Concert', '🎸', 'The young guitarist played a cheerful melody on stage.', 'Gitaris muda itu memainkan melodi ceria di atas panggung.', 'played', ['play', 'played', 'playing', 'plays'], 'Gunakan "played" untuk konser yang sudah berlangsung.'],
      ['Origami Kertas', 'Paper Origami', '🦢', 'We folded colorful paper into cute little cranes.', 'Kami melipat kertas warna-warni menjadi burung bangau mungil yang lucu.', 'folded', ['fold', 'folded', 'folding', 'folds'], 'Kata kerja beraturan "fold" menjadi "folded".'],
      ['Fotografi Alam', 'Nature Photography', '📷', 'He took amazing photos of butterflies in the garden.', 'Dia mengambil foto kupu-kupu yang menakjubkan di taman.', 'took', ['take', 'took', 'taken', 'takes'], 'Bentuk lampau dari "take" adalah "took".'],
      ['Teater Sekolah', 'School Theater', '🎭', 'The students practiced their lines before the big show.', 'Para siswa berlatih dialog mereka sebelum pertunjukan besar.', 'practiced', ['practice', 'practiced', 'practicing', 'practices'], 'Gunakan "practiced" untuk latihan yang sudah dilakukan.'],
      ['Membuat Komik', 'Making Comics', '💬', 'I drew funny characters in my new sketchbook.', 'Aku menggambar karakter lucu di buku sketsa baruku.', 'drew', ['draw', 'drew', 'drawn', 'draws'], 'Bentuk lampau dari "draw" adalah "drew".'],
      ['Patung Tanah Liat', 'Clay Sculpture', '🏺', 'They shaped soft clay into beautiful small bowls.', 'Mereka membentuk tanah liat lembut menjadi mangkuk kecil yang indah.', 'shaped', ['shape', 'shaped', 'shaping', 'shapes'], 'Gunakan "shaped" untuk kejadian di masa lampau.'],
      ['Menari Bersama', 'Dancing Together', '💃', 'Everyone danced happily to the upbeat rhythm.', 'Semua orang menari dengan gembira mengikuti irama yang ceria.', 'danced', ['dance', 'danced', 'dancing', 'dances'], 'Gunakan "danced" untuk menceritakan acara yang sudah lewat.'],
      ['Paduan Suara', 'School Choir', '🎤', 'The choir sang a sweet song at the ceremony.', 'Paduan suara menyanyikan lagu manis pada upacara tersebut.', 'sang', ['sing', 'sang', 'sung', 'sings'], 'Bentuk lampau dari "sing" adalah "sang".'],
      ['Desain Poster', 'Poster Design', '🖍️', 'Bright posters attract attention on the school wall.', 'Poster yang cerah menarik perhatian di dinding sekolah.', 'attract', ['attract', 'attracts', 'attracted', 'attracting'], 'Subjek jamak "Bright posters" memakai "attract".'],
      ['Pameran Seni', 'Art Exhibition', '🖼️', 'Visitors admired the creative paintings in the hall.', 'Pengunjung mengagumi lukisan-lukisan kreatif di aula.', 'admired', ['admire', 'admired', 'admiring', 'admires'], 'Gunakan "admired" untuk pameran yang sudah berlangsung.'],
      ['Kerajinan Tangan', 'Handicrafts', '🧶', 'She knitted a warm scarf for her little sister.', 'Dia merajut syal hangat untuk adik perempuannya.', 'knitted', ['knit', 'knitted', 'knitting', 'knits'], 'Bentuk lampau dari "knit" adalah "knitted".'],
    ],
  },
  {
    seriesNum: 6,
    seriesIcon: '💻',
    themes: [
      ['Belajar Coding', 'Learning Coding', '👨‍💻', 'Coding teaches us how to solve problems step by step.', 'Coding mengajari kita cara memecahkan masalah langkah demi langkah.', 'teaches', ['teach', 'teaches', 'taught', 'teaching'], 'Subjek tunggal "Coding" memakai "teaches".'],
      ['Keamanan Internet', 'Internet Safety', '🔒', 'Never share your secret password with strangers online.', 'Jangan pernah membagikan kata sandi rahasiamu kepada orang asing secara online.', 'share', ['share', 'shares', 'shared', 'sharing'], 'Kalimat larangan ("Never ...") memakai kata kerja dasar "share".'],
      ['Membuat Game', 'Game Creation', '🎮', 'We designed a fun maze game using simple blocks.', 'Kami merancang game labirin seru menggunakan blok sederhana.', 'designed', ['design', 'designed', 'designing', 'designs'], 'Gunakan "designed" untuk proyek yang sudah dibuat.'],
      ['Kamera Digital', 'Digital Camera', '📸', 'Digital cameras save hundreds of photos on a memory card.', 'Kamera digital menyimpan ratusan foto di kartu memori.', 'save', ['save', 'saves', 'saved', 'saving'], 'Subjek jamak "Digital cameras" memakai "save".'],
      ['Belajar Online', 'Online Learning', '🎧', 'Students can watch educational videos from home.', 'Siswa dapat menonton video edukasi dari rumah.', 'watch', ['watch', 'watches', 'watched', 'watching'], 'Setelah "can", selalu gunakan kata kerja dasar ("watch").'],
      ['Printer 3D', '3D Printer', '🖨️', 'A 3D printer creates solid objects from digital models.', 'Printer 3D membuat benda padat dari model digital.', 'creates', ['create', 'creates', 'created', 'creating'], 'Subjek tunggal "A 3D printer" memakai "creates".'],
      ['Baterai & Daya', 'Battery Power', '🔋', 'Please charge the tablet before the battery runs out.', 'Tolong isi daya tablet sebelum baterainya habis.', 'charge', ['charge', 'charges', 'charged', 'charging'], 'Kalimat perintah ("Please ...") memakai kata kerja dasar "charge".'],
      ['Jaringan Wi-Fi', 'Wi-Fi Network', '📶', 'Fast internet connects classrooms around the globe.', 'Internet cepat menghubungkan ruang kelas di seluruh dunia.', 'connects', ['connect', 'connects', 'connected', 'connecting'], 'Subjek tunggal "Fast internet" memakai "connects".'],
      ['Animasi Kartun', 'Cartoon Animation', '🎬', 'Animators draw many frames to make characters move.', 'Animator menggambar banyak bingkai agar karakter bergerak.', 'draw', ['draw', 'draws', 'drew', 'drawing'], 'Subjek jamak "Animators" memakai "draw".'],
      ['E-Book Digital', 'Digital E-Book', '📱', 'Reading e-books saves paper and fits in your pocket.', 'Membaca e-book menghemat kertas dan muat di sakumu.', 'saves', ['save', 'saves', 'saved', 'saving'], 'Frasa tunggal "Reading e-books" memakai "saves".'],
      ['Drone Terbang', 'Flying Drone', '🛸', 'The small drone flew smoothly over the green field.', 'Drone kecil itu terbang mulus di atas lapangan hijau.', 'flew', ['fly', 'flew', 'flown', 'flies'], 'Bentuk lampau dari "fly" adalah "flew".'],
      ['Etika Digital', 'Digital Ethics', '💬', 'Always type kind and respectful comments online.', 'Selalu ketik komentar yang baik dan sopan secara online.', 'type', ['type', 'types', 'typed', 'typing'], 'Kalimat ajakan ("Always ...") memakai kata kerja dasar "type".'],
    ],
  },
  {
    seriesNum: 7,
    seriesIcon: '🌿',
    themes: [
      ['Daur Ulang Sampah', 'Recycling Waste', '♻️', 'Recycling plastic bottles helps keep our oceans clean.', 'Mendaur ulang botol plastik membantu menjaga lautan tetap bersih.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Recycling plastic bottles" memakai "helps".'],
      ['Menanam Pohon', 'Planting Trees', '🌱', 'Last week, our class planted twenty young trees.', 'Minggu lalu, kelas kami menanam dua puluh pohon muda.', 'planted', ['plant', 'planted', 'planting', 'plants'], 'Gunakan "planted" karena ada keterangan waktu "Last week".'],
      ['Hemat Listrik', 'Save Electricity', '💡', 'Turn off the lights when you leave the room.', 'Matikan lampu saat kamu meninggalkan ruangan.', 'Turn', ['Turn', 'Turns', 'Turned', 'Turning'], 'Kalimat perintah diawali kata kerja dasar ("Turn").'],
      ['Terumbu Karang', 'Coral Reefs', '🐠', 'Colorful fish live safely among the coral reefs.', 'Ikan warna-warni hidup aman di antara terumbu karang.', 'live', ['live', 'lives', 'lived', 'living'], 'Subjek jamak "Colorful fish" memakai "live".'],
      ['Hutan Hujan', 'Rainforest', '🦜', 'Tropical rainforests are home to thousands of rare birds.', 'Hutan hujan tropis adalah rumah bagi ribuan burung langka.', 'are', ['is', 'am', 'are', 'was'], 'Subjek jamak "Tropical rainforests" berpasangan dengan "are".'],
      ['Kompos Alami', 'Natural Compost', '🍂', 'Dry leaves turn into rich soil for garden plants.', 'Daun kering berubah menjadi tanah subur untuk tanaman kebun.', 'turn', ['turn', 'turns', 'turned', 'turning'], 'Subjek jamak "Dry leaves" memakai "turn".'],
      ['Hemat Air', 'Save Water', '🚿', 'Taking shorter showers saves gallons of clean water.', 'Mandi lebih singkat menghemat bergalon-galon air bersih.', 'saves', ['save', 'saves', 'saved', 'saving'], 'Frasa tunggal "Taking shorter showers" memakai "saves".'],
      ['Lebah Penyerbuk', 'Pollinator Bees', '🐝', 'Busy bees carry pollen from one flower to another.', 'Lebah yang sibuk membawa serbuk sari dari satu bunga ke bunga lain.', 'carry', ['carry', 'carries', 'carried', 'carrying'], 'Subjek jamak "Busy bees" memakai "carry".'],
      ['Tas Belanja Kain', 'Cloth Bags', '🛍️', 'Using cloth bags reduces plastic waste in cities.', 'Menggunakan tas kain mengurangi sampah plastik di kota.', 'reduces', ['reduce', 'reduces', 'reduced', 'reducing'], 'Frasa tunggal "Using cloth bags" memakai "reduces".'],
      ['Sungai Bersih', 'Clean River', '🏞️', 'Clean rivers provide fresh water for villages nearby.', 'Sungai bersih menyediakan air segar untuk desa di dekatnya.', 'provide', ['provide', 'provides', 'provided', 'providing'], 'Subjek jamak "Clean rivers" memakai "provide".'],
      ['Kupu-Kupu Indah', 'Beautiful Butterflies', '🦋', 'Caterpillars grow and transform into lovely butterflies.', 'Ulat tumbuh dan berubah menjadi kupu-kupu yang indah.', 'grow', ['grow', 'grows', 'grew', 'growing'], 'Subjek jamak "Caterpillars" memakai "grow".'],
      ['Hari Bumi', 'Earth Day', '🌎', 'Every April, people celebrate Earth Day around the world.', 'Setiap April, orang-orang merayakan Hari Bumi di seluruh dunia.', 'celebrate', ['celebrate', 'celebrates', 'celebrated', 'celebrating'], 'Subjek jamak "people" memakai "celebrate".'],
    ],
  },
  {
    seriesNum: 8,
    seriesIcon: '🏛️',
    themes: [
      ['Museum Sejarah', 'History Museum', '🏛️', 'We saw ancient coins and pottery at the museum.', 'Kami melihat koin kuno dan tembikar di museum.', 'saw', ['see', 'saw', 'seen', 'sees'], 'Bentuk lampau dari "see" adalah "saw".'],
      ['Candi Borobudur', 'Borobudur Temple', '🛕', 'Builders carved thousands of stone blocks centuries ago.', 'Para pembangun mengukir ribuan balok batu berabad-abad lalu.', 'carved', ['carve', 'carved', 'carving', 'carves'], 'Gunakan "carved" untuk kejadian sejarah di masa lampau.'],
      ['Penemu Lampu', 'Light Bulb Inventor', '💡', 'Thomas Edison worked hard to improve the electric bulb.', 'Thomas Edison bekerja keras untuk menyempurnakan lampu listrik.', 'worked', ['work', 'worked', 'working', 'works'], 'Gunakan "worked" untuk kisah sejarah masa lampau.'],
      ['Kapal Layar Kuno', 'Ancient Sailboat', '⛵', 'Brave sailors crossed wide oceans using wooden ships.', 'Pelaut pemberani menyeberangi lautan luas menggunakan kapal kayu.', 'crossed', ['cross', 'crossed', 'crossing', 'crosses'], 'Kata kerja beraturan "cross" menjadi "crossed".'],
      ['Piramida Mesir', 'Egyptian Pyramids', '🔺', 'The giant pyramids still stand tall in the desert.', 'Piramida raksasa masih berdiri tegak di gurun.', 'stand', ['stand', 'stands', 'stood', 'standing'], 'Subjek jamak "The giant pyramids" memakai "stand".'],
      ['Ksatria & Kastil', 'Knights & Castles', '🏰', 'Old stone castles protected towns long ago.', 'Kastil batu tua melindungi kota-kota pada zaman dahulu.', 'protected', ['protect', 'protected', 'protecting', 'protects'], 'Gunakan "protected" untuk kisah masa lalu.'],
      ['Penemuan Roda', 'Invention of Wheel', '🛞', 'The wheel changed how people traveled and carried goods.', 'Roda mengubah cara orang bepergian dan membawa barang.', 'changed', ['change', 'changed', 'changing', 'changes'], 'Gunakan "changed" untuk peristiwa sejarah.'],
      ['Perpustakaan Kuno', 'Ancient Library', '📜', 'Scholars wrote important books on paper scrolls.', 'Para cendekiawan menulis buku penting di gulungan kertas.', 'wrote', ['write', 'wrote', 'written', 'writes'], 'Bentuk lampau dari "write" adalah "wrote".'],
      ['Jam Matahari', 'Sundial Clock', '🕰️', 'People used shadows from the sun to tell time.', 'Orang-orang menggunakan bayangan matahari untuk mengetahui waktu.', 'used', ['use', 'used', 'using', 'uses'], 'Gunakan "used" untuk kebiasaan di masa lalu.'],
      ['Penjelajah Luar Angkasa', 'Space Explorers', '👨‍🚀', 'Astronauts landed on the Moon in 1969.', 'Astronot mendarat di Bulan pada tahun 1969.', 'landed', ['land', 'landed', 'landing', 'lands'], 'Gunakan "landed" karena ada tahun lampau ("1969").'],
      ['Pahlawan Nasional', 'National Heroes', '🎖️', 'We remember our heroes with pride and gratitude.', 'Kita mengenang para pahlawan dengan bangga dan rasa syukur.', 'remember', ['remember', 'remembers', 'remembered', 'remembering'], 'Subjek "We" memakai "remember".'],
      ['Warisan Budaya', 'Cultural Heritage', '🥁', 'Traditional music keeps our rich culture alive.', 'Musik tradisional menjaga budaya kita yang kaya tetap hidup.', 'keeps', ['keep', 'keeps', 'kept', 'keeping'], 'Subjek tunggal "Traditional music" memakai "keeps".'],
    ],
  },
  {
    seriesNum: 9,
    seriesIcon: '🍳',
    themes: [
      ['Membuat Pancake', 'Making Pancakes', '🥞', 'First, whisk the eggs and milk in a large bowl.', 'Pertama, kocok telur dan susu di dalam mangkuk besar.', 'whisk', ['whisk', 'whisks', 'whisked', 'whisking'], 'Kalimat resep/instruksi memakai kata kerja dasar ("whisk").'],
      ['Salad Buah Segar', 'Fresh Fruit Salad', '🍓', 'Cut the sweet strawberries into small bite-sized pieces.', 'Potong stroberi manis menjadi potongan kecil seukuran gigitan.', 'Cut', ['Cut', 'Cuts', 'Cutting', 'Cuted'], 'Kalimat instruksi diawali kata kerja dasar ("Cut").'],
      ['Roti Panggang', 'Toasted Bread', '🍞', 'Spread creamy butter on the warm toasted bread.', 'Oleskan mentega lembut di atas roti panggang yang hangat.', 'Spread', ['Spread', 'Spreads', 'Spreading', 'Spreaded'], 'Kalimat instruksi memakai kata kerja dasar ("Spread").'],
      ['Jus Jeruk Alami', 'Natural Orange Juice', '🍊', 'Squeeze fresh oranges to make a healthy morning drink.', 'Peras jeruk segar untuk membuat minuman pagi yang sehat.', 'Squeeze', ['Squeeze', 'Squeezes', 'Squeezed', 'Squeezing'], 'Kalimat instruksi memakai kata kerja dasar ("Squeeze").'],
      ['Sup Hangat', 'Warm Soup', '🍲', 'Mom simmered the vegetable soup for twenty minutes.', 'Ibu merebus sup sayuran dengan api kecil selama dua puluh menit.', 'simmered', ['simmer', 'simmered', 'simmering', 'simmers'], 'Gunakan "simmered" untuk kegiatan memasak yang sudah selesai.'],
      ['Kue Cokelat', 'Chocolate Cake', '🍫', 'We baked a delicious chocolate cake for Grandma.', 'Kami memanggang kue cokelat lezat untuk Nenek.', 'baked', ['bake', 'baked', 'baking', 'bakes'], 'Gunakan "baked" untuk kejadian yang sudah berlalu.'],
      ['Nasi Goreng Spesial', 'Special Fried Rice', '🍚', 'Add a pinch of salt and stir the rice well.', 'Tambahkan sejumput garam dan aduk nasi dengan baik.', 'Add', ['Add', 'Adds', 'Added', 'Adding'], 'Kalimat instruksi memakai kata kerja dasar ("Add").'],
      ['Es Krim Buah', 'Fruit Ice Cream', '🍨', 'Freeze the blended mango mixture for four hours.', 'Bekukan campuran mangga yang sudah diblender selama empat jam.', 'Freeze', ['Freeze', 'Freezes', 'Froze', 'Freezing'], 'Kalimat instruksi memakai kata kerja dasar ("Freeze").'],
      ['Menyiapkan Meja', 'Setting the Table', '🍽️', 'Place the forks on the left side of each plate.', 'Letakkan garpu di sisi kiri setiap piring.', 'Place', ['Place', 'Places', 'Placed', 'Placing'], 'Kalimat instruksi memakai kata kerja dasar ("Place").'],
      ['Mencuci Sayuran', 'Washing Vegetables', '🥬', 'Always wash fresh vegetables before cooking dinner.', 'Selalu cuci sayuran segar sebelum memasak makan malam.', 'wash', ['wash', 'washes', 'washed', 'washing'], 'Setelah "Always" pada kalimat perintah, gunakan "wash".'],
      ['Teh Melati', 'Jasmine Tea', '🫖', 'Pour hot water carefully into the ceramic teapot.', 'Tuangkan air panas dengan hati-hati ke dalam teko keramik.', 'Pour', ['Pour', 'Pours', 'Poured', 'Pouring'], 'Kalimat instruksi memakai kata kerja dasar ("Pour").'],
      ['Berbagi Makanan', 'Sharing Food', '🍱', 'Sharing homemade snacks makes recess time more fun.', 'Berbagi camilan buatan rumah membuat waktu istirahat lebih seru.', 'makes', ['make', 'makes', 'made', 'making'], 'Frasa tunggal "Sharing homemade snacks" memakai "makes".'],
    ],
  },
  {
    seriesNum: 10,
    seriesIcon: '🧩',
    themes: [
      ['Teka-Teki Logika', 'Logic Puzzles', '🧩', 'Solving puzzles sharpens our memory and focus.', 'Memecahkan teka-teki mengasah ingatan dan fokus kita.', 'sharpens', ['sharpen', 'sharpens', 'sharpened', 'sharpening'], 'Frasa tunggal "Solving puzzles" memakai "sharpens".'],
      ['Permainan Catur', 'Chess Game', '♟️', 'Each chess piece moves in a special pattern.', 'Setiap bidak catur bergerak dengan pola khusus.', 'moves', ['move', 'moves', 'moved', 'moving'], 'Subjek tunggal "Each chess piece" memakai "moves".'],
      ['Misteri Kunci Hilang', 'Missing Key Mystery', '🔑', 'The detective looked closely for clues under the mat.', 'Detektif itu mencari petunjuk dengan teliti di bawah keset.', 'looked', ['look', 'looked', 'looking', 'looks'], 'Gunakan "looked" untuk cerita misteri yang sudah terjadi.'],
      ['Sandi Rahasia', 'Secret Code', '🕵️', 'We decoded the secret message using a number chart.', 'Kami memecahkan pesan rahasia menggunakan tabel angka.', 'decoded', ['decode', 'decoded', 'decoding', 'decodes'], 'Gunakan "decoded" untuk kejadian yang sudah lewat.'],
      ['Piramida Angka', 'Number Pyramid', '🔢', 'Every number in the top row equals the sum below.', 'Setiap angka di baris atas sama dengan jumlah di bawahnya.', 'equals', ['equal', 'equals', 'equaled', 'equaling'], 'Subjek tunggal "Every number" memakai "equals".'],
      ['Labirin Kertas', 'Paper Maze', '🌀', 'She found the quickest path out of the tricky maze.', 'Dia menemukan jalan tercepat keluar dari labirin yang rumit.', 'found', ['find', 'found', 'finding', 'finds'], 'Bentuk lampau dari "find" adalah "found".'],
      ['Tebak Gambar', 'Picture Riddle', '🖼️', 'Look carefully at the details to spot the difference.', 'Lihat detailnya dengan teliti untuk menemukan perbedaannya.', 'Look', ['Look', 'Looks', 'Looked', 'Looking'], 'Kalimat perintah diawali kata kerja dasar ("Look").'],
      ['Menara Balok', 'Block Tower', '🧱', 'A wide base keeps the tall tower steady.', 'Dasar yang lebar menjaga menara tinggi tetap kokoh.', 'keeps', ['keep', 'keeps', 'kept', 'keeping'], 'Subjek tunggal "A wide base" memakai "keeps".'],
      ['Kotak Harta Karun', 'Treasure Box', '🪙', 'They unlocked the wooden chest and found gold coins.', 'Mereka membuka peti kayu dan menemukan koin emas.', 'unlocked', ['unlock', 'unlocked', 'unlocking', 'unlocks'], 'Gunakan "unlocked" untuk cerita yang sudah terjadi.'],
      ['Jam Pasir', 'Sand Timer', '⌛', 'Players must finish their turn before the sand runs out.', 'Pemain harus menyelesaikan gilirannya sebelum pasir habis.', 'finish', ['finish', 'finishes', 'finished', 'finishing'], 'Setelah "must", gunakan kata kerja dasar ("finish").'],
      ['Pola Warna', 'Color Patterns', '🟡', 'Red, blue, and yellow repeat in a neat pattern.', 'Merah, biru, dan kuning berulang dalam pola yang rapi.', 'repeat', ['repeat', 'repeats', 'repeated', 'repeating'], 'Subjek jamak "Red, blue, and yellow" memakai "repeat".'],
      ['Berpikir Kreatif', 'Creative Thinking', '💭', 'Asking good questions leads to smart new ideas.', 'Mengajukan pertanyaan yang baik menghasilkan ide-ide baru yang cerdas.', 'leads', ['lead', 'leads', 'led', 'leading'], 'Frasa tunggal "Asking good questions" memakai "leads".'],
    ],
  },
  {
    seriesNum: 11,
    seriesIcon: '🌟',
    themes: [
      ['Pidato Kelas', 'Class Speech', '🎙️', 'Speaking clearly helps everyone understand your ideas.', 'Berbicara dengan jelas membantu semua orang memahami idemu.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Speaking clearly" memakai "helps".'],
      ['Menulis Cerita', 'Story Writing', '✍️', 'Every great story needs a beginning, middle, and ending.', 'Setiap cerita hebat membutuhkan awal, tengah, dan akhir.', 'needs', ['need', 'needs', 'needed', 'needing'], 'Subjek tunggal "Every great story" memakai "needs".'],
      ['Membaca Cepat', 'Speed Reading', '📖', 'Reading every day builds a rich vocabulary.', 'Membaca setiap hari membangun kosakata yang kaya.', 'builds', ['build', 'builds', 'built', 'building'], 'Frasa tunggal "Reading every day" memakai "builds".'],
      ['Debat Ramah', 'Friendly Debate', '⚖️', 'Good listeners respect other people’s opinions.', 'Pendengar yang baik menghormati pendapat orang lain.', 'respect', ['respect', 'respects', 'respected', 'respecting'], 'Subjek jamak "Good listeners" memakai "respect".'],
      ['Proyek Kelompok', 'Group Project', '👥', 'We divided the tasks fairly among all team members.', 'Kami membagi tugas secara adil di antara semua anggota tim.', 'divided', ['divide', 'divided', 'dividing', 'divides'], 'Gunakan "divided" untuk proyek yang sudah dikerjakan.'],
      ['Presentasi Seru', 'Fun Presentation', '📊', 'Colorful slides made our science presentation exciting.', 'Slide warna-warni membuat presentasi sains kami menarik.', 'made', ['make', 'made', 'making', 'makes'], 'Bentuk lampau dari "make" adalah "made".'],
      ['Mengelola Waktu', 'Time Management', '📅', 'A daily schedule helps you finish homework on time.', 'Jadwal harian membantumu menyelesaikan PR tepat waktu.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Subjek tunggal "A daily schedule" memakai "helps".'],
      ['Percaya Diri', 'Self Confidence', '💪', 'Believe in yourself even when a task feels difficult.', 'Percayalah pada dirimu sendiri bahkan saat tugas terasa sulit.', 'Believe', ['Believe', 'Believes', 'Believed', 'Believing'], 'Kalimat ajakan diawali kata kerja dasar ("Believe").'],
      ['Menolong Teman', 'Helping Friends', '🤗', 'Kind words can brighten someone’s entire day.', 'Kata-kata baik bisa mencerahkan sepanjang hari seseorang.', 'brighten', ['brighten', 'brightens', 'brightened', 'brightening'], 'Setelah "can", gunakan kata kerja dasar ("brighten").'],
      ['Rasa Ingin Tahu', 'Curiosity', '🔎', 'Curious minds always discover wonderful new things.', 'Pikiran yang ingin tahu selalu menemukan hal-hal baru yang menakjubkan.', 'discover', ['discover', 'discovers', 'discovered', 'discovering'], 'Subjek jamak "Curious minds" memakai "discover".'],
      ['Target Belajar', 'Learning Goals', '🎯', 'Small daily steps lead to big achievements.', 'Langkah kecil setiap hari mengarah pada pencapaian besar.', 'lead', ['lead', 'leads', 'led', 'leading'], 'Subjek jamak "Small daily steps" memakai "lead".'],
      ['Wisuda & Masa Depan', 'Graduation & Future', '🎓', 'We are ready to face new adventures with a smile.', 'Kami siap menghadapi petualangan baru dengan senyuman.', 'are', ['is', 'am', 'are', 'was'], 'Subjek "We" berpasangan dengan "are".'],
    ],
  },
];

const modules = JSON.parse(fs.readFileSync(MODULES_PATH, 'utf8'));
const existingIds = new Set(modules.map((m) => m.id));
let addedCount = 0;

for (const s of SERIES) {
  s.themes.forEach((t, idx) => {
    const themeNum = s.seriesNum === 1 ? idx + 3 : idx + 1;
    const id = `l5-s${s.seriesNum}-t${themeNum}`;
    const [title, subtitle, icon, en1, id1, gramAns, gramOpts, gramTip] = t;
    const colorScheme = COLORS[(s.seriesNum + idx) % COLORS.length];

    const moduleJson = {
      id,
      title,
      titleEn: subtitle,
      introId: `Ayo baca dan pahami cerita tentang ${title}!`,
      items: [
        { id: `${id}-1`, en: subtitle, idWord: title, sentence: en1, sentenceId: id1, image: emojiSvg(icon) },
        { id: `${id}-2`, en: 'First', idWord: 'Pertama', sentence: `First, we learn about ${subtitle.toLowerCase()} together.`, sentenceId: `Pertama, kita belajar tentang ${title.toLowerCase()} bersama.`, image: emojiSvg(s.seriesIcon) },
        { id: `${id}-3`, en: 'Next', idWord: 'Berikutnya', sentence: `Next, we practice new English words with confidence.`, sentenceId: `Berikutnya, kita berlatih kosakata bahasa Inggris baru dengan percaya diri.`, image: emojiSvg('✨') },
        { id: `${id}-4`, en: 'Finally', idWord: 'Akhirnya', sentence: `Finally, we can tell this story clearly to our friends.`, sentenceId: `Akhirnya, kita bisa menceritakan kisah ini dengan jelas kepada teman-teman.`, image: emojiSvg('🌟') },
      ],
      grammar: [
        {
          prompt: en1.replace(new RegExp(`\\b${gramAns}\\b`, 'i'), '___'),
          answer: gramAns,
          options: gramOpts,
          tip: `💡 ${gramTip}`,
        },
      ],
    };

    fs.writeFileSync(path.join(DATA_DIR, `modul-${id}.json`), JSON.stringify(moduleJson, null, 2));

    if (!existingIds.has(id)) {
      modules.push({
        id,
        category: 'english',
        categoryTitle: 'Bahasa Inggris',
        categoryIcon: '🇬🇧',
        level: 'Level 5 • Mahir (11–12 Thn)',
        series: `Seri ${s.seriesNum}`,
        seriesIcon: s.seriesIcon,
        title,
        subtitle,
        description: `Seri ${s.seriesNum}: ${title}`,
        dataUrl: `/data/modul-${id}.json`,
        icon,
        color: colorScheme.color,
        borderColor: colorScheme.borderColor,
        isPremium: true,
        comingSoon: false,
      });
      existingIds.add(id);
      addedCount += 1;
    }
  });
}

fs.writeFileSync(MODULES_PATH, JSON.stringify(modules, null, 2));
console.log(`Added ${addedCount} new Level 5 modules. Total modules: ${modules.length}`);
