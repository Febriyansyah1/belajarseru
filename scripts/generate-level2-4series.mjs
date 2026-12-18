import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

// 48 Level 2 themes (4 Seri x 12 themes) for ages 4-5
const THEMES = [
  // Seri 2: Dunia Sekitar & Alam (12)
  ['l2-sky', 'Langit Siang', 'Day Sky', '☀️', [['sun', 'Sun', 'Matahari', '☀️'], ['cloud', 'Cloud', 'Awan', '☁️'], ['blue', 'Blue', 'Biru', '🔵'], ['bird', 'Bird', 'Burung', '🐦'], ['kite', 'Kite', 'Layangan', '🪁'], ['wind', 'Wind', 'Angin', '💨'], ['rain', 'Rain', 'Hujan', '🌧️'], ['rainbow', 'Rainbow', 'Pelangi', '🌈']]],
  ['l2-night', 'Langit Malam', 'Night Sky', '🌙', [['moon', 'Moon', 'Bulan', '🌙'], ['star', 'Star', 'Bintang', '⭐'], ['dark', 'Dark', 'Gelap', '🌃'], ['owl', 'Owl', 'Burung Hantu', '🦉'], ['bat', 'Bat', 'Kelelawar', '🦇'], ['tent', 'Tent', 'Tenda', '⛺'], ['fire', 'Fire', 'Api', '🔥'], ['sleep', 'Sleep', 'Tidur', '😴']]],
  ['l2-garden', 'Taman Bunga', 'Garden', '🌷', [['rose', 'Rose', 'Mawar', '🌹'], ['tulip', 'Tulip', 'Tulip', '🌷'], ['bee', 'Bee', 'Lebah', '🐝'], ['ant', 'Ant', 'Semut', '🐜'], ['worm', 'Worm', 'Cacing', '🪱'], ['grass', 'Grass', 'Rumput', '🌱'], ['seed', 'Seed', 'Bibit', '🌰'], ['pot', 'Pot', 'Pot', '🪴']]],
  ['l2-beach', 'Pantai Ceria', 'Beach Fun', '🏖️', [['sand', 'Sand', 'Pasir', '🏖️'], ['wave', 'Wave', 'Ombak', '🌊'], ['crab', 'Crab', 'Kepiting', '🦀'], ['shell', 'Shell', 'Kerang', '🐚'], ['boat', 'Boat', 'Perahu', '⛵'], ['palm', 'Palm', 'Palem', '🌴'], ['hat', 'Hat', 'Topi', '👒'], ['swim', 'Swim', 'Renang', '🏊']]],
  ['l2-forest', 'Hutan Hijau', 'Forest', '🌲', [['tree', 'Tree', 'Pohon', '🌲'], ['deer', 'Deer', 'Rusa', '🦌'], ['fox', 'Fox', 'Rubah', '🦊'], ['bear', 'Bear', 'Beruang', '🐻'], ['wolf', 'Wolf', 'Serigala', '🐺'], ['leaf', 'Leaf', 'Daun', '🍃'], ['wood', 'Wood', 'Kayu', '🪵'], ['frog', 'Frog', 'Katak', '🐸']]],
  ['l2-farm', 'Peternakan', 'Farm', '🐮', [['cow', 'Cow', 'Sapi', '🐮'], ['goat', 'Goat', 'Kambing', '🐐'], ['sheep', 'Sheep', 'Domba', '🐑'], ['horse', 'Horse', 'Kuda', '🐴'], ['hen', 'Hen', 'Ayam', '🐔'], ['duck', 'Duck', 'Bebek', '🦆'], ['barn', 'Barn', 'Lumbung', '🏚️'], ['hay', 'Hay', 'Jerami', '🌾']]],
  ['l2-pond', 'Kolam & Sungai', 'Pond', '🪷', [['pond', 'Pond', 'Kolam', '💧'], ['fish', 'Fish', 'Ikan', '🐟'], ['swan', 'Swan', 'Angsa', '🦢'], ['lotus', 'Lotus', 'Teratai', '🪷'], ['rock', 'Rock', 'Batu', '🪨'], ['reed', 'Reed', 'Alang', '🌾'], ['snail', 'Snail', 'Siput', '🐌'], ['jump', 'Jump', 'Lompat', '🐸']]],
  ['l2-ice', 'Dunia Es', 'Ice World', '❄️', [['ice', 'Ice', 'Es', '🧊'], ['snow', 'Snow', 'Salju', '❄️'], ['cold', 'Cold', 'Dingin', '🥶'], ['seal', 'Seal', 'Anjing Laut', '🦭'], ['whale', 'Whale', 'Paus', '🐳'], ['coat', 'Coat', 'Mantel', '🧥'], ['hat', 'Beanie', 'Kupluk', '🧶'], ['sled', 'Sled', 'Kereta Salju', '🛷']]],
  ['l2-desert', 'Gurun Pasir', 'Desert', '🏜️', [['camel', 'Camel', 'Unta', '🐪'], ['cactus', 'Cactus', 'Kaktus', '🌵'], ['hot', 'Hot', 'Panas', '🥵'], ['dry', 'Dry', 'Kering', '🏜️'], ['snake', 'Snake', 'Ular', '🐍'], ['eagle', 'Eagle', 'Elang', '🦅'], ['sun', 'Sun', 'Matahari', '☀️'], ['gold', 'Gold', 'Emas', '🟡']]],
  ['l2-space', 'Luar Angkasa', 'Space', '🚀', [['rocket', 'Rocket', 'Roket', '🚀'], ['earth', 'Earth', 'Bumi', '🌍'], ['mars', 'Mars', 'Mars', '🔴'], ['moon', 'Moon', 'Bulan', '🌕'], ['star', 'Star', 'Bintang', '⭐'], ['comet', 'Comet', 'Komet', '☄️'], ['ufo', 'UFO', 'UFO', '🛸'], ['suit', 'Suit', 'Baju Astronot', '👩‍🚀']]],
  ['l2-seasons', 'Empat Musim', 'Seasons', '🍂', [['spring', 'Spring', 'Semi', '🌸'], ['summer', 'Summer', 'Panas', '☀️'], ['autumn', 'Autumn', 'Gugur', '🍂'], ['winter', 'Winter', 'Dingin', '❄️'], ['warm', 'Warm', 'Hangat', '☕'], ['cool', 'Cool', 'Sejuk', '🍃'], ['windy', 'Windy', 'Berangin', '💨'], ['rainy', 'Rainy', 'Hujan', '🌧️']]],
  ['l2-earth', 'Jaga Bumi', 'Save Earth', '🌍', [['earth', 'Earth', 'Bumi', '🌍'], ['plant', 'Plant', 'Tanam', '🌱'], ['water', 'Water', 'Air', '💧'], ['clean', 'Clean', 'Bersih', '✨'], ['trash', 'Trash', 'Sampah', '🗑️'], ['bike', 'Bike', 'Sepeda', '🚲'], ['love', 'Love', 'Sayang', '❤️'], ['help', 'Help', 'Bantu', '🤝']]],

  // Seri 3: Makanan, Rumah & Sekolah (12)
  ['l2-fruits2', 'Buah Manis', 'Sweet Fruits', '🍓', [['apple', 'Apple', 'Apel', '🍎'], ['pear', 'Pear', 'Pir', '🍐'], ['peach', 'Peach', 'Persik', '🍑'], ['grape', 'Grape', 'Anggur', '🍇'], ['melon', 'Melon', 'Melon', '🍈'], ['kiwi', 'Kiwi', 'Kiwi', '🥝'], ['mango', 'Mango', 'Mangga', '🥭'], ['plum', 'Plum', 'Plum', '🟣']]],
  ['l2-veggies', 'Sayuran', 'Veggies', '🥕', [['carrot', 'Carrot', 'Wortel', '🥕'], ['corn', 'Corn', 'Jagung', '🌽'], ['pea', 'Pea', 'Polong', '🫛'], ['onion', 'Onion', 'Bawang', '🧅'], ['potato', 'Potato', 'Kentang', '🥔'], ['tomato', 'Tomato', 'Tomat', '🍅'], ['yam', 'Yam', 'Ubi', '🍠'], ['salad', 'Salad', 'Salad', '🥗']]],
  ['l2-bakery', 'Toko Kue', 'Bakery', '🍰', [['cake', 'Cake', 'Kue', '🍰'], ['pie', 'Pie', 'Pai', '🥧'], ['bun', 'Bun', 'Roti Bulat', '🍔'], ['bread', 'Bread', 'Roti', '🍞'], ['donut', 'Donut', 'Donat', '🍩'], ['jam', 'Jam', 'Selai', '🍓'], ['honey', 'Honey', 'Madu', '🍯'], ['milk', 'Milk', 'Susu', '🥛']]],
  ['l2-dinner', 'Makan Malam', 'Dinner', '🍽️', [['rice', 'Rice', 'Nasi', '🍚'], ['soup', 'Soup', 'Sup', '🍲'], ['fish', 'Fish', 'Ikan', '🐟'], ['egg', 'Egg', 'Telur', '🥚'], ['meat', 'Meat', 'Daging', '🍖'], ['plate', 'Plate', 'Piring', '🍽️'], ['spoon', 'Spoon', 'Sendok', '🥄'], ['fork', 'Fork', 'Garpu', '🍴']]],
  ['l2-drinks', 'Minuman', 'Drinks', '🧃', [['water', 'Water', 'Air', '💧'], ['milk', 'Milk', 'Susu', '🥛'], ['juice', 'Juice', 'Jus', '🧃'], ['tea', 'Tea', 'Teh', '🍵'], ['cocoa', 'Cocoa', 'Cokelat', '☕'], ['ice', 'Ice', 'Es', '🧊'], ['cup', 'Cup', 'Cangkir', '🥤'], ['straw', 'Straw', 'Sedotan', '🧋']]],
  ['l2-kitchen', 'Dapur', 'Kitchen', '🍳', [['pan', 'Pan', 'Wajan', '🍳'], ['pot', 'Pot', 'Panci', '🍲'], ['oven', 'Oven', 'Oven', '🔥'], ['sink', 'Sink', 'Wastafel', '🚰'], ['knife', 'Knife', 'Pisau', '🔪'], ['bowl', 'Bowl', 'Mangkuk', '🥣'], ['jar', 'Jar', 'Toples', '🫙'], ['salt', 'Salt', 'Garam', '🧂']]],
  ['l2-bedroom', 'Kamar Tidur', 'Bedroom', '🛏️', [['bed', 'Bed', 'Kasur', '🛏️'], ['lamp', 'Lamp', 'Lampu', '💡'], ['clock', 'Clock', 'Jam', '⏰'], ['rug', 'Rug', 'Karpet', '🟩'], ['teddy', 'Teddy', 'Boneka', '🧸'], ['book', 'Book', 'Buku', '📖'], ['dream', 'Dream', 'Mimpi', '💭'], ['rest', 'Rest', 'Istirahat', '😴']]],
  ['l2-bathroom', 'Kamar Mandi', 'Bathroom', '🛁', [['bath', 'Bath', 'Bak Mandi', '🛁'], ['soap', 'Soap', 'Sabun', '🧼'], ['comb', 'Comb', 'Sisir', '🪮'], ['towel', 'Towel', 'Handuk', '🧻'], ['brush', 'Brush', 'Sikat', '🪥'], ['wash', 'Wash', 'Cuci', '💦'], ['clean', 'Clean', 'Bersih', '✨'], ['duck', 'Duck', 'Bebek', '🦆']]],
  ['l2-classroom', 'Di Kelas', 'Classroom', '🏫', [['desk', 'Desk', 'Meja', '🪑'], ['chair', 'Chair', 'Kursi', '🪑'], ['pen', 'Pen', 'Pulpen', '🖊️'], ['book', 'Book', 'Buku', '📖'], ['ruler', 'Ruler', 'Penggaris', '📏'], ['glue', 'Glue', 'Lem', '🧴'], ['bag', 'Bag', 'Tas', '🎒'], ['bell', 'Bell', 'Bel', '🔔']]],
  ['l2-art', 'Seni Lukis', 'Art Class', '🎨', [['paint', 'Paint', 'Cat', '🎨'], ['draw', 'Draw', 'Gambar', '✏️'], ['cut', 'Cut', 'Potong', '✂️'], ['paper', 'Paper', 'Kertas', '📄'], ['red', 'Red', 'Merah', '🔴'], ['blue', 'Blue', 'Biru', '🔵'], ['gold', 'Gold', 'Emas', '🟡'], ['star', 'Star', 'Bintang', '⭐']]],
  ['l2-clothes', 'Pakaian', 'Clothes', '👕', [['shirt', 'Shirt', 'Baju', '👕'], ['pants', 'Pants', 'Celana', '👖'], ['dress', 'Dress', 'Gaun', '👗'], ['skirt', 'Skirt', 'Rok', '👗'], ['socks', 'Socks', 'Kaos Kaki', '🧦'], ['shoes', 'Shoes', 'Sepatu', '👟'], ['belt', 'Belt', 'Ikat Pinggang', '➰'], ['cap', 'Cap', 'Topi', '🧢']]],
  ['l2-party', 'Ulang Tahun', 'Birthday', '🎂', [['cake', 'Cake', 'Kue', '🎂'], ['gift', 'Gift', 'Kado', '🎁'], ['card', 'Card', 'Kartu', '💌'], ['song', 'Song', 'Lagu', '🎵'], ['dance', 'Dance', 'Tari', '💃'], ['smile', 'Smile', 'Senyum', '😊'], ['wish', 'Wish', 'Harapan', '✨'], ['cheer', 'Cheer', 'Sorak', '🎉']]],

  // Seri 4: Kata Kerja & Gerakan (12)
  ['l2-move', 'Gerak Dasar', 'Basic Moves', '🏃', [['run', 'Run', 'Lari', '🏃'], ['walk', 'Walk', 'Jalan', '🚶'], ['jump', 'Jump', 'Lompat', '🤸'], ['hop', 'Hop', 'Loncat', '🐇'], ['sit', 'Sit', 'Duduk', '🪑'], ['stand', 'Stand', 'Berdiri', '🧍'], ['stop', 'Stop', 'Berhenti', '🛑'], ['go', 'Go', 'Jalan', '🟢']]],
  ['l2-hands', 'Aksi Tangan', 'Hand Actions', '✋', [['clap', 'Clap', 'Tepuk', '👏'], ['wave', 'Wave', 'Lambai', '👋'], ['hold', 'Hold', 'Pegang', '🤝'], ['push', 'Push', 'Dorong', '👐'], ['pull', 'Pull', 'Tarik', '🪢'], ['open', 'Open', 'Buka', '📖'], ['close', 'Close', 'Tutup', '📕'], ['point', 'Point', 'Tunjuk', '👆']]],
  ['l2-senses', 'Panca Indera', 'Five Senses', '👀', [['look', 'Look', 'Lihat', '👀'], ['hear', 'Hear', 'Dengar', '👂'], ['smell', 'Smell', 'Cium', '👃'], ['taste', 'Taste', 'Rasa', '👅'], ['touch', 'Touch', 'Sentuh', '✋'], ['sing', 'Sing', 'Nyanyi', '🎤'], ['talk', 'Talk', 'Bicara', '🗣️'], ['read', 'Read', 'Baca', '📖']]],
  ['l2-sports', 'Olahraga', 'Sports', '⚽', [['kick', 'Kick', 'Tendang', '⚽'], ['throw', 'Throw', 'Lempar', '🏀'], ['catch', 'Catch', 'Tangkap', '⚾'], ['swim', 'Swim', 'Renang', '🏊'], ['ride', 'Ride', 'Naik', '🚲'], ['climb', 'Climb', 'Panjat', '🧗'], ['win', 'Win', 'Menang', '🏆'], ['play', 'Play', 'Main', '🧸']]],
  ['l2-daily-act', 'Kegiatan Harian', 'Daily Acts', '☀️', [['eat', 'Eat', 'Makan', '🍽️'], ['drink', 'Drink', 'Minum', '🥤'], ['sleep', 'Sleep', 'Tidur', '😴'], ['wake', 'Wake', 'Bangun', '☀️'], ['wash', 'Wash', 'Cuci', '🧼'], ['cook', 'Cook', 'Masak', '🍳'], ['study', 'Study', 'Belajar', '📚'], ['help', 'Help', 'Bantu', '🤝']]],
  ['l2-opposites1', 'Lawan Kata 1', 'Opposites 1', '⚖️', [['big', 'Big', 'Besar', '🐘'], ['small', 'Small', 'Kecil', '🐜'], ['tall', 'Tall', 'Tinggi', '🦒'], ['short', 'Short', 'Pendek', '🐭'], ['long', 'Long', 'Panjang', '🚆'], ['fast', 'Fast', 'Cepat', '🐇'], ['slow', 'Slow', 'Lambat', '🐢'], ['new', 'New', 'Baru', '✨']]],
  ['l2-opposites2', 'Lawan Kata 2', 'Opposites 2', '🔄', [['up', 'Up', 'Atas', '⬆️'], ['down', 'Down', 'Bawah', '⬇️'], ['in', 'In', 'Masuk', '📥'], ['out', 'Out', 'Keluar', '📤'], ['left', 'Left', 'Kiri', '⬅️'], ['right', 'Right', 'Kanan', '➡️'], ['day', 'Day', 'Siang', '☀️'], ['night', 'Night', 'Malam', '🌙']]],
  ['l2-feelings', 'Perasaan', 'Feelings', '😄', [['happy', 'Happy', 'Senang', '😄'], ['sad', 'Sad', 'Sedih', '😢'], ['angry', 'Angry', 'Marah', '😠'], ['brave', 'Brave', 'Berani', '🦁'], ['shy', 'Shy', 'Malu', '😊'], ['calm', 'Calm', 'Tenang', '😌'], ['kind', 'Kind', 'Baik', '🫶'], ['proud', 'Proud', 'Bangga', '😎']]],
  ['l2-manners', 'Sopan Santun', 'Manners', '🙏', [['hi', 'Hi', 'Hai', '👋'], ['bye', 'Bye', 'Dadah', '🙋'], ['yes', 'Yes', 'Ya', '👍'], ['no', 'No', 'Tidak', '🙅'], ['sorry', 'Sorry', 'Maaf', '🥺'], ['please', 'Please', 'Tolong', '🫶'], ['thank', 'Thank', 'Terima Kasih', '🙏'], ['share', 'Share', 'Berbagi', '🤝']]],
  ['l2-time', 'Waktu', 'Time', '⏰', [['now', 'Now', 'Sekarang', '⏱️'], ['soon', 'Soon', 'Segera', '⏩'], ['today', 'Today', 'Hari Ini', '📅'], ['week', 'Week', 'Minggu', '🗓️'], ['month', 'Month', 'Bulan', '📆'], ['year', 'Year', 'Tahun', '🎆'], ['early', 'Early', 'Awal', '🌅'], ['late', 'Late', 'Terlambat', '🌙']]],
  ['l2-numbers1', 'Angka 11–18', 'Numbers 11-18', '🔢', [['eleven', 'Eleven', 'Sebelas', '1️⃣'], ['twelve', 'Twelve', 'Dua Belas', '2️⃣'], ['thirteen', 'Thirteen', 'Tiga Belas', '3️⃣'], ['fourteen', 'Fourteen', 'Empat Belas', '4️⃣'], ['fifteen', 'Fifteen', 'Lima Belas', '5️⃣'], ['sixteen', 'Sixteen', 'Enam Belas', '6️⃣'], ['seventeen', 'Seventeen', 'Tujuh Belas', '7️⃣'], ['eighteen', 'Eighteen', 'Delapan Belas', '8️⃣']]],
  ['l2-shapes2', 'Bentuk Lanjut', 'More Shapes', '💎', [['circle', 'Circle', 'Lingkaran', '⭕'], ['square', 'Square', 'Persegi', '🟦'], ['oval', 'Oval', 'Lonjong', '🥚'], ['star', 'Star', 'Bintang', '⭐'], ['heart', 'Heart', 'Hati', '❤️'], ['cone', 'Cone', 'Kerucut', '🍦'], ['cube', 'Cube', 'Kubus', '🧊'], ['ring', 'Ring', 'Cincin', '💍']]],

  // Seri 5: Kota, Profesi & Petualangan (12)
  ['l2-city', 'Di Kota', 'In the City', '🏙️', [['city', 'City', 'Kota', '🏙️'], ['road', 'Road', 'Jalan', '🛣️'], ['shop', 'Shop', 'Toko', '🏪'], ['bank', 'Bank', 'Bank', '🏦'], ['park', 'Park', 'Taman', '🏞️'], ['cafe', 'Cafe', 'Kafe', '☕'], ['hotel', 'Hotel', 'Hotel', '🏨'], ['map', 'Map', 'Peta', '🗺️']]],
  ['l2-jobs', 'Profesi', 'Jobs', '👩‍⚕️', [['doctor', 'Doctor', 'Dokter', '👩‍⚕️'], ['nurse', 'Nurse', 'Perawat', '🩺'], ['chef', 'Chef', 'Koki', '👩‍🍳'], ['pilot', 'Pilot', 'Pilot', '👩‍✈️'], ['farmer', 'Farmer', 'Petani', '👩‍🌾'], ['artist', 'Artist', 'Pelukis', '👩‍🎨'], ['baker', 'Baker', 'Pembuat Roti', '🥐'], ['singer', 'Singer', 'Penyanyi', '🎤']]],
  ['l2-vehicles', 'Kendaraan', 'Vehicles', '🚗', [['car', 'Car', 'Mobil', '🚗'], ['bus', 'Bus', 'Bus', '🚌'], ['van', 'Van', 'Van', '🚐'], ['taxi', 'Taxi', 'Taksi', '🚕'], ['train', 'Train', 'Kereta', '🚆'], ['ship', 'Ship', 'Kapal', '🚢'], ['plane', 'Plane', 'Pesawat', '✈️'], ['truck', 'Truck', 'Truk', '🚚']]],
  ['l2-tools', 'Alat Tukang', 'Tools', '🔨', [['hammer', 'Hammer', 'Palu', '🔨'], ['saw', 'Saw', 'Gergaji', '🪚'], ['nail', 'Nail', 'Paku', '🔩'], ['key', 'Key', 'Kunci', '🔑'], ['lock', 'Lock', 'Gembok', '🔒'], ['rope', 'Rope', 'Tali', '🪢'], ['box', 'Box', 'Kotak', '📦'], ['tape', 'Tape', 'Selotip', '🩹']]],
  ['l2-tech', 'Alat Modern', 'Gadgets', '📱', [['phone', 'Phone', 'HP', '📱'], ['laptop', 'Laptop', 'Laptop', '💻'], ['camera', 'Camera', 'Kamera', '📷'], ['radio', 'Radio', 'Radio', '📻'], ['mouse', 'Mouse', 'Tetikus', '🖱️'], ['cable', 'Cable', 'Kabel', '🔌'], ['screen', 'Screen', 'Layar', '🖥️'], ['wifi', 'Wi-Fi', 'Wi-Fi', '📶']]],
  ['l2-hobbies', 'Hobi Seru', 'Hobbies', '🎯', [['game', 'Game', 'Permainan', '🎮'], ['chess', 'Chess', 'Catur', '♟️'], ['dice', 'Dice', 'Dadu', '🎲'], ['golf', 'Golf', 'Golf', '⛳'], ['ski', 'Ski', 'Ski', '🎿'], ['surf', 'Surf', 'Selancar', '🏄'], ['camp', 'Camp', 'Kemah', '⛺'], ['photo', 'Photo', 'Foto', '📸']]],
  ['l2-family2', 'Keluarga', 'Family', '👨‍👩‍👧‍👦', [['mom', 'Mom', 'Ibu', '👩'], ['dad', 'Dad', 'Ayah', '👨'], ['baby', 'Baby', 'Bayi', '👶'], ['son', 'Son', 'Anak Laki', '👦'], ['girl', 'Girl', 'Anak Perempuan', '👧'], ['aunt', 'Aunt', 'Bibi', '👩'], ['uncle', 'Uncle', 'Paman', '👨'], ['home', 'Home', 'Rumah', '🏠']]],
  ['l2-health', 'Sehat Kuat', 'Healthy', '💪', [['strong', 'Strong', 'Kuat', '💪'], ['fit', 'Fit', 'Bugar', '🏃'], ['fruit', 'Fruit', 'Buah', '🍎'], ['milk', 'Milk', 'Susu', '🥛'], ['water', 'Water', 'Air', '💧'], ['sleep', 'Sleep', 'Tidur', '😴'], ['smile', 'Smile', 'Senyum', '😊'], ['heart', 'Heart', 'Jantung', '❤️']]],
  ['l2-magic', 'Dongeng', 'Fairytale', '🏰', [['king', 'King', 'Raja', '🤴'], ['queen', 'Queen', 'Ratu', '👸'], ['prince', 'Prince', 'Pangeran', '👑'], ['castle', 'Castle', 'Kastil', '🏰'], ['fairy', 'Fairy', 'Peri', '🧚'], ['dragon', 'Dragon', 'Naga', '🐉'], ['wand', 'Wand', 'Tongkat', '🪄'], ['gem', 'Gem', 'Permata', '💎']]],
  ['l2-zoo', 'Kebun Binatang', 'Zoo', '🦁', [['lion', 'Lion', 'Singa', '🦁'], ['tiger', 'Tiger', 'Harimau', '🐯'], ['zebra', 'Zebra', 'Zebra', '🦓'], ['panda', 'Panda', 'Panda', '🐼'], ['koala', 'Koala', 'Koala', '🐨'], ['hippo', 'Hippo', 'Kuda Nil', '🦛'], ['rhino', 'Rhino', 'Badak', '🦏'], ['camel', 'Camel', 'Unta', '🐪']]],
  ['l2-ocean', 'Laut Dalam', 'Deep Sea', '🐙', [['shark', 'Shark', 'Hiu', '🦈'], ['whale', 'Whale', 'Paus', '🐳'], ['squid', 'Squid', 'Cumi', '🦑'], ['shrimp', 'Shrimp', 'Udang', '🦐'], ['crab', 'Crab', 'Kepiting', '🦀'], ['seal', 'Seal', 'Anjing Laut', '🦭'], ['coral', 'Coral', 'Karang', '🪸'], ['pearl', 'Pearl', 'Mutiara', '🫧']]],
  ['l2-words', 'Kata Penting', 'Key Words', '🌟', [['good', 'Good', 'Bagus', '👍'], ['best', 'Best', 'Terbaik', '🏆'], ['more', 'More', 'Lagi', '➕'], ['done', 'Done', 'Selesai', '✅'], ['safe', 'Safe', 'Aman', '🛡️'], ['true', 'True', 'Benar', '✔️'], ['fun', 'Fun', 'Seru', '🎉'], ['yay', 'Yay', 'Hore', '🥳']]],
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
