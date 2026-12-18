import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

const THEMES = [
  ['farm-2', 'Peternakan Seru', 'Farm Fun', '🚜', [['barn', 'Barn', 'Lumbung', '🏚️'], ['tractor', 'Tractor', 'Traktor', '🚜'], ['hay', 'Hay', 'Jerami', '🌾'], ['milk', 'Milk', 'Susu', '🥛'], ['egg', 'Egg', 'Telur', '🥚'], ['fence', 'Fence', 'Pagar', '🚧'], ['mud', 'Mud', 'Lumpur', '🟤'], ['pond', 'Pond', 'Kolam', '💧']]],
  ['forest-2', 'Hutan Hijau', 'Green Forest', '🌲', [['pine', 'Pine', 'Pinus', '🌲'], ['oak', 'Oak', 'Ek', '🌳'], ['mushroom', 'Mushroom', 'Jamur', '🍄'], ['log', 'Log', 'Kayu', '🪵'], ['fern', 'Fern', 'Pakis', '🌿'], ['moss', 'Moss', 'Lumut', '🍀'], ['stream', 'Stream', 'Sungai Kecil', '🌊'], ['bird', 'Bird', 'Burung', '🐦']]],
  ['pond-life', 'Kolam Ikan', 'Pond Life', '🪷', [['lotus', 'Lotus', 'Teratai', '🪷'], ['frog', 'Frog', 'Katak', '🐸'], ['duck', 'Duck', 'Bebek', '🦆'], ['swan', 'Swan', 'Angsa', '🦢'], ['fish', 'Fish', 'Ikan', '🐟'], ['dragonfly', 'Dragonfly', 'Capung', '🪰'], ['reed', 'Reed', 'Alang-alang', '🌾'], ['stone', 'Stone', 'Batu', '🪨']]],
  ['savanna', 'Padang Rumput', 'Savanna', '🦁', [['lion', 'Lion', 'Singa', '🦁'], ['zebra', 'Zebra', 'Zebra', '🦓'], ['giraffe', 'Giraffe', 'Jerapah', '🦒'], ['elephant', 'Elephant', 'Gajah', '🐘'], ['rhino', 'Rhino', 'Badak', '🦏'], ['hippo', 'Hippo', 'Kuda Nil', '🦛'], ['cheetah', 'Cheetah', 'Cheetah', '🐆'], ['tree', 'Acacia', 'Pohon Akasia', '🌳']]],
  ['australia', 'Hewan Australia', 'Aussie Animals', '🐨', [['koala', 'Koala', 'Koala', '🐨'], ['kangaroo', 'Kangaroo', 'Kanguru', '🦘'], ['crocodile', 'Crocodile', 'Buaya', '🐊'], ['shark', 'Shark', 'Hiu', '🦈'], ['coral', 'Coral', 'Karang', '🪸'], ['sun', 'Sun', 'Matahari', '☀️'], ['beach', 'Beach', 'Pantai', '🏖️'], ['boomerang', 'Boomerang', 'Bumerang', '🪃']]],
  ['night-animals', 'Hewan Malam', 'Night Animals', '🦉', [['owl', 'Owl', 'Burung Hantu', '🦉'], ['bat', 'Bat', 'Kelelawar', '🦇'], ['raccoon', 'Raccoon', 'Rakun', '🦝'], ['fox', 'Fox', 'Rubah', '🦊'], ['wolf', 'Wolf', 'Serigala', '🐺'], ['firefly', 'Firefly', 'Kunang-kunang', '✨'], ['moon', 'Moon', 'Bulan', '🌙'], ['star', 'Star', 'Bintang', '⭐']]],
  ['baby-animals', 'Bayi Hewan', 'Baby Animals', '🐣', [['chick', 'Chick', 'Anak Ayam', '🐣'], ['puppy', 'Puppy', 'Anak Anjing', '🐶'], ['kitten', 'Kitten', 'Anak Kucing', '🐱'], ['duckling', 'Duckling', 'Anak Bebek', '🐤'], ['calf', 'Calf', 'Anak Sapi', '🐮'], ['lamb', 'Lamb', 'Anak Domba', '🐑'], ['foal', 'Foal', 'Anak Kuda', '🐴'], ['cub', 'Cub', 'Anak Beruang', '🐻']]],
  ['insects-2', 'Serangga Taman', 'Garden Bugs', '🐝', [['bee', 'Bee', 'Lebah', '🐝'], ['butterfly', 'Butterfly', 'Kupu-kupu', '🦋'], ['ladybug', 'Ladybug', 'Kepik', '🐞'], ['ant', 'Ant', 'Semut', '🐜'], ['cricket', 'Cricket', 'Jangkrik', '🦗'], ['beetle', 'Beetle', 'Kumbang', '🪲'], ['spider', 'Spider', 'Laba-laba', '🕷️'], ['honey', 'Honey', 'Madu', '🍯']]],
  ['fruits-2', 'Buah Kebun', 'Garden Fruits', '🍓', [['strawberry', 'Strawberry', 'Stroberi', '🍓'], ['blueberry', 'Blueberry', 'Bluberi', '🫐'], ['grape', 'Grape', 'Anggur', '🍇'], ['apple', 'Apple', 'Apel', '🍎'], ['pear', 'Pear', 'Pir', '🍐'], ['peach', 'Peach', 'Persik', '🍑'], ['plum', 'Plum', 'Plum', '🟣'], ['cherry', 'Cherry', 'Ceri', '🍒']]],
  ['veggies-2', 'Sayur Segar', 'Fresh Veggies', '🥬', [['lettuce', 'Lettuce', 'Selada', '🥬'], ['bell-pepper', 'Pepper', 'Paprika', '🫑'], ['eggplant', 'Eggplant', 'Terong', '🍆'], ['garlic', 'Garlic', 'Bawang Putih', '🧄'], ['onion', 'Onion', 'Bawang Merah', '🧅'], ['sweet-potato', 'Sweet Potato', 'Ubi', '🍠'], ['avocado', 'Avocado', 'Alpukat', '🥑'], ['olive', 'Olive', 'Zaitun', '🫒']]],
  ['drinks-2', 'Minuman Hangat', 'Warm Drinks', '☕', [['milk', 'Warm Milk', 'Susu Hangat', '🥛'], ['cocoa', 'Cocoa', 'Cokelat', '☕'], ['tea', 'Tea', 'Teh', '🍵'], ['soup', 'Soup', 'Sup Hangat', '🍲'], ['honey', 'Honey Tea', 'Teh Madu', '🍯'], ['cup', 'Mug', 'Cangkir', '☕'], ['kettle', 'Kettle', 'Teko', '🫖'], ['spoon', 'Spoon', 'Sendok', '🥄']]],
  ['desserts-2', 'Pencuci Mulut', 'Desserts', '🍮', [['cake', 'Cake', 'Kue', '🍰'], ['pudding', 'Pudding', 'Puding', '🍮'], ['ice-cream', 'Ice Cream', 'Es Krim', '🍨'], ['donut', 'Donut', 'Donat', '🍩'], ['cookie', 'Cookie', 'Biskuit', '🍪'], ['pie', 'Pie', 'Pai', '🥧'], ['candy', 'Candy', 'Permen', '🍬'], ['chocolate', 'Chocolate', 'Cokelat', '🍫']]],
  ['lunch-box', 'Bekal Sekolah', 'Lunch Box', '🍱', [['bento', 'Lunch Box', 'Kotak Bekal', '🍱'], ['sandwich', 'Sandwich', 'Roti Lapis', '🥪'], ['apple', 'Apple', 'Apel', '🍎'], ['banana', 'Banana', 'Pisang', '🍌'], ['juice', 'Juice Box', 'Kotak Jus', '🧃'], ['water', 'Water Bottle', 'Botol Air', '💧'], ['napkin', 'Napkin', 'Serbet', '🧻'], ['fork', 'Fork', 'Garpu', '🍴']]],
  ['table-set', 'Meja Makan', 'Dining Table', '🍽️', [['table', 'Table', 'Meja', '🪑'], ['plate', 'Plate', 'Piring', '🍽️'], ['bowl', 'Bowl', 'Mangkuk', '🥣'], ['spoon', 'Spoon', 'Sendok', '🥄'], ['fork', 'Fork', 'Garpu', '🍴'], ['glass', 'Glass', 'Gelas', '🥛'], ['napkin', 'Napkin', 'Tisu', '🧻'], ['chair', 'Chair', 'Kursi', '🪑']]],
  ['clothes-2', 'Lemari Baju', 'Wardrobe', '👗', [['shirt', 'Shirt', 'Kemeja', '👔'], ['tshirt', 'T-Shirt', 'Kaus', '👕'], ['dress', 'Dress', 'Gaun', '👗'], ['skirt', 'Skirt', 'Rok', '👗'], ['jeans', 'Jeans', 'Celana Jeans', '👖'], ['shorts', 'Shorts', 'Celana Pendek', '🩳'], ['socks', 'Socks', 'Kaos Kaki', '🧦'], ['hanger', 'Hanger', 'Gantungan', '🧥']]],
  ['shoes-2', 'Sepatu & Kaki', 'Shoes', '👞', [['shoe', 'Shoe', 'Sepatu', '👞'], ['sneaker', 'Sneaker', 'Sepatu Kets', '👟'], ['boot', 'Boot', 'Sepatu Bot', '🥾'], ['sandal', 'Sandal', 'Sandal', '🩴'], ['slipper', 'Slipper', 'Sandal Rumah', '🥿'], ['sock', 'Sock', 'Kaos Kaki', '🧦'], ['lace', 'Shoelace', 'Tali Sepatu', '➰'], ['foot', 'Foot', 'Kaki', '🦶']]],
  ['hair-care', 'Rambut Rapi', 'Hair Care', '💇', [['hair', 'Hair', 'Rambut', '💇'], ['comb', 'Comb', 'Sisir', '🪮'], ['bow', 'Ribbon', 'Pita', '🎀'], ['crown', 'Crown', 'Mahkota', '👑'], ['hat', 'Hat', 'Topi', '👒'], ['shampoo', 'Shampoo', 'Sampo', '🧴'], ['mirror', 'Mirror', 'Cermin', '🪞'], ['scissors', 'Trim', 'Potong Rambut', '✂️']]],
  ['sleep-2', 'Tidur Nyenyak', 'Good Sleep', '🛌', [['bed', 'Bed', 'Tempat Tidur', '🛏️'], ['pillow', 'Pillow', 'Bantal', '🛋️'], ['blanket', 'Blanket', 'Selimut', '🧣'], ['pajamas', 'Pajamas', 'Piyama', '👕'], ['teddy', 'Teddy', 'Boneka', '🧸'], ['moon', 'Moon', 'Bulan', '🌙'], ['star', 'Star', 'Bintang', '⭐'], ['dream', 'Dream', 'Mimpi', '💭']]],
  ['playroom', 'Ruang Bermain', 'Playroom', '🎮', [['toy', 'Toy', 'Mainan', '🧸'], ['ball', 'Ball', 'Bola', '⚽'], ['blocks', 'Blocks', 'Balok', '🧱'], ['puzzle', 'Puzzle', 'Puzzle', '🧩'], ['drum', 'Drum', 'Drum', '🥁'], ['car', 'Toy Car', 'Mobilan', '🚗'], ['doll', 'Doll', 'Boneka', '🪆'], ['mat', 'Play Mat', 'Matras', '🟩']]],
  ['park-fun', 'Jalan-Jalan ke Taman', 'Park Fun', '🏞️', [['park', 'Park', 'Taman', '🏞️'], ['slide', 'Slide', 'Perosotan', '🛝'], ['kite', 'Kite', 'Layangan', '🪁'], ['bike', 'Bike', 'Sepeda', '🚲'], ['dog', 'Dog', 'Anjing', '🐶'], ['tree', 'Tree', 'Pohon', '🌳'], ['flower', 'Flower', 'Bunga', '🌸'], ['ice-cream', 'Ice Cream', 'Es Krim', '🍦']]],
  ['zoo-2', 'Safari Seru', 'Safari', '🦒', [['jeep', 'Jeep', 'Mobil Safari', '🚙'], ['lion', 'Lion', 'Singa', '🦁'], ['elephant', 'Elephant', 'Gajah', '🐘'], ['giraffe', 'Giraffe', 'Jerapah', '🦒'], ['zebra', 'Zebra', 'Zebra', '🦓'], ['monkey', 'Monkey', 'Monyet', '🐒'], ['camera', 'Camera', 'Kamera', '📷'], ['binoculars', 'Binoculars', 'Teropong', '🔭']]],
  ['train-station', 'Stasiun Kereta', 'Train Station', '🚉', [['train', 'Train', 'Kereta', '🚆'], ['locomotive', 'Engine', 'Lokomotif', '🚂'], ['station', 'Station', 'Stasiun', '🚉'], ['ticket', 'Ticket', 'Tiket', '🎫'], ['luggage', 'Luggage', 'Koper', '🧳'], ['clock', 'Clock', 'Jam', '⏰'], ['bell', 'Bell', 'Lonceng', '🔔'], ['seat', 'Seat', 'Kursi', '💺']]],
  ['airport', 'Bandara', 'Airport', '🛫', [['airplane', 'Airplane', 'Pesawat', '✈️'], ['takeoff', 'Take Off', 'Lepas Landas', '🛫'], ['landing', 'Landing', 'Mendarat', '🛬'], ['pilot', 'Pilot', 'Pilot', '👩‍✈️'], ['luggage', 'Bag', 'Koper', '🧳'], ['ticket', 'Ticket', 'Tiket', '🎫'], ['cloud', 'Cloud', 'Awan', '☁️'], ['world', 'World', 'Dunia', '🌍']]],
  ['harbor', 'Pelabuhan', 'Harbor', '⚓', [['ship', 'Ship', 'Kapal', '🚢'], ['boat', 'Boat', 'Perahu', '⛵'], ['anchor', 'Anchor', 'Jangkar', '⚓'], ['sea', 'Sea', 'Laut', '🌊'], ['lighthouse', 'Lighthouse', 'Mercusuar', '🗼'], ['seagull', 'Bird', 'Burung Laut', '🕊️'], ['fish', 'Fish', 'Ikan', '🐟'], ['crab', 'Crab', 'Kepiting', '🦀']]],
  ['fire-station', 'Pemadam Kebakaran', 'Fire Station', '🚒', [['fire-truck', 'Fire Truck', 'Truk Pemadam', '🚒'], ['firefighter', 'Firefighter', 'Pemadam', '👩‍🚒'], ['fire', 'Fire', 'Api', '🔥'], ['water', 'Water', 'Air', '💧'], ['hose', 'Hose', 'Selang', '🚿'], ['ladder', 'Ladder', 'Tangga', '🪜'], ['bell', 'Alarm', 'Alarm', '🚨'], ['helmet', 'Helmet', 'Helm', '🪖']]],
  ['police-station', 'Kantor Polisi', 'Police', '🚓', [['police-car', 'Police Car', 'Mobil Polisi', '🚓'], ['officer', 'Police', 'Polisi', '👮'], ['siren', 'Siren', 'Sirine', '🚨'], ['badge', 'Badge', 'Lencana', '🛡️'], ['whistle', 'Whistle', 'Peluit', '📣'], ['radio', 'Radio', 'Radio', '📻'], ['stop', 'Stop', 'Berhenti', '🛑'], ['safe', 'Safe', 'Aman', '✅']]],
  ['hospital-2', 'Klinik Dokter', 'Doctor Clinic', '🏥', [['hospital', 'Hospital', 'Rumah Sakit', '🏥'], ['doctor', 'Doctor', 'Dokter', '👩‍⚕️'], ['ambulance', 'Ambulance', 'Ambulans', '🚑'], ['stethoscope', 'Stethoscope', 'Stetoskop', '🩺'], ['bandage', 'Bandage', 'Plester', '🩹'], ['thermometer', 'Thermometer', 'Termometer', '🌡️'], ['medicine', 'Medicine', 'Obat', '💊'], ['heart', 'Heart', 'Sehat', '❤️']]],
  ['post-office', 'Kantor Pos', 'Post Office', '📮', [['mailbox', 'Mailbox', 'Kotak Pos', '📮'], ['letter', 'Letter', 'Surat', '✉️'], ['package', 'Package', 'Paket', '📦'], ['stamp', 'Stamp', 'Perangko', '🏷️'], ['truck', 'Delivery', 'Kurir', '🚚'], ['pen', 'Pen', 'Pulpen', '🖊️'], ['card', 'Postcard', 'Kartu Pos', '💌'], ['bell', 'Bell', 'Bel', '🔔']]],
  ['library', 'Perpustakaan', 'Library', '📚', [['books', 'Books', 'Buku-buku', '📚'], ['book', 'Book', 'Buku', '📖'], ['read', 'Read', 'Membaca', '👀'], ['quiet', 'Quiet', 'Tenang', '🤫'], ['chair', 'Chair', 'Kursi', '🪑'], ['lamp', 'Lamp', 'Lampu', '💡'], ['glasses', 'Glasses', 'Kacamata', '👓'], ['bookmark', 'Bookmark', 'Pembatas Buku', '🔖']]],
  ['museum', 'Museum', 'Museum', '🏛️', [['museum', 'Museum', 'Museum', '🏛️'], ['dino', 'Dinosaur', 'Dinosaurus', '🦖'], ['art', 'Painting', 'Lukisan', '🖼️'], ['statue', 'Statue', 'Patung', '🗿'], ['crown', 'Crown', 'Mahkota', '👑'], ['coin', 'Old Coin', 'Koin Kuno', '🪙'], ['camera', 'Photo', 'Foto', '📷'], ['ticket', 'Ticket', 'Tiket', '🎫']]],
  ['music-2', 'Lagu Anak', 'Kids Music', '🎶', [['sing', 'Sing', 'Menyanyi', '🎤'], ['music', 'Music', 'Musik', '🎵'], ['notes', 'Notes', 'Nada', '🎶'], ['drum', 'Drum', 'Drum', '🥁'], ['piano', 'Piano', 'Piano', '🎹'], ['guitar', 'Guitar', 'Gitar', '🎸'], ['bell', 'Bell', 'Lonceng', '🔔'], ['dance', 'Dance', 'Menari', '💃']]],
  ['colors-nature', 'Warna Alam', 'Nature Colors', '🌈', [['red', 'Red Rose', 'Mawar Merah', '🌹'], ['yellow', 'Yellow Sun', 'Matahari Kuning', '☀️'], ['blue', 'Blue Sky', 'Langit Biru', '🌊'], ['green', 'Green Leaf', 'Daun Hijau', '🍃'], ['orange', 'Orange', 'Jeruk Oranye', '🍊'], ['purple', 'Purple Grape', 'Anggur Ungu', '🍇'], ['white', 'White Cloud', 'Awan Putih', '☁️'], ['rainbow', 'Rainbow', 'Pelangi', '🌈']]],
  ['counting-animals', 'Hitung Hewan', 'Count Animals', '🐾', [['one-cat', 'One Cat', 'Satu Kucing', '🐱'], ['two-dogs', 'Two Dogs', 'Dua Anjing', '🐶'], ['three-birds', 'Three Birds', 'Tiga Burung', '🐦'], ['four-fish', 'Four Fish', 'Empat Ikan', '🐟'], ['five-ducks', 'Five Ducks', 'Lima Bebek', '🦆'], ['six-frogs', 'Six Frogs', 'Enam Katak', '🐸'], ['seven-bees', 'Seven Bees', 'Tujuh Lebah', '🐝'], ['eight-stars', 'Eight Stars', 'Delapan Bintang', '⭐']]],
  ['big-small', 'Besar & Kecil', 'Big & Small', '🐘', [['big-elephant', 'Big', 'Besar', '🐘'], ['small-ant', 'Small', 'Kecil', '🐜'], ['tall-giraffe', 'Tall', 'Tinggi', '🦒'], ['short-mouse', 'Short', 'Pendek', '🐭'], ['long-train', 'Long', 'Panjang', '🚆'], ['heavy-rock', 'Heavy', 'Berat', '🪨'], ['light-feather', 'Light', 'Ringan', '🪶'], ['round-ball', 'Round', 'Bulat', '⚽']]],
  ['hot-cold', 'Panas & Dingin', 'Hot & Cold', '🌡️', [['hot-sun', 'Hot', 'Panas', '☀️'], ['cold-ice', 'Cold', 'Dingin', '🧊'], ['fire', 'Fire', 'Api', '🔥'], ['snow', 'Snow', 'Salju', '❄️'], ['soup', 'Warm Soup', 'Sup Hangat', '🍲'], ['ice-cream', 'Ice Cream', 'Es Krim', '🍦'], ['sweat', 'Sweat', 'Keringat', '🥵'], ['shiver', 'Freezing', 'Kedinginan', '🥶']]],
  ['day-night', 'Siang & Malam', 'Day & Night', '🌗', [['morning', 'Morning', 'Pagi', '🌅'], ['day', 'Day', 'Siang', '☀️'], ['sunset', 'Sunset', 'Senja', '🌇'], ['night', 'Night', 'Malam', '🌃'], ['sun', 'Sun', 'Matahari', '☀️'], ['moon', 'Moon', 'Bulan', '🌙'], ['awake', 'Awake', 'Bangun', '👀'], ['asleep', 'Asleep', 'Tidur', '😴']]],
  ['sensory-touch', 'Sentuhan', 'Touch', '✋', [['soft', 'Soft', 'Lembut', '🧸'], ['hard', 'Hard', 'Keras', '🪨'], ['wet', 'Wet', 'Basah', '💧'], ['dry', 'Dry', 'Kering', '☀️'], ['smooth', 'Smooth', 'Halus', '🧼'], ['sticky', 'Sticky', 'Lengket', '🍯'], ['warm', 'Warm', 'Hangat', '☕'], ['cool', 'Cool', 'Sejuk', '🍃']]],
  ['sensory-sound', 'Suara Sekitar', 'Sounds', '🔊', [['loud', 'Loud', 'Keras', '📢'], ['quiet', 'Quiet', 'Pelan', '🤫'], ['bell', 'Ring', 'Dering', '🔔'], ['clap', 'Clap', 'Tepuk', '👏'], ['music', 'Music', 'Musik', '🎵'], ['laugh', 'Laugh', 'Tawa', '😄'], ['cry', 'Cry', 'Tangis', '😢'], ['sing', 'Sing', 'Nyanyi', '🎤']]],
  ['home-appliances', 'Alat Rumah', 'Appliances', '🔌', [['tv', 'TV', 'TV', '📺'], ['fridge', 'Fridge', 'Kulkas', '🧊'], ['washer', 'Washer', 'Mesin Cuci', '🫧'], ['vacuum', 'Vacuum', 'Penyedot Debu', '🧹'], ['fan', 'Fan', 'Kipas', '💨'], ['clock', 'Clock', 'Jam', '⏰'], ['phone', 'Phone', 'Telepon', '☎️'], ['iron', 'Iron', 'Setrika', '👕']]],
  ['gifts-2', 'Perayaan', 'Celebrations', '🎊', [['birthday', 'Birthday', 'Ulang Tahun', '🎂'], ['gift', 'Gift', 'Kado', '🎁'], ['balloon', 'Balloon', 'Balon', '🎈'], ['cake', 'Cake', 'Kue', '🍰'], ['candle', 'Candle', 'Lilin', '🕯️'], ['confetti', 'Confetti', 'Konfeti', '🎊'], ['party', 'Party', 'Pesta', '🥳'], ['smile', 'Happy', 'Bahagia', '😄']]],
  ['friends', 'Teman & Main', 'Friends', '👧', [['boy', 'Boy', 'Anak Laki-laki', '👦'], ['girl', 'Girl', 'Anak Perempuan', '👧'], ['friend', 'Friend', 'Teman', '🫂'], ['play', 'Play', 'Bermain', '🧸'], ['share', 'Share', 'Berbagi', '🤝'], ['laugh', 'Laugh', 'Tertawa', '😄'], ['high-five', 'High Five', 'Tos', '🙌'], ['wave', 'Wave', 'Melambai', '👋']]],
  ['school-bag', 'Isi Tas Sekolah', 'In My Bag', '🎒', [['bag', 'Bag', 'Tas', '🎒'], ['book', 'Book', 'Buku', '📖'], ['pencil', 'Pencil', 'Pensil', '✏️'], ['crayon', 'Crayon', 'Krayon', '🖍️'], ['ruler', 'Ruler', 'Penggaris', '📏'], ['scissors', 'Scissors', 'Gunting', '✂️'], ['bottle', 'Bottle', 'Botol', '💧'], ['lunch', 'Lunch', 'Bekal', '🍱']]],
  ['art-colors', 'Melukis', 'Painting', '🎨', [['palette', 'Palette', 'Palet', '🎨'], ['brush', 'Brush', 'Kuas', '🖌️'], ['red', 'Red', 'Merah', '🔴'], ['blue', 'Blue', 'Biru', '🔵'], ['yellow', 'Yellow', 'Kuning', '🟡'], ['green', 'Green', 'Hijau', '🟢'], ['paper', 'Paper', 'Kertas', '📄'], ['star', 'Sticker', 'Stiker', '⭐']]],
  ['construction', 'Alat Bangunan', 'Building', '🏗️', [['crane', 'Crane', 'Derek', '🏗️'], ['brick', 'Brick', 'Batu Bata', '🧱'], ['hammer', 'Hammer', 'Palu', '🔨'], ['wrench', 'Wrench', 'Kunci', '🔧'], ['saw', 'Saw', 'Gergaji', '🪚'], ['helmet', 'Hard Hat', 'Helm Proyek', '🪖'], ['truck', 'Dump Truck', 'Truk', '🚚'], ['house', 'House', 'Rumah', '🏠']]],
  ['weather-clothes', 'Baju & Cuaca', 'Weather Gear', '☂️', [['umbrella', 'Umbrella', 'Payung', '☂️'], ['raincoat', 'Coat', 'Jas Hujan', '🧥'], ['boots', 'Rain Boots', 'Sepatu Bot', '🥾'], ['sunglasses', 'Sunglasses', 'Kacamata', '🕶️'], ['sunhat', 'Sun Hat', 'Topi', '👒'], ['scarf', 'Scarf', 'Syal', '🧣'], ['gloves', 'Gloves', 'Sarung Tangan', '🧤'], ['cap', 'Cap', 'Topi', '🧢']]],
  ['ocean-2', 'Hewan Laut 2', 'Sea Life 2', '🐙', [['whale', 'Whale', 'Paus', '🐳'], ['dolphin', 'Dolphin', 'Lumba-lumba', '🐬'], ['shark', 'Shark', 'Hiu', '🦈'], ['octopus', 'Octopus', 'Gurita', '🐙'], ['squid', 'Squid', 'Cumi-cumi', '🦑'], ['lobster', 'Lobster', 'Lobster', '🦞'], ['crab', 'Crab', 'Kepiting', '🦀'], ['turtle', 'Sea Turtle', 'Penyu', '🐢']]],
  ['fruits-3', 'Buah Potong', 'Cut Fruits', '🍉', [['watermelon', 'Watermelon', 'Semangka', '🍉'], ['pineapple', 'Pineapple', 'Nanas', '🍍'], ['mango', 'Mango', 'Mangga', '🥭'], ['kiwi', 'Kiwi', 'Kiwi', '🥝'], ['orange', 'Orange', 'Jeruk', '🍊'], ['lemon', 'Lemon', 'Lemon', '🍋'], ['melon', 'Melon', 'Melon', '🍈'], ['banana', 'Banana', 'Pisang', '🍌']]],
  ['body-2', 'Tubuh Sehat', 'Healthy Body', '💪', [['head', 'Head', 'Kepala', '🧒'], ['eyes', 'Eyes', 'Mata', '👀'], ['nose', 'Nose', 'Hidung', '👃'], ['mouth', 'Mouth', 'Mulut', '👄'], ['ears', 'Ears', 'Telinga', '👂'], ['hands', 'Hands', 'Tangan', '🙌'], ['feet', 'Feet', 'Kaki', '🦶'], ['heart', 'Heart', 'Jantung', '❤️']]],
  ['greetings-2', 'Sapaan Sopan', 'Polite Words', '😊', [['hello', 'Hello', 'Halo', '👋'], ['good-morning', 'Good Morning', 'Selamat Pagi', '🌅'], ['good-night', 'Good Night', 'Selamat Malam', '🌙'], ['please', 'Please', 'Tolong', '🫶'], ['thank-you', 'Thank You', 'Terima Kasih', '🙏'], ['sorry', 'Sorry', 'Maaf', '🥺'], ['excuse-me', 'Excuse Me', 'Permisi', '🙋'], ['goodbye', 'Goodbye', 'Sampai Jumpa', '👋']]],
  ['play-actions', 'Ayo Bermain', 'Lets Play', '🎈', [['play', 'Play', 'Main', '🧸'], ['jump', 'Jump', 'Lompat', '🤸'], ['run', 'Run', 'Lari', '🏃'], ['catch', 'Catch', 'Tangkap', '⚽'], ['throw', 'Throw', 'Lempar', '🏀'], ['climb', 'Climb', 'Panjat', '🧗'], ['swing', 'Swing', 'Ayunan', '🛝'], ['cheer', 'Cheer', 'Sorak', '🎉']]],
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
