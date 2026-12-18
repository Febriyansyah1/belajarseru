import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

// 48 more Level 2 themes (Seri 14 - Seri 17, 12 themes each) for ages 4-5
const THEMES = [
  // Seri 14: Lingkungan & Komunitas (12)
  ['l2d-town', 'Lingkungan', 'Neighborhood', '🏘️', [['home', 'Home', 'Rumah', '🏠'], ['lane', 'Lane', 'Gang', '🛣️'], ['park', 'Park', 'Taman', '🏞️'], ['shop', 'Shop', 'Warung', '🏪'], ['post', 'Post', 'Pos', '📮'], ['tree', 'Tree', 'Pohon', '🌳'], ['gate', 'Gate', 'Gerbang', '⛩️'], ['bell', 'Bell', 'Bel', '🔔']]],
  ['l2d-clinic', 'Klinik', 'Clinic', '🩺', [['pill', 'Pill', 'Pil', '💊'], ['care', 'Care', 'Rawat', '🩹'], ['rest', 'Rest', 'Istirahat', '🛌'], ['mask', 'Mask', 'Masker', '😷'], ['wash', 'Wash', 'Cuci', '🧼'], ['soap', 'Soap', 'Sabun', '🧼'], ['heal', 'Heal', 'Sembuh', '❤️'], ['well', 'Well', 'Sehat', '💪']]],
  ['l2d-bakery2', 'Toko Kue 2', 'Bakery 2', '🧁', [['loaf', 'Loaf', 'Roti Tawar', '🍞'], ['roll', 'Roll', 'Roti Gulung', '🥐'], ['tart', 'Tart', 'Tart', '🥧'], ['cake', 'Cake', 'Kue', '🎂'], ['jam', 'Jam', 'Selai', '🍓'], ['milk', 'Milk', 'Susu', '🥛'], ['oven', 'Oven', 'Oven', '🔥'], ['chef', 'Chef', 'Koki', '👩‍🍳']]],
  ['l2d-cafe', 'Kedai Minum', 'Cafe', '☕', [['cup', 'Cup', 'Cangkir', '☕'], ['mug', 'Mug', 'Mug', '🥛'], ['tea', 'Tea', 'Teh', '🍵'], ['ice', 'Ice', 'Es', '🧊'], ['cake', 'Cake', 'Kue', '🍰'], ['bun', 'Bun', 'Roti', '🥐'], ['seat', 'Seat', 'Kursi', '🪑'], ['bill', 'Bill', 'Nota', '🧾']]],
  ['l2d-bank', 'Menabung', 'Saving', '🏦', [['coin', 'Coin', 'Koin', '🪙'], ['cash', 'Cash', 'Uang', '💵'], ['bank', 'Bank', 'Bank', '🏦'], ['save', 'Save', 'Tabung', '🐷'], ['safe', 'Safe', 'Brankas', '🔒'], ['gold', 'Gold', 'Emas', '🟡'], ['card', 'Card', 'Kartu', '💳'], ['rich', 'Rich', 'Hemat', '🌟']]],
  ['l2d-station', 'Terminal', 'Terminal', '🚌', [['bus', 'Bus', 'Bus', '🚌'], ['van', 'Van', 'Angkot', '🚐'], ['cab', 'Cab', 'Taksi', '🚕'], ['stop', 'Stop', 'Halte', '🚏'], ['seat', 'Seat', 'Kursi', '💺'], ['pass', 'Pass', 'Tiket', '🎫'], ['wait', 'Wait', 'Tunggu', '⏳'], ['ride', 'Ride', 'Naik', '🛣️']]],
  ['l2d-harbor2', 'Dermaga', 'Pier', '⚓', [['pier', 'Pier', 'Dermaga', '🪵'], ['boat', 'Boat', 'Perahu', '⛵'], ['ship', 'Ship', 'Kapal', '🚢'], ['buoy', 'Buoy', 'Pelampung', '🛟'], ['wave', 'Wave', 'Ombak', '🌊'], ['fish', 'Fish', 'Ikan', '🐟'], ['crab', 'Crab', 'Kepiting', '🦀'], ['rope', 'Rope', 'Tali', '🪢']]],
  ['l2d-farm3', 'Kebun Buah', 'Orchard', '🍎', [['tree', 'Tree', 'Pohon', '🌳'], ['pear', 'Pear', 'Pir', '🍐'], ['plum', 'Plum', 'Plum', '🟣'], ['lime', 'Lime', 'Jeruk Nipis', '🍋'], ['fig', 'Fig', 'Buah Tin', '🟣'], ['pick', 'Pick', 'Petik', '🧺'], ['ripe', 'Ripe', 'Matang', '🍎'], ['farm', 'Farm', 'Kebun', '🚜']]],
  ['l2d-zoo2', 'Taman Safari', 'Safari 2', '🦓', [['lion', 'Lion', 'Singa', '🦁'], ['bear', 'Bear', 'Beruang', '🐻'], ['wolf', 'Wolf', 'Serigala', '🐺'], ['deer', 'Deer', 'Rusa', '🦌'], ['puma', 'Puma', 'Puma', '🐆'], ['jeep', 'Jeep', 'Jip', '🚙'], ['lens', 'Camera', 'Kamera', '📷'], ['wild', 'Wild', 'Liar', '🌿']]],
  ['l2d-park2', 'Taman Kota', 'City Park', '🏞️', [['path', 'Path', 'Jalan Setapak', '🛣️'], ['lawn', 'Lawn', 'Rumput', '🌱'], ['pond', 'Pond', 'Kolam', '💧'], ['duck', 'Duck', 'Bebek', '🦆'], ['kite', 'Kite', 'Layangan', '🪁'], ['ball', 'Ball', 'Bola', '⚽'], ['jog', 'Jog', 'Lari', '🏃'], ['tree', 'Tree', 'Pohon', '🌳']]],
  ['l2d-fire', 'Siaga Api', 'Fire Safety', '🚒', [['fire', 'Fire', 'Api', '🔥'], ['hose', 'Hose', 'Selang', '🚿'], ['foam', 'Foam', 'Busa', '🫧'], ['suit', 'Suit', 'Baju', '🧥'], ['helm', 'Helm', 'Helm', '🪖'], ['bell', 'Bell', 'Alarm', '🚨'], ['exit', 'Exit', 'Keluar', '🚪'], ['safe', 'Safe', 'Selamat', '🛡️']]],
  ['l2d-help', 'Tolong Menolong', 'Helping', '🤝', [['help', 'Help', 'Tolong', '🤝'], ['care', 'Care', 'Peduli', '❤️'], ['kind', 'Kind', 'Baik', '😊'], ['give', 'Give', 'Beri', '🎁'], ['share', 'Share', 'Berbagi', '🫶'], ['team', 'Team', 'Tim', '👥'], ['hope', 'Hope', 'Harapan', '✨'], ['love', 'Love', 'Sayang', '🥰']]],

  // Seri 15: Alam, Cuaca & Eksplorasi (12)
  ['l2d-rain', 'Musim Hujan', 'Rainy Day', '🌧️', [['rain', 'Rain', 'Hujan', '🌧️'], ['drop', 'Drop', 'Tetes', '💧'], ['pond', 'Pond', 'Genangan', '🌊'], ['coat', 'Coat', 'Jas Hujan', '🧥'], ['boot', 'Boot', 'Sepatu Bot', '🥾'], ['cold', 'Cold', 'Dingin', '🥶'], ['soup', 'Soup', 'Sup', '🍲'], ['home', 'Home', 'Rumah', '🏠']]],
  ['l2d-sun', 'Hari Cerah', 'Sunny Day', '☀️', [['sun', 'Sun', 'Matahari', '☀️'], ['warm', 'Warm', 'Hangat', '🌤️'], ['blue', 'Blue', 'Biru', '🔵'], ['hat', 'Hat', 'Topi', '👒'], ['swim', 'Swim', 'Renang', '🏊'], ['sand', 'Sand', 'Pasir', '🏖️'], ['cone', 'Cone', 'Es Krim', '🍦'], ['play', 'Play', 'Main', '⚽']]],
  ['l2d-wind', 'Hari Berangin', 'Windy Day', '💨', [['wind', 'Wind', 'Angin', '💨'], ['kite', 'Kite', 'Layangan', '🪁'], ['leaf', 'Leaf', 'Daun', '🍃'], ['flag', 'Flag', 'Bendera', '🚩'], ['sail', 'Sail', 'Layar', '⛵'], ['mill', 'Mill', 'Kincir', '🌀'], ['cool', 'Cool', 'Sejuk', '🌬️'], ['fly', 'Fly', 'Terbang', '🕊️']]],
  ['l2d-snow', 'Musim Salju', 'Snowy Day', '❄️', [['snow', 'Snow', 'Salju', '❄️'], ['ice', 'Ice', 'Es', '🧊'], ['sled', 'Sled', 'Kereta Salju', '🛷'], ['ski', 'Ski', 'Ski', '🎿'], ['coat', 'Coat', 'Mantel', '🧥'], ['fire', 'Fire', 'Perapian', '🔥'], ['mug', 'Cocoa', 'Cokelat', '☕'], ['ball', 'Snowball', 'Bola Salju', '⚪']]],
  ['l2d-hill', 'Mendaki Bukit', 'Hiking', '🥾', [['hill', 'Hill', 'Bukit', '⛰️'], ['peak', 'Peak', 'Puncak', '🏔️'], ['path', 'Path', 'Jalur', '🥾'], ['map', 'Map', 'Peta', '🗺️'], ['pine', 'Pine', 'Pinus', '🌲'], ['hawk', 'Hawk', 'Elang', '🦅'], ['view', 'View', 'Pemandangan', '👀'], ['rest', 'Rest', 'Istirahat', '💧']]],
  ['l2d-river', 'Sungai Jernih', 'River', '🏞️', [['flow', 'Flow', 'Aliran', '🌊'], ['rock', 'Rock', 'Batu', '🪨'], ['fish', 'Fish', 'Ikan', '🐟'], ['frog', 'Frog', 'Katak', '🐸'], ['boat', 'Canoe', 'Kano', '🛶'], ['oar', 'Oar', 'Dayung', '🪵'], ['fern', 'Fern', 'Pakis', '🌿'], ['cool', 'Cool', 'Segar', '💧']]],
  ['l2d-island', 'Pulau Indah', 'Island', '🏝️', [['isle', 'Island', 'Pulau', '🏝️'], ['palm', 'Palm', 'Kelapa', '🌴'], ['nut', 'Coconut', 'Buah Kelapa', '🥥'], ['crab', 'Crab', 'Kepiting', '🦀'], ['shell', 'Shell', 'Kerang', '🐚'], ['sand', 'Sand', 'Pasir', '🏖️'], ['ship', 'Ship', 'Kapal', '🚢'], ['reef', 'Reef', 'Karang', '🪸']]],
  ['l2d-volcano', 'Gunung Api', 'Volcano', '🌋', [['lava', 'Lava', 'Lava', '🌋'], ['ash', 'Ash', 'Abu', '🌫️'], ['heat', 'Heat', 'Panas', '🔥'], ['rock', 'Rock', 'Batu', '🪨'], ['peak', 'Peak', 'Puncak', '⛰️'], ['smoke', 'Smoke', 'Asap', '💨'], ['loud', 'Loud', 'Keras', '💥'], ['safe', 'Safe', 'Aman', '🛡️']]],
  ['l2d-moon', 'Bulan & Bintang', 'Moonlight', '🌕', [['moon', 'Moon', 'Bulan', '🌕'], ['star', 'Star', 'Bintang', '⭐'], ['glow', 'Glow', 'Cahaya', '✨'], ['dark', 'Dark', 'Gelap', '🌑'], ['owl', 'Owl', 'Burung Hantu', '🦉'], ['bat', 'Bat', 'Kelelawar', '🦇'], ['camp', 'Camp', 'Kemah', '⛺'], ['calm', 'Calm', 'Tenang', '😌']]],
  ['l2d-earth2', 'Bumi Hijau', 'Green Earth', '🌱', [['seed', 'Seed', 'Benih', '🌱'], ['soil', 'Soil', 'Tanah', '🟤'], ['rain', 'Rain', 'Hujan', '🌧️'], ['sun', 'Sun', 'Matahari', '☀️'], ['leaf', 'Leaf', 'Daun', '🍃'], ['tree', 'Tree', 'Pohon', '🌳'], ['air', 'Air', 'Udara', '💨'], ['life', 'Life', 'Kehidupan', '🌍']]],
  ['l2d-bug2', 'Kumbang & Lebah', 'Insects', '🐞', [['bee', 'Bee', 'Lebah', '🐝'], ['hive', 'Hive', 'Sarang', '🍯'], ['ant', 'Ant', 'Semut', '🐜'], ['moth', 'Moth', 'Ngengat', '🦋'], ['worm', 'Worm', 'Cacing', '🪱'], ['slug', 'Slug', 'Siput', '🐌'], ['web', 'Web', 'Jaring', '🕸️'], ['leaf', 'Leaf', 'Daun', '🍃']]],
  ['l2d-bird2', 'Sarang Burung', 'Bird Nest', '🪹', [['nest', 'Nest', 'Sarang', '🪹'], ['egg', 'Egg', 'Telur', '🥚'], ['twig', 'Twig', 'Ranting', '🌿'], ['wing', 'Wing', 'Sayap', '🕊️'], ['beak', 'Beak', 'Paruh', '🐤'], ['fly', 'Fly', 'Terbang', '🦅'], ['sing', 'Sing', 'Berkicau', '🎶'], ['tree', 'Tree', 'Pohon', '🌳']]],

  // Seri 16: Bahasa, Matematika & Logika (12)
  ['l2d-math1', 'Tambah & Kurang', 'Math Fun', '➕', [['plus', 'Plus', 'Tambah', '➕'], ['less', 'Minus', 'Kurang', '➖'], ['same', 'Equal', 'Sama', '🟰'], ['one', 'One', 'Satu', '1️⃣'], ['two', 'Two', 'Dua', '2️⃣'], ['five', 'Five', 'Lima', '5️⃣'], ['ten', 'Ten', 'Sepuluh', '🔟'], ['sum', 'Total', 'Jumlah', '💯']]],
  ['l2d-order', 'Urutan', 'Order', '🥇', [['one', 'First', 'Pertama', '🥇'], ['two', 'Second', 'Kedua', '🥈'], ['next', 'Next', 'Berikut', '⏩'], ['last', 'Last', 'Terakhir', '🏁'], ['top', 'Top', 'Paling Atas', '⬆️'], ['end', 'End', 'Akhir', '🔚'], ['line', 'Line', 'Baris', '📏'], ['turn', 'Turn', 'Giliran', '🔄']]],
  ['l2d-pair', 'Pasangan', 'Pairs', '👯', [['shoe', 'Shoes', 'Sepatu', '👟'], ['sock', 'Socks', 'Kaos Kaki', '🧦'], ['eye', 'Eyes', 'Mata', '👀'], ['hand', 'Hands', 'Tangan', '🙌'], ['twin', 'Twin', 'Kembar', '👯'], ['same', 'Same', 'Sama', '🟰'], ['both', 'Both', 'Keduanya', '✌️'], ['two', 'Two', 'Dua', '2️⃣']]],
  ['l2d-color4', 'Campur Warna', 'Mix Colors', '🎨', [['red', 'Red', 'Merah', '🔴'], ['blue', 'Blue', 'Biru', '🔵'], ['pink', 'Pink', 'Merah Muda', '🩷'], ['teal', 'Teal', 'Toska', '🩵'], ['gold', 'Gold', 'Emas', '🟡'], ['gray', 'Gray', 'Abu-abu', '🩶'], ['mix', 'Mix', 'Campur', '🎨'], ['art', 'Art', 'Seni', '🖼️']]],
  ['l2d-shape3', 'Geometri', 'Geometry', '🔺', [['line', 'Line', 'Garis', '📏'], ['dot', 'Dot', 'Titik', '🔵'], ['side', 'Side', 'Sisi', '🟦'], ['cone', 'Cone', 'Kerucut', '🍦'], ['cube', 'Cube', 'Kubus', '🧊'], ['oval', 'Oval', 'Lonjong', '🥚'], ['star', 'Star', 'Bintang', '⭐'], ['ring', 'Ring', 'Cincin', '⭕']]],
  ['l2d-clock', 'Jam & Menit', 'Clock', '⏰', [['hour', 'Hour', 'Jam', '⏰'], ['tick', 'Tick', 'Detik', '⏱️'], ['noon', 'Noon', 'Siang', '☀️'], ['dawn', 'Dawn', 'Pagi', '🌅'], ['dusk', 'Dusk', 'Sore', '🌇'], ['late', 'Late', 'Malam', '🌙'], ['now', 'Now', 'Sekarang', '📍'], ['soon', 'Soon', 'Sebentar', '⏩']]],
  ['l2d-read1', 'Kata 3 Huruf 1', '3-Letter 1', '🔤', [['cat', 'Cat', 'Kucing', '🐱'], ['dog', 'Dog', 'Anjing', '🐶'], ['pig', 'Pig', 'Babi', '🐷'], ['cow', 'Cow', 'Sapi', '🐮'], ['hen', 'Hen', 'Ayam', '🐔'], ['bee', 'Bee', 'Lebah', '🐝'], ['ant', 'Ant', 'Semut', '🐜'], ['owl', 'Owl', 'Burung Hantu', '🦉']]],
  ['l2d-read2', 'Kata 3 Huruf 2', '3-Letter 2', '📖', [['sun', 'Sun', 'Matahari', '☀️'], ['sky', 'Sky', 'Langit', '🌌'], ['sea', 'Sea', 'Laut', '🌊'], ['ice', 'Ice', 'Es', '🧊'], ['mud', 'Mud', 'Lumpur', '🟤'], ['log', 'Log', 'Kayu', '🪵'], ['gem', 'Gem', 'Permata', '💎'], ['key', 'Key', 'Kunci', '🔑']]],
  ['l2d-read3', 'Kata 3 Huruf 3', '3-Letter 3', '🍎', [['egg', 'Egg', 'Telur', '🥚'], ['bun', 'Bun', 'Roti', '🍔'], ['pie', 'Pie', 'Pai', '🥧'], ['jam', 'Jam', 'Selai', '🍓'], ['tea', 'Tea', 'Teh', '🍵'], ['cup', 'Cup', 'Cangkir', '☕'], ['pan', 'Pan', 'Wajan', '🍳'], ['pot', 'Pot', 'Panci', '🍲']]],
  ['l2d-read4', 'Kata 3 Huruf 4', '3-Letter 4', '🚗', [['car', 'Car', 'Mobil', '🚗'], ['bus', 'Bus', 'Bus', '🚌'], ['van', 'Van', 'Van', '🚐'], ['cab', 'Cab', 'Taksi', '🚕'], ['jet', 'Jet', 'Jet', '✈️'], ['map', 'Map', 'Peta', '🗺️'], ['bag', 'Bag', 'Tas', '🎒'], ['hat', 'Hat', 'Topi', '👒']]],
  ['l2d-read5', 'Kata 4 Huruf 1', '4-Letter 1', '🌟', [['book', 'Book', 'Buku', '📖'], ['desk', 'Desk', 'Meja', '🪑'], ['lamp', 'Lamp', 'Lampu', '💡'], ['door', 'Door', 'Pintu', '🚪'], ['sofa', 'Sofa', 'Sofa', '🛋️'], ['room', 'Room', 'Kamar', '🛏️'], ['home', 'Home', 'Rumah', '🏠'], ['yard', 'Yard', 'Halaman', '🏡']]],
  ['l2d-read6', 'Kata 4 Huruf 2', '4-Letter 2', '🎈', [['play', 'Play', 'Main', '🧸'], ['game', 'Game', 'Gim', '🎮'], ['doll', 'Doll', 'Boneka', '🪆'], ['ball', 'Ball', 'Bola', '⚽'], ['kite', 'Kite', 'Layangan', '🪁'], ['drum', 'Drum', 'Drum', '🥁'], ['song', 'Song', 'Lagu', '🎵'], ['gift', 'Gift', 'Kado', '🎁']]],

  // Seri 17: Karakter, Emosi & Kalimat (12)
  ['l2d-hero', 'Karakter Baik', 'Good Traits', '🦸', [['kind', 'Kind', 'Baik Hati', '🫶'], ['fair', 'Fair', 'Adil', '⚖️'], ['wise', 'Wise', 'Bijak', '🦉'], ['bold', 'Bold', 'Berani', '🦁'], ['calm', 'Calm', 'Tenang', '😌'], ['neat', 'Neat', 'Rapi', '✨'], ['true', 'True', 'Jujur', '✅'], ['hero', 'Hero', 'Pahlawan', '🦸']]],
  ['l2d-smile', 'Senyum & Tawa', 'Smiles', '😁', [['grin', 'Grin', 'Nyengir', '😁'], ['glad', 'Glad', 'Senang', '😄'], ['glee', 'Glee', 'Riang', '🥳'], ['love', 'Love', 'Sayang', '😍'], ['hug', 'Hug', 'Peluk', '🤗'], ['kiss', 'Kiss', 'Cium', '😘'], ['wink', 'Wink', 'Kedip', '😉'], ['cool', 'Cool', 'Keren', '😎']]],
  ['l2d-care', 'Peduli Teman', 'Caring', '🫂', [['help', 'Help', 'Bantu', '🤝'], ['mend', 'Mend', 'Perbaiki', '🩹'], ['hold', 'Hold', 'Pegang', '🤝'], ['give', 'Give', 'Beri', '🎁'], ['save', 'Save', 'Tolong', '🛟'], ['feed', 'Feed', 'Beri Makan', '🍼'], ['warm', 'Warm', 'Hangat', '☕'], ['safe', 'Safe', 'Aman', '🛡️']]],
  ['l2d-think', 'Berpikir', 'Thinking', '🤔', [['idea', 'Idea', 'Ide', '💡'], ['plan', 'Plan', 'Rencana', '🗺️'], ['know', 'Know', 'Tahu', '🧠'], ['seek', 'Seek', 'Cari', '🔍'], ['find', 'Find', 'Temukan', '✨'], ['quiz', 'Quiz', 'Kuis', '❓'], ['test', 'Test', 'Uji', '📝'], ['pass', 'Pass', 'Lulus', '✅']]],
  ['l2d-talk', 'Berbicara', 'Speaking', '🗣️', [['talk', 'Talk', 'Bicara', '🗣️'], ['chat', 'Chat', 'Ngobrol', '💬'], ['tell', 'Tell', 'Cerita', '📖'], ['ask', 'Ask', 'Tanya', '❓'], ['call', 'Call', 'Panggil', '📞'], ['hear', 'Hear', 'Dengar', '👂'], ['word', 'Word', 'Kata', '🔤'], ['name', 'Name', 'Nama', '🪪']]],
  ['l2d-work', 'Bekerja Sama', 'Teamwork', '🤝', [['team', 'Team', 'Tim', '👥'], ['join', 'Join', 'Gabung', '🫂'], ['lead', 'Lead', 'Pimpin', '🚩'], ['work', 'Work', 'Kerja', '🛠️'], ['goal', 'Goal', 'Tujuan', '🎯'], ['race', 'Race', 'Lomba', '🏁'], ['win', 'Win', 'Menang', '🏆'], ['clap', 'Clap', 'Tepuk', '👏']]],
  ['l2d-move2', 'Gerak Cepat', 'Fast Moves', '⚡', [['dash', 'Dash', 'Lari Cepat', '💨'], ['zoom', 'Zoom', 'Meluncur', '🚀'], ['leap', 'Leap', 'Lompat Jauh', '🤸'], ['spin', 'Spin', 'Berputar', '💫'], ['flip', 'Flip', 'Jungkir', '🤸'], ['rush', 'Rush', 'Cepat', '🏃'], ['fast', 'Fast', 'Cepat', '🐇'], ['go', 'Go', 'Maju', '🟢']]],
  ['l2d-rest', 'Santai', 'Relaxing', '😌', [['rest', 'Rest', 'Istirahat', '😌'], ['nap', 'Nap', 'Tidur Siang', '😴'], ['yawn', 'Yawn', 'Menguap', '🥱'], ['sit', 'Sit', 'Duduk', '🪑'], ['sofa', 'Sofa', 'Sofa', '🛋️'], ['tea', 'Tea', 'Teh', '🍵'], ['read', 'Read', 'Baca', '📖'], ['calm', 'Calm', 'Tenang', '🌿']]],
  ['l2d-fest', 'Hari Raya', 'Festivals', '🎆', [['fest', 'Festival', 'Festival', '🎊'], ['fair', 'Fair', 'Pasar Malam', '🎡'], ['flag', 'Flag', 'Bendera', '🚩'], ['lamp', 'Lantern', 'Lentera', '🏮'], ['gift', 'Gift', 'Hadiah', '🎁'], ['cake', 'Cake', 'Kue', '🎂'], ['song', 'Song', 'Lagu', '🎶'], ['joy', 'Joy', 'Sukacita', '🥳']]],
  ['l2d-gold', 'Harta Karun', 'Treasure', '💎', [['gold', 'Gold', 'Emas', '🪙'], ['gem', 'Gem', 'Permata', '💎'], ['ruby', 'Ruby', 'Rubi', '♦️'], ['ring', 'Ring', 'Cincin', '💍'], ['coin', 'Coin', 'Koin', '🪙'], ['map', 'Map', 'Peta', '🗺️'], ['key', 'Key', 'Kunci', '🔑'], ['box', 'Chest', 'Peti', '🧰']]],
  ['l2d-future', 'Masa Depan', 'Future', '🚀', [['grow', 'Grow', 'Tumbuh', '🌱'], ['wish', 'Wish', 'Harapan', '🌠'], ['hope', 'Hope', 'Harap', '✨'], ['aim', 'Aim', 'Cita-cita', '🎯'], ['rise', 'Rise', 'Bangkit', '☀️'], ['soar', 'Soar', 'Terbang', '🦅'], ['star', 'Star', 'Bintang', '🌟'], ['win', 'Win', 'Berhasil', '🏆']]],
  ['l2d-grad', 'Lulus Level 2', 'Level 2 Done', '🎓', [['read', 'Read', 'Membaca', '📖'], ['spell', 'Spell', 'Mengeja', '🔤'], ['know', 'Know', 'Mengerti', '🧠'], ['bold', 'Brave', 'Berani', '🦁'], ['good', 'Good', 'Hebat', '👍'], ['star', 'Star', 'Bintang', '⭐'], ['gold', 'Gold', 'Juara', '🥇'], ['yay', 'Hooray', 'Hore', '🎓']]],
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
