import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

// 60 more Level 2 themes (Seri 18 - Seri 22, 12 themes each) for ages 4-5
const THEMES = [
  // Seri 18: Hewan Dunia (12)
  ['l2e-asia', 'Hewan Asia', 'Asian Animals', '🐼', [['panda', 'Panda', 'Panda', '🐼'], ['tiger', 'Tiger', 'Harimau', '🐯'], ['cobra', 'Cobra', 'Kobra', '🐍'], ['crane', 'Crane', 'Bangau', '🦢'], ['yak', 'Yak', 'Yak', '🐂'], ['peacock', 'Peacock', 'Merak', '🦚'], ['monkey', 'Monkey', 'Monyet', '🐒'], ['koi', 'Koi', 'Ikan Koi', '🐠']]],
  ['l2e-africa', 'Hewan Afrika', 'Africa', '🦒', [['lion', 'Lion', 'Singa', '🦁'], ['zebra', 'Zebra', 'Zebra', '🦓'], ['hippo', 'Hippo', 'Kuda Nil', '🦛'], ['rhino', 'Rhino', 'Badak', '🦏'], ['camel', 'Camel', 'Unta', '🐪'], ['hyena', 'Hyena', 'Hiena', '🐺'], ['ostrich', 'Ostrich', 'Burung Unta', '🐦'], ['chimp', 'Chimp', 'Simpanse', '🐒']]],
  ['l2e-americas', 'Hewan Amerika', 'Americas', '🦅', [['bison', 'Bison', 'Bison', '🦬'], ['llama', 'Llama', 'Llama', '🦙'], ['eagle', 'Eagle', 'Elang', '🦅'], ['puma', 'Puma', 'Puma', '🐆'], ['sloth', 'Sloth', 'Kungkang', '🦥'], ['skunk', 'Skunk', 'Sigung', '🦨'], ['beaver', 'Beaver', 'Berang-berang', '🦫'], ['macaw', 'Macaw', 'Makaw', '🦜']]],
  ['l2e-polar', 'Hewan Kutub 2', 'Polar 2', '🦭', [['seal', 'Seal', 'Anjing Laut', '🦭'], ['walrus', 'Walrus', 'Walrus', '🦭'], ['orca', 'Orca', 'Paus Orca', '🐳'], ['puffin', 'Puffin', 'Puffin', '🐧'], ['fox', 'Fox', 'Rubah Salju', '🦊'], ['hare', 'Hare', 'Kelinci Salju', '🐇'], ['owl', 'Owl', 'Burung Hantu', '🦉'], ['ice', 'Ice', 'Es', '🧊']]],
  ['l2e-ocean4', 'Laut Dalam 2', 'Deep Ocean', '🐋', [['whale', 'Whale', 'Paus', '🐋'], ['shark', 'Shark', 'Hiu', '🦈'], ['squid', 'Squid', 'Cumi', '🦑'], ['ray', 'Ray', 'Ikan Pari', '🐟'], ['eel', 'Eel', 'Belut', '🐍'], ['crab', 'Crab', 'Kepiting', '🦀'], ['clam', 'Clam', 'Kerang', '🐚'], ['kelp', 'Kelp', 'Rumput Laut', '🌿']]],
  ['l2e-pond2', 'Rawa & Kolam', 'Swamp', '🐊', [['frog', 'Frog', 'Katak', '🐸'], ['toad', 'Toad', 'Kodok', '🐸'], ['newt', 'Newt', 'Salamander', '🦎'], ['duck', 'Duck', 'Bebek', '🦆'], ['swan', 'Swan', 'Angsa', '🦢'], ['snail', 'Snail', 'Siput', '🐌'], ['reed', 'Reed', 'Alang-alang', '🌾'], ['mud', 'Mud', 'Lumpur', '🟤']]],
  ['l2e-bugs3', 'Serangga 3', 'Bugs 3', '🪲', [['beetle', 'Beetle', 'Kumbang', '🪲'], ['cicada', 'Cicada', 'Tonggeret', '🦗'], ['aphid', 'Aphid', 'Kutu Daun', '🐛'], ['moth', 'Moth', 'Ngengat', '🦋'], ['wasp', 'Wasp', 'Tawon', '🐝'], ['flea', 'Flea', 'Kutu', '🐜'], ['gnat', 'Gnat', 'Agas', '🪰'], ['hive', 'Hive', 'Sarang', '🍯']]],
  ['l2e-birds3', 'Burung 3', 'Birds 3', '🐦', [['robin', 'Robin', 'Burung Robin', '🐦'], ['finch', 'Finch', 'Pipit', '🐤'], ['wren', 'Wren', 'Burung Kecil', '🐦'], ['jay', 'Jay', 'Burung Jay', '🐦'], ['gull', 'Gull', 'Camar', '🕊️'], ['crow', 'Crow', 'Gagak', '🐦‍⬛'], ['stork', 'Stork', 'Bangau', '🦢'], ['nest', 'Nest', 'Sarang', '🪹']]],
  ['l2e-pets2', 'Peliharaan 2', 'Pets 2', '🐹', [['cat', 'Cat', 'Kucing', '🐱'], ['dog', 'Dog', 'Anjing', '🐶'], ['pug', 'Pug', 'Anjing Pug', '🐶'], ['rat', 'Mouse', 'Tikus Putih', '🐭'], ['fish', 'Fish', 'Ikan Hias', '🐠'], ['bird', 'Bird', 'Burung', '🦜'], ['cage', 'Cage', 'Kandang', '🏠'], ['bowl', 'Bowl', 'Mangkuk', '🥣']]],
  ['l2e-dino2', 'Zaman Purba', 'Prehistoric', '🦖', [['dino', 'Dino', 'Dino', '🦕'], ['trex', 'TRex', 'T-Rex', '🦖'], ['egg', 'Egg', 'Telur', '🥚'], ['bone', 'Bone', 'Fosil', '🦴'], ['lava', 'Lava', 'Lava', '🌋'], ['fern', 'Fern', 'Pakis', '🌿'], ['rock', 'Rock', 'Batu', '🪨'], ['cave', 'Cave', 'Gua', '🕳️']]],
  ['l2e-animal-home', 'Rumah Hewan', 'Habitats', '🪺', [['nest', 'Nest', 'Sarang Burung', '🪺'], ['hive', 'Hive', 'Sarang Lebah', '🍯'], ['web', 'Web', 'Jaring Laba', '🕸️'], ['den', 'Den', 'Gua Beruang', '🕳️'], ['barn', 'Barn', 'Kandang Sapi', '🏚️'], ['coop', 'Coop', 'Kandang Ayam', '🐔'], ['pond', 'Pond', 'Kolam', '💧'], ['reef', 'Reef', 'Terumbu', '🪸']]],
  ['l2e-animal-food', 'Makanan Hewan', 'Animal Food', '🦴', [['bone', 'Bone', 'Tulang', '🦴'], ['fish', 'Fish', 'Ikan', '🐟'], ['seed', 'Seed', 'Biji', '🌰'], ['hay', 'Hay', 'Jerami', '🌾'], ['corn', 'Corn', 'Jagung', '🌽'], ['leaf', 'Leaf', 'Daun', '🍃'], ['worm', 'Worm', 'Cacing', '🪱'], ['milk', 'Milk', 'Susu', '🥛']]],

  // Seri 19: Kuliner & Dapur (12)
  ['l2e-grain', 'Biji & Tepung', 'Grains', '🌾', [['rice', 'Rice', 'Nasi', '🍚'], ['oat', 'Oat', 'Gandum', '🌾'], ['corn', 'Corn', 'Jagung', '🌽'], ['bran', 'Bran', 'Bekatul', '🌾'], ['loaf', 'Loaf', 'Roti', '🍞'], ['roll', 'Roll', 'Roti Gulung', '🥐'], ['bun', 'Bun', 'Roti Bulat', '🍔'], ['cake', 'Cake', 'Kue', '🍰']]],
  ['l2e-dairy', 'Produk Susu', 'Dairy', '🧀', [['milk', 'Milk', 'Susu', '🥛'], ['cheese', 'Cheese', 'Keju', '🧀'], ['butter', 'Butter', 'Mentega', '🧈'], ['cream', 'Cream', 'Krim', '🍨'], ['curd', 'Yogurt', 'Yogurt', '🥣'], ['cone', 'Cone', 'Es Krim', '🍦'], ['cake', 'Cheesecake', 'Kue Keju', '🍰'], ['cup', 'Cup', 'Gelas', '🥛']]],
  ['l2e-protein', 'Lauk Pauk', 'Protein', '🍗', [['egg', 'Egg', 'Telur', '🥚'], ['meat', 'Meat', 'Daging', '🍖'], ['fish', 'Fish', 'Ikan', '🐟'], ['crab', 'Crab', 'Kepiting', '🦀'], ['bean', 'Bean', 'Kacang', '🫘'], ['tofu', 'Tofu', 'Tahu', '🧊'], ['nut', 'Nut', 'Kacang', '🥜'], ['soup', 'Soup', 'Sup', '🍲']]],
  ['l2e-spice', 'Bumbu Dapur', 'Spices', '🧂', [['salt', 'Salt', 'Garam', '🧂'], ['chili', 'Chili', 'Cabai', '🌶️'], ['herb', 'Herb', 'Daun Bumbu', '🌿'], ['mint', 'Mint', 'Daun Mint', '🍃'], ['lime', 'Lime', 'Jeruk Nipis', '🍋'], ['garlic', 'Garlic', 'Bawang Putih', '🧄'], ['onion', 'Onion', 'Bawang Merah', '🧅'], ['oil', 'Oil', 'Minyak', '🫒']]],
  ['l2e-fruit4', 'Buah Tropis 2', 'Tropical', '🥭', [['mango', 'Mango', 'Mangga', '🥭'], ['guava', 'Guava', 'Jambu', '🍐'], ['papaya', 'Papaya', 'Pepaya', '🥭'], ['melon', 'Melon', 'Melon', '🍈'], ['lychee', 'Lychee', 'Leci', '🍒'], ['fig', 'Fig', 'Tin', '🟣'], ['date', 'Date', 'Kurma', '🟤'], ['coco', 'Coconut', 'Kelapa', '🥥']]],
  ['l2e-berry', 'Aneka Beri', 'Berries', '🫐', [['berry', 'Berry', 'Beri', '🫐'], ['cherry', 'Cherry', 'Ceri', '🍒'], ['grape', 'Grape', 'Anggur', '🍇'], ['plum', 'Plum', 'Plum', '🟣'], ['peach', 'Peach', 'Persik', '🍑'], ['pear', 'Pear', 'Pir', '🍐'], ['apple', 'Apple', 'Apel', '🍎'], ['jam', 'Jam', 'Selai', '🍓']]],
  ['l2e-veg3', 'Sayur Hijau', 'Greens', '🥦', [['kale', 'Kale', 'Kale', '🥬'], ['pea', 'Pea', 'Polong', '🫛'], ['okra', 'Okra', 'Okra', '🥒'], ['leek', 'Leek', 'Daun Bawang', '🧅'], ['corn', 'Corn', 'Jagung', '🌽'], ['yam', 'Yam', 'Ubi', '🍠'], ['beet', 'Beet', 'Bit', '🟣'], ['herb', 'Herb', 'Sayur', '🌿']]],
  ['l2e-snack2', 'Jajanan', 'Treats', '🥨', [['chip', 'Chips', 'Keripik', '🥔'], ['tart', 'Tart', 'Tart', '🥧'], ['pie', 'Pie', 'Pai', '🥧'], ['puff', 'Puff', 'Kue Sus', '🧁'], ['mint', 'Mint', 'Permen', '🍬'], ['gum', 'Gum', 'Permen Karet', '🫧'], ['soda', 'Soda', 'Minuman', '🥤'], ['ice', 'Ice', 'Es', '🧊']]],
  ['l2e-cook2', 'Cara Masak', 'Cook 2', '🍳', [['bake', 'Bake', 'Panggang', '🍞'], ['boil', 'Boil', 'Rebus', '🍲'], ['fry', 'Fry', 'Goreng', '🍳'], ['stir', 'Stir', 'Aduk', '🥣'], ['chop', 'Chop', 'Iris', '🔪'], ['peel', 'Peel', 'Kupas', '🍌'], ['pour', 'Pour', 'Tuang', '🥛'], ['taste', 'Taste', 'Cicip', '😋']]],
  ['l2e-utensil', 'Alat Dapur 3', 'Utensils', '🍴', [['fork', 'Fork', 'Garpu', '🍴'], ['spoon', 'Spoon', 'Sendok', '🥄'], ['knife', 'Knife', 'Pisau', '🔪'], ['ladle', 'Ladle', 'Centong', '🥣'], ['whisk', 'Whisk', 'Pengocok', '🥢'], ['tray', 'Tray', 'Nampan', '🍽️'], ['lid', 'Lid', 'Tutup', '🍲'], ['pot', 'Pot', 'Panci', '🍲']]],
  ['l2e-drink3', 'Minuman 3', 'Drinks 3', '🥤', [['water', 'Water', 'Air', '💧'], ['milk', 'Milk', 'Susu', '🥛'], ['juice', 'Juice', 'Jus', '🧃'], ['tea', 'Tea', 'Teh', '🍵'], ['cocoa', 'Cocoa', 'Cokelat', '☕'], ['shake', 'Shake', 'Susu Kocok', '🥤'], ['boba', 'Boba', 'Boba', '🧋'], ['sip', 'Sip', 'Minum', '😋']]],
  ['l2e-picnic2', 'Makan Bersama', 'Feast', '🍱', [['meal', 'Meal', 'Makanan', '🍱'], ['dish', 'Dish', 'Hidangan', '🍽️'], ['soup', 'Soup', 'Sup', '🍲'], ['rice', 'Rice', 'Nasi', '🍚'], ['meat', 'Meat', 'Daging', '🍖'], ['cake', 'Cake', 'Kue', '🍰'], ['share', 'Share', 'Berbagi', '🤝'], ['full', 'Full', 'Kenyang', '😊']]],

  // Seri 20: Aktivitas, Olahraga & Hobi (12)
  ['l2e-sport3', 'Cabang Olahraga', 'Sports 3', '🏅', [['golf', 'Golf', 'Golf', '⛳'], ['polo', 'Polo', 'Polo', '🐴'], ['judo', 'Judo', 'Judo', '🥋'], ['yoga', 'Yoga', 'Yoga', '🧘'], ['swim', 'Swim', 'Renang', '🏊'], ['dive', 'Dive', 'Selam', '🤿'], ['surf', 'Surf', 'Selancar', '🏄'], ['ski', 'Ski', 'Ski', '🎿']]],
  ['l2e-gym', 'Senam Anak', 'Kids Gym', '🤸', [['jump', 'Jump', 'Lompat', '🤸'], ['run', 'Run', 'Lari', '🏃'], ['walk', 'Walk', 'Jalan', '🚶'], ['bend', 'Bend', 'Bungkuk', '🙇'], ['turn', 'Turn', 'Putar', '💫'], ['clap', 'Clap', 'Tepuk', '👏'], ['rest', 'Rest', 'Istirahat', '😌'], ['fit', 'Fit', 'Bugar', '💪']]],
  ['l2e-game2', 'Permainan', 'Games 2', '🎲', [['dice', 'Dice', 'Dadu', '🎲'], ['card', 'Card', 'Kartu', '🃏'], ['chess', 'Chess', 'Catur', '♟️'], ['dart', 'Dart', 'Panahan', '🎯'], ['kite', 'Kite', 'Layangan', '🪁'], ['yoyo', 'YoYo', 'Yoyo', '🪀'], ['doll', 'Doll', 'Boneka', '🪆'], ['tag', 'Tag', 'Kejaran', '🏃']]],
  ['l2e-art3', 'Melukis 2', 'Art 3', '🎨', [['draw', 'Draw', 'Gambar', '✏️'], ['paint', 'Paint', 'Lukis', '🎨'], ['tint', 'Tint', 'Warna', '🖍️'], ['line', 'Line', 'Garis', '📏'], ['dot', 'Dot', 'Titik', '🔵'], ['fold', 'Fold', 'Lipat', '📄'], ['cut', 'Cut', 'Gunting', '✂️'], ['glue', 'Glue', 'Lem', '🧴']]],
  ['l2e-music4', 'Bermain Musik', 'Play Music', '🎹', [['play', 'Play', 'Mainkan', '🎹'], ['sing', 'Sing', 'Nyanyi', '🎤'], ['hum', 'Hum', 'Senandung', '🎵'], ['beat', 'Beat', 'Ketuk', '🥁'], ['tune', 'Tune', 'Nada', '🎶'], ['band', 'Band', 'Band', '🎸'], ['bell', 'Bell', 'Lonceng', '🔔'], ['clap', 'Clap', 'Tepuk', '👏']]],
  ['l2e-read7', 'Hobi Baca', 'Reading', '📚', [['read', 'Read', 'Baca', '📖'], ['book', 'Book', 'Buku', '📚'], ['page', 'Page', 'Halaman', '📄'], ['word', 'Word', 'Kata', '🔤'], ['line', 'Line', 'Baris', '📝'], ['poem', 'Poem', 'Puisi', '📜'], ['tale', 'Tale', 'Dongeng', '🧚'], ['quiz', 'Quiz', 'Kuis', '❓']]],
  ['l2e-garden2', 'Berkebun 2', 'Garden 2', '🪴', [['dig', 'Dig', 'Gali', '🥄'], ['sow', 'Sow', 'Tabur', '🌱'], ['grow', 'Grow', 'Tumbuh', '🌿'], ['bud', 'Bud', 'Kuncup', '🌷'], ['bloom', 'Bloom', 'Mekar', '🌸'], ['pick', 'Pick', 'Petik', '🧺'], ['rain', 'Rain', 'Siram', '💧'], ['sun', 'Sun', 'Sinar', '☀️']]],
  ['l2e-camp2', 'Petualangan', 'Adventure', '🧭', [['map', 'Map', 'Peta', '🗺️'], ['path', 'Path', 'Jalur', '🥾'], ['tent', 'Tent', 'Tenda', '⛺'], ['fire', 'Fire', 'Api', '🔥'], ['lamp', 'Lamp', 'Lampu', '🔦'], ['rope', 'Rope', 'Tali', '🪢'], ['hill', 'Hill', 'Bukit', '⛰️'], ['star', 'Star', 'Bintang', '⭐']]],
  ['l2e-photo2', 'Kamera', 'Camera 2', '📷', [['snap', 'Snap', 'Foto', '📸'], ['zoom', 'Zoom', 'Dekatkan', '🔍'], ['pose', 'Pose', 'Pose', '✌️'], ['grin', 'Grin', 'Senyum', '😁'], ['film', 'Film', 'Video', '🎥'], ['view', 'View', 'Pemandangan', '🏞️'], ['save', 'Save', 'Simpan', '💾'], ['show', 'Show', 'Tunjuk', '🖼️']]],
  ['l2e-build', 'Merakit', 'Building', '🧱', [['lego', 'Block', 'Balok', '🧱'], ['pile', 'Stack', 'Tumpuk', '🗼'], ['tall', 'Tall', 'Tinggi', '🏢'], ['wide', 'Wide', 'Lebar', '🌉'], ['wall', 'Wall', 'Dinding', '🧱'], ['arch', 'Arch', 'Lengkungan', '🌈'], ['fort', 'Fort', 'Benteng', '🏰'], ['done', 'Done', 'Selesai', '✅']]],
  ['l2e-swim', 'Kolam Renang', 'Pool', '🏊', [['pool', 'Pool', 'Kolam', '🏊'], ['swim', 'Swim', 'Renang', '🏊'], ['dive', 'Dive', 'Menyelam', '🤿'], ['kick', 'Kick', 'Tendang', '🦵'], ['buoy', 'Float', 'Pelampung', '🛟'], ['wet', 'Wet', 'Basah', '💦'], ['dry', 'Dry', 'Kering', '☀️'], ['towel', 'Towel', 'Handuk', '🧻']]],
  ['l2e-sleep3', 'Waktu Tidur', 'Bedtime', '😴', [['bath', 'Bath', 'Mandi', '🛁'], ['warm', 'Warm', 'Hangat', '🧣'], ['milk', 'Milk', 'Susu', '🥛'], ['read', 'Read', 'Baca', '📖'], ['kiss', 'Kiss', 'Cium', '😘'], ['hug', 'Hug', 'Peluk', '🤗'], ['dark', 'Dark', 'Gelap', '🌙'], ['nap', 'Sleep', 'Tidur', '😴']]],

  // Seri 21: Kota, Transportasi & Profesi (12)
  ['l2e-road', 'Jalan Raya', 'Traffic', '🚦', [['road', 'Road', 'Jalan', '🛣️'], ['sign', 'Sign', 'Rambu', '🚸'], ['stop', 'Stop', 'Berhenti', '🛑'], ['go', 'Go', 'Jalan', '🟢'], ['wait', 'Wait', 'Tunggu', '🟡'], ['turn', 'Turn', 'Belok', '↪️'], ['walk', 'Crosswalk', 'Menyeberang', '🚶'], ['safe', 'Safe', 'Aman', '🛡️']]],
  ['l2e-cars', 'Mobil & Motor', 'Auto', '🚗', [['car', 'Car', 'Mobil', '🚗'], ['taxi', 'Taxi', 'Taksi', '🚕'], ['jeep', 'Jeep', 'Jip', '🚙'], ['van', 'Van', 'Van', '🚐'], ['bus', 'Bus', 'Bus', '🚌'], ['moto', 'Moto', 'Motor', '🏍️'], ['tire', 'Tire', 'Ban', '🛞'], ['horn', 'Horn', 'Klakson', '📢']]],
  ['l2e-rails', 'Rel Kereta', 'Railway', '🚂', [['rail', 'Rail', 'Rel', '🛤️'], ['tram', 'Tram', 'Trem', '🚊'], ['train', 'Train', 'Kereta', '🚆'], ['pass', 'Ticket', 'Tiket', '🎫'], ['bell', 'Bell', 'Bel', '🔔'], ['fast', 'Fast', 'Cepat', '💨'], ['seat', 'Seat', 'Kursi', '💺'], ['exit', 'Exit', 'Keluar', '🚪']]],
  ['l2e-fly', 'Terbang', 'Flying', '✈️', [['wing', 'Wing', 'Sayap', '✈️'], ['jet', 'Jet', 'Pesawat Jet', '🛩️'], ['heli', 'Heli', 'Helikopter', '🚁'], ['kite', 'Kite', 'Layangan', '🪁'], ['bird', 'Bird', 'Burung', '🦅'], ['cloud', 'Cloud', 'Awan', '☁️'], ['high', 'High', 'Tinggi', '🏔️'], ['land', 'Land', 'Mendarat', '🛬']]],
  ['l2e-sail', 'Berlayar', 'Sailing', '⛵', [['sail', 'Sail', 'Layar', '⛵'], ['boat', 'Boat', 'Perahu', '🛶'], ['ship', 'Ship', 'Kapal', '🚢'], ['port', 'Port', 'Pelabuhan', '⚓'], ['wave', 'Wave', 'Ombak', '🌊'], ['wind', 'Wind', 'Angin', '💨'], ['map', 'Map', 'Peta', '🗺️'], ['isle', 'Island', 'Pulau', '🏝️']]],
  ['l2e-shop2', 'Toko & Mall', 'Shops', '🏬', [['mall', 'Mall', 'Mal', '🏬'], ['shop', 'Shop', 'Toko', '🏪'], ['cafe', 'Cafe', 'Kafe', '☕'], ['bank', 'Bank', 'Bank', '🏦'], ['cart', 'Cart', 'Keranjang', '🛒'], ['bag', 'Bag', 'Tas', '🛍️'], ['coin', 'Coin', 'Koin', '🪙'], ['pay', 'Pay', 'Bayar', '💳']]],
  ['l2e-jobs3', 'Profesi 3', 'Jobs 3', '👮', [['vet', 'Vet', 'Dokter Hewan', '🐾'], ['chef', 'Chef', 'Koki', '👩‍🍳'], ['maid', 'Helper', 'Asisten', '🧹'], ['host', 'Host', 'Pemandu', '🎤'], ['king', 'King', 'Raja', '🤴'], ['hero', 'Hero', 'Pahlawan', '🦸'], ['team', 'Team', 'Tim', '👥'], ['work', 'Work', 'Kerja', '💼']]],
  ['l2e-school3', 'Sekolah 3', 'School 3', '🎒', [['bus', 'Bus', 'Bus Sekolah', '🚌'], ['bell', 'Bell', 'Bel', '🔔'], ['desk', 'Desk', 'Meja', '🪑'], ['book', 'Book', 'Buku', '📖'], ['pen', 'Pen', 'Pulpen', '🖊️'], ['test', 'Test', 'Ujian', '📝'], ['pass', 'Pass', 'Lulus', '✅'], ['grad', 'Grad', 'Wisuda', '🎓']]],
  ['l2e-med', 'Rumah Sakit', 'Medical', '🏥', [['care', 'Care', 'Rawat', '🩺'], ['pill', 'Pill', 'Obat', '💊'], ['mask', 'Mask', 'Masker', '😷'], ['soap', 'Soap', 'Sabun', '🧼'], ['rest', 'Rest', 'Istirahat', '🛌'], ['heal', 'Heal', 'Sembuh', '❤️'], ['safe', 'Safe', 'Aman', '🛡️'], ['well', 'Well', 'Sehat', '💪']]],
  ['l2e-post2', 'Kirim Paket', 'Delivery', '📦', [['box', 'Box', 'Kotak', '📦'], ['mail', 'Mail', 'Surat', '✉️'], ['card', 'Card', 'Kartu', '💌'], ['post', 'Post', 'Pos', '📮'], ['van', 'Van', 'Kurir', '🚐'], ['bell', 'Bell', 'Bel', '🔔'], ['open', 'Open', 'Buka', '🔓'], ['gift', 'Gift', 'Hadiah', '🎁']]],
  ['l2e-park3', 'Taman Kota 2', 'Park 2', '⛲', [['gate', 'Gate', 'Gerbang', '⛩️'], ['path', 'Path', 'Jalan', '🛣️'], ['tree', 'Tree', 'Pohon', '🌳'], ['rose', 'Rose', 'Mawar', '🌹'], ['pond', 'Pond', 'Kolam', '💧'], ['duck', 'Duck', 'Bebek', '🦆'], ['bench', 'Seat', 'Bangku', '🪑'], ['fun', 'Fun', 'Seru', '🎈']]],
  ['l2e-world2', 'Bumi & Peta', 'Geography', '🗺️', [['map', 'Map', 'Peta', '🗺️'], ['east', 'East', 'Timur', '🌅'], ['west', 'West', 'Barat', '🌇'], ['hill', 'Hill', 'Bukit', '⛰️'], ['peak', 'Peak', 'Puncak', '🏔️'], ['lake', 'Lake', 'Danau', '🏞️'], ['sea', 'Sea', 'Laut', '🌊'], ['land', 'Land', 'Daratan', '🌍']]],

  // Seri 22: Tata Bahasa Dasar & Percakapan (12)
  ['l2e-be', 'Kata Bantu', 'To Be', '🔤', [['am', 'I am', 'Saya', '🙋'], ['is', 'It is', 'Itu', '👉'], ['are', 'You are', 'Kamu', '🫵'], ['was', 'Was', 'Tadi', '⏪'], ['will', 'Will', 'Akan', '⏩'], ['can', 'Can', 'Bisa', '💪'], ['do', 'Do', 'Lakukan', '✅'], ['have', 'Have', 'Punya', '🤲']]],
  ['l2e-this', 'Kata Tunjuk', 'Pointers', '👆', [['this', 'This', 'Ini', '👇'], ['that', 'That', 'Itu', '👉'], ['here', 'Here', 'Di Sini', '📍'], ['near', 'Near', 'Dekat', '🫶'], ['far', 'Far', 'Jauh', '🔭'], ['one', 'One', 'Satu', '1️⃣'], ['some', 'Some', 'Beberapa', '🔢'], ['many', 'Many', 'Banyak', '🌟']]],
  ['l2e-wh', 'Pertanyaan', 'Questions 2', '❓', [['who', 'Who', 'Siapa', '👤'], ['what', 'What', 'Apa', '❓'], ['when', 'When', 'Kapan', '⏰'], ['how', 'How', 'Bagaimana', '🤔'], ['why', 'Why', 'Kenapa', '💭'], ['yes', 'Yes', 'Ya', '👍'], ['no', 'No', 'Tidak', '🙅'], ['ok', 'Okay', 'Oke', '👌']]],
  ['l2e-prep', 'Kata Depan', 'Prepositions', '📦', [['in', 'In', 'Di Dalam', '📥'], ['on', 'On', 'Di Atas', '⬆️'], ['at', 'At', 'Di', '📍'], ['to', 'To', 'Ke', '➡️'], ['from', 'From', 'Dari', '📤'], ['by', 'By', 'Dekat', '🤝'], ['with', 'With', 'Dengan', '🫂'], ['for', 'For', 'Untuk', '🎁']]],
  ['l2e-adj5', 'Sifat Benda', 'Qualities', '✨', [['new', 'New', 'Baru', '✨'], ['old', 'Old', 'Lama', '🕰️'], ['big', 'Big', 'Besar', '🐘'], ['tiny', 'Tiny', 'Kecil', '🐜'], ['hot', 'Hot', 'Panas', '🔥'], ['cold', 'Cold', 'Dingin', '🧊'], ['soft', 'Soft', 'Empuk', '🧸'], ['hard', 'Hard', 'Keras', '🪨']]],
  ['l2e-adj6', 'Sifat Orang', 'Character', '😊', [['kind', 'Kind', 'Baik', '🫶'], ['glad', 'Glad', 'Senang', '😄'], ['calm', 'Calm', 'Tenang', '😌'], ['bold', 'Bold', 'Berani', '🦁'], ['wise', 'Wise', 'Bijak', '🦉'], ['neat', 'Neat', 'Rapi', '✨'], ['fair', 'Fair', 'Adil', '⚖️'], ['cute', 'Cute', 'Lucu', '🐱']]],
  ['l2e-time4', 'Hari & Waktu', 'Time 4', '📆', [['day', 'Day', 'Hari', '☀️'], ['noon', 'Noon', 'Siang', '🌞'], ['dusk', 'Dusk', 'Sore', '🌇'], ['dawn', 'Dawn', 'Pagi', '🌅'], ['week', 'Week', 'Minggu', '📅'], ['year', 'Year', 'Tahun', '🎆'], ['now', 'Now', 'Sekarang', '⏱️'], ['soon', 'Soon', 'Segera', '⏩']]],
  ['l2e-greet3', 'Sapaan 3', 'Greetings 3', '👋', [['hi', 'Hi', 'Hai', '👋'], ['bye', 'Bye', 'Dadah', '🙋'], ['dear', 'Dear', 'Sayang', '❤️'], ['pal', 'Pal', 'Sobat', '🫂'], ['mate', 'Mate', 'Teman', '🤝'], ['welcome', 'Welcome', 'Selamat Datang', '🏡'], ['cheers', 'Cheers', 'Semangat', '🎉'], ['peace', 'Peace', 'Damai', '✌️']]],
  ['l2e-feel3', 'Ekspresi 3', 'Feelings 3', '🥳', [['joy', 'Joy', 'Gembira', '🥳'], ['fun', 'Fun', 'Seru', '🎉'], ['love', 'Love', 'Cinta', '❤️'], ['hope', 'Hope', 'Harap', '✨'], ['awe', 'Wow', 'Kagum', '🤩'], ['shy', 'Shy', 'Malu', '😊'], ['sad', 'Sad', 'Sedih', '😢'], ['mad', 'Mad', 'Kesal', '😠']]],
  ['l2e-act5', 'Aksi Cepat', 'Quick Acts', '⚡', [['go', 'Go', 'Pergi', '🟢'], ['stop', 'Stop', 'Berhenti', '🛑'], ['run', 'Run', 'Lari', '🏃'], ['jump', 'Jump', 'Lompat', '🤸'], ['look', 'Look', 'Lihat', '👀'], ['hear', 'Hear', 'Dengar', '👂'], ['say', 'Say', 'Ucap', '🗣️'], ['do', 'Do', 'Kerjakan', '✅']]],
  ['l2e-review1', 'Ulasan 1', 'Review 1', '🌟', [['cat', 'Cat', 'Kucing', '🐱'], ['dog', 'Dog', 'Anjing', '🐶'], ['sun', 'Sun', 'Matahari', '☀️'], ['moon', 'Moon', 'Bulan', '🌙'], ['tree', 'Tree', 'Pohon', '🌳'], ['book', 'Book', 'Buku', '📖'], ['ball', 'Ball', 'Bola', '⚽'], ['star', 'Star', 'Bintang', '⭐']]],
  ['l2e-review2', 'Bintang Level 2', 'Level 2 Star', '🏆', [['good', 'Good', 'Bagus', '👍'], ['best', 'Best', 'Terbaik', '🏆'], ['win', 'Win', 'Menang', '🥇'], ['grow', 'Grow', 'Tumbuh', '🌱'], ['read', 'Read', 'Baca', '📖'], ['play', 'Play', 'Main', '🧸'], ['love', 'Love', 'Sayang', '❤️'], ['yay', 'Hooray', 'Hore', '🥳']]],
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
