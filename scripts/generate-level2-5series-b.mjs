import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

// 60 more Level 2 themes (Seri 23 - Seri 27, 12 themes each) for ages 4-5
const THEMES = [
  // Seri 23: Alam, Bumi & Cuaca (12)
  ['l2f-cloud', 'Awan & Langit', 'Clouds', '☁️', [['cloud', 'Cloud', 'Awan', '☁️'], ['sun', 'Sun', 'Matahari', '☀️'], ['rain', 'Rain', 'Hujan', '🌧️'], ['mist', 'Mist', 'Kabut', '🌫️'], ['wind', 'Wind', 'Angin', '💨'], ['bolt', 'Bolt', 'Kilat', '⚡'], ['dawn', 'Dawn', 'Fajar', '🌅'], ['dusk', 'Dusk', 'Senja', '🌇']]],
  ['l2f-forest2', 'Hutan Tropis', 'Rainforest', '🌴', [['palm', 'Palm', 'Palem', '🌴'], ['fern', 'Fern', 'Pakis', '🌿'], ['vine', 'Vine', 'Rambat', '🌱'], ['frog', 'Frog', 'Katak', '🐸'], ['ape', 'Ape', 'Kera', '🦍'], ['owl', 'Owl', 'Burung Hantu', '🦉'], ['rain', 'Rain', 'Hujan', '🌧️'], ['leaf', 'Leaf', 'Daun', '🍃']]],
  ['l2f-mountain', 'Pegunungan', 'Mountains', '🏔️', [['peak', 'Peak', 'Puncak', '🏔️'], ['hill', 'Hill', 'Bukit', '⛰️'], ['rock', 'Rock', 'Batu', '🪨'], ['cave', 'Cave', 'Gua', '🕳️'], ['pine', 'Pine', 'Pinus', '🌲'], ['snow', 'Snow', 'Salju', '❄️'], ['goat', 'Goat', 'Kambing', '🐐'], ['hawk', 'Hawk', 'Elang', '🦅']]],
  ['l2f-river2', 'Sungai & Danau', 'Lakes', '🏞️', [['lake', 'Lake', 'Danau', '🏞️'], ['pond', 'Pond', 'Kolam', '💧'], ['swan', 'Swan', 'Angsa', '🦢'], ['duck', 'Duck', 'Bebek', '🦆'], ['fish', 'Fish', 'Ikan', '🐟'], ['reed', 'Reed', 'Alang', '🌾'], ['boat', 'Boat', 'Perahu', '🛶'], ['oar', 'Oar', 'Dayung', '🪵']]],
  ['l2f-sea4', 'Pantai & Karang', 'Reef', '🪸', [['reef', 'Reef', 'Terumbu', '🪸'], ['crab', 'Crab', 'Kepiting', '🦀'], ['clam', 'Clam', 'Kerang', '🐚'], ['fish', 'Fish', 'Ikan', '🐠'], ['seal', 'Seal', 'Anjing Laut', '🦭'], ['wave', 'Wave', 'Ombak', '🌊'], ['sand', 'Sand', 'Pasir', '🏖️'], ['salt', 'Salt', 'Garam', '🧂']]],
  ['l2f-garden3', 'Kebun Bunga', 'Flower Bed', '🌺', [['rose', 'Rose', 'Mawar', '🌹'], ['lily', 'Lily', 'Lili', '🪷'], ['iris', 'Iris', 'Iris', '🪻'], ['bud', 'Bud', 'Kuncup', '🌷'], ['seed', 'Seed', 'Biji', '🌰'], ['soil', 'Soil', 'Tanah', '🟤'], ['bee', 'Bee', 'Lebah', '🐝'], ['pot', 'Pot', 'Pot', '🪴']]],
  ['l2f-soil', 'Tanah & Batu', 'Earth', '🪨', [['soil', 'Soil', 'Tanah', '🟤'], ['sand', 'Sand', 'Pasir', '🏖️'], ['clay', 'Clay', 'Lempung', '🏺'], ['mud', 'Mud', 'Lumpur', '🟤'], ['rock', 'Rock', 'Batu', '🪨'], ['gold', 'Gold', 'Emas', '🪙'], ['gem', 'Gem', 'Permata', '💎'], ['coal', 'Coal', 'Batu Bara', '⚫']]],
  ['l2f-star', 'Bintang Malam', 'Night Sky 2', '🌠', [['star', 'Star', 'Bintang', '⭐'], ['moon', 'Moon', 'Bulan', '🌙'], ['mars', 'Mars', 'Mars', '🔴'], ['orb', 'Planet', 'Planet', '🪐'], ['void', 'Space', 'Angkasa', '🌌'], ['ship', 'Rocket', 'Roket', '🚀'], ['dark', 'Dark', 'Gelap', '🌑'], ['glow', 'Glow', 'Cahaya', '✨']]],
  ['l2f-fire', 'Api & Panas', 'Heat', '🔥', [['fire', 'Fire', 'Api', '🔥'], ['heat', 'Heat', 'Panas', '🥵'], ['warm', 'Warm', 'Hangat', '☕'], ['burn', 'Burn', 'Bakar', '🔥'], ['ash', 'Ash', 'Abu', '🌫️'], ['lava', 'Lava', 'Lava', '🌋'], ['sun', 'Sun', 'Matahari', '☀️'], ['lamp', 'Lamp', 'Lampu', '💡']]],
  ['l2f-cold', 'Es & Dingin', 'Cold', '🧊', [['cold', 'Cold', 'Dingin', '🥶'], ['cool', 'Cool', 'Sejuk', '🍃'], ['ice', 'Ice', 'Es', '🧊'], ['snow', 'Snow', 'Salju', '❄️'], ['hail', 'Hail', 'Hujan Es', '🧊'], ['sled', 'Sled', 'Kereta', '🛷'], ['ski', 'Ski', 'Ski', '🎿'], ['coat', 'Coat', 'Mantel', '🧥']]],
  ['l2f-eco2', 'Cinta Lingkungan', 'Eco 2', '🌱', [['tree', 'Tree', 'Pohon', '🌳'], ['leaf', 'Leaf', 'Daun', '🍃'], ['save', 'Save', 'Hemat', '💧'], ['care', 'Care', 'Peduli', '❤️'], ['bin', 'Bin', 'Tempat Sampah', '🗑️'], ['bag', 'Bag', 'Tas Kain', '🛍️'], ['bike', 'Bike', 'Sepeda', '🚲'], ['pure', 'Pure', 'Bersih', '✨']]],
  ['l2f-farm4', 'Ladang', 'Meadow', '🌾', [['hay', 'Hay', 'Jerami', '🌾'], ['barn', 'Barn', 'Lumbung', '🏚️'], ['cow', 'Cow', 'Sapi', '🐮'], ['calf', 'Calf', 'Anak Sapi', '🐮'], ['lamb', 'Lamb', 'Domba', '🐑'], ['goat', 'Goat', 'Kambing', '🐐'], ['pony', 'Pony', 'Kuda Poni', '🐴'], ['coop', 'Coop', 'Kandang', '🐔']]],

  // Seri 24: Makanan & Minuman (12)
  ['l2f-fruit5', 'Buah Manis 2', 'Fruits 5', '🍑', [['pear', 'Pear', 'Pir', '🍐'], ['plum', 'Plum', 'Plum', '🟣'], ['fig', 'Fig', 'Tin', '🟣'], ['date', 'Date', 'Kurma', '🟤'], ['kiwi', 'Kiwi', 'Kiwi', '🥝'], ['lime', 'Lime', 'Jeruk Nipis', '🍋'], ['coco', 'Coconut', 'Kelapa', '🥥'], ['ripe', 'Ripe', 'Matang', '🥭']]],
  ['l2f-veg4', 'Sayur Segar 2', 'Veggies 4', '🫛', [['pea', 'Pea', 'Polong', '🫛'], ['yam', 'Yam', 'Ubi', '🍠'], ['corn', 'Corn', 'Jagung', '🌽'], ['kale', 'Kale', 'Kale', '🥬'], ['leek', 'Leek', 'Daun Bawang', '🧅'], ['okra', 'Okra', 'Okra', '🥒'], ['beet', 'Beet', 'Bit', '🟣'], ['bean', 'Bean', 'Kacang', '🫘']]],
  ['l2f-bread2', 'Roti Hangat', 'Bread 2', '🥖', [['loaf', 'Loaf', 'Roti', '🍞'], ['roll', 'Roll', 'Roti Gulung', '🥐'], ['bun', 'Bun', 'Roti Bulat', '🍔'], ['tart', 'Tart', 'Tart', '🥧'], ['pie', 'Pie', 'Pai', '🥧'], ['cake', 'Cake', 'Kue', '🍰'], ['jam', 'Jam', 'Selai', '🍓'], ['oat', 'Oat', 'Gandum', '🌾']]],
  ['l2f-sweet2', 'Manisan', 'Sweets 2', '🍬', [['mint', 'Mint', 'Permen', '🍬'], ['gum', 'Gum', 'Permen Karet', '🫧'], ['puff', 'Puff', 'Kue Sus', '🧁'], ['cone', 'Cone', 'Es Krim', '🍦'], ['curd', 'Yogurt', 'Yogurt', '🥣'], ['flan', 'Flan', 'Puding', '🍮'], ['chip', 'Chip', 'Keripik', '🥔'], ['nut', 'Nut', 'Kacang', '🥜']]],
  ['l2f-meal2', 'Makan Siang 2', 'Lunch 2', '🍛', [['rice', 'Rice', 'Nasi', '🍚'], ['soup', 'Soup', 'Sup', '🍲'], ['meat', 'Meat', 'Daging', '🍖'], ['fish', 'Fish', 'Ikan', '🐟'], ['egg', 'Egg', 'Telur', '🥚'], ['tofu', 'Tofu', 'Tahu', '🧊'], ['meal', 'Meal', 'Makanan', '🍱'], ['dish', 'Dish', 'Hidangan', '🍽️']]],
  ['l2f-drink4', 'Minuman 4', 'Drinks 4', '🍵', [['tea', 'Tea', 'Teh', '🍵'], ['milk', 'Milk', 'Susu', '🥛'], ['boba', 'Boba', 'Boba', '🧋'], ['soda', 'Soda', 'Soda', '🥤'], ['ice', 'Ice', 'Es', '🧊'], ['cup', 'Cup', 'Cangkir', '☕'], ['mug', 'Mug', 'Mug', '🥛'], ['sip', 'Sip', 'Seruput', '😋']]],
  ['l2f-cook3', 'Dapur Ceria', 'Kitchen 3', '🥣', [['pan', 'Pan', 'Wajan', '🍳'], ['pot', 'Pot', 'Panci', '🍲'], ['lid', 'Lid', 'Tutup', '🍲'], ['tray', 'Tray', 'Nampan', '🍽️'], ['bowl', 'Bowl', 'Mangkuk', '🥣'], ['fork', 'Fork', 'Garpu', '🍴'], ['jar', 'Jar', 'Toples', '🫙'], ['salt', 'Salt', 'Garam', '🧂']]],
  ['l2f-taste', 'Rasa', 'Tastes', '😋', [['sour', 'Sour', 'Asam', '🍋'], ['salt', 'Salty', 'Asin', '🧂'], ['hot', 'Spicy', 'Pedas', '🌶️'], ['rich', 'Rich', 'Gurih', '🧀'], ['pure', 'Fresh', 'Segar', '🍉'], ['raw', 'Raw', 'Mentah', '🥕'], ['good', 'Yummy', 'Enak', '😋'], ['full', 'Full', 'Kenyang', '😊']]],
  ['l2f-table2', 'Etika Makan', 'Dining 2', '🍽️', [['sit', 'Sit', 'Duduk', '🪑'], ['wash', 'Wash', 'Cuci Tangan', '🧼'], ['wipe', 'Wipe', 'Lap', '🧻'], ['bite', 'Bite', 'Gigit', '🍎'], ['chew', 'Chew', 'Kunyah', '😋'], ['pour', 'Pour', 'Tuang', '🥛'], ['pass', 'Pass', 'Berikan', '🤝'], ['neat', 'Neat', 'Rapi', '✨']]],
  ['l2f-bake', 'Membuat Kue', 'Baking', '🧁', [['mix', 'Mix', 'Aduk', '🥣'], ['bake', 'Bake', 'Panggang', '🍞'], ['boil', 'Boil', 'Rebus', '🍲'], ['heat', 'Heat', 'Panaskan', '🔥'], ['stir', 'Stir', 'Aduk', '🥄'], ['peel', 'Peel', 'Kupas', '🍌'], ['chop', 'Chop', 'Potong', '🔪'], ['chef', 'Chef', 'Koki', '👩‍🍳']]],
  ['l2f-market2', 'Belanja Makanan', 'Grocery', '🛒', [['cart', 'Cart', 'Keranjang', '🛒'], ['bag', 'Bag', 'Tas', '🛍️'], ['buy', 'Buy', 'Beli', '💵'], ['sell', 'Sell', 'Jual', '🏷️'], ['coin', 'Coin', 'Koin', '🪙'], ['bill', 'Bill', 'Nota', '🧾'], ['box', 'Box', 'Kotak', '📦'], ['list', 'List', 'Daftar', '📝']]],
  ['l2f-party3', 'Jamuan Pesta', 'Party Food', '🎂', [['cake', 'Cake', 'Kue', '🎂'], ['pie', 'Pie', 'Pai', '🥧'], ['bun', 'Bun', 'Roti', '🍔'], ['pop', 'Popcorn', 'Popcorn', '🍿'], ['gift', 'Gift', 'Kado', '🎁'], ['card', 'Card', 'Kartu', '💌'], ['song', 'Song', 'Lagu', '🎵'], ['joy', 'Joy', 'Riang', '🥳']]],

  // Seri 25: Rumah, Pakaian & Benda (12)
  ['l2f-home2', 'Bagian Rumah', 'Home Parts', '🏠', [['door', 'Door', 'Pintu', '🚪'], ['wall', 'Wall', 'Dinding', '🧱'], ['gate', 'Gate', 'Gerbang', '⛩️'], ['yard', 'Yard', 'Halaman', '🏡'], ['hall', 'Hall', 'Aula', '🏛️'], ['room', 'Room', 'Kamar', '🛏️'], ['arch', 'Arch', 'Gerbang', '🌈'], ['lock', 'Lock', 'Gembok', '🔒']]],
  ['l2f-furn', 'Perabotan', 'Furniture', '🛋️', [['sofa', 'Sofa', 'Sofa', '🛋️'], ['desk', 'Desk', 'Meja', '🪑'], ['bed', 'Bed', 'Kasur', '🛏️'], ['lamp', 'Lamp', 'Lampu', '💡'], ['rug', 'Rug', 'Karpet', '🟩'], ['fan', 'Fan', 'Kipas', '💨'], ['tv', 'TV', 'TV', '📺'], ['vase', 'Vase', 'Vas', '🏺']]],
  ['l2f-bath3', 'Kebersihan 2', 'Hygiene', '🧼', [['soap', 'Soap', 'Sabun', '🧼'], ['bath', 'Bath', 'Mandi', '🛁'], ['foam', 'Foam', 'Busa', '🫧'], ['comb', 'Comb', 'Sisir', '🪮'], ['mop', 'Mop', 'Pel', '🧹'], ['dry', 'Dry', 'Kering', '☀️'], ['tidy', 'Tidy', 'Rapi', '✨'], ['sink', 'Sink', 'Wastafel', '🚰']]],
  ['l2f-wear', 'Pakaian 3', 'Wear', '👔', [['coat', 'Coat', 'Mantel', '🧥'], ['vest', 'Vest', 'Rompi', '🦺'], ['tie', 'Tie', 'Dasi', '👔'], ['belt', 'Belt', 'Sabuk', '➰'], ['cap', 'Cap', 'Topi', '🧢'], ['hat', 'Hat', 'Topi', '👒'], ['sock', 'Sock', 'Kaos Kaki', '🧦'], ['shoe', 'Shoe', 'Sepatu', '👟']]],
  ['l2f-gem', 'Perhiasan', 'Jewelry', '💍', [['ring', 'Ring', 'Cincin', '💍'], ['gem', 'Gem', 'Permata', '💎'], ['ruby', 'Ruby', 'Rubi', '♦️'], ['gold', 'Gold', 'Emas', '🪙'], ['jade', 'Jade', 'Giok', '🟢'], ['bow', 'Bow', 'Pita', '🎀'], ['pin', 'Pin', 'Pin', '📌'], ['lace', 'Lace', 'Renda', '🧶']]],
  ['l2f-school4', 'Alat Tulis 2', 'Stationery 2', '🖊️', [['pen', 'Pen', 'Pulpen', '🖊️'], ['ink', 'Ink', 'Tinta', '🖋️'], ['book', 'Book', 'Buku', '📖'], ['page', 'Page', 'Halaman', '📄'], ['glue', 'Glue', 'Lem', '🧴'], ['tape', 'Tape', 'Selotip', '🩹'], ['clip', 'Clip', 'Klip', '📎'], ['note', 'Note', 'Catatan', '📝']]],
  ['l2f-tech2', 'Elektronik 2', 'Tech 2', '💻', [['tv', 'TV', 'TV', '📺'], ['cell', 'Battery', 'Baterai', '🔋'], ['plug', 'Plug', 'Colokan', '🔌'], ['bulb', 'Bulb', 'Bohlam', '💡'], ['neon', 'Neon', 'Neon', '🟣'], ['mic', 'Mic', 'Mikrofon', '🎤'], ['lens', 'Lens', 'Lensa', '📷'], ['wifi', 'WiFi', 'Wi-Fi', '📶']]],
  ['l2f-tool3', 'Perkakas', 'Tools 3', '🔧', [['fix', 'Fix', 'Perbaiki', '🔧'], ['nail', 'Nail', 'Paku', '🔩'], ['saw', 'Saw', 'Gergaji', '🪚'], ['iron', 'Iron', 'Besi', '🧲'], ['rope', 'Rope', 'Tali', '🪢'], ['box', 'Box', 'Kotak', '📦'], ['can', 'Can', 'Kaleng', '🥫'], ['key', 'Key', 'Kunci', '🔑']]],
  ['l2f-toy3', 'Mainan 3', 'Toys 3', '🪀', [['doll', 'Doll', 'Boneka', '🪆'], ['ball', 'Ball', 'Bola', '⚽'], ['kite', 'Kite', 'Layangan', '🪁'], ['yoyo', 'YoYo', 'Yoyo', '🪀'], ['dice', 'Dice', 'Dadu', '🎲'], ['card', 'Card', 'Kartu', '🃏'], ['drum', 'Drum', 'Drum', '🥁'], ['lego', 'Block', 'Balok', '🧱']]],
  ['l2f-craft3', 'Kreatif', 'Crafts 3', '✂️', [['cut', 'Cut', 'Potong', '✂️'], ['fold', 'Fold', 'Lipat', '📄'], ['knit', 'Knit', 'Rajut', '🧶'], ['yarn', 'Yarn', 'Benang', '🧶'], ['knot', 'Knot', 'Simpul', '🪢'], ['bead', 'Bead', 'Manik', '📿'], ['clay', 'Clay', 'Lempung', '🏺'], ['trim', 'Trim', 'Rapikan', '✂️']]],
  ['l2f-travel', 'Bepergian', 'Travel', '🧳', [['trip', 'Trip', 'Wisata', '🧳'], ['tour', 'Tour', 'Tur', '🗺️'], ['pack', 'Pack', 'Kemas', '🎒'], ['pass', 'Ticket', 'Tiket', '🎫'], ['seat', 'Seat', 'Kursi', '💺'], ['exit', 'Exit', 'Keluar', '🚪'], ['stay', 'Stay', 'Menginap', '🏨'], ['port', 'Port', 'Pelabuhan', '⚓']]],
  ['l2f-mail2', 'Surat Menyurat', 'Letters', '💌', [['mail', 'Mail', 'Surat', '✉️'], ['post', 'Post', 'Pos', '📮'], ['send', 'Send', 'Kirim', '📤'], ['get', 'Get', 'Terima', '📥'], ['copy', 'Copy', 'Salin', '📄'], ['sign', 'Sign', 'Tanda', '✍️'], ['name', 'Name', 'Nama', '🪪'], ['word', 'Word', 'Kata', '🔤']]],

  // Seri 26: Aksi, Sifat & Emosi (12)
  ['l2f-act6', 'Gerakan 6', 'Actions 6', '💃', [['spin', 'Spin', 'Putar', '💫'], ['leap', 'Leap', 'Lompat', '🤸'], ['dash', 'Dash', 'Lari', '💨'], ['rush', 'Rush', 'Cepat', '🏃'], ['flip', 'Flip', 'Jungkir', '🤸'], ['zoom', 'Zoom', 'Meluncur', '🚀'], ['step', 'Step', 'Langkah', '👣'], ['pose', 'Pose', 'Gaya', '✌️']]],
  ['l2f-act7', 'Gerakan 7', 'Actions 7', '🤝', [['come', 'Come', 'Datang', '👋'], ['stay', 'Stay', 'Tinggal', '🏠'], ['wait', 'Wait', 'Tunggu', '⏳'], ['meet', 'Meet', 'Bertemu', '🤝'], ['join', 'Join', 'Gabung', '🫂'], ['lead', 'Lead', 'Pimpin', '🚩'], ['give', 'Give', 'Beri', '🎁'], ['take', 'Take', 'Ambil', '🤲']]],
  ['l2f-act8', 'Gerakan 8', 'Actions 8', '🔍', [['find', 'Find', 'Cari', '🔍'], ['hide', 'Hide', 'Sembunyi', '🙈'], ['seek', 'Seek', 'Temukan', '👀'], ['show', 'Show', 'Tunjuk', '👉'], ['make', 'Make', 'Buat', '🛠️'], ['mend', 'Mend', 'Perbaiki', '🩹'], ['open', 'Open', 'Buka', '🔓'], ['pull', 'Pull', 'Tarik', '🪢']]],
  ['l2f-sense2', 'Indera 2', 'Senses 2', '👂', [['look', 'Look', 'Lihat', '👀'], ['hear', 'Hear', 'Dengar', '👂'], ['talk', 'Talk', 'Bicara', '🗣️'], ['chat', 'Chat', 'Ngobrol', '💬'], ['tell', 'Tell', 'Cerita', '📖'], ['ask', 'Ask', 'Tanya', '❓'], ['call', 'Call', 'Panggil', '📞'], ['echo', 'Echo', 'Gema', '🔊']]],
  ['l2f-feel4', 'Emosi 4', 'Emotions 4', '🥰', [['glad', 'Glad', 'Senang', '😄'], ['glee', 'Glee', 'Riang', '🥳'], ['keen', 'Keen', 'Antusias', '🤩'], ['awe', 'Wow', 'Kagum', '🤩'], ['hope', 'Hope', 'Harap', '✨'], ['wish', 'Wish', 'Ingin', '🌠'], ['sure', 'Sure', 'Yakin', '👍'], ['free', 'Free', 'Bebas', '🕊️']]],
  ['l2f-feel5', 'Emosi 5', 'Emotions 5', '😌', [['calm', 'Calm', 'Tenang', '😌'], ['kind', 'Kind', 'Baik', '🫶'], ['wise', 'Wise', 'Bijak', '🦉'], ['bold', 'Bold', 'Berani', '🦁'], ['fair', 'Fair', 'Adil', '⚖️'], ['shy', 'Shy', 'Malu', '😊'], ['mad', 'Mad', 'Kesal', '😠'], ['yawn', 'Yawn', 'Menguap', '🥱']]],
  ['l2f-adj7', 'Sifat 7', 'Qualities 7', '📏', [['high', 'High', 'Tinggi', '🏔️'], ['low', 'Low', 'Rendah', '🕳️'], ['deep', 'Deep', 'Dalam', '🌊'], ['wide', 'Wide', 'Lebar', '↔️'], ['thin', 'Thin', 'Tipis', '📄'], ['long', 'Long', 'Panjang', '🚆'], ['tall', 'Tall', 'Tinggi', '🦒'], ['tiny', 'Tiny', 'Mungil', '🐜']]],
  ['l2f-adj8', 'Sifat 8', 'Qualities 8', '🌟', [['good', 'Good', 'Bagus', '👍'], ['nice', 'Nice', 'Baik', '😊'], ['cute', 'Cute', 'Lucu', '🐱'], ['cool', 'Cool', 'Keren', '😎'], ['best', 'Best', 'Terbaik', '🏆'], ['true', 'True', 'Benar', '✅'], ['busy', 'Busy', 'Sibuk', '🐝'], ['lazy', 'Lazy', 'Malas', '🦥']]],
  ['l2f-mind', 'Belajar', 'Learning', '🧠', [['know', 'Know', 'Tahu', '🧠'], ['idea', 'Idea', 'Ide', '💡'], ['plan', 'Plan', 'Rencana', '🗺️'], ['read', 'Read', 'Baca', '📖'], ['test', 'Test', 'Uji', '📝'], ['quiz', 'Quiz', 'Kuis', '❓'], ['pass', 'Pass', 'Lulus', '✅'], ['try', 'Try', 'Coba', '💪']]],
  ['l2f-team', 'Bersama', 'Together', '👥', [['team', 'Team', 'Tim', '👥'], ['crew', 'Crew', 'Kru', '👷'], ['club', 'Club', 'Klub', '🏫'], ['band', 'Band', 'Band', '🎸'], ['pair', 'Pair', 'Pasang', '👯'], ['pal', 'Pal', 'Sobat', '🫂'], ['mate', 'Mate', 'Teman', '🤝'], ['host', 'Host', 'Tuan Rumah', '🎤']]],
  ['l2f-polite', 'Sopan', 'Polite', '🙏', [['hi', 'Hi', 'Hai', '👋'], ['bye', 'Bye', 'Dadah', '🙋'], ['dear', 'Dear', 'Sayang', '❤️'], ['love', 'Love', 'Cinta', '😍'], ['hug', 'Hug', 'Peluk', '🤗'], ['grin', 'Grin', 'Senyum', '😁'], ['wink', 'Wink', 'Kedip', '😉'], ['yay', 'Hooray', 'Hore', '🎉']]],
  ['l2f-goal', 'Semangat', 'Spirit', '🎯', [['goal', 'Goal', 'Target', '🎯'], ['aim', 'Aim', 'Tujuan', '🏹'], ['work', 'Work', 'Usaha', '💪'], ['rise', 'Rise', 'Bangkit', '☀️'], ['soar', 'Soar', 'Terbang', '🦅'], ['grow', 'Grow', 'Tumbuh', '🌱'], ['win', 'Win', 'Menang', '🏆'], ['hero', 'Hero', 'Pahlawan', '🦸']]],

  // Seri 27: Bahasa Inggris Harian & Ulasan (12)
  ['l2f-grammar1', 'Kata Dasar 1', 'Basics 1', '🔤', [['am', 'I am', 'Saya', '🙋'], ['is', 'It is', 'Itu', '👉'], ['are', 'You are', 'Kamu', '🫵'], ['can', 'Can', 'Bisa', '💪'], ['will', 'Will', 'Akan', '⏩'], ['do', 'Do', 'Lakukan', '✅'], ['have', 'Have', 'Punya', '🤲'], ['was', 'Was', 'Tadi', '⏪']]],
  ['l2f-grammar2', 'Kata Dasar 2', 'Basics 2', '🔗', [['and', 'And', 'Dan', '➕'], ['or', 'Or', 'Atau', '🔀'], ['but', 'But', 'Tapi', '✋'], ['so', 'So', 'Jadi', '➡️'], ['if', 'If', 'Jika', '❓'], ['then', 'Then', 'Lalu', '⏩'], ['also', 'Also', 'Juga', '✨'], ['too', 'Too', 'Juga', '👍']]],
  ['l2f-grammar3', 'Kata Dasar 3', 'Basics 3', '👤', [['you', 'You', 'Kamu', '👉'], ['me', 'Me', 'Saya', '🙋'], ['we', 'We', 'Kita', '🫂'], ['they', 'They', 'Mereka', '👥'], ['he', 'He', 'Dia (Lk)', '👦'], ['she', 'She', 'Dia (Pr)', '👧'], ['it', 'It', 'Itu', '📦'], ['all', 'All', 'Semua', '🌍']]],
  ['l2f-grammar4', 'Kata Dasar 4', 'Basics 4', '📍', [['in', 'In', 'Di Dalam', '📥'], ['on', 'On', 'Di Atas', '⬆️'], ['at', 'At', 'Di', '📍'], ['to', 'To', 'Ke', '➡️'], ['from', 'From', 'Dari', '📤'], ['by', 'By', 'Dekat', '🤝'], ['with', 'With', 'Dengan', '🫂'], ['for', 'For', 'Untuk', '🎁']]],
  ['l2f-dir3', 'Arah 3', 'Directions 3', '🧭', [['up', 'Up', 'Atas', '⬆️'], ['down', 'Down', 'Bawah', '⬇️'], ['left', 'Left', 'Kiri', '⬅️'], ['right', 'Right', 'Kanan', '➡️'], ['east', 'East', 'Timur', '🌅'], ['west', 'West', 'Barat', '🌇'], ['near', 'Near', 'Dekat', '📍'], ['far', 'Far', 'Jauh', '🔭']]],
  ['l2f-time5', 'Waktu 5', 'Time 5', '⏱️', [['now', 'Now', 'Sekarang', '⏱️'], ['soon', 'Soon', 'Segera', '⏩'], ['past', 'Past', 'Lalu', '⏪'], ['next', 'Next', 'Berikut', '⏩'], ['ever', 'Ever', 'Pernah', '♾️'], ['once', 'Once', 'Sekali', '1️⃣'], ['hour', 'Hour', 'Jam', '⏰'], ['year', 'Year', 'Tahun', '🎆']]],
  ['l2f-num3', 'Angka 3', 'Numbers 3', '🔢', [['zero', 'Zero', 'Nol', '0️⃣'], ['one', 'One', 'Satu', '1️⃣'], ['two', 'Two', 'Dua', '2️⃣'], ['four', 'Four', 'Empat', '4️⃣'], ['five', 'Five', 'Lima', '5️⃣'], ['nine', 'Nine', 'Sembilan', '9️⃣'], ['ten', 'Ten', 'Sepuluh', '🔟'], ['sum', 'Sum', 'Jumlah', '➕']]],
  ['l2f-color5', 'Warna 5', 'Colors 5', '🌈', [['red', 'Red', 'Merah', '🔴'], ['blue', 'Blue', 'Biru', '🔵'], ['pink', 'Pink', 'Merah Muda', '🩷'], ['teal', 'Teal', 'Toska', '🩵'], ['lime', 'Lime', 'Hijau Muda', '🟢'], ['navy', 'Navy', 'Biru Tua', '🔵'], ['gray', 'Gray', 'Abu-abu', '🩶'], ['tan', 'Tan', 'Cokelat', '🟤']]],
  ['l2f-shape4', 'Bentuk 4', 'Shapes 4', '🔷', [['dot', 'Dot', 'Titik', '🔵'], ['line', 'Line', 'Garis', '📏'], ['oval', 'Oval', 'Lonjong', '🥚'], ['star', 'Star', 'Bintang', '⭐'], ['cone', 'Cone', 'Kerucut', '🍦'], ['cube', 'Cube', 'Kubus', '🧊'], ['ring', 'Ring', 'Cincin', '⭕'], ['side', 'Side', 'Sisi', '🟦']]],
  ['l2f-life', 'Kehidupan', 'Life', '🌍', [['life', 'Life', 'Hidup', '🌱'], ['air', 'Air', 'Udara', '💨'], ['sun', 'Sun', 'Matahari', '☀️'], ['water', 'Water', 'Air', '💧'], ['food', 'Food', 'Makanan', '🍎'], ['home', 'Home', 'Rumah', '🏠'], ['love', 'Love', 'Cinta', '❤️'], ['peace', 'Peace', 'Damai', '🕊️']]],
  ['l2f-story2', 'Dongeng 2', 'Story 2', '🏰', [['king', 'King', 'Raja', '🤴'], ['queen', 'Queen', 'Ratu', '👸'], ['fort', 'Fort', 'Benteng', '🏰'], ['cape', 'Cape', 'Jubah', '🦸'], ['wand', 'Wand', 'Tongkat', '🪄'], ['tale', 'Tale', 'Dongeng', '📖'], ['wish', 'Wish', 'Harapan', '🌠'], ['end', 'The End', 'Tamat', '🏁']]],
  ['l2f-master', 'Master Level 2', 'Level 2 Master', '👑', [['read', 'Read', 'Membaca', '📖'], ['spell', 'Spell', 'Mengeja', '🔤'], ['talk', 'Talk', 'Berbicara', '🗣️'], ['play', 'Play', 'Bermain', '🧸'], ['grow', 'Grow', 'Tumbuh', '🌱'], ['star', 'Star', 'Bintang', '⭐'], ['gold', 'Gold', 'Emas', '🥇'], ['win', 'Win', 'Juara', '👑']]],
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
