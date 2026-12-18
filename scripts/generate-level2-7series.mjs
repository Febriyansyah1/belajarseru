import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

// 84 more Level 2 themes (Seri 28 - Seri 34, 12 themes each)
const THEMES = [
  // Seri 28: Hewan & Alam Liar (12)
  ['l2g-cats', 'Kucing Besar', 'Big Cats', '🐯', [['lion', 'Lion', 'Singa', '🦁'], ['tiger', 'Tiger', 'Harimau', '🐯'], ['puma', 'Puma', 'Puma', '🐆'], ['lynx', 'Lynx', 'Lynx', '🐱'], ['cat', 'Cat', 'Kucing', '🐱'], ['claw', 'Claw', 'Cakar', '🐾'], ['roar', 'Roar', 'Auman', '🔊'], ['tail', 'Tail', 'Ekor', '🐆']]],
  ['l2g-bears', 'Beruang', 'Bears', '🐻', [['bear', 'Bear', 'Beruang', '🐻'], ['panda', 'Panda', 'Panda', '🐼'], ['koala', 'Koala', 'Koala', '🐨'], ['cub', 'Cub', 'Anak Beruang', '🐻'], ['den', 'Den', 'Gua', '🕳️'], ['honey', 'Honey', 'Madu', '🍯'], ['fish', 'Fish', 'Ikan', '🐟'], ['snow', 'Snow', 'Salju', '❄️']]],
  ['l2g-dogs', 'Anjing & Serigala', 'Canines', '🐶', [['dog', 'Dog', 'Anjing', '🐶'], ['pug', 'Pug', 'Pug', '🐶'], ['wolf', 'Wolf', 'Serigala', '🐺'], ['fox', 'Fox', 'Rubah', '🦊'], ['pup', 'Puppy', 'Anak Anjing', '🐶'], ['bone', 'Bone', 'Tulang', '🦴'], ['bark', 'Bark', 'Gonggong', '🔊'], ['paw', 'Paw', 'Jejak', '🐾']]],
  ['l2g-hoof', 'Hewan Berkuku', 'Hoofed', '🐴', [['horse', 'Horse', 'Kuda', '🐴'], ['pony', 'Pony', 'Kuda Poni', '🐴'], ['zebra', 'Zebra', 'Zebra', '🦓'], ['deer', 'Deer', 'Rusa', '🦌'], ['elk', 'Elk', 'Rusa Besar', '🦌'], ['goat', 'Goat', 'Kambing', '🐐'], ['cow', 'Cow', 'Sapi', '🐮'], ['bull', 'Bull', 'Banteng', '🐂']]],
  ['l2g-water-ani', 'Hewan Air', 'Water Life', '🐳', [['whale', 'Whale', 'Paus', '🐳'], ['orca', 'Orca', 'Orca', '🐳'], ['shark', 'Shark', 'Hiu', '🦈'], ['seal', 'Seal', 'Anjing Laut', '🦭'], ['crab', 'Crab', 'Kepiting', '🦀'], ['clam', 'Clam', 'Kerang', '🐚'], ['fish', 'Fish', 'Ikan', '🐟'], ['koi', 'Koi', 'Koi', '🐠']]],
  ['l2g-fly-ani', 'Hewan Terbang', 'Flyers', '🦅', [['eagle', 'Eagle', 'Elang', '🦅'], ['hawk', 'Hawk', 'Alap-alap', '🦅'], ['owl', 'Owl', 'Burung Hantu', '🦉'], ['swan', 'Swan', 'Angsa', '🦢'], ['dove', 'Dove', 'Merpati', '🕊️'], ['bat', 'Bat', 'Kelelawar', '🦇'], ['bee', 'Bee', 'Lebah', '🐝'], ['moth', 'Moth', 'Ngengat', '🦋']]],
  ['l2g-tiny-ani', 'Hewan Kecil', 'Tiny Life', '🐜', [['ant', 'Ant', 'Semut', '🐜'], ['bee', 'Bee', 'Lebah', '🐝'], ['fly', 'Fly', 'Lalat', '🪰'], ['worm', 'Worm', 'Cacing', '🪱'], ['snail', 'Snail', 'Siput', '🐌'], ['slug', 'Slug', 'Siput', '🐌'], ['flea', 'Flea', 'Kutu', '🐜'], ['gnat', 'Gnat', 'Agas', '🪰']]],
  ['l2g-trees2', 'Hutan & Kayu', 'Woods', '🌲', [['tree', 'Tree', 'Pohon', '🌳'], ['pine', 'Pine', 'Pinus', '🌲'], ['oak', 'Oak', 'Ek', '🌳'], ['palm', 'Palm', 'Palem', '🌴'], ['log', 'Log', 'Kayu', '🪵'], ['bark', 'Bark', 'Kulit Kayu', '🪵'], ['root', 'Root', 'Akar', '🌱'], ['twig', 'Twig', 'Ranting', '🌿']]],
  ['l2g-bloom', 'Bunga & Kebun', 'Blooms', '🌷', [['rose', 'Rose', 'Mawar', '🌹'], ['tulip', 'Tulip', 'Tulip', '🌷'], ['lily', 'Lily', 'Lili', '🪷'], ['iris', 'Iris', 'Iris', '🪻'], ['daisy', 'Daisy', 'Aster', '🌼'], ['bud', 'Bud', 'Kuncup', '🌷'], ['stem', 'Stem', 'Batang', '🌱'], ['seed', 'Seed', 'Biji', '🌰']]],
  ['l2g-weather4', 'Cuaca 4', 'Weather 4', '🌤️', [['sun', 'Sun', 'Matahari', '☀️'], ['rain', 'Rain', 'Hujan', '🌧️'], ['wind', 'Wind', 'Angin', '💨'], ['snow', 'Snow', 'Salju', '❄️'], ['fog', 'Fog', 'Kabut', '🌫️'], ['mist', 'Mist', 'Embun', '💧'], ['hail', 'Hail', 'Es', '🧊'], ['bolt', 'Bolt', 'Kilat', '⚡']]],
  ['l2g-earth3', 'Alam Raya', 'Nature 3', '⛰️', [['hill', 'Hill', 'Bukit', '⛰️'], ['peak', 'Peak', 'Puncak', '🏔️'], ['cave', 'Cave', 'Gua', '🕳️'], ['lake', 'Lake', 'Danau', '🏞️'], ['sea', 'Sea', 'Laut', '🌊'], ['isle', 'Island', 'Pulau', '🏝️'], ['sand', 'Sand', 'Pasir', '🏖️'], ['rock', 'Rock', 'Batu', '🪨']]],
  ['l2g-sky3', 'Antariksa 3', 'Cosmos', '🚀', [['moon', 'Moon', 'Bulan', '🌙'], ['star', 'Star', 'Bintang', '⭐'], ['mars', 'Mars', 'Mars', '🔴'], ['orb', 'Planet', 'Planet', '🪐'], ['ship', 'Rocket', 'Roket', '🚀'], ['ufo', 'UFO', 'UFO', '🛸'], ['dawn', 'Dawn', 'Fajar', '🌅'], ['dusk', 'Dusk', 'Senja', '🌇']]],

  // Seri 29: Makanan & Minuman (12)
  ['l2g-fruit6', 'Buah 6', 'Fruits 6', '🍎', [['apple', 'Apple', 'Apel', '🍎'], ['pear', 'Pear', 'Pir', '🍐'], ['peach', 'Peach', 'Persik', '🍑'], ['plum', 'Plum', 'Plum', '🟣'], ['kiwi', 'Kiwi', 'Kiwi', '🥝'], ['lime', 'Lime', 'Jeruk Nipis', '🍋'], ['fig', 'Fig', 'Tin', '🟣'], ['date', 'Date', 'Kurma', '🟤']]],
  ['l2g-fruit7', 'Buah 7', 'Fruits 7', '🍇', [['grape', 'Grape', 'Anggur', '🍇'], ['melon', 'Melon', 'Melon', '🍈'], ['mango', 'Mango', 'Mangga', '🥭'], ['coco', 'Coconut', 'Kelapa', '🥥'], ['berry', 'Berry', 'Beri', '🫐'], ['cherry', 'Cherry', 'Ceri', '🍒'], ['lemon', 'Lemon', 'Lemon', '🍋'], ['ripe', 'Ripe', 'Matang', '🍌']]],
  ['l2g-veg5', 'Sayur 5', 'Veggies 5', '🥕', [['carrot', 'Carrot', 'Wortel', '🥕'], ['corn', 'Corn', 'Jagung', '🌽'], ['pea', 'Pea', 'Polong', '🫛'], ['bean', 'Bean', 'Kacang', '🫘'], ['kale', 'Kale', 'Kale', '🥬'], ['leek', 'Leek', 'Daun Bawang', '🧅'], ['okra', 'Okra', 'Okra', '🥒'], ['beet', 'Beet', 'Bit', '🟣']]],
  ['l2g-veg6', 'Sayur 6', 'Veggies 6', '🥔', [['yam', 'Yam', 'Ubi', '🍠'], ['onion', 'Onion', 'Bawang', '🧅'], ['garlic', 'Garlic', 'Bawang Putih', '🧄'], ['chili', 'Chili', 'Cabai', '🌶️'], ['olive', 'Olive', 'Zaitun', '🫒'], ['herb', 'Herb', 'Sayur', '🌿'], ['salad', 'Salad', 'Salad', '🥗'], ['raw', 'Raw', 'Mentah', '🥒']]],
  ['l2g-bread3', 'Roti 3', 'Bakery 3', '🍞', [['bread', 'Bread', 'Roti', '🍞'], ['loaf', 'Loaf', 'Roti Tawar', '🍞'], ['roll', 'Roll', 'Roti Gulung', '🥐'], ['bun', 'Bun', 'Roti Bulat', '🍔'], ['bagel', 'Bagel', 'Bagel', '🥯'], ['tart', 'Tart', 'Tart', '🥧'], ['pie', 'Pie', 'Pai', '🥧'], ['cake', 'Cake', 'Kue', '🍰']]],
  ['l2g-sweet3', 'Kue & Manis', 'Sweets 3', '🍩', [['donut', 'Donut', 'Donat', '🍩'], ['cookie', 'Cookie', 'Biskuit', '🍪'], ['puff', 'Puff', 'Kue Sus', '🧁'], ['flan', 'Flan', 'Puding', '🍮'], ['candy', 'Candy', 'Permen', '🍬'], ['mint', 'Mint', 'Permen Mint', '🍬'], ['gum', 'Gum', 'Permen Karet', '🫧'], ['jam', 'Jam', 'Selai', '🍓']]],
  ['l2g-meal3', 'Makanan Utama', 'Meals 3', '🍚', [['rice', 'Rice', 'Nasi', '🍚'], ['soup', 'Soup', 'Sup', '🍲'], ['curry', 'Curry', 'Kari', '🍛'], ['pasta', 'Pasta', 'Pasta', '🍝'], ['taco', 'Taco', 'Taco', '🌮'], ['pizza', 'Pizza', 'Pizza', '🍕'], ['sushi', 'Sushi', 'Sushi', '🍣'], ['bento', 'Bento', 'Bekal', '🍱']]],
  ['l2g-drink5', 'Minuman 5', 'Drinks 5', '🥛', [['water', 'Water', 'Air', '💧'], ['milk', 'Milk', 'Susu', '🥛'], ['juice', 'Juice', 'Jus', '🧃'], ['tea', 'Tea', 'Teh', '🍵'], ['cocoa', 'Cocoa', 'Cokelat', '☕'], ['boba', 'Boba', 'Boba', '🧋'], ['soda', 'Soda', 'Soda', '🥤'], ['ice', 'Ice', 'Es', '🧊']]],
  ['l2g-dairy2', 'Susu & Keju', 'Dairy 2', '🧀', [['milk', 'Milk', 'Susu', '🥛'], ['cheese', 'Cheese', 'Keju', '🧀'], ['butter', 'Butter', 'Mentega', '🧈'], ['cream', 'Cream', 'Krim', '🍨'], ['curd', 'Yogurt', 'Yogurt', '🥣'], ['cone', 'Cone', 'Es Krim', '🍦'], ['cup', 'Cup', 'Gelas', '🥛'], ['mug', 'Mug', 'Mug', '☕']]],
  ['l2g-cook4', 'Dapur 4', 'Kitchen 4', '🍳', [['pan', 'Pan', 'Wajan', '🍳'], ['pot', 'Pot', 'Panci', '🍲'], ['oven', 'Oven', 'Oven', '🔥'], ['sink', 'Sink', 'Wastafel', '🚰'], ['lid', 'Lid', 'Tutup', '🍲'], ['tray', 'Tray', 'Nampan', '🍽️'], ['jar', 'Jar', 'Toples', '🫙'], ['salt', 'Salt', 'Garam', '🧂']]],
  ['l2g-cutlery', 'Alat Makan 2', 'Cutlery 2', '🥄', [['spoon', 'Spoon', 'Sendok', '🥄'], ['fork', 'Fork', 'Garpu', '🍴'], ['knife', 'Knife', 'Pisau', '🔪'], ['plate', 'Plate', 'Piring', '🍽️'], ['bowl', 'Bowl', 'Mangkuk', '🥣'], ['dish', 'Dish', 'Piring', '🍽️'], ['straw', 'Straw', 'Sedotan', '🥤'], ['mat', 'Mat', 'Alas', '🟩']]],
  ['l2g-cook5', 'Masak Yuk', 'Cook Fun', '👩‍🍳', [['mix', 'Mix', 'Aduk', '🥣'], ['boil', 'Boil', 'Rebus', '🍲'], ['bake', 'Bake', 'Panggang', '🍞'], ['fry', 'Fry', 'Goreng', '🍳'], ['chop', 'Chop', 'Potong', '🔪'], ['peel', 'Peel', 'Kupas', '🍌'], ['pour', 'Pour', 'Tuang', '🥛'], ['taste', 'Taste', 'Cicip', '😋']]],

  // Seri 30: Rumah & Pakaian (12)
  ['l2g-rooms2', 'Ruangan 2', 'Rooms 2', '🏠', [['home', 'Home', 'Rumah', '🏠'], ['room', 'Room', 'Kamar', '🛏️'], ['hall', 'Hall', 'Aula', '🏛️'], ['yard', 'Yard', 'Halaman', '🏡'], ['gate', 'Gate', 'Gerbang', '⛩️'], ['door', 'Door', 'Pintu', '🚪'], ['wall', 'Wall', 'Dinding', '🧱'], ['arch', 'Arch', 'Lengkungan', '🌈']]],
  ['l2g-furn2', 'Mebel 2', 'Furniture 2', '🪑', [['sofa', 'Sofa', 'Sofa', '🛋️'], ['desk', 'Desk', 'Meja', '🪑'], ['chair', 'Chair', 'Kursi', '🪑'], ['bed', 'Bed', 'Kasur', '🛏️'], ['lamp', 'Lamp', 'Lampu', '💡'], ['rug', 'Rug', 'Karpet', '🟩'], ['clock', 'Clock', 'Jam', '⏰'], ['vase', 'Vase', 'Vas', '🏺']]],
  ['l2g-bath4', 'Mandi Bersih', 'Bath 4', '🛁', [['bath', 'Bath', 'Mandi', '🛁'], ['soap', 'Soap', 'Sabun', '🧼'], ['foam', 'Foam', 'Busa', '🫧'], ['comb', 'Comb', 'Sisir', '🪮'], ['towel', 'Towel', 'Handuk', '🧻'], ['wash', 'Wash', 'Cuci', '💦'], ['dry', 'Dry', 'Kering', '☀️'], ['clean', 'Clean', 'Bersih', '✨']]],
  ['l2g-clean2', 'Bersih-Bersih', 'Tidy Up', '🧹', [['mop', 'Mop', 'Pel', '🧹'], ['broom', 'Broom', 'Sapu', '🧹'], ['bin', 'Bin', 'Tempat Sampah', '🗑️'], ['wipe', 'Wipe', 'Lap', '🧻'], ['neat', 'Neat', 'Rapi', '✨'], ['tidy', 'Tidy', 'Bersih', '🏠'], ['fold', 'Fold', 'Lipat', '👚'], ['spin', 'Spin', 'Peras', '🌀']]],
  ['l2g-clothes4', 'Baju 4', 'Clothes 4', '👕', [['shirt', 'Shirt', 'Baju', '👕'], ['pants', 'Pants', 'Celana', '👖'], ['dress', 'Dress', 'Gaun', '👗'], ['skirt', 'Skirt', 'Rok', '👗'], ['coat', 'Coat', 'Mantel', '🧥'], ['vest', 'Vest', 'Rompi', '🦺'], ['tie', 'Tie', 'Dasi', '👔'], ['belt', 'Belt', 'Sabuk', '➰']]],
  ['l2g-shoes3', 'Sepatu 3', 'Shoes 3', '👟', [['shoe', 'Shoe', 'Sepatu', '👟'], ['boot', 'Boot', 'Bot', '🥾'], ['sock', 'Sock', 'Kaos Kaki', '🧦'], ['cap', 'Cap', 'Topi', '🧢'], ['hat', 'Hat', 'Topi Pantai', '👒'], ['scarf', 'Scarf', 'Syal', '🧣'], ['glove', 'Glove', 'Sarung Tangan', '🧤'], ['lace', 'Lace', 'Tali', '➰']]],
  ['l2g-gem2', 'Aksesoris 3', 'Gems 2', '💎', [['ring', 'Ring', 'Cincin', '💍'], ['gem', 'Gem', 'Permata', '💎'], ['gold', 'Gold', 'Emas', '🪙'], ['ruby', 'Ruby', 'Rubi', '♦️'], ['jade', 'Jade', 'Giok', '🟢'], ['bow', 'Bow', 'Pita', '🎀'], ['pin', 'Pin', 'Pin', '📌'], ['crown', 'Crown', 'Mahkota', '👑']]],
  ['l2g-school5', 'Kelas 5', 'School 5', '🎒', [['bag', 'Bag', 'Tas', '🎒'], ['book', 'Book', 'Buku', '📖'], ['page', 'Page', 'Halaman', '📄'], ['pen', 'Pen', 'Pulpen', '🖊️'], ['ink', 'Ink', 'Tinta', '🖋️'], ['ruler', 'Ruler', 'Penggaris', '📏'], ['glue', 'Glue', 'Lem', '🧴'], ['tape', 'Tape', 'Selotip', '🩹']]],
  ['l2g-tech3', 'Gadget 3', 'Tech 3', '📱', [['phone', 'Phone', 'HP', '📱'], ['tv', 'TV', 'TV', '📺'], ['radio', 'Radio', 'Radio', '📻'], ['lens', 'Lens', 'Lensa', '📷'], ['mic', 'Mic', 'Mikrofon', '🎤'], ['cell', 'Battery', 'Baterai', '🔋'], ['plug', 'Plug', 'Colokan', '🔌'], ['bulb', 'Bulb', 'Bohlam', '💡']]],
  ['l2g-tool4', 'Alat 4', 'Tools 4', '🔨', [['hammer', 'Hammer', 'Palu', '🔨'], ['saw', 'Saw', 'Gergaji', '🪚'], ['fix', 'Fix', 'Perbaiki', '🔧'], ['nail', 'Nail', 'Paku', '🔩'], ['key', 'Key', 'Kunci', '🔑'], ['lock', 'Lock', 'Gembok', '🔒'], ['rope', 'Rope', 'Tali', '🪢'], ['box', 'Box', 'Kotak', '📦']]],
  ['l2g-toy4', 'Mainan 4', 'Toys 4', '🧸', [['teddy', 'Teddy', 'Boneka', '🧸'], ['doll', 'Doll', 'Boneka', '🪆'], ['ball', 'Ball', 'Bola', '⚽'], ['kite', 'Kite', 'Layangan', '🪁'], ['yoyo', 'YoYo', 'Yoyo', '🪀'], ['dice', 'Dice', 'Dadu', '🎲'], ['card', 'Card', 'Kartu', '🃏'], ['lego', 'Block', 'Balok', '🧱']]],
  ['l2g-gift2', 'Kado 2', 'Gifts 2', '🎁', [['gift', 'Gift', 'Kado', '🎁'], ['card', 'Card', 'Kartu', '💌'], ['mail', 'Mail', 'Surat', '✉️'], ['post', 'Post', 'Pos', '📮'], ['bell', 'Bell', 'Bel', '🔔'], ['flag', 'Flag', 'Bendera', '🚩'], ['cake', 'Cake', 'Kue', '🎂'], ['party', 'Party', 'Pesta', '🥳']]],

  // Seri 31: Tubuh, Gerak & Olahraga (12)
  ['l2g-body4', 'Tubuh 4', 'Body 4', '🧒', [['head', 'Head', 'Kepala', '🧒'], ['neck', 'Neck', 'Leher', '🦒'], ['arm', 'Arm', 'Lengan', '💪'], ['hand', 'Hand', 'Tangan', '✋'], ['leg', 'Leg', 'Kaki', '🦵'], ['foot', 'Foot', 'Telapak', '🦶'], ['knee', 'Knee', 'Lutut', '🦵'], ['back', 'Back', 'Punggung', '🧍']]],
  ['l2g-face3', 'Wajah 3', 'Face 3', '😊', [['eye', 'Eye', 'Mata', '👁️'], ['ear', 'Ear', 'Telinga', '👂'], ['nose', 'Nose', 'Hidung', '👃'], ['mouth', 'Mouth', 'Mulut', '👄'], ['lip', 'Lip', 'Bibir', '👄'], ['chin', 'Chin', 'Dagu', '🧒'], ['hair', 'Hair', 'Rambut', '💇'], ['brow', 'Brow', 'Alis', '🤨']]],
  ['l2g-act9', 'Aksi 9', 'Actions 9', '🏃', [['run', 'Run', 'Lari', '🏃'], ['jog', 'Jog', 'Lari Pelan', '🏃'], ['walk', 'Walk', 'Jalan', '🚶'], ['jump', 'Jump', 'Lompat', '🤸'], ['hop', 'Hop', 'Loncat', '🐇'], ['skip', 'Skip', 'Lompat', '🤸'], ['leap', 'Leap', 'Melompat', '🤸'], ['dash', 'Dash', 'Melesat', '💨']]],
  ['l2g-act10', 'Aksi 10', 'Actions 10', '💃', [['dance', 'Dance', 'Menari', '💃'], ['spin', 'Spin', 'Putar', '💫'], ['bend', 'Bend', 'Bungkuk', '🙇'], ['turn', 'Turn', 'Belok', '↪️'], ['sit', 'Sit', 'Duduk', '🪑'], ['stand', 'Stand', 'Berdiri', '🧍'], ['stop', 'Stop', 'Berhenti', '🛑'], ['go', 'Go', 'Maju', '🟢']]],
  ['l2g-act11', 'Aksi 11', 'Actions 11', '👏', [['clap', 'Clap', 'Tepuk', '👏'], ['wave', 'Wave', 'Lambai', '👋'], ['hold', 'Hold', 'Pegang', '🤝'], ['push', 'Push', 'Dorong', '👐'], ['pull', 'Pull', 'Tarik', '🪢'], ['open', 'Open', 'Buka', '🔓'], ['close', 'Close', 'Tutup', '🔒'], ['point', 'Point', 'Tunjuk', '👆']]],
  ['l2g-act12', 'Aksi 12', 'Actions 12', '👀', [['look', 'Look', 'Lihat', '👀'], ['hear', 'Hear', 'Dengar', '👂'], ['smell', 'Smell', 'Cium', '👃'], ['taste', 'Taste', 'Rasa', '👅'], ['touch', 'Touch', 'Sentuh', '✋'], ['find', 'Find', 'Cari', '🔍'], ['hide', 'Hide', 'Sembunyi', '🙈'], ['seek', 'Seek', 'Temukan', '👀']]],
  ['l2g-sport4', 'Olahraga 4', 'Sports 4', '⚽', [['kick', 'Kick', 'Tendang', '⚽'], ['pass', 'Pass', 'Oper', '⚽'], ['goal', 'Goal', 'Gol', '🥅'], ['throw', 'Throw', 'Lempar', '🏀'], ['catch', 'Catch', 'Tangkap', '⚾'], ['hit', 'Hit', 'Pukul', '🏏'], ['bat', 'Bat', 'Pemukul', '⚾'], ['net', 'Net', 'Jaring', '🥅']]],
  ['l2g-sport5', 'Olahraga 5', 'Sports 5', '🏊', [['swim', 'Swim', 'Renang', '🏊'], ['dive', 'Dive', 'Selam', '🤿'], ['surf', 'Surf', 'Selancar', '🏄'], ['sail', 'Sail', 'Berlayar', '⛵'], ['ride', 'Ride', 'Naik', '🚲'], ['ski', 'Ski', 'Ski', '🎿'], ['golf', 'Golf', 'Golf', '⛳'], ['yoga', 'Yoga', 'Yoga', '🧘']]],
  ['l2g-win2', 'Juara 2', 'Winners', '🏆', [['race', 'Race', 'Balap', '🏁'], ['win', 'Win', 'Menang', '🏆'], ['cup', 'Trophy', 'Piala', '🏆'], ['gold', 'Medal', 'Medali', '🥇'], ['team', 'Team', 'Tim', '👥'], ['play', 'Play', 'Main', '🧸'], ['fun', 'Fun', 'Seru', '🎉'], ['yay', 'Hooray', 'Hore', '🥳']]],
  ['l2g-health2', 'Sehat 2', 'Health 2', '💪', [['fit', 'Fit', 'Bugar', '💪'], ['well', 'Well', 'Sehat', '😊'], ['care', 'Care', 'Rawat', '🩺'], ['heal', 'Heal', 'Sembuh', '❤️'], ['rest', 'Rest', 'Istirahat', '😌'], ['nap', 'Nap', 'Tidur Siang', '😴'], ['wash', 'Wash', 'Cuci', '🧼'], ['safe', 'Safe', 'Aman', '🛡️']]],
  ['l2g-art4', 'Seni 4', 'Arts 4', '🎨', [['draw', 'Draw', 'Gambar', '✏️'], ['paint', 'Paint', 'Lukis', '🎨'], ['cut', 'Cut', 'Potong', '✂️'], ['fold', 'Fold', 'Lipat', '📄'], ['knit', 'Knit', 'Rajut', '🧶'], ['clay', 'Clay', 'Lempung', '🏺'], ['bead', 'Bead', 'Manik', '📿'], ['tint', 'Tint', 'Warna', '🖍️']]],
  ['l2g-music5', 'Musik 5', 'Music 5', '🎵', [['sing', 'Sing', 'Nyanyi', '🎤'], ['hum', 'Hum', 'Senandung', '🎵'], ['song', 'Song', 'Lagu', '🎶'], ['beat', 'Beat', 'Irama', '🥁'], ['tune', 'Tune', 'Nada', '🎵'], ['band', 'Band', 'Band', '🎸'], ['harp', 'Harp', 'Harpa', '🪕'], ['jazz', 'Jazz', 'Jazz', '🎷']]],

  // Seri 32: Kota, Kendaraan & Profesi (12)
  ['l2g-city3', 'Kota 3', 'City 3', '🏙️', [['city', 'City', 'Kota', '🏙️'], ['town', 'Town', 'Kota Kecil', '🏘️'], ['road', 'Road', 'Jalan', '🛣️'], ['lane', 'Lane', 'Jalur', '🛤️'], ['park', 'Park', 'Taman', '🏞️'], ['mall', 'Mall', 'Mal', '🏬'], ['shop', 'Shop', 'Toko', '🏪'], ['bank', 'Bank', 'Bank', '🏦']]],
  ['l2g-places3', 'Tempat 3', 'Places 3', '🏫', [['school', 'School', 'Sekolah', '🏫'], ['cafe', 'Cafe', 'Kafe', '☕'], ['hotel', 'Hotel', 'Hotel', '🏨'], ['port', 'Port', 'Pelabuhan', '⚓'], ['pier', 'Pier', 'Dermaga', '🪵'], ['farm', 'Farm', 'Kebun', '🚜'], ['zoo', 'Zoo', 'Kebun Binatang', '🦁'], ['camp', 'Camp', 'Kemah', '⛺']]],
  ['l2g-veh3', 'Kendaraan 3', 'Vehicles 3', '🚗', [['car', 'Car', 'Mobil', '🚗'], ['taxi', 'Taxi', 'Taksi', '🚕'], ['cab', 'Cab', 'Taksi', '🚕'], ['bus', 'Bus', 'Bus', '🚌'], ['van', 'Van', 'Van', '🚐'], ['jeep', 'Jeep', 'Jip', '🚙'], ['truck', 'Truck', 'Truk', '🚚'], ['moto', 'Moto', 'Motor', '🏍️']]],
  ['l2g-veh4', 'Kendaraan 4', 'Vehicles 4', '🚆', [['train', 'Train', 'Kereta', '🚆'], ['tram', 'Tram', 'Trem', '🚊'], ['rail', 'Rail', 'Rel', '🛤️'], ['plane', 'Plane', 'Pesawat', '✈️'], ['jet', 'Jet', 'Jet', '🛩️'], ['heli', 'Heli', 'Helikopter', '🚁'], ['ship', 'Ship', 'Kapal', '🚢'], ['boat', 'Boat', 'Perahu', '⛵']]],
  ['l2g-jobs4', 'Profesi 4', 'Jobs 4', '👩‍⚕️', [['doctor', 'Doctor', 'Dokter', '👩‍⚕️'], ['nurse', 'Nurse', 'Perawat', '🩺'], ['vet', 'Vet', 'Dokter Hewan', '🐾'], ['chef', 'Chef', 'Koki', '👩‍🍳'], ['cook', 'Cook', 'Juru Masak', '🍳'], ['baker', 'Baker', 'Pembuat Roti', '🥐'], ['pilot', 'Pilot', 'Pilot', '👩‍✈️'], ['farmer', 'Farmer', 'Petani', '👩‍🌾']]],
  ['l2g-jobs5', 'Profesi 5', 'Jobs 5', '🦸', [['artist', 'Artist', 'Pelukis', '👩‍🎨'], ['singer', 'Singer', 'Penyanyi', '🎤'], ['host', 'Host', 'Pemandu', '🎤'], ['maid', 'Helper', 'Asisten', '🧹'], ['boss', 'Leader', 'Pemimpin', '👔'], ['hero', 'Hero', 'Pahlawan', '🦸'], ['king', 'King', 'Raja', '🤴'], ['queen', 'Queen', 'Ratu', '👸']]],
  ['l2g-traffic2', 'Lalu Lintas', 'Traffic 2', '🚦', [['sign', 'Sign', 'Rambu', '🚸'], ['stop', 'Stop', 'Berhenti', '🛑'], ['wait', 'Wait', 'Tunggu', '🟡'], ['go', 'Go', 'Jalan', '🟢'], ['turn', 'Turn', 'Belok', '↪️'], ['exit', 'Exit', 'Keluar', '🚪'], ['belt', 'Belt', 'Sabuk', '🚗'], ['safe', 'Safe', 'Aman', '🛡️']]],
  ['l2g-shop3', 'Belanja 3', 'Shopping 3', '🛒', [['cart', 'Cart', 'Keranjang', '🛒'], ['bag', 'Bag', 'Tas', '🛍️'], ['buy', 'Buy', 'Beli', '💵'], ['sell', 'Sell', 'Jual', '🏷️'], ['pay', 'Pay', 'Bayar', '💳'], ['coin', 'Coin', 'Koin', '🪙'], ['cash', 'Cash', 'Uang', '💵'], ['bill', 'Bill', 'Nota', '🧾']]],
  ['l2g-trip2', 'Liburan 2', 'Holiday 2', '🧳', [['trip', 'Trip', 'Wisata', '🧳'], ['tour', 'Tour', 'Tur', '🗺️'], ['pack', 'Pack', 'Kemas', '🎒'], ['map', 'Map', 'Peta', '🗺️'], ['pass', 'Ticket', 'Tiket', '🎫'], ['seat', 'Seat', 'Kursi', '💺'], ['stay', 'Stay', 'Menginap', '🏨'], ['hike', 'Hike', 'Mendaki', '🥾']]],
  ['l2g-world3', 'Dunia 3', 'World 3', '🌍', [['earth', 'Earth', 'Bumi', '🌍'], ['land', 'Land', 'Daratan', '🏞️'], ['east', 'East', 'Timur', '🌅'], ['west', 'West', 'Barat', '🌇'], ['north', 'North', 'Utara', '⬆️'], ['south', 'South', 'Selatan', '⬇️'], ['life', 'Life', 'Kehidupan', '🌱'], ['peace', 'Peace', 'Damai', '🕊️']]],
  ['l2g-magic3', 'Fantasi 3', 'Fantasy 3', '🦄', [['fairy', 'Fairy', 'Peri', '🧚'], ['dragon', 'Dragon', 'Naga', '🐉'], ['castle', 'Castle', 'Kastil', '🏰'], ['fort', 'Fort', 'Benteng', '🏰'], ['wand', 'Wand', 'Tongkat', '🪄'], ['cape', 'Cape', 'Jubah', '🦸'], ['shield', 'Shield', 'Perisai', '🛡️'], ['tale', 'Tale', 'Dongeng', '📖']]],
  ['l2g-fest2', 'Pesta 2', 'Festivals 2', '🎊', [['fest', 'Festival', 'Festival', '🎊'], ['fair', 'Fair', 'Pasar Malam', '🎡'], ['show', 'Show', 'Pertunjukan', '🎭'], ['clown', 'Clown', 'Badut', '🤡'], ['mask', 'Mask', 'Topeng', '🎭'], ['horn', 'Horn', 'Terompet', '🎺'], ['echo', 'Echo', 'Gema', '🔊'], ['joy', 'Joy', 'Gembira', '🥳']]],

  // Seri 33: Bahasa, Sifat & Emosi (12)
  ['l2g-adj9', 'Sifat 9', 'Adjectives 9', '⚖️', [['big', 'Big', 'Besar', '🐘'], ['small', 'Small', 'Kecil', '🐜'], ['tall', 'Tall', 'Tinggi', '🦒'], ['short', 'Short', 'Pendek', '🐭'], ['long', 'Long', 'Panjang', '🚆'], ['wide', 'Wide', 'Lebar', '↔️'], ['thin', 'Thin', 'Tipis', '📄'], ['deep', 'Deep', 'Dalam', '🌊']]],
  ['l2g-adj10', 'Sifat 10', 'Adjectives 10', '🔥', [['hot', 'Hot', 'Panas', '🔥'], ['warm', 'Warm', 'Hangat', '☕'], ['cool', 'Cool', 'Sejuk', '🍃'], ['cold', 'Cold', 'Dingin', '🧊'], ['wet', 'Wet', 'Basah', '💧'], ['dry', 'Dry', 'Kering', '☀️'], ['soft', 'Soft', 'Lembut', '🧸'], ['hard', 'Hard', 'Keras', '🪨']]],
  ['l2g-adj11', 'Sifat 11', 'Adjectives 11', '✨', [['new', 'New', 'Baru', '✨'], ['old', 'Old', 'Lama', '🕰️'], ['fast', 'Fast', 'Cepat', '🐇'], ['slow', 'Slow', 'Lambat', '🐢'], ['loud', 'Loud', 'Keras', '📢'], ['full', 'Full', 'Penuh', '🥛'], ['half', 'Half', 'Setengah', '🌗'], ['pure', 'Pure', 'Murni', '💧']]],
  ['l2g-adj12', 'Sifat 12', 'Adjectives 12', '😊', [['good', 'Good', 'Bagus', '👍'], ['nice', 'Nice', 'Baik', '😊'], ['kind', 'Kind', 'Ramah', '🫶'], ['wise', 'Wise', 'Bijak', '🦉'], ['bold', 'Bold', 'Berani', '🦁'], ['calm', 'Calm', 'Tenang', '😌'], ['fair', 'Fair', 'Adil', '⚖️'], ['neat', 'Neat', 'Rapi', '✨']]],
  ['l2g-feel6', 'Perasaan 6', 'Feelings 6', '😄', [['happy', 'Happy', 'Senang', '😄'], ['glad', 'Glad', 'Gembira', '😄'], ['glee', 'Glee', 'Riang', '🥳'], ['love', 'Love', 'Sayang', '❤️'], ['hope', 'Hope', 'Harap', '✨'], ['wish', 'Wish', 'Ingin', '🌠'], ['proud', 'Proud', 'Bangga', '😎'], ['keen', 'Keen', 'Antusias', '🤩']]],
  ['l2g-feel7', 'Perasaan 7', 'Feelings 7', '😢', [['sad', 'Sad', 'Sedih', '😢'], ['angry', 'Angry', 'Marah', '😠'], ['mad', 'Mad', 'Kesal', '😠'], ['shy', 'Shy', 'Malu', '😊'], ['tired', 'Tired', 'Lelah', '😫'], ['yawn', 'Yawn', 'Menguap', '🥱'], ['awe', 'Wow', 'Kagum', '🤩'], ['sure', 'Sure', 'Yakin', '👍']]],
  ['l2g-speak2', 'Bicara 2', 'Speaking 2', '💬', [['ask', 'Ask', 'Tanya', '❓'], ['tell', 'Tell', 'Cerita', '📖'], ['talk', 'Talk', 'Bicara', '🗣️'], ['chat', 'Chat', 'Ngobrol', '💬'], ['call', 'Call', 'Panggil', '📞'], ['say', 'Say', 'Ucap', '🗣️'], ['word', 'Word', 'Kata', '🔤'], ['name', 'Name', 'Nama', '🪪']]],
  ['l2g-mind2', 'Pikiran 2', 'Mind 2', '🧠', [['know', 'Know', 'Tahu', '🧠'], ['idea', 'Idea', 'Ide', '💡'], ['plan', 'Plan', 'Rencana', '🗺️'], ['try', 'Try', 'Coba', '💪'], ['test', 'Test', 'Uji', '📝'], ['quiz', 'Quiz', 'Kuis', '❓'], ['pass', 'Pass', 'Lulus', '✅'], ['goal', 'Goal', 'Target', '🎯']]],
  ['l2g-polite2', 'Sopan 2', 'Manners 2', '🙏', [['hi', 'Hi', 'Hai', '👋'], ['hello', 'Hello', 'Halo', '👋'], ['bye', 'Bye', 'Dadah', '🙋'], ['yes', 'Yes', 'Ya', '👍'], ['no', 'No', 'Tidak', '🙅'], ['sorry', 'Sorry', 'Maaf', '🥺'], ['please', 'Please', 'Tolong', '🫶'], ['share', 'Share', 'Berbagi', '🤝']]],
  ['l2g-friend2', 'Pertemanan', 'Friends 2', '🫂', [['pal', 'Pal', 'Sobat', '🫂'], ['mate', 'Mate', 'Teman', '🤝'], ['boy', 'Boy', 'Anak Lk', '👦'], ['girl', 'Girl', 'Anak Pr', '👧'], ['twin', 'Twin', 'Kembar', '👯'], ['crew', 'Crew', 'Kru', '👷'], ['club', 'Club', 'Klub', '🏫'], ['hug', 'Hug', 'Peluk', '🤗']]],
  ['l2g-time6', 'Waktu 6', 'Time 6', '⏰', [['day', 'Day', 'Hari', '☀️'], ['week', 'Week', 'Minggu', '📅'], ['month', 'Month', 'Bulan', '📆'], ['year', 'Year', 'Tahun', '🎆'], ['today', 'Today', 'Hari Ini', '📅'], ['now', 'Now', 'Sekarang', '⏱️'], ['soon', 'Soon', 'Segera', '⏩'], ['late', 'Late', 'Telat', '🌙']]],
  ['l2g-dir4', 'Arah 4', 'Directions 4', '🧭', [['up', 'Up', 'Atas', '⬆️'], ['down', 'Down', 'Bawah', '⬇️'], ['left', 'Left', 'Kiri', '⬅️'], ['right', 'Right', 'Kanan', '➡️'], ['in', 'In', 'Masuk', '📥'], ['out', 'Out', 'Keluar', '📤'], ['here', 'Here', 'Di Sini', '📍'], ['away', 'Away', 'Jauh', '🚀']]],

  // Seri 34: Ulasan & Penguasaan Level 2 (12)
  ['l2g-gram1', 'Tata Bahasa 1', 'Grammar 1', '🔤', [['am', 'I am', 'Saya', '🙋'], ['is', 'It is', 'Itu', '👉'], ['are', 'You are', 'Kamu', '🫵'], ['was', 'Was', 'Tadi', '⏪'], ['will', 'Will', 'Akan', '⏩'], ['can', 'Can', 'Bisa', '💪'], ['do', 'Do', 'Lakukan', '✅'], ['have', 'Have', 'Punya', '🤲']]],
  ['l2g-gram2', 'Tata Bahasa 2', 'Grammar 2', '👤', [['you', 'You', 'Kamu', '👉'], ['me', 'Me', 'Saya', '🙋'], ['we', 'We', 'Kita', '🫂'], ['they', 'They', 'Mereka', '👥'], ['he', 'He', 'Dia (Lk)', '👦'], ['she', 'She', 'Dia (Pr)', '👧'], ['it', 'It', 'Itu', '📦'], ['all', 'All', 'Semua', '🌍']]],
  ['l2g-gram3', 'Tata Bahasa 3', 'Grammar 3', '📍', [['in', 'In', 'Di Dalam', '📥'], ['on', 'On', 'Di Atas', '⬆️'], ['at', 'At', 'Di', '📍'], ['to', 'To', 'Ke', '➡️'], ['from', 'From', 'Dari', '📤'], ['by', 'By', 'Dekat', '🤝'], ['with', 'With', 'Dengan', '🫂'], ['for', 'For', 'Untuk', '🎁']]],
  ['l2g-gram4', 'Tata Bahasa 4', 'Grammar 4', '🔗', [['and', 'And', 'Dan', '➕'], ['or', 'Or', 'Atau', '🔀'], ['but', 'But', 'Tapi', '✋'], ['so', 'So', 'Jadi', '➡️'], ['if', 'If', 'Jika', '❓'], ['then', 'Then', 'Lalu', '⏩'], ['also', 'Also', 'Juga', '✨'], ['too', 'Too', 'Juga', '👍']]],
  ['l2g-gram5', 'Tata Bahasa 5', 'Grammar 5', '❓', [['who', 'Who', 'Siapa', '👤'], ['what', 'What', 'Apa', '❓'], ['when', 'When', 'Kapan', '⏰'], ['how', 'How', 'Bagaimana', '🤔'], ['why', 'Why', 'Kenapa', '💭'], ['this', 'This', 'Ini', '👇'], ['that', 'That', 'Itu', '👉'], ['same', 'Same', 'Sama', '🟰']]],
  ['l2g-num4', 'Angka 4', 'Numbers 4', '🔢', [['zero', 'Zero', 'Nol', '0️⃣'], ['one', 'One', 'Satu', '1️⃣'], ['two', 'Two', 'Dua', '2️⃣'], ['four', 'Four', 'Empat', '4️⃣'], ['five', 'Five', 'Lima', '5️⃣'], ['nine', 'Nine', 'Sembilan', '9️⃣'], ['ten', 'Ten', 'Sepuluh', '🔟'], ['plus', 'Plus', 'Tambah', '➕']]],
  ['l2g-color6', 'Warna 6', 'Colors 6', '🌈', [['red', 'Red', 'Merah', '🔴'], ['blue', 'Blue', 'Biru', '🔵'], ['pink', 'Pink', 'Merah Muda', '🩷'], ['teal', 'Teal', 'Toska', '🩵'], ['lime', 'Lime', 'Hijau Muda', '🟢'], ['gold', 'Gold', 'Emas', '🟡'], ['gray', 'Gray', 'Abu-abu', '🩶'], ['navy', 'Navy', 'Biru Tua', '🔵']]],
  ['l2g-shape5', 'Bentuk 5', 'Shapes 5', '⭐', [['dot', 'Dot', 'Titik', '🔵'], ['line', 'Line', 'Garis', '📏'], ['oval', 'Oval', 'Lonjong', '🥚'], ['star', 'Star', 'Bintang', '⭐'], ['cone', 'Cone', 'Kerucut', '🍦'], ['cube', 'Cube', 'Kubus', '🧊'], ['ring', 'Ring', 'Cincin', '⭕'], ['side', 'Side', 'Sisi', '🟦']]],
  ['l2g-rev3', 'Ulasan 3', 'Review 3', '📚', [['book', 'Book', 'Buku', '📖'], ['pen', 'Pen', 'Pulpen', '🖊️'], ['desk', 'Desk', 'Meja', '🪑'], ['bag', 'Bag', 'Tas', '🎒'], ['bell', 'Bell', 'Bel', '🔔'], ['read', 'Read', 'Baca', '📖'], ['spell', 'Spell', 'Eja', '🔤'], ['learn', 'Learn', 'Belajar', '🎓']]],
  ['l2g-rev4', 'Ulasan 4', 'Review 4', '🏡', [['home', 'Home', 'Rumah', '🏠'], ['mom', 'Mom', 'Ibu', '👩'], ['dad', 'Dad', 'Ayah', '👨'], ['baby', 'Baby', 'Bayi', '👶'], ['food', 'Food', 'Makanan', '🍎'], ['milk', 'Milk', 'Susu', '🥛'], ['sleep', 'Sleep', 'Tidur', '😴'], ['love', 'Love', 'Sayang', '❤️']]],
  ['l2g-rev5', 'Ulasan 5', 'Review 5', '🌍', [['sun', 'Sun', 'Matahari', '☀️'], ['moon', 'Moon', 'Bulan', '🌙'], ['tree', 'Tree', 'Pohon', '🌳'], ['bird', 'Bird', 'Burung', '🐦'], ['fish', 'Fish', 'Ikan', '🐟'], ['rain', 'Rain', 'Hujan', '🌧️'], ['wind', 'Wind', 'Angin', '💨'], ['earth', 'Earth', 'Bumi', '🌍']]],
  ['l2g-champ', 'Juara Level 2', 'Champion 2', '👑', [['goal', 'Goal', 'Target', '🎯'], ['work', 'Work', 'Usaha', '💪'], ['try', 'Try', 'Coba', '✨'], ['best', 'Best', 'Terbaik', '🌟'], ['win', 'Win', 'Juara', '🏆'], ['gold', 'Gold', 'Emas', '🥇'], ['smile', 'Smile', 'Senyum', '😄'], ['yay', 'Hooray', 'Hore', '🥳']]],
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
