import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

const THEMES = [
  ['baby-items', 'Perlengkapan Bayi', 'Baby Items', '🍼', [['bottle', 'Bottle', 'Botol Susu', '🍼'], ['pacifier', 'Pacifier', 'Empeng', '👶'], ['rattle', 'Rattle', 'Mainan Kericik', '🪅'], ['stroller', 'Stroller', 'Kereta Bayi', '🛒'], ['diaper', 'Diaper', 'Popok', '🧷'], ['bib', 'Bib', 'Celemek', '👕'], ['crib', 'Crib', 'Boks Bayi', '🛏️'], ['blanket', 'Blanket', 'Selimut', '🧣']]],
  ['pet-care', 'Hewan Peliharaan', 'Pets', '🐾', [['cat', 'Cat', 'Kucing', '🐱'], ['dog', 'Dog', 'Anjing', '🐶'], ['hamster', 'Hamster', 'Hamster', '🐹'], ['rabbit', 'Rabbit', 'Kelinci', '🐰'], ['goldfish', 'Goldfish', 'Ikan Mas', '🐠'], ['turtle', 'Turtle', 'Kura-kura', '🐢'], ['parrot', 'Parrot', 'Burung Beo', '🦜'], ['paw', 'Paw', 'Jejak Kaki', '🐾']]],
  ['arctic-animals', 'Hewan Kutub', 'Arctic Animals', '🐧', [['polar-bear', 'Polar Bear', 'Beruang Kutub', '🐻‍❄️'], ['penguin', 'Penguin', 'Penguin', '🐧'], ['seal', 'Seal', 'Anjing Laut', '🦭'], ['whale', 'Whale', 'Paus', '🐳'], ['snowflake', 'Snow', 'Salju', '❄️'], ['ice', 'Ice', 'Es', '🧊'], ['igloo', 'Igloo', 'Rumah Es', '🏔️'], ['scarf', 'Scarf', 'Syal', '🧣']]],
  ['jungle-animals', 'Hewan Rimba', 'Jungle Animals', '🌴', [['monkey', 'Monkey', 'Monyet', '🐒'], ['gorilla', 'Gorilla', 'Gorila', '🦍'], ['orangutan', 'Orangutan', 'Orangutan', '🦧'], ['tiger', 'Tiger', 'Harimau', '🐯'], ['leopard', 'Leopard', 'Macan Tutul', '🐆'], ['snake', 'Snake', 'Ular', '🐍'], ['crocodile', 'Crocodile', 'Buaya', '🐊'], ['frog', 'Frog', 'Katak', '🐸']]],
  ['desert-animals', 'Hewan Gurun', 'Desert Animals', '🏜️', [['camel', 'Camel', 'Unta', '🐪'], ['scorpion', 'Scorpion', 'Kalajengking', '🦂'], ['lizard', 'Lizard', 'Kadal', '🦎'], ['snake', 'Snake', 'Ular', '🐍'], ['cactus', 'Cactus', 'Kaktus', '🌵'], ['sun', 'Sun', 'Matahari', '☀️'], ['sand', 'Sand', 'Pasir', '🏜️'], ['eagle', 'Eagle', 'Elang', '🦅']]],
  ['dinosaurs', 'Dinosaurus', 'Dinosaurs', '🦕', [['dino', 'Dinosaur', 'Dinosaurus', '🦕'], ['trex', 'T-Rex', 'T-Rex', '🦖'], ['egg', 'Dino Egg', 'Telur Dino', '🥚'], ['volcano', 'Volcano', 'Gunung Berapi', '🌋'], ['bone', 'Bone', 'Tulang', '🦴'], ['footprint', 'Footprint', 'Jejak', '🐾'], ['leaf', 'Leaf', 'Daun', '🍃'], ['rock', 'Rock', 'Batu', '🪨']]],
  ['bakery', 'Toko Roti', 'Bakery', '🥐', [['bread', 'Bread', 'Roti', '🍞'], ['baguette', 'Baguette', 'Roti Panjang', '🥖'], ['croissant', 'Croissant', 'Kroisan', '🥐'], ['bagel', 'Bagel', 'Bagel', '🥯'], ['pretzel', 'Pretzel', 'Pretzel', '🥨'], ['cake', 'Cake', 'Kue', '🍰'], ['cupcake', 'Cupcake', 'Kue Mangkuk', '🧁'], ['donut', 'Donut', 'Donat', '🍩']]],
  ['ice-cream-shop', 'Kedai Es Krim', 'Ice Cream', '🍨', [['cone', 'Cone', 'Es Krim Cone', '🍦'], ['sundae', 'Sundae', 'Es Krim Mangkuk', '🍨'], ['popsicle', 'Popsicle', 'Es Lilin', '🍧'], ['strawberry', 'Strawberry', 'Stroberi', '🍓'], ['chocolate', 'Chocolate', 'Cokelat', '🍫'], ['cherry', 'Cherry', 'Ceri', '🍒'], ['sprinkles', 'Sprinkles', 'Taburan', '✨'], ['spoon', 'Spoon', 'Sendok', '🥄']]],
  ['fast-food', 'Makanan Cepat Saji', 'Fast Food', '🍔', [['burger', 'Burger', 'Burger', '🍔'], ['fries', 'Fries', 'Kentang Goreng', '🍟'], ['pizza', 'Pizza', 'Pizza', '🍕'], ['hotdog', 'Hotdog', 'Hotdog', '🌭'], ['taco', 'Taco', 'Taco', '🌮'], ['burrito', 'Burrito', 'Burrito', '🌯'], ['soda', 'Drink', 'Minuman', '🥤'], ['ketchup', 'Sauce', 'Saus', '🍅']]],
  ['asian-food', 'Makanan Asia', 'Asian Food', '🍜', [['rice', 'Rice', 'Nasi', '🍚'], ['noodle', 'Noodles', 'Mi', '🍜'], ['dumpling', 'Dumpling', 'Pangsit', '🥟'], ['sushi', 'Sushi', 'Sushi', '🍣'], ['bento', 'Bento', 'Bekal', '🍱'], ['curry', 'Curry', 'Kari', '🍛'], ['tea', 'Tea', 'Teh', '🍵'], ['chopsticks', 'Chopsticks', 'Sumpit', '🥢']]],
  ['nuts-beans', 'Kacang & Biji', 'Nuts & Beans', '🥜', [['peanut', 'Peanut', 'Kacang Tanah', '🥜'], ['chestnut', 'Chestnut', 'Kacang Kastanye', '🌰'], ['corn', 'Corn', 'Jagung', '🌽'], ['peas', 'Peas', 'Kacang Polong', '🫛'], ['beans', 'Beans', 'Kacang Merah', '🫘'], ['rice', 'Rice', 'Beras', '🌾'], ['sunflower', 'Seed', 'Biji Bunga', '🌻'], ['bread', 'Grain', 'Gandum', '🍞']]],
  ['spices-flavors', 'Rasa Makanan', 'Flavors', '👅', [['sweet', 'Sweet', 'Manis', '🍬'], ['sour', 'Sour', 'Asam', '🍋'], ['salty', 'Salty', 'Asin', '🧂'], ['spicy', 'Spicy', 'Pedas', '🌶️'], ['bitter', 'Bitter', 'Pahit', '☕'], ['fresh', 'Fresh', 'Segar', '🍉'], ['yummy', 'Yummy', 'Enak', '😋'], ['cold', 'Cold', 'Dingin', '🍦']]],
  ['morning-routine', 'Rutinitas Pagi', 'Morning Routine', '🌅', [['wake-up', 'Wake Up', 'Bangun', '☀️'], ['stretch', 'Stretch', 'Peregangan', '🙆'], ['wash-face', 'Wash Face', 'Cuci Muka', '💦'], ['brush-teeth', 'Brush Teeth', 'Sikat Gigi', '🪥'], ['comb-hair', 'Comb Hair', 'Sisir Rambut', '🪮'], ['get-dressed', 'Get Dressed', 'Pakai Baju', '👕'], ['breakfast', 'Breakfast', 'Sarapan', '🥞'], ['school', 'Go to School', 'Sekolah', '🎒']]],
  ['night-routine', 'Rutinitas Malam', 'Night Routine', '🌙', [['dinner', 'Dinner', 'Makan Malam', '🍽️'], ['bath', 'Bath', 'Mandi', '🛁'], ['pajamas', 'Pajamas', 'Piyama', '👚'], ['story', 'Story', 'Dongeng', '📖'], ['hug', 'Hug', 'Peluk', '🤗'], ['good-night', 'Good Night', 'Selamat Malam', '🌙'], ['pillow', 'Pillow', 'Bantal', '🛏️'], ['sleep', 'Sleep', 'Tidur', '😴']]],
  ['emotions-plus', 'Ekspresi Wajah', 'Expressions', '😜', [['happy', 'Happy', 'Senang', '😄'], ['laugh', 'Laugh', 'Tertawa', '😂'], ['wink', 'Wink', 'Kedip', '😉'], ['silly', 'Silly', 'Lucu', '😜'], ['shy', 'Shy', 'Malu', '😊'], ['proud', 'Proud', 'Bangga', '😎'], ['sleepy', 'Sleepy', 'Ngantuk', '😪'], ['surprised', 'Surprised', 'Kaget', '😮']]],
  ['shapes-3d', 'Bentuk & Benda', 'Shapes & Objects', '🧊', [['ball', 'Sphere', 'Bola', '⚽'], ['box', 'Cube', 'Kubus', '🧊'], ['cone', 'Cone', 'Kerucut', '🍦'], ['ring', 'Ring', 'Cincin', '💍'], ['star', 'Star', 'Bintang', '⭐'], ['heart', 'Heart', 'Hati', '❤️'], ['diamond', 'Diamond', 'Berlian', '💎'], ['moon', 'Crescent', 'Sabit', '🌙']]],
  ['city-places', 'Tempat di Kota', 'City Places', '🏙️', [['home', 'Home', 'Rumah', '🏠'], ['school', 'School', 'Sekolah', '🏫'], ['hospital', 'Hospital', 'Rumah Sakit', '🏥'], ['park', 'Park', 'Taman', '🏞️'], ['store', 'Store', 'Toko', '🏪'], ['bank', 'Bank', 'Bank', '🏦'], ['post', 'Post Office', 'Kantor Pos', '🏤'], ['hotel', 'Hotel', 'Hotel', '🏨']]],
  ['nature-places', 'Tempat Alam', 'Nature Places', '🏞️', [['mountain', 'Mountain', 'Gunung', '⛰️'], ['beach', 'Beach', 'Pantai', '🏖️'], ['forest', 'Forest', 'Hutan', '🌲'], ['island', 'Island', 'Pulau', '🏝️'], ['desert', 'Desert', 'Gurun', '🏜️'], ['river', 'River', 'Sungai', '🏞️'], ['volcano', 'Volcano', 'Gunung Api', '🌋'], ['waterfall', 'Waterfall', 'Air Terjun', '🌊']]],
  ['garden-tools', 'Berkebun', 'Gardening', '🌱', [['seed', 'Seed', 'Bibit', '🌱'], ['pot', 'Flower Pot', 'Pot Bunga', '🪴'], ['watering', 'Watering', 'Menyiram', '💧'], ['shovel', 'Shovel', 'Sekop', '🥄'], ['sun', 'Sunlight', 'Sinar Matahari', '☀️'], ['flower', 'Flower', 'Bunga', '🌸'], ['tree', 'Tree', 'Pohon', '🌳'], ['butterfly', 'Butterfly', 'Kupu-kupu', '🦋']]],
  ['art-craft', 'Seni & Kerajinan', 'Art & Craft', '✂️', [['paint', 'Paint', 'Cat', '🎨'], ['brush', 'Brush', 'Kuas', '🖌️'], ['crayon', 'Crayon', 'Krayon', '🖍️'], ['pencil', 'Pencil', 'Pensil', '✏️'], ['scissors', 'Scissors', 'Gunting', '✂️'], ['paper', 'Paper', 'Kertas', '📄'], ['glue', 'Glue', 'Lem', '🧴'], ['ribbon', 'Ribbon', 'Pita', '🎀']]],
  ['music-band', 'Band Musik', 'Music Band', '🎸', [['singer', 'Singer', 'Penyanyi', '🎤'], ['guitar', 'Guitar', 'Gitar', '🎸'], ['piano', 'Piano', 'Piano', '🎹'], ['drum', 'Drum', 'Drum', '🥁'], ['saxophone', 'Saxophone', 'Saksofon', '🎷'], ['trumpet', 'Trumpet', 'Terompet', '🎺'], ['violin', 'Violin', 'Biola', '🎻'], ['headphones', 'Headphones', 'Headphone', '🎧']]],
  ['sports-gear', 'Alat Olahraga', 'Sports Gear', '🏀', [['soccer', 'Soccer Ball', 'Bola Sepak', '⚽'], ['basketball', 'Basketball', 'Bola Basket', '🏀'], ['baseball', 'Baseball', 'Bisbol', '⚾'], ['tennis', 'Tennis', 'Tenis', '🎾'], ['bowling', 'Bowling', 'Boling', '🎳'], ['trophy', 'Trophy', 'Piala', '🏆'], ['medal', 'Medal', 'Medali', '🥇'], ['whistle', 'Whistle', 'Peluit', '📣']]],
  ['water-fun', 'Main Air', 'Water Fun', '🏊', [['pool', 'Pool', 'Kolam Renang', '🏊'], ['float', 'Swim Ring', 'Pelampung', '🛟'], ['duck', 'Rubber Duck', 'Bebek Karet', '🦆'], ['bucket', 'Bucket', 'Ember', '🪣'], ['splash', 'Splash', 'Cipratan', '💦'], ['wave', 'Wave', 'Ombak', '🌊'], ['boat', 'Toy Boat', 'Perahu Mainan', '⛵'], ['towel', 'Towel', 'Handuk', '🧻']]],
  ['toy-box', 'Kotak Mainan', 'Toy Box', '🧸', [['teddy', 'Teddy', 'Boneka', '🧸'], ['blocks', 'Blocks', 'Balok', '🧱'], ['robot', 'Robot', 'Robot', '🤖'], ['train', 'Toy Train', 'Kereta Mainan', '🚂'], ['car', 'Toy Car', 'Mobil Mainan', '🚗'], ['yo-yo', 'Yo-Yo', 'Yoyo', '🪀'], ['kite', 'Kite', 'Layangan', '🪁'], ['puzzle', 'Puzzle', 'Puzzle', '🧩']]],
  ['electronics', 'Benda Elektronik', 'Electronics', '📱', [['phone', 'Phone', 'HP', '📱'], ['laptop', 'Laptop', 'Laptop', '💻'], ['tv', 'TV', 'Televisi', '📺'], ['camera', 'Camera', 'Kamera', '📷'], ['clock', 'Clock', 'Jam', '⏰'], ['lamp', 'Lamp', 'Lampu', '💡'], ['battery', 'Battery', 'Baterai', '🔋'], ['speaker', 'Speaker', 'Speaker', '🔊']]],
  ['vehicles-2', 'Transportasi Umum', 'Public Transport', '🚌', [['bus', 'Bus', 'Bus', '🚌'], ['train', 'Train', 'Kereta', '🚆'], ['subway', 'Subway', 'Kereta Bawah Tanah', '🚇'], ['tram', 'Tram', 'Trem', '🚊'], ['taxi', 'Taxi', 'Taksi', '🚕'], ['ferry', 'Ferry', 'Kapal Feri', '⛴️'], ['airplane', 'Airplane', 'Pesawat', '✈️'], ['ticket', 'Ticket', 'Tiket', '🎫']]],
  ['emergency', 'Kendaraan Darurat', 'Emergency', '🚑', [['ambulance', 'Ambulance', 'Ambulans', '🚑'], ['fire-truck', 'Fire Truck', 'Pemadam', '🚒'], ['police-car', 'Police Car', 'Polisi', '🚓'], ['siren', 'Siren', 'Sirine', '🚨'], ['doctor', 'Doctor', 'Dokter', '👩‍⚕️'], ['firefighter', 'Firefighter', 'Pemadam', '👩‍🚒'], ['police', 'Officer', 'Petugas', '👮'], ['helpline', 'Help', 'Bantuan', '🆘']]],
  ['space-travel', 'Antariksa', 'Space Travel', '🛸', [['rocket', 'Rocket', 'Roket', '🚀'], ['astronaut', 'Astronaut', 'Astronot', '👩‍🚀'], ['ufo', 'Spaceship', 'Pesawat Ruang Angkasa', '🛸'], ['moon', 'Moon', 'Bulan', '🌕'], ['sun', 'Sun', 'Matahari', '☀️'], ['earth', 'Earth', 'Bumi', '🌍'], ['saturn', 'Saturn', 'Saturnus', '🪐'], ['comet', 'Comet', 'Komet', '☄️']]],
  ['ocean-life', 'Kehidupan Laut', 'Ocean Life', '🐠', [['fish', 'Fish', 'Ikan', '🐟'], ['tropical', 'Clownfish', 'Ikan Badut', '🐠'], ['puffer', 'Pufferfish', 'Ikan Buntal', '🐡'], ['whale', 'Whale', 'Paus', '🐳'], ['dolphin', 'Dolphin', 'Lumba-lumba', '🐬'], ['octopus', 'Octopus', 'Gurita', '🐙'], ['coral', 'Coral', 'Terumbu Karang', '🪸'], ['shell', 'Shell', 'Kerang', '🐚']]],
  ['farm-crops', 'Hasil Kebun', 'Farm Crops', '🌾', [['wheat', 'Wheat', 'Gandum', '🌾'], ['corn', 'Corn', 'Jagung', '🌽'], ['carrot', 'Carrot', 'Wortel', '🥕'], ['potato', 'Potato', 'Kentang', '🥔'], ['tomato', 'Tomato', 'Tomat', '🍅'], ['pumpkin', 'Pumpkin', 'Labu', '🎃'], ['apple', 'Apple', 'Apel', '🍎'], ['tractor', 'Tractor', 'Traktor', '🚜']]],
  ['footwear', 'Alas Kaki', 'Footwear', '👟', [['sneakers', 'Sneakers', 'Sepatu Kets', '👟'], ['boots', 'Boots', 'Sepatu Bot', '🥾'], ['sandals', 'Sandals', 'Sandal', '🩴'], ['heels', 'Party Shoes', 'Sepatu Pesta', '👠'], ['flats', 'Flat Shoes', 'Sepatu Datar', '🥿'], ['socks', 'Socks', 'Kaos Kaki', '🧦'], ['foot', 'Foot', 'Kaki', '🦶'], ['skates', 'Roller Skates', 'Sepatu Roda', '🛼']]],
  ['headwear', 'Penutup Kepala', 'Headwear', '🧢', [['cap', 'Cap', 'Topi', '🧢'], ['hat', 'Sun Hat', 'Topi Pantai', '👒'], ['crown', 'Crown', 'Mahkota', '👑'], ['helmet', 'Helmet', 'Helm', '🪖'], ['grad-cap', 'Grad Cap', 'Topi Toga', '🎓'], ['bow', 'Hair Bow', 'Pita Rambut', '🎀'], ['glasses', 'Glasses', 'Kacamata', '👓'], ['sunglasses', 'Sunglasses', 'Kacamata Hitam', '🕶️']]],
  ['jewelry-gifts', 'Hadiah & Hiasan', 'Gifts', '🎁', [['gift', 'Gift', 'Kado', '🎁'], ['ring', 'Ring', 'Cincin', '💍'], ['crown', 'Crown', 'Mahkota', '👑'], ['gem', 'Gem', 'Permata', '💎'], ['ribbon', 'Ribbon', 'Pita', '🎀'], ['balloon', 'Balloon', 'Balon', '🎈'], ['flower', 'Bouquet', 'Buket Bunga', '💐'], ['card', 'Card', 'Kartu Ucapan', '💌']]],
  ['letters-i-p', 'Huruf I–P', 'Letters I-P', '🔤', [['i', 'I', 'Huruf I', 'ℹ️'], ['j', 'J', 'Huruf J', '🇯'], ['k', 'K', 'Huruf K', '🇰'], ['l', 'L', 'Huruf L', '🇱'], ['m', 'M', 'Huruf M', '🇲'], ['n', 'N', 'Huruf N', '🇳'], ['o', 'O', 'Huruf O', '⭕'], ['p', 'P', 'Huruf P', '🅿️']]],
  ['letters-q-z', 'Huruf Q–Z', 'Letters Q-Z', '🔡', [['q', 'Q', 'Huruf Q', '🇶'], ['r', 'R', 'Huruf R', '🇷'], ['s', 'S', 'Huruf S', '🇸'], ['t', 'T', 'Huruf T', '🇹'], ['u', 'U', 'Huruf U', '🇺'], ['v', 'V', 'Huruf V', '🇻'], ['w', 'W', 'Huruf W', '🇼'], ['z', 'Z', 'Huruf Z', '🇿']]],
  ['actions-2', 'Gerakan Lucu', 'Fun Actions', '🤸', [['clap', 'Clap', 'Tepuk Tangan', '👏'], ['wave', 'Wave', 'Melambai', '👋'], ['hug', 'Hug', 'Peluk', '🤗'], ['jump', 'Jump', 'Lompat', '🤸'], ['run', 'Run', 'Lari', '🏃'], ['walk', 'Walk', 'Jalan', '🚶'], ['dance', 'Dance', 'Menari', '💃'], ['sleep', 'Sleep', 'Tidur', '😴']]],
  ['actions-3', 'Aktivitas Belajar', 'Study Actions', '📚', [['read', 'Read', 'Membaca', '📖'], ['write', 'Write', 'Menulis', '✍️'], ['draw', 'Draw', 'Menggambar', '🎨'], ['listen', 'Listen', 'Mendengar', '👂'], ['look', 'Look', 'Melihat', '👀'], ['think', 'Think', 'Berpikir', '🤔'], ['speak', 'Speak', 'Berbicara', '🗣️'], ['learn', 'Learn', 'Belajar', '🎓']]],
  ['manners', 'Sopan Santun', 'Good Manners', '🙏', [['please', 'Please', 'Tolong', '🫶'], ['thank-you', 'Thank You', 'Terima Kasih', '🙏'], ['sorry', 'Sorry', 'Maaf', '🥺'], ['excuse-me', 'Excuse Me', 'Permisi', '🙋'], ['welcome', 'Welcome', 'Sama-sama', '😊'], ['hello', 'Hello', 'Halo', '👋'], ['goodbye', 'Goodbye', 'Sampai Jumpa', '👋'], ['share', 'Share', 'Berbagi', '🤝']]],
  ['safety', 'Keselamatan', 'Safety', '🚦', [['stop', 'Stop', 'Berhenti', '🛑'], ['go', 'Go', 'Jalan', '🟢'], ['wait', 'Wait', 'Tunggu', '🟡'], ['helmet', 'Helmet', 'Helm', '🪖'], ['seatbelt', 'Seatbelt', 'Sabuk Pengaman', '🚗'], ['crosswalk', 'Crosswalk', 'Zebra Cross', '🚸'], ['warning', 'Careful', 'Hati-hati', '⚠️'], ['safe', 'Safe', 'Aman', '🛡️']]],
  ['weather-2', 'Langit & Cuaca', 'Sky & Weather', '🌦️', [['sun', 'Sunny', 'Cerah', '☀️'], ['partly', 'Partly Cloudy', 'Berawan Sebagian', '⛅'], ['rain', 'Rain', 'Hujan', '🌧️'], ['storm', 'Storm', 'Badai', '⛈️'], ['lightning', 'Lightning', 'Kilat', '⚡'], ['tornado', 'Tornado', 'Angin Puyuh', '🌪️'], ['rainbow', 'Rainbow', 'Pelangi', '🌈'], ['umbrella', 'Umbrella', 'Payung', '☂️']]],
  ['bedtime-sky', 'Malam Hari', 'Night Sky', '🌌', [['moon', 'Moon', 'Bulan', '🌙'], ['full-moon', 'Full Moon', 'Bulan Purnama', '🌕'], ['star', 'Star', 'Bintang', '⭐'], ['shooting-star', 'Shooting Star', 'Bintang Jatuh', '🌠'], ['night', 'Night', 'Malam', '🌃'], ['owl', 'Owl', 'Burung Hantu', '🦉'], ['bat', 'Bat', 'Kelelawar', '🦇'], ['tent', 'Camping', 'Kemah', '⛺']]],
  ['picnic', 'Piknik Keluarga', 'Picnic', '🧺', [['basket', 'Basket', 'Keranjang', '🧺'], ['sandwich', 'Sandwich', 'Roti Lapis', '🥪'], ['apple', 'Apple', 'Apel', '🍎'], ['watermelon', 'Watermelon', 'Semangka', '🍉'], ['juice', 'Juice', 'Jus', '🧃'], ['blanket', 'Mat', 'Tikar', '🟩'], ['park', 'Park', 'Taman', '🌳'], ['sun', 'Sunny', 'Cerah', '☀️']]],
  ['birthday-2', 'Kue & Lilin', 'Birthday Fun', '🎂', [['cake', 'Birthday Cake', 'Kue Ulang Tahun', '🎂'], ['cupcake', 'Cupcake', 'Kue Mangkuk', '🧁'], ['candle', 'Candle', 'Lilin', '🕯️'], ['balloon', 'Balloon', 'Balon', '🎈'], ['gift', 'Present', 'Hadiah', '🎁'], ['party-hat', 'Party Hat', 'Topi Pesta', '🥳'], ['confetti', 'Confetti', 'Konfeti', '🎊'], ['camera', 'Photo', 'Foto', '📸']]],
  ['clean-body', 'Kebersihan Tubuh', 'Clean Body', '🧼', [['wash-hands', 'Wash Hands', 'Cuci Tangan', '🧼'], ['brush-teeth', 'Brush Teeth', 'Sikat Gigi', '🪥'], ['take-bath', 'Take a Bath', 'Mandi', '🛁'], ['shower', 'Shower', 'Pancuran', '🚿'], ['tissue', 'Tissue', 'Tisu', '🧻'], ['mirror', 'Mirror', 'Cermin', '🪞'], ['water', 'Clean Water', 'Air Bersih', '💧'], ['sparkle', 'Clean', 'Bersih', '✨']]],
  ['healthy-food', 'Makanan Sehat', 'Healthy Food', '🥗', [['salad', 'Salad', 'Salad', '🥗'], ['broccoli', 'Broccoli', 'Brokoli', '🥦'], ['carrot', 'Carrot', 'Wortel', '🥕'], ['apple', 'Apple', 'Apel', '🍎'], ['banana', 'Banana', 'Pisang', '🍌'], ['milk', 'Milk', 'Susu', '🥛'], ['egg', 'Egg', 'Telur', '🥚'], ['water', 'Water', 'Air', '💧']]],
  ['big-animals', 'Hewan Besar', 'Big Animals', '🐘', [['elephant', 'Elephant', 'Gajah', '🐘'], ['whale', 'Whale', 'Paus', '🐳'], ['giraffe', 'Giraffe', 'Jerapah', '🦒'], ['hippo', 'Hippo', 'Kuda Nil', '🦛'], ['rhino', 'Rhino', 'Badak', '🦏'], ['bear', 'Bear', 'Beruang', '🐻'], ['lion', 'Lion', 'Singa', '🦁'], ['gorilla', 'Gorilla', 'Gorila', '🦍']]],
  ['small-animals', 'Hewan Kecil', 'Small Animals', '🐭', [['mouse', 'Mouse', 'Tikus', '🐭'], ['hamster', 'Hamster', 'Hamster', '🐹'], ['ant', 'Ant', 'Semut', '🐜'], ['bee', 'Bee', 'Lebah', '🐝'], ['ladybug', 'Ladybug', 'Kepik', '🐞'], ['snail', 'Snail', 'Siput', '🐌'], ['chick', 'Chick', 'Anak Ayam', '🐥'], ['frog', 'Frog', 'Katak', '🐸']]],
  ['feelings-2', 'Perasaan Anak', 'Kids Feelings', '🥰', [['love', 'Loved', 'Disayang', '🥰'], ['happy', 'Happy', 'Senang', '😄'], ['excited', 'Excited', 'Bersemangat', '🤩'], ['calm', 'Calm', 'Tenang', '😌'], ['tired', 'Tired', 'Lelah', '😫'], ['hungry', 'Hungry', 'Lapar', '😋'], ['thirsty', 'Thirsty', 'Haus', '🥤'], ['sleepy', 'Sleepy', 'Mengantuk', '😴']]],
  ['home-helpers', 'Benda Berguna', 'Useful Things', '🔑', [['key', 'Key', 'Kunci', '🔑'], ['lock', 'Lock', 'Gembok', '🔒'], ['umbrella', 'Umbrella', 'Payung', '☂️'], ['flashlight', 'Flashlight', 'Senter', '🔦'], ['clock', 'Clock', 'Jam', '⏰'], ['bell', 'Bell', 'Bel', '🔔'], ['mirror', 'Mirror', 'Cermin', '🪞'], ['glasses', 'Glasses', 'Kacamata', '👓']]],
  ['first-phrases', 'Ungkapan Pertama', 'First Phrases', '🗣️', [['i-love-you', 'I Love You', 'Aku Sayang Kamu', '❤️'], ['good-morning', 'Good Morning', 'Selamat Pagi', '🌅'], ['good-night', 'Good Night', 'Selamat Malam', '🌙'], ['thank-you', 'Thank You', 'Terima Kasih', '🙏'], ['excuse-me', 'Excuse Me', 'Permisi', '🙋'], ['see-you', 'See You', 'Sampai Jumpa', '👋'], ['well-done', 'Well Done', 'Bagus Sekali', '🌟'], ['lets-play', 'Lets Play', 'Ayo Bermain', '🧸']]],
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
        level: 'Level 1 • Dasar (0–3 Thn)',
        title,
        subtitle,
        description: `Kenali kosakata ${title.toLowerCase()} dalam bahasa Inggris!`,
        dataUrl: `/data/${fileName}`,
        icon,
        color,
        borderColor,
        isPremium: true,
        comingSoon: false,
      });
    }
  }

  const firstLevel2Idx = existing.findIndex((m) => m.level && m.level.includes('Level 2'));
  const updated =
    firstLevel2Idx >= 0
      ? [...existing.slice(0, firstLevel2Idx), ...newEntries, ...existing.slice(firstLevel2Idx)]
      : [...existing, ...newEntries];

  await fs.writeFile(modulesPath, JSON.stringify(updated, null, 2), 'utf8');
  console.log(`Generated ${THEMES.length} module files and added ${newEntries.length} entries to modules.json.`);
}

run();
