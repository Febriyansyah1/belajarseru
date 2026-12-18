import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

// 48 more Level 2 themes (Seri 10 - Seri 13, 12 themes each) for ages 4-5
const THEMES = [
  // Seri 10: Kehidupan Sehari-hari & Rumah (12)
  ['l2c-morning', 'Pagi Ceria', 'Morning', '🌅', [['wake', 'Wake', 'Bangun', '☀️'], ['wash', 'Wash', 'Cuci', '🧼'], ['comb', 'Comb', 'Sisir', '🪮'], ['milk', 'Milk', 'Susu', '🥛'], ['egg', 'Egg', 'Telur', '🥚'], ['shoe', 'Shoe', 'Sepatu', '👟'], ['bag', 'Bag', 'Tas', '🎒'], ['bus', 'Bus', 'Bus', '🚌']]],
  ['l2c-evening', 'Sore Hari', 'Evening', '🌇', [['home', 'Home', 'Pulang', '🏠'], ['bath', 'Bath', 'Mandi', '🛁'], ['play', 'Play', 'Main', '🧸'], ['rice', 'Rice', 'Nasi', '🍚'], ['soup', 'Soup', 'Sup', '🍲'], ['book', 'Book', 'Buku', '📖'], ['moon', 'Moon', 'Bulan', '🌙'], ['bed', 'Bed', 'Kasur', '🛏️']]],
  ['l2c-yard', 'Halaman Rumah', 'Backyard', '🏡', [['gate', 'Gate', 'Gerbang', '⛩️'], ['lawn', 'Lawn', 'Rumput', '🌱'], ['hose', 'Hose', 'Selang', '🚿'], ['pot', 'Pot', 'Pot', '🪴'], ['rose', 'Rose', 'Mawar', '🌹'], ['bird', 'Bird', 'Burung', '🐦'], ['dog', 'Dog', 'Anjing', '🐶'], ['bike', 'Bike', 'Sepeda', '🚲']]],
  ['l2c-closet', 'Rak Baju', 'Closet', '🧥', [['cap', 'Cap', 'Topi', '🧢'], ['coat', 'Coat', 'Jaket', '🧥'], ['vest', 'Vest', 'Rompi', '🦺'], ['belt', 'Belt', 'Sabuk', '➰'], ['sock', 'Sock', 'Kaos Kaki', '🧦'], ['boot', 'Boot', 'Sepatu Bot', '🥾'], ['scarf', 'Scarf', 'Syal', '🧣'], ['glove', 'Glove', 'Sarung Tangan', '🧤']]],
  ['l2c-study', 'Meja Belajar', 'Study Desk', '📝', [['desk', 'Desk', 'Meja', '🪑'], ['lamp', 'Lamp', 'Lampu', '💡'], ['pen', 'Pen', 'Pulpen', '🖊️'], ['book', 'Book', 'Buku', '📖'], ['ruler', 'Ruler', 'Penggaris', '📏'], ['glue', 'Glue', 'Lem', '🧴'], ['clip', 'Clip', 'Klip', '📎'], ['note', 'Note', 'Catatan', '📝']]],
  ['l2c-fridge', 'Isi Kulkas', 'In Fridge', '🧊', [['milk', 'Milk', 'Susu', '🥛'], ['egg', 'Egg', 'Telur', '🥚'], ['cheese', 'Cheese', 'Keju', '🧀'], ['butter', 'Butter', 'Mentega', '🧈'], ['apple', 'Apple', 'Apel', '🍎'], ['grape', 'Grape', 'Anggur', '🍇'], ['juice', 'Juice', 'Jus', '🧃'], ['ice', 'Ice', 'Es', '🧊']]],
  ['l2c-pantry', 'Dapur Kering', 'Pantry', '🫙', [['rice', 'Rice', 'Beras', '🌾'], ['flour', 'Flour', 'Tepung', '🍞'], ['salt', 'Salt', 'Garam', '🧂'], ['honey', 'Honey', 'Madu', '🍯'], ['jam', 'Jam', 'Selai', '🍓'], ['oil', 'Oil', 'Minyak', '🫒'], ['tea', 'Tea', 'Teh', '🍵'], ['jar', 'Jar', 'Toples', '🫙']]],
  ['l2c-laundry', 'Cuci Baju', 'Laundry', '🫧', [['wash', 'Wash', 'Cuci', '🫧'], ['soap', 'Soap', 'Sabun', '🧼'], ['water', 'Water', 'Air', '💧'], ['spin', 'Spin', 'Peras', '🌀'], ['hang', 'Hang', 'Jemur', '👕'], ['sun', 'Sun', 'Matahari', '☀️'], ['fold', 'Fold', 'Lipat', '👚'], ['neat', 'Neat', 'Rapi', '✨']]],
  ['l2c-repair', 'Perbaikan', 'Repair', '🛠️', [['fix', 'Fix', 'Perbaiki', '🔧'], ['nail', 'Nail', 'Paku', '🔩'], ['hammer', 'Hammer', 'Palu', '🔨'], ['saw', 'Saw', 'Gergaji', '🪚'], ['tape', 'Tape', 'Lakban', '🩹'], ['paint', 'Paint', 'Cat', '🎨'], ['brush', 'Brush', 'Kuas', '🖌️'], ['new', 'New', 'Baru', '✨']]],
  ['l2c-weekend', 'Akhir Pekan', 'Weekend', '🎡', [['park', 'Park', 'Taman', '🏞️'], ['zoo', 'Zoo', 'Kebun Binatang', '🦁'], ['mall', 'Mall', 'Mal', '🏬'], ['cafe', 'Cafe', 'Kafe', '☕'], ['film', 'Movie', 'Film', '🎬'], ['ride', 'Ride', 'Wahana', '🎡'], ['walk', 'Walk', 'Jalan', '🚶'], ['fun', 'Fun', 'Seru', '🎉']]],
  ['l2c-guests', 'Tamu Datang', 'Visitors', '🚪', [['knock', 'Knock', 'Ketuk', '🚪'], ['open', 'Open', 'Buka', '🔓'], ['greet', 'Greet', 'Sapa', '👋'], ['smile', 'Smile', 'Senyum', '😊'], ['sit', 'Sit', 'Duduk', '🪑'], ['tea', 'Tea', 'Teh', '🍵'], ['cake', 'Cake', 'Kue', '🍰'], ['chat', 'Chat', 'Ngobrol', '💬']]],
  ['l2c-sleep2', 'Mimpi Indah', 'Sweet Dreams', '💭', [['dark', 'Dark', 'Gelap', '🌃'], ['moon', 'Moon', 'Bulan', '🌙'], ['star', 'Star', 'Bintang', '⭐'], ['lamp', 'Lamp', 'Lampu', '💡'], ['bed', 'Bed', 'Kasur', '🛏️'], ['hug', 'Hug', 'Peluk', '🤗'], ['calm', 'Calm', 'Tenang', '😌'], ['dream', 'Dream', 'Mimpi', '💭']]],

  // Seri 11: Alam, Hewan & Sains Dasar (12)
  ['l2c-reptile2', 'Hewan Melata', 'Reptiles 2', '🐊', [['frog', 'Frog', 'Katak', '🐸'], ['toad', 'Toad', 'Kodok', '🐸'], ['newt', 'Newt', 'Salamander', '🦎'], ['snake', 'Snake', 'Ular', '🐍'], ['croc', 'Croc', 'Buaya', '🐊'], ['turtle', 'Turtle', 'Penyu', '🐢'], ['shell', 'Shell', 'Cangkang', '🐚'], ['pond', 'Pond', 'Kolam', '💧']]],
  ['l2c-sea3', 'Hewan Laut 3', 'Sea 3', '🐬', [['orca', 'Orca', 'Paus Orca', '🐳'], ['seal', 'Seal', 'Anjing Laut', '🦭'], ['clam', 'Clam', 'Kerang', '🐚'], ['kelp', 'Kelp', 'Rumput Laut', '🌿'], ['reef', 'Reef', 'Karang', '🪸'], ['tide', 'Tide', 'Pasang', '🌊'], ['deep', 'Deep', 'Dalam', '🔵'], ['swim', 'Swim', 'Renang', '🐠']]],
  ['l2c-farm2', 'Ternak 2', 'Farm 2', '🐑', [['bull', 'Bull', 'Banteng', '🐂'], ['calf', 'Calf', 'Anak Sapi', '🐮'], ['lamb', 'Lamb', 'Domba', '🐑'], ['goat', 'Goat', 'Kambing', '🐐'], ['pony', 'Pony', 'Kuda Poni', '🐴'], ['pig', 'Pig', 'Babi', '🐷'], ['hen', 'Hen', 'Ayam', '🐔'], ['egg', 'Egg', 'Telur', '🥚']]],
  ['l2c-wild2', 'Satwa Liar', 'Wild 2', '🐆', [['puma', 'Puma', 'Puma', '🐆'], ['lynx', 'Lynx', 'Lynx', '🐱'], ['bear', 'Bear', 'Beruang', '🐻'], ['deer', 'Deer', 'Rusa', '🦌'], ['elk', 'Elk', 'Rusa Besar', '🦌'], ['hare', 'Hare', 'Kelinci Liar', '🐇'], ['boar', 'Boar', 'Babi Hutan', '🐗'], ['wolf', 'Wolf', 'Serigala', '🐺']]],
  ['l2c-rocks', 'Batu & Mineral', 'Rocks', '🪨', [['rock', 'Rock', 'Batu', '🪨'], ['sand', 'Sand', 'Pasir', '🏖️'], ['clay', 'Clay', 'Tanah Liat', '🏺'], ['mud', 'Mud', 'Lumpur', '🟤'], ['gold', 'Gold', 'Emas', '🪙'], ['gem', 'Gem', 'Permata', '💎'], ['jade', 'Jade', 'Giok', '🟢'], ['coal', 'Coal', 'Batu Bara', '⚫']]],
  ['l2c-plants2', 'Tumbuhan 2', 'Plants 2', '🌿', [['oak', 'Oak', 'Pohon Ek', '🌳'], ['pine', 'Pine', 'Pinus', '🌲'], ['fern', 'Fern', 'Pakis', '🌿'], ['moss', 'Moss', 'Lumut', '🍀'], ['vine', 'Vine', 'Tanaman Rambat', '🌱'], ['seed', 'Seed', 'Biji', '🌰'], ['bulb', 'Bulb', 'Umbi', '🧅'], ['bark', 'Bark', 'Kulit Kayu', '🪵']]],
  ['l2c-sky2', 'Fenomena Langit', 'Sky 2', '🌈', [['sun', 'Sun', 'Matahari', '☀️'], ['moon', 'Moon', 'Bulan', '🌙'], ['star', 'Star', 'Bintang', '⭐'], ['halo', 'Halo', 'Cahaya', '✨'], ['dawn', 'Dawn', 'Fajar', '🌅'], ['dusk', 'Dusk', 'Senja', '🌇'], ['gale', 'Gale', 'Angin Kencang', '💨'], ['rain', 'Rain', 'Hujan', '🌧️']]],
  ['l2c-magnet', 'Sains Dasar', 'Science', '🧲', [['magnet', 'Magnet', 'Magnet', '🧲'], ['iron', 'Iron', 'Besi', '🔩'], ['pull', 'Pull', 'Tarik', '🧲'], ['push', 'Push', 'Tolak', '👐'], ['heat', 'Heat', 'Panas', '🔥'], ['cold', 'Cold', 'Dingin', '🧊'], ['melt', 'Melt', 'Mencair', '💧'], ['grow', 'Grow', 'Tumbuh', '🌱']]],
  ['l2c-light', 'Cahaya & Bayang', 'Light', '💡', [['lamp', 'Lamp', 'Lampu', '💡'], ['glow', 'Glow', 'Bersinar', '✨'], ['beam', 'Beam', 'Sinar', '🔦'], ['dark', 'Dark', 'Gelap', '🌑'], ['bulb', 'Bulb', 'Bohlam', '💡'], ['neon', 'Neon', 'Neon', '🟣'], ['fire', 'Fire', 'Api', '🔥'], ['spark', 'Spark', 'Percikan', '⚡']]],
  ['l2c-sound2', 'Bunyi & Suara', 'Sound 2', '🔊', [['loud', 'Loud', 'Keras', '📢'], ['soft', 'Soft', 'Pelan', '🤫'], ['bell', 'Bell', 'Bel', '🔔'], ['horn', 'Horn', 'Klakson', '📯'], ['buzz', 'Buzz', 'Dengung', '🐝'], ['clap', 'Clap', 'Tepuk', '👏'], ['bang', 'Bang', 'Dentum', '💥'], ['hum', 'Hum', 'Senandung', '🎵']]],
  ['l2c-measure', 'Ukuran', 'Measure', '📏', [['tall', 'Tall', 'Tinggi', '🦒'], ['short', 'Short', 'Pendek', '🐭'], ['wide', 'Wide', 'Lebar', '↔️'], ['long', 'Long', 'Panjang', '🚆'], ['big', 'Big', 'Besar', '🐘'], ['tiny', 'Tiny', 'Mungil', '🐜'], ['full', 'Full', 'Penuh', '🥛'], ['half', 'Half', 'Setengah', '🌗']]],
  ['l2c-energy', 'Energi', 'Energy', '⚡', [['sun', 'Solar', 'Matahari', '☀️'], ['wind', 'Wind', 'Angin', '💨'], ['bolt', 'Bolt', 'Listrik', '⚡'], ['fuel', 'Fuel', 'Bahan Bakar', '⛽'], ['cell', 'Battery', 'Baterai', '🔋'], ['plug', 'Plug', 'Colokan', '🔌'], ['heat', 'Heat', 'Panas', '🔥'], ['move', 'Move', 'Gerak', '🏃']]],

  // Seri 12: Kata Kerja, Arah & Kalimat (12)
  ['l2c-verb1', 'Kata Kerja 1', 'Verbs 1', '🏃', [['come', 'Come', 'Datang', '👋'], ['go', 'Go', 'Pergi', '🚶'], ['stay', 'Stay', 'Tinggal', '🏠'], ['wait', 'Wait', 'Tunggu', '⏳'], ['meet', 'Meet', 'Bertemu', '🤝'], ['join', 'Join', 'Gabung', '🫂'], ['lead', 'Lead', 'Pimpin', '🚩'], ['pass', 'Pass', 'Lewat', '➡️']]],
  ['l2c-verb2', 'Kata Kerja 2', 'Verbs 2', '🛠️', [['build', 'Build', 'Bangun', '🧱'], ['make', 'Make', 'Buat', '🎨'], ['draw', 'Draw', 'Gambar', '✏️'], ['copy', 'Copy', 'Salin', '📄'], ['plan', 'Plan', 'Rencana', '🗺️'], ['test', 'Test', 'Uji', '📝'], ['fix', 'Fix', 'Perbaiki', '🔧'], ['mend', 'Mend', 'Jahit', '🪡']]],
  ['l2c-verb3', 'Kata Kerja 3', 'Verbs 3', '🍽️', [['bite', 'Bite', 'Gigit', '🍎'], ['chew', 'Chew', 'Kunyah', '😋'], ['sip', 'Sip', 'Seruput', '🥤'], ['pour', 'Pour', 'Tuang', '🥛'], ['stir', 'Stir', 'Aduk', '🥣'], ['peel', 'Peel', 'Kupas', '🍌'], ['wash', 'Wash', 'Cuci', '🧼'], ['wipe', 'Wipe', 'Lap', '🧻']]],
  ['l2c-verb4', 'Kata Kerja 4', 'Verbs 4', '🤸', [['leap', 'Leap', 'Lompat', '🤸'], ['dive', 'Dive', 'Selam', '🤿'], ['surf', 'Surf', 'Selancar', '🏄'], ['sail', 'Sail', 'Berlayar', '⛵'], ['row', 'Row', 'Dayung', '🛶'], ['fly', 'Fly', 'Terbang', '✈️'], ['land', 'Land', 'Mendarat', '🛬'], ['soar', 'Soar', 'Melambung', '🦅']]],
  ['l2c-dir2', 'Arah 2', 'Directions 2', '🧭', [['north', 'North', 'Utara', '⬆️'], ['south', 'South', 'Selatan', '⬇️'], ['east', 'East', 'Timur', '➡️'], ['west', 'West', 'Barat', '⬅️'], ['near', 'Near', 'Dekat', '📍'], ['far', 'Far', 'Jauh', '🔭'], ['here', 'Here', 'Sini', '👇'], ['away', 'Away', 'Jauh', '🚀']]],
  ['l2c-time3', 'Waktu 3', 'Time 3', '📅', [['day', 'Day', 'Hari', '☀️'], ['week', 'Week', 'Minggu', '📅'], ['year', 'Year', 'Tahun', '🎆'], ['date', 'Date', 'Tanggal', '🗓️'], ['past', 'Past', 'Lalu', '⏪'], ['now', 'Now', 'Kini', '⏱️'], ['soon', 'Soon', 'Segera', '⏩'], ['late', 'Late', 'Telat', '🌙']]],
  ['l2c-quest', 'Kata Tanya', 'Questions', '❓', [['who', 'Who', 'Siapa', '👤'], ['what', 'What', 'Apa', '❓'], ['when', 'When', 'Kapan', '⏰'], ['how', 'How', 'Bagaimana', '🤔'], ['why', 'Why', 'Mengapa', '💭'], ['yes', 'Yes', 'Ya', '👍'], ['no', 'No', 'Tidak', '🙅'], ['true', 'True', 'Benar', '✅']]],
  ['l2c-adj3', 'Kata Sifat 3', 'Adjectives 3', '🌈', [['pure', 'Pure', 'Murni', '💧'], ['rich', 'Rich', 'Kaya', '🪙'], ['poor', 'Poor', 'Sederhana', '🫶'], ['wise', 'Wise', 'Bijak', '🦉'], ['fair', 'Fair', 'Adil', '⚖️'], ['neat', 'Neat', 'Rapi', '✨'], ['busy', 'Busy', 'Sibuk', '🐝'], ['lazy', 'Lazy', 'Malas', '🦥']]],
  ['l2c-adj4', 'Kata Sifat 4', 'Adjectives 4', '🔥', [['warm', 'Warm', 'Hangat', '☕'], ['cool', 'Cool', 'Sejuk', '🍃'], ['mild', 'Mild', 'Lembut', '🌤️'], ['wild', 'Wild', 'Liar', '🦁'], ['tame', 'Tame', 'Jinak', '🐶'], ['ripe', 'Ripe', 'Matang', '🍌'], ['sour', 'Sour', 'Asam', '🍋'], ['raw', 'Raw', 'Mentah', '🥕']]],
  ['l2c-count3', 'Hitung Cepat', 'Quick Count', '🔢', [['one', 'One', 'Satu', '1️⃣'], ['two', 'Two', 'Dua', '2️⃣'], ['four', 'Four', 'Empat', '4️⃣'], ['five', 'Five', 'Lima', '5️⃣'], ['nine', 'Nine', 'Sembilan', '9️⃣'], ['ten', 'Ten', 'Sepuluh', '🔟'], ['sum', 'Sum', 'Jumlah', '➕'], ['all', 'All', 'Semua', '💯']]],
  ['l2c-group', 'Kelompok', 'Groups', '👥', [['team', 'Team', 'Tim', '🤝'], ['club', 'Club', 'Klub', '🏫'], ['crew', 'Crew', 'Kru', '👷'], ['band', 'Band', 'Band', '🎸'], ['pair', 'Pair', 'Pasang', '👟'], ['pack', 'Pack', 'Kawanan', '🐺'], ['herd', 'Herd', 'Ternak', '🐮'], ['army', 'Group', 'Kelompok', '🐜']]],
  ['l2c-phrase2', 'Ungkapan 2', 'Phrases 2', '💬', [['hello', 'Hello', 'Halo', '👋'], ['sorry', 'Sorry', 'Maaf', '🥺'], ['enjoy', 'Enjoy', 'Nikmati', '😋'], ['hurry', 'Hurry', 'Cepatlah', '🏃'], ['relax', 'Relax', 'Santai', '😌'], ['agree', 'Agree', 'Setuju', '👍'], ['cheer', 'Cheer', 'Semangat', '🎉'], ['shine', 'Shine', 'Bersinar', '🌟']]],

  // Seri 13: Kesenian, Budaya & Imajinasi (12)
  ['l2c-circus2', 'Sirkus 2', 'Circus 2', '🎪', [['tent', 'Tent', 'Tenda', '🎪'], ['clown', 'Clown', 'Badut', '🤡'], ['lion', 'Lion', 'Singa', '🦁'], ['seal', 'Seal', 'Anjing Laut', '🦭'], ['drum', 'Drum', 'Drum', '🥁'], ['jump', 'Jump', 'Lompat', '🤸'], ['clap', 'Clap', 'Tepuk', '👏'], ['show', 'Show', 'Pertunjukan', '🎭']]],
  ['l2c-magic2', 'Keajaiban', 'Magic 2', '🪄', [['wand', 'Wand', 'Tongkat', '🪄'], ['hat', 'Hat', 'Topi Sulap', '🎩'], ['card', 'Card', 'Kartu', '🃏'], ['coin', 'Coin', 'Koin', '🪙'], ['dove', 'Dove', 'Merpati', '🕊️'], ['star', 'Star', 'Bintang', '⭐'], ['glow', 'Glow', 'Cahaya', '✨'], ['poof', 'Poof', 'Menghilang', '💨']]],
  ['l2c-royal', 'Kerajaan', 'Royal', '👑', [['king', 'King', 'Raja', '🤴'], ['queen', 'Queen', 'Ratu', '👸'], ['crown', 'Crown', 'Mahkota', '👑'], ['gold', 'Gold', 'Emas', '🪙'], ['ruby', 'Ruby', 'Rubi', '♦️'], ['hall', 'Hall', 'Istana', '🏰'], ['flag', 'Flag', 'Bendera', '🚩'], ['horn', 'Horn', 'Terompet', '🎺']]],
  ['l2c-pirate', 'Bajak Laut', 'Sea Adventure', '🏴‍☠️', [['ship', 'Ship', 'Kapal', '🚢'], ['map', 'Map', 'Peta', '🗺️'], ['gold', 'Gold', 'Emas', '🪙'], ['gem', 'Gem', 'Permata', '💎'], ['hat', 'Hat', 'Topi', '👒'], ['hook', 'Hook', 'Kait', '🪝'], ['sea', 'Sea', 'Laut', '🌊'], ['isle', 'Island', 'Pulau', '🏝️']]],
  ['l2c-knight', 'Ksatria', 'Knights', '🛡️', [['fort', 'Fort', 'Benteng', '🏰'], ['flag', 'Flag', 'Bendera', '🚩'], ['shield', 'Shield', 'Perisai', '🛡️'], ['helm', 'Helm', 'Helm', '🪖'], ['horse', 'Horse', 'Kuda', '🐴'], ['cape', 'Cape', 'Jubah', '🦸'], ['horn', 'Horn', 'Terompet', '📯'], ['brave', 'Brave', 'Berani', '🦁']]],
  ['l2c-music3', 'Alat Musik 3', 'Music 3', '🎺', [['harp', 'Harp', 'Harpa', '🪕'], ['lute', 'Lute', 'Kecapi', '🎸'], ['bell', 'Bell', 'Lonceng', '🔔'], ['gong', 'Gong', 'Gong', '🥁'], ['reed', 'Flute', 'Suling', '🪈'], ['horn', 'Horn', 'Terompet', '🎺'], ['mic', 'Mic', 'Mikrofon', '🎤'], ['song', 'Song', 'Lagu', '🎵']]],
  ['l2c-dance', 'Tarian', 'Dance', '💃', [['spin', 'Spin', 'Putar', '💫'], ['step', 'Step', 'Langkah', '👣'], ['jump', 'Jump', 'Lompat', '🤸'], ['clap', 'Clap', 'Tepuk', '👏'], ['wave', 'Wave', 'Lambai', '👋'], ['bend', 'Bend', 'Bungkuk', '🙇'], ['beat', 'Beat', 'Irama', '🥁'], ['joy', 'Joy', 'Gembira', '😄']]],
  ['l2c-photo', 'Fotografi', 'Photo', '📸', [['lens', 'Lens', 'Lensa', '📷'], ['snap', 'Snap', 'Jepret', '📸'], ['pose', 'Pose', 'Gaya', '✌️'], ['grin', 'Grin', 'Senyum', '😁'], ['view', 'View', 'Pemandangan', '🏞️'], ['film', 'Film', 'Film', '🎞️'], ['zoom', 'Zoom', 'Perbesar', '🔍'], ['save', 'Save', 'Simpan', '🖼️']]],
  ['l2c-mail', 'Surat & Pos', 'Mail', '✉️', [['mail', 'Mail', 'Surat', '✉️'], ['card', 'Card', 'Kartu', '💌'], ['box', 'Box', 'Paket', '📦'], ['post', 'Post', 'Pos', '📮'], ['send', 'Send', 'Kirim', '📤'], ['get', 'Get', 'Terima', '📥'], ['read', 'Read', 'Baca', '📖'], ['love', 'Love', 'Sayang', '❤️']]],
  ['l2c-craft2', 'Kerajinan 2', 'Craft 2', '🧶', [['yarn', 'Yarn', 'Benang', '🧶'], ['knot', 'Knot', 'Simpul', '🪢'], ['bead', 'Bead', 'Manik', '📿'], ['glue', 'Glue', 'Lem', '🧴'], ['fold', 'Fold', 'Lipat', '📄'], ['trim', 'Trim', 'Rapikan', '✂️'], ['tape', 'Tape', 'Selotip', '🩹'], ['star', 'Star', 'Bintang', '⭐']]],
  ['l2c-market', 'Pasar', 'Market', '🛒', [['cart', 'Cart', 'Keranjang', '🛒'], ['shop', 'Shop', 'Toko', '🏪'], ['sell', 'Sell', 'Jual', '🏷️'], ['buy', 'Buy', 'Beli', '🛍️'], ['coin', 'Coin', 'Koin', '🪙'], ['cash', 'Cash', 'Uang', '💵'], ['bag', 'Bag', 'Tas', '🛍️'], ['fresh', 'Fresh', 'Segar', '🥬']]],
  ['l2c-victory', 'Juara Belajar', 'Champion', '🏆', [['goal', 'Goal', 'Target', '🎯'], ['work', 'Work', 'Usaha', '💪'], ['read', 'Read', 'Baca', '📖'], ['grow', 'Grow', 'Tumbuh', '🌱'], ['best', 'Best', 'Terbaik', '🌟'], ['gold', 'Gold', 'Emas', '🥇'], ['win', 'Win', 'Juara', '🏆'], ['yay', 'Yay', 'Hore', '🥳']]],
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
