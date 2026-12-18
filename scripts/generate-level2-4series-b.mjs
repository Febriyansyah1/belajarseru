import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

// 48 more Level 2 themes (Seri 6 - Seri 9, 12 themes each) for ages 4-5
const THEMES = [
  // Seri 6: Hewan & Alam Lanjutan (12)
  ['l2b-birds', 'Burung', 'Birds', '🦜', [['owl', 'Owl', 'Burung Hantu', '🦉'], ['duck', 'Duck', 'Bebek', '🦆'], ['swan', 'Swan', 'Angsa', '🦢'], ['dove', 'Dove', 'Merpati', '🕊️'], ['hawk', 'Hawk', 'Elang', '🦅'], ['crow', 'Crow', 'Gagak', '🐦‍⬛'], ['chick', 'Chick', 'Anak Ayam', '🐥'], ['nest', 'Nest', 'Sarang', '🪹']]],
  ['l2b-bugs', 'Serangga', 'Bugs', '🐝', [['bee', 'Bee', 'Lebah', '🐝'], ['ant', 'Ant', 'Semut', '🐜'], ['fly', 'Fly', 'Lalat', '🪰'], ['worm', 'Worm', 'Cacing', '🪱'], ['moth', 'Moth', 'Ngengat', '🦋'], ['snail', 'Snail', 'Siput', '🐌'], ['web', 'Web', 'Jaring', '🕸️'], ['hive', 'Hive', 'Sarang Lebah', '🍯']]],
  ['l2b-pets', 'Peliharaan', 'Pets', '🐾', [['cat', 'Cat', 'Kucing', '🐱'], ['dog', 'Dog', 'Anjing', '🐶'], ['fish', 'Fish', 'Ikan', '🐠'], ['bird', 'Bird', 'Burung', '🦜'], ['mouse', 'Mouse', 'Tikus', '🐭'], ['cage', 'Cage', 'Kandang', '🏠'], ['bone', 'Bone', 'Tulang', '🦴'], ['paw', 'Paw', 'Kaki Hewan', '🐾']]],
  ['l2b-trees', 'Pohon & Daun', 'Trees', '🌳', [['tree', 'Tree', 'Pohon', '🌳'], ['pine', 'Pine', 'Pinus', '🌲'], ['palm', 'Palm', 'Palem', '🌴'], ['leaf', 'Leaf', 'Daun', '🍃'], ['root', 'Root', 'Akar', '🌱'], ['bark', 'Bark', 'Kulit Kayu', '🪵'], ['twig', 'Twig', 'Ranting', '🌿'], ['seed', 'Seed', 'Biji', '🌰']]],
  ['l2b-flowers', 'Bunga', 'Flowers', '🌸', [['rose', 'Rose', 'Mawar', '🌹'], ['lily', 'Lily', 'Lili', '🪷'], ['tulip', 'Tulip', 'Tulip', '🌷'], ['daisy', 'Daisy', 'Aster', '🌼'], ['bud', 'Bud', 'Kuncup', '🌷'], ['stem', 'Stem', 'Batang', '🌱'], ['petal', 'Petal', 'Kelopak', '🌸'], ['vase', 'Vase', 'Vas', '🏺']]],
  ['l2b-weather', 'Cuaca', 'Weather', '🌦️', [['sun', 'Sun', 'Matahari', '☀️'], ['rain', 'Rain', 'Hujan', '🌧️'], ['snow', 'Snow', 'Salju', '❄️'], ['wind', 'Wind', 'Angin', '💨'], ['fog', 'Fog', 'Kabut', '🌫️'], ['hail', 'Hail', 'Hujan Es', '🧊'], ['bolt', 'Bolt', 'Kilat', '⚡'], ['mist', 'Mist', 'Embun', '💧']]],
  ['l2b-water', 'Air & Laut', 'Water', '🌊', [['sea', 'Sea', 'Laut', '🌊'], ['lake', 'Lake', 'Danau', '🏞️'], ['pond', 'Pond', 'Kolam', '💧'], ['wave', 'Wave', 'Ombak', '🌊'], ['drop', 'Drop', 'Tetes', '💧'], ['well', 'Well', 'Sumur', '🪣'], ['ice', 'Ice', 'Es', '🧊'], ['foam', 'Foam', 'Busa', '🫧']]],
  ['l2b-land', 'Bentuk Bumi', 'Landforms', '⛰️', [['hill', 'Hill', 'Bukit', '⛰️'], ['peak', 'Peak', 'Puncak', '🏔️'], ['cave', 'Cave', 'Gua', '🕳️'], ['sand', 'Sand', 'Pasir', '🏖️'], ['mud', 'Mud', 'Lumpur', '🟤'], ['dust', 'Dust', 'Debu', '💨'], ['gold', 'Gold', 'Emas', '🪙'], ['gem', 'Gem', 'Permata', '💎']]],
  ['l2b-dino', 'Dinosaurus', 'Dinosaurs', '🦕', [['dino', 'Dino', 'Dino', '🦕'], ['trex', 'TRex', 'T-Rex', '🦖'], ['egg', 'Egg', 'Telur', '🥚'], ['bone', 'Bone', 'Tulang', '🦴'], ['tail', 'Tail', 'Ekor', '🦎'], ['claw', 'Claw', 'Cakar', '🐾'], ['roar', 'Roar', 'Auman', '🔊'], ['lava', 'Lava', 'Lava', '🌋']]],
  ['l2b-camping', 'Kemah', 'Camping', '⛺', [['tent', 'Tent', 'Tenda', '⛺'], ['fire', 'Fire', 'Api', '🔥'], ['map', 'Map', 'Peta', '🗺️'], ['lamp', 'Lamp', 'Lampu', '🔦'], ['bag', 'Bag', 'Tas', '🎒'], ['rope', 'Rope', 'Tali', '🪢'], ['hat', 'Hat', 'Topi', '👒'], ['boot', 'Boot', 'Sepatu Bot', '🥾']]],
  ['l2b-picnic', 'Piknik', 'Picnic', '🧺', [['mat', 'Mat', 'Tikar', '🟩'], ['cake', 'Cake', 'Kue', '🍰'], ['pear', 'Pear', 'Pir', '🍐'], ['plum', 'Plum', 'Plum', '🟣'], ['bun', 'Bun', 'Roti', '🍔'], ['tea', 'Tea', 'Teh', '🍵'], ['cup', 'Cup', 'Cangkir', '🥤'], ['park', 'Park', 'Taman', '🌳']]],
  ['l2b-recycle', 'Ramah Alam', 'Eco', '♻️', [['bin', 'Bin', 'Tempat Sampah', '🗑️'], ['can', 'Can', 'Kaleng', '🥫'], ['box', 'Box', 'Kardus', '📦'], ['jar', 'Jar', 'Kaca', '🫙'], ['bag', 'Bag', 'Tas Kain', '🛍️'], ['leaf', 'Leaf', 'Daun', '🍃'], ['save', 'Save', 'Hemat', '💧'], ['care', 'Care', 'Peduli', '❤️']]],

  // Seri 7: Rumah, Benda & Makanan (12)
  ['l2b-living', 'Ruang Tamu', 'Living Room', '🛋️', [['sofa', 'Sofa', 'Sofa', '🛋️'], ['tv', 'TV', 'TV', '📺'], ['rug', 'Rug', 'Karpet', '🟩'], ['lamp', 'Lamp', 'Lampu', '💡'], ['wall', 'Wall', 'Dinding', '🧱'], ['door', 'Door', 'Pintu', '🚪'], ['fan', 'Fan', 'Kipas', '💨'], ['bell', 'Bell', 'Bel', '🔔']]],
  ['l2b-dining', 'Meja Makan', 'Dining', '🍽️', [['fork', 'Fork', 'Garpu', '🍴'], ['spoon', 'Spoon', 'Sendok', '🥄'], ['knife', 'Knife', 'Pisau', '🔪'], ['bowl', 'Bowl', 'Mangkuk', '🥣'], ['dish', 'Dish', 'Piring', '🍽️'], ['cup', 'Cup', 'Cangkir', '☕'], ['mug', 'Mug', 'Gelasan', '🥛'], ['mat', 'Mat', 'Alas', '🟩']]],
  ['l2b-fruits3', 'Buah Segar', 'Fruits 3', '🍍', [['kiwi', 'Kiwi', 'Kiwi', '🥝'], ['lime', 'Lime', 'Jeruk Nipis', '🍋'], ['fig', 'Fig', 'Tin', '🟣'], ['date', 'Date', 'Kurma', '🟤'], ['pear', 'Pear', 'Pir', '🍐'], ['plum', 'Plum', 'Plum', '🟣'], ['nut', 'Nut', 'Kacang', '🥜'], ['corn', 'Corn', 'Jagung', '🌽']]],
  ['l2b-snacks', 'Camilan', 'Snacks', '🍿', [['chip', 'Chip', 'Keripik', '🥔'], ['pop', 'Popcorn', 'Popcorn', '🍿'], ['nut', 'Nut', 'Kacang', '🥜'], ['cake', 'Cake', 'Kue', '🍰'], ['pie', 'Pie', 'Pai', '🥧'], ['jam', 'Jam', 'Selai', '🍓'], ['mint', 'Mint', 'Permen Mint', '🍬'], ['tart', 'Tart', 'Kue Tart', '🥧']]],
  ['l2b-cooking', 'Memasak', 'Cooking', '👩‍🍳', [['mix', 'Mix', 'Aduk', '🥣'], ['boil', 'Boil', 'Rebus', '🍲'], ['bake', 'Bake', 'Panggang', '🍞'], ['fry', 'Fry', 'Goreng', '🍳'], ['chop', 'Chop', 'Potong', '🔪'], ['pour', 'Pour', 'Tuang', '🥛'], ['heat', 'Heat', 'Panaskan', '🔥'], ['chef', 'Chef', 'Koki', '👩‍🍳']]],
  ['l2b-wardrobe', 'Lemari', 'Wardrobe', '👗', [['coat', 'Coat', 'Mantel', '🧥'], ['vest', 'Vest', 'Rompi', '🦺'], ['tie', 'Tie', 'Dasi', '👔'], ['belt', 'Belt', 'Sabuk', '➰'], ['sock', 'Sock', 'Kaos Kaki', '🧦'], ['shoe', 'Shoe', 'Sepatu', '👟'], ['boot', 'Boot', 'Bot', '🥾'], ['hat', 'Hat', 'Topi', '👒']]],
  ['l2b-clean', 'Kebersihan', 'Clean', '🧹', [['mop', 'Mop', 'Pel', '🧹'], ['soap', 'Soap', 'Sabun', '🧼'], ['foam', 'Foam', 'Busa', '🫧'], ['wipe', 'Wipe', 'Lap', '🧻'], ['wash', 'Wash', 'Cuci', '💦'], ['dry', 'Dry', 'Kering', '☀️'], ['neat', 'Neat', 'Rapi', '✨'], ['tidy', 'Tidy', 'Bersih', '🏠']]],
  ['l2b-school2', 'Sekolah', 'School', '🏫', [['book', 'Book', 'Buku', '📖'], ['page', 'Page', 'Halaman', '📄'], ['desk', 'Desk', 'Meja', '🪑'], ['pen', 'Pen', 'Pulpen', '🖊️'], ['ink', 'Ink', 'Tinta', '🖋️'], ['tape', 'Tape', 'Selotip', '🩹'], ['glue', 'Glue', 'Lem', '🧴'], ['test', 'Quiz', 'Kuis', '📝']]],
  ['l2b-numbers2', 'Angka 19–20', 'Numbers 19-20', '💯', [['zero', 'Zero', 'Nol', '0️⃣'], ['ten', 'Ten', 'Sepuluh', '🔟'], ['pair', 'Pair', 'Sepasang', '👟'], ['half', 'Half', 'Setengah', '🌗'], ['more', 'More', 'Lebih', '➕'], ['less', 'Less', 'Kurang', '➖'], ['many', 'Many', 'Banyak', '🌟'], ['few', 'Few', 'Sedikit', '✨']]],
  ['l2b-colors3', 'Warna', 'Colors 3', '🎨', [['pink', 'Pink', 'Merah Muda', '🩷'], ['teal', 'Teal', 'Hijau Toska', '🩵'], ['gray', 'Gray', 'Abu-abu', '🩶'], ['gold', 'Gold', 'Emas', '🟡'], ['navy', 'Navy', 'Biru Tua', '🔵'], ['lime', 'Lime', 'Hijau Muda', '🟢'], ['plum', 'Plum', 'Ungu Tua', '🟣'], ['tan', 'Tan', 'Cokelat Muda', '🟤']]],
  ['l2b-toys2', 'Mainan', 'Toys 2', '🧸', [['doll', 'Doll', 'Boneka', '🪆'], ['ball', 'Ball', 'Bola', '⚽'], ['kite', 'Kite', 'Layangan', '🪁'], ['drum', 'Drum', 'Drum', '🥁'], ['yoyo', 'YoYo', 'Yoyo', '🪀'], ['dice', 'Dice', 'Dadu', '🎲'], ['card', 'Card', 'Kartu', '🃏'], ['game', 'Game', 'Gim', '🎮']]],
  ['l2b-gifts', 'Hadiah', 'Gifts', '🎁', [['gift', 'Gift', 'Hadiah', '🎁'], ['bow', 'Bow', 'Pita', '🎀'], ['box', 'Box', 'Kotak', '📦'], ['bag', 'Bag', 'Tas', '🛍️'], ['ring', 'Ring', 'Cincin', '💍'], ['pin', 'Pin', 'Pin', '📌'], ['card', 'Card', 'Kartu', '💌'], ['love', 'Love', 'Cinta', '❤️']]],

  // Seri 8: Kata Kerja, Sifat & Tubuh (12)
  ['l2b-body2', 'Tubuh', 'Body', '🧒', [['head', 'Head', 'Kepala', '🧒'], ['neck', 'Neck', 'Leher', '🦒'], ['arm', 'Arm', 'Lengan', '💪'], ['hand', 'Hand', 'Tangan', '✋'], ['leg', 'Leg', 'Kaki', '🦵'], ['foot', 'Foot', 'Telapak', '🦶'], ['knee', 'Knee', 'Lutut', '🦵'], ['back', 'Back', 'Punggung', '🧍']]],
  ['l2b-face2', 'Wajah', 'Face', '😊', [['eye', 'Eye', 'Mata', '👁️'], ['ear', 'Ear', 'Telinga', '👂'], ['nose', 'Nose', 'Hidung', '👃'], ['chin', 'Chin', 'Dagu', '🧒'], ['lip', 'Lip', 'Bibir', '👄'], ['hair', 'Hair', 'Rambut', '💇'], ['brow', 'Brow', 'Alis', '🤨'], ['wink', 'Wink', 'Kedip', '😉']]],
  ['l2b-act1', 'Aksi 1', 'Actions 1', '🏃', [['run', 'Run', 'Lari', '🏃'], ['jog', 'Jog', 'Lari Pelan', '🏃'], ['hop', 'Hop', 'Loncat', '🐇'], ['skip', 'Skip', 'Lompat Tali', '🤸'], ['spin', 'Spin', 'Putar', '💫'], ['bend', 'Bend', 'Bungkuk', '🙇'], ['turn', 'Turn', 'Belok', '↪️'], ['move', 'Move', 'Gerak', '💃']]],
  ['l2b-act2', 'Aksi 2', 'Actions 2', '🤝', [['give', 'Give', 'Beri', '🎁'], ['take', 'Take', 'Ambil', '🤲'], ['find', 'Find', 'Cari', '🔍'], ['hide', 'Hide', 'Sembunyi', '🙈'], ['seek', 'Seek', 'Temukan', '👀'], ['show', 'Show', 'Tunjuk', '👉'], ['make', 'Make', 'Buat', '🛠️'], ['save', 'Save', 'Simpan', '💾']]],
  ['l2b-act3', 'Aksi 3', 'Actions 3', '🗣️', [['ask', 'Ask', 'Tanya', '❓'], ['tell', 'Tell', 'Cerita', '🗣️'], ['call', 'Call', 'Panggil', '📞'], ['hear', 'Hear', 'Dengar', '👂'], ['sing', 'Sing', 'Nyanyi', '🎤'], ['hum', 'Hum', 'Senandung', '🎵'], ['yawn', 'Yawn', 'Menguap', '🥱'], ['sigh', 'Sigh', 'Hela Napas', '😮‍💨']]],
  ['l2b-adj1', 'Kata Sifat 1', 'Adjectives 1', '✨', [['good', 'Good', 'Baik', '👍'], ['nice', 'Nice', 'Bagus', '😊'], ['cute', 'Cute', 'Lucu', '🐱'], ['cool', 'Cool', 'Keren', '😎'], ['soft', 'Soft', 'Lembut', '🧸'], ['hard', 'Hard', 'Keras', '🪨'], ['loud', 'Loud', 'Keras Suara', '📢'], ['calm', 'Calm', 'Tenang', '😌']]],
  ['l2b-adj2', 'Kata Sifat 2', 'Adjectives 2', '🌟', [['high', 'High', 'Tinggi', '🏔️'], ['low', 'Low', 'Rendah', '🕳️'], ['wide', 'Wide', 'Lebar', '↔️'], ['thin', 'Thin', 'Tipis', '📄'], ['full', 'Full', 'Penuh', '🥛'], ['near', 'Near', 'Dekat', '📍'], ['far', 'Far', 'Jauh', '🔭'], ['deep', 'Deep', 'Dalam', '🌊']]],
  ['l2b-feel2', 'Perasaan 2', 'Feelings 2', '🤩', [['glad', 'Glad', 'Senang', '😄'], ['safe', 'Safe', 'Aman', '🛡️'], ['bold', 'Bold', 'Berani', '🦁'], ['kind', 'Kind', 'Ramah', '🤗'], ['wise', 'Wise', 'Bijak', '🦉'], ['keen', 'Keen', 'Antusias', '🤩'], ['sure', 'Sure', 'Yakin', '👍'], ['free', 'Free', 'Bebas', '🕊️']]],
  ['l2b-time2', 'Waktu 2', 'Time 2', '⏳', [['hour', 'Hour', 'Jam', '⏰'], ['noon', 'Noon', 'Siang', '☀️'], ['dusk', 'Dusk', 'Senja', '🌇'], ['dawn', 'Dawn', 'Subuh', '🌅'], ['past', 'Past', 'Lalu', '⏪'], ['next', 'Next', 'Berikut', '⏩'], ['ever', 'Ever', 'Pernah', '♾️'], ['once', 'Once', 'Sekali', '1️⃣']]],
  ['l2b-pos', 'Posisi', 'Positions', '📍', [['on', 'On', 'Di Atas', '⬆️'], ['in', 'In', 'Di Dalam', '📥'], ['by', 'By', 'Di Samping', '➡️'], ['to', 'To', 'Ke', '🎯'], ['from', 'From', 'Dari', '📤'], ['with', 'With', 'Dengan', '🤝'], ['over', 'Over', 'Melewati', '🌉'], ['back', 'Back', 'Kembali', '🔙']]],
  ['l2b-pronouns', 'Kata Ganti', 'Pronouns', '👤', [['you', 'You', 'Kamu', '👉'], ['me', 'Me', 'Saya', '🙋'], ['we', 'We', 'Kita', '🫂'], ['they', 'They', 'Mereka', '👥'], ['he', 'He', 'Dia (Lk)', '👦'], ['she', 'She', 'Dia (Pr)', '👧'], ['it', 'It', 'Itu', '📦'], ['all', 'All', 'Semua', '🌍']]],
  ['l2b-linkers', 'Kata Hubung', 'Connectors', '🔗', [['and', 'And', 'Dan', '➕'], ['or', 'Or', 'Atau', '🔀'], ['but', 'But', 'Tapi', '✋'], ['so', 'So', 'Jadi', '➡️'], ['if', 'If', 'Jika', '❓'], ['then', 'Then', 'Lalu', '⏩'], ['also', 'Also', 'Juga', '✨'], ['too', 'Too', 'Juga', '👍']]],

  // Seri 9: Dunia & Petualangan (12)
  ['l2b-city2', 'Kota 2', 'City 2', '🏙️', [['road', 'Road', 'Jalan', '🛣️'], ['lane', 'Lane', 'Jalur', '🛤️'], ['gate', 'Gate', 'Gerbang', '⛩️'], ['hall', 'Hall', 'Aula', '🏛️'], ['mall', 'Mall', 'Mal', '🏬'], ['mart', 'Mart', 'Toko', '🏪'], ['port', 'Port', 'Pelabuhan', '⚓'], ['yard', 'Yard', 'Halaman', '🏡']]],
  ['l2b-jobs2', 'Profesi 2', 'Jobs 2', '👷', [['maid', 'Helper', 'Asisten', '🧹'], ['cook', 'Cook', 'Juru Masak', '👩‍🍳'], ['vet', 'Vet', 'Dokter Hewan', '🐾'], ['boss', 'Leader', 'Pemimpin', '👔'], ['host', 'Host', 'Pemandu', '🎤'], ['hero', 'Hero', 'Pahlawan', '🦸'], ['star', 'Star', 'Bintang', '🌟'], ['team', 'Team', 'Tim', '🤝']]],
  ['l2b-veh2', 'Transportasi 2', 'Vehicles 2', '🚲', [['jeep', 'Jeep', 'Jip', '🚙'], ['tram', 'Tram', 'Trem', '🚊'], ['cart', 'Cart', 'Kereta Dorong', '🛒'], ['sled', 'Sled', 'Kereta Salju', '🛷'], ['raft', 'Raft', 'Rakit', '🛶'], ['jet', 'Jet', 'Jet', '✈️'], ['cab', 'Cab', 'Taksi', '🚕'], ['tire', 'Tire', 'Ban', '🛞']]],
  ['l2b-space2', 'Angkasa 2', 'Space 2', '🌌', [['sun', 'Sun', 'Matahari', '☀️'], ['moon', 'Moon', 'Bulan', '🌙'], ['star', 'Star', 'Bintang', '⭐'], ['sky', 'Sky', 'Langit', '🌌'], ['mars', 'Mars', 'Mars', '🔴'], ['orb', 'Planet', 'Planet', '🪐'], ['ship', 'Rocket', 'Roket', '🚀'], ['void', 'Space', 'Angkasa', '✨']]],
  ['l2b-sports2', 'Olahraga 2', 'Sports 2', '🏅', [['goal', 'Goal', 'Gol', '🥅'], ['race', 'Race', 'Balap', '🏁'], ['pass', 'Pass', 'Oper', '⚽'], ['hit', 'Hit', 'Pukul', '🏏'], ['bat', 'Bat', 'Pemukul', '⚾'], ['net', 'Net', 'Jaring', '🥅'], ['cup', 'Trophy', 'Piala', '🏆'], ['gold', 'Medal', 'Medali', '🥇']]],
  ['l2b-music2', 'Musik 2', 'Music 2', '🎶', [['beat', 'Beat', 'Irama', '🥁'], ['tune', 'Tune', 'Nada', '🎵'], ['band', 'Band', 'Band', '🎸'], ['harp', 'Harp', 'Harpa', '🪕'], ['jazz', 'Jazz', 'Jazz', '🎷'], ['rock', 'Rock', 'Musik Rock', '🎸'], ['clap', 'Clap', 'Tepuk', '👏'], ['echo', 'Echo', 'Gema', '🔊']]],
  ['l2b-art2', 'Karya Seni', 'Art 2', '🖌️', [['clay', 'Clay', 'Tanah Liat', '🏺'], ['bead', 'Bead', 'Manik', '📿'], ['yarn', 'Yarn', 'Benang', '🧶'], ['knit', 'Knit', 'Rajut', '🧣'], ['fold', 'Fold', 'Lipat', '📄'], ['line', 'Line', 'Garis', '📏'], ['dot', 'Dot', 'Titik', '🔵'], ['tint', 'Tint', 'Warna', '🎨']]],
  ['l2b-safety2', 'Aman & Selamat', 'Safety 2', '🛡️', [['stop', 'Stop', 'Berhenti', '🛑'], ['wait', 'Wait', 'Tunggu', '🟡'], ['look', 'Look', 'Lihat', '👀'], ['belt', 'Belt', 'Sabuk', '🚗'], ['sign', 'Sign', 'Rambu', '🚸'], ['exit', 'Exit', 'Keluar', '🚪'], ['help', 'Help', 'Tolong', '🆘'], ['safe', 'Safe', 'Aman', '🛡️']]],
  ['l2b-holiday', 'Liburan', 'Holiday', '✈️', [['trip', 'Trip', 'Wisata', '🧳'], ['tour', 'Tour', 'Tur', '🗺️'], ['camp', 'Camp', 'Kemah', '⛺'], ['swim', 'Swim', 'Renang', '🏊'], ['hike', 'Hike', 'Mendaki', '🥾'], ['pack', 'Pack', 'Kemas', '🎒'], ['stay', 'Stay', 'Menginap', '🏨'], ['rest', 'Rest', 'Santai', '🌴']]],
  ['l2b-world', 'Dunia Kita', 'Our World', '🌏', [['east', 'East', 'Timur', '🌅'], ['west', 'West', 'Barat', '🌇'], ['land', 'Land', 'Daratan', '🏞️'], ['sea', 'Sea', 'Lautan', '🌊'], ['life', 'Life', 'Kehidupan', '🌱'], ['hope', 'Hope', 'Harapan', '✨'], ['love', 'Love', 'Cinta', '❤️'], ['peace', 'Peace', 'Damai', '🕊️']]],
  ['l2b-story', 'Cerita Pendek', 'Short Story', '📖', [['once', 'Once', 'Suatu Hari', '📖'], ['hero', 'Hero', 'Pahlawan', '🦸'], ['king', 'King', 'Raja', '🤴'], ['wolf', 'Wolf', 'Serigala', '🐺'], ['wood', 'Woods', 'Hutan', '🌲'], ['gold', 'Gold', 'Emas', '🪙'], ['wish', 'Wish', 'Harapan', '⭐'], ['end', 'The End', 'Tamat', '🏁']]],
  ['l2b-daily-win', 'Semangat Belajar', 'Study Win', '🎓', [['read', 'Read', 'Baca', '📖'], ['spell', 'Spell', 'Eja', '🔤'], ['say', 'Say', 'Ucap', '🗣️'], ['try', 'Try', 'Coba', '💪'], ['pass', 'Pass', 'Lulus', '✅'], ['star', 'Star', 'Bintang', '⭐'], ['win', 'Win', 'Menang', '🏆'], ['yay', 'Hooray', 'Hore', '🎉']]],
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

  for (let i = 0; i < THEMES.length; i += 1) {
    const [id, title, subtitle, icon, items] = THEMES[i];
    const [color, borderColor] = COLORS[i % COLORS.length];
    const fileName = `modul-${id}.json`;
    const filePath = path.join(DATA_DIR, fileName);

    const payload = {
      id,
      title,
      titleEn: subtitle,
      introId: `Ayo belajar ${title.toLowerCase()} dalam bahasa Inggris!`,
      items: items.map(([itemId, en, idWord, emoji]) => ({
        id: itemId,
        en,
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
        level: 'Level 2 • Pemula (4–5 Thn)',
        title,
        subtitle,
        description: `Belajar ${title.toLowerCase()} & ejaannya dalam bahasa Inggris!`,
        dataUrl: `/data/${fileName}`,
        icon,
        color,
        borderColor,
        isPremium: true,
        comingSoon: false,
      });
    }
  }

  const firstLevel3Idx = existing.findIndex((m) => m.level && m.level.includes('Level 3'));
  const updated =
    firstLevel3Idx >= 0
      ? [...existing.slice(0, firstLevel3Idx), ...newEntries, ...existing.slice(firstLevel3Idx)]
      : [...existing, ...newEntries];

  await fs.writeFile(modulesPath, JSON.stringify(updated, null, 2), 'utf8');
  console.log(`Generated ${THEMES.length} Level 2 module files and added ${newEntries.length} entries to modules.json.`);
}

run();
