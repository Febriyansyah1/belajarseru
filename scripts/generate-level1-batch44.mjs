import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');

const svg = (emoji) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='90'>${emoji}</text></svg>`;

const THEMES = [
  ['baby-animals-2', 'Anak Hewan 2', 'Baby Animals 2', '🐣', [['chick', 'Chick', 'Anak Ayam', '🐣'], ['duckling', 'Duckling', 'Anak Bebek', '🐤'], ['kitten', 'Kitten', 'Anak Kucing', '🐱'], ['puppy', 'Puppy', 'Anak Anjing', '🐶'], ['calf', 'Calf', 'Anak Sapi', '🐮'], ['piglet', 'Piglet', 'Anak Babi', '🐷'], ['lamb', 'Lamb', 'Anak Domba', '🐑'], ['bunny', 'Bunny', 'Anak Kelinci', '🐰']]],
  ['wild-birds', 'Burung Liar', 'Wild Birds', '🦅', [['eagle', 'Eagle', 'Elang', '🦅'], ['owl', 'Owl', 'Burung Hantu', '🦉'], ['parrot', 'Parrot', 'Beo', '🦜'], ['flamingo', 'Flamingo', 'Flamingo', '🦩'], ['peacock', 'Peacock', 'Merak', '🦚'], ['swan', 'Swan', 'Angsa', '🦢'], ['penguin', 'Penguin', 'Penguin', '🐧'], ['dove', 'Dove', 'Merpati', '🕊️']]],
  ['reptiles', 'Reptil & Amfibi', 'Reptiles', '🦎', [['turtle', 'Turtle', 'Kura-kura', '🐢'], ['frog', 'Frog', 'Katak', '🐸'], ['lizard', 'Lizard', 'Kadal', '🦎'], ['snake', 'Snake', 'Ular', '🐍'], ['crocodile', 'Crocodile', 'Buaya', '🐊'], ['dino', 'Dino', 'Dino', '🦕'], ['trex', 'T-Rex', 'T-Rex', '🦖'], ['egg', 'Egg', 'Telur', '🥚']]],
  ['sea-creatures-3', 'Makhluk Laut 3', 'Sea Creatures 3', '🦀', [['crab', 'Crab', 'Kepiting', '🦀'], ['lobster', 'Lobster', 'Lobster', '🦞'], ['shrimp', 'Shrimp', 'Udang', '🦐'], ['squid', 'Squid', 'Cumi', '🦑'], ['octopus', 'Octopus', 'Gurita', '🐙'], ['jellyfish', 'Jellyfish', 'Ubur-ubur', '🪼'], ['coral', 'Coral', 'Karang', '🪸'], ['shell', 'Shell', 'Kerang', '🐚']]],
  ['forest-plants', 'Tanaman Hutan', 'Forest Plants', '🌿', [['tree', 'Tree', 'Pohon', '🌳'], ['pine', 'Pine', 'Pinus', '🌲'], ['palm', 'Palm', 'Palem', '🌴'], ['leaf', 'Leaf', 'Daun', '🍃'], ['herb', 'Herb', 'Daun Hijau', '🌿'], ['clover', 'Clover', 'Semanggi', '🍀'], ['mushroom', 'Mushroom', 'Jamur', '🍄'], ['log', 'Wood', 'Kayu', '🪵']]],
  ['sweet-fruits', 'Buah Manis', 'Sweet Fruits', '🍇', [['grape', 'Grape', 'Anggur', '🍇'], ['melon', 'Melon', 'Melon', '🍈'], ['watermelon', 'Watermelon', 'Semangka', '🍉'], ['orange', 'Orange', 'Jeruk', '🍊'], ['banana', 'Banana', 'Pisang', '🍌'], ['pineapple', 'Pineapple', 'Nanas', '🍍'], ['mango', 'Mango', 'Mangga', '🥭'], ['apple', 'Apple', 'Apel', '🍎']]],
  ['sour-fruits', 'Buah Segar 2', 'Fresh Fruits 2', '🍋', [['lemon', 'Lemon', 'Lemon', '🍋'], ['kiwi', 'Kiwi', 'Kiwi', '🥝'], ['strawberry', 'Strawberry', 'Stroberi', '🍓'], ['blueberry', 'Blueberry', 'Bluberi', '🫐'], ['cherry', 'Cherry', 'Ceri', '🍒'], ['peach', 'Peach', 'Persik', '🍑'], ['pear', 'Pear', 'Pir', '🍐'], ['coconut', 'Coconut', 'Kelapa', '🥥']]],
  ['root-veggies', 'Umbi & Sayur', 'Root Veggies', '🥕', [['carrot', 'Carrot', 'Wortel', '🥕'], ['potato', 'Potato', 'Kentang', '🥔'], ['sweet-potato', 'Sweet Potato', 'Ubi', '🍠'], ['onion', 'Onion', 'Bawang', '🧅'], ['garlic', 'Garlic', 'Bawang Putih', '🧄'], ['corn', 'Corn', 'Jagung', '🌽'], ['broccoli', 'Broccoli', 'Brokoli', '🥦'], ['cucumber', 'Cucumber', 'Timun', '🥒']]],
  ['bread-pastry', 'Roti & Kue', 'Bread & Pastry', '🥐', [['bread', 'Bread', 'Roti', '🍞'], ['croissant', 'Croissant', 'Kroisan', '🥐'], ['baguette', 'Baguette', 'Roti Panjang', '🥖'], ['pretzel', 'Pretzel', 'Pretzel', '🥨'], ['bagel', 'Bagel', 'Bagel', '🥯'], ['pancake', 'Pancake', 'Panekuk', '🥞'], ['waffle', 'Waffle', 'Wafel', '🧇'], ['cake', 'Cake', 'Kue', '🍰']]],
  ['sweet-snacks', 'Camilan Manis', 'Sweet Snacks', '🍩', [['donut', 'Donut', 'Donat', '🍩'], ['cookie', 'Cookie', 'Biskuit', '🍪'], ['cupcake', 'Cupcake', 'Kue Mangkuk', '🧁'], ['pie', 'Pie', 'Pai', '🥧'], ['chocolate', 'Chocolate', 'Cokelat', '🍫'], ['candy', 'Candy', 'Permen', '🍬'], ['lollipop', 'Lollipop', 'Lolipop', '🍭'], ['pudding', 'Pudding', 'Puding', '🍮']]],
  ['cold-treats', 'Es & Dingin', 'Cold Treats', '🍦', [['ice-cream', 'Ice Cream', 'Es Krim', '🍦'], ['shaved-ice', 'Shaved Ice', 'Es Serut', '🍧'], ['sundae', 'Sundae', 'Es Mangkuk', '🍨'], ['ice', 'Ice Cube', 'Es Batu', '🧊'], ['milkshake', 'Milkshake', 'Susu Kocok', '🥤'], ['juice', 'Juice', 'Jus', '🧃'], ['snow', 'Snow', 'Salju', '❄️'], ['snowman', 'Snowman', 'Manusia Salju', '⛄']]],
  ['breakfast-2', 'Sarapan Sehat', 'Healthy Breakfast', '🥚', [['egg', 'Egg', 'Telur', '🥚'], ['omelet', 'Omelet', 'Telur Dadar', '🍳'], ['cheese', 'Cheese', 'Keju', '🧀'], ['butter', 'Butter', 'Mentega', '🧈'], ['milk', 'Milk', 'Susu', '🥛'], ['honey', 'Honey', 'Madu', '🍯'], ['banana', 'Banana', 'Pisang', '🍌'], ['apple', 'Apple', 'Apel', '🍎']]],
  ['lunch-dinner', 'Makan Siang', 'Lunch Time', '🍱', [['rice', 'Rice', 'Nasi', '🍚'], ['curry', 'Curry', 'Kari', '🍛'], ['noodle', 'Noodle', 'Mi', '🍜'], ['pasta', 'Pasta', 'Pasta', '🍝'], ['soup', 'Soup', 'Sup', '🍲'], ['salad', 'Salad', 'Salad', '🥗'], ['sandwich', 'Sandwich', 'Roti Lapis', '🥪'], ['bento', 'Bento', 'Bekal', '🍱']]],
  ['drinks-3', 'Aneka Minuman', 'More Drinks', '🥛', [['water', 'Water', 'Air', '💧'], ['milk', 'Milk', 'Susu', '🥛'], ['baby-bottle', 'Bottle', 'Botol', '🍼'], ['tea', 'Tea', 'Teh', '🍵'], ['cocoa', 'Cocoa', 'Cokelat', '☕'], ['juice', 'Juice', 'Jus', '🧃'], ['boba', 'Boba', 'Boba', '🧋'], ['cup', 'Cup', 'Gelas', '🥤']]],
  ['kitchen-2', 'Alat Dapur 2', 'Kitchen 2', '🥄', [['spoon', 'Spoon', 'Sendok', '🥄'], ['fork', 'Fork', 'Garpu', '🍴'], ['plate', 'Plate', 'Piring', '🍽️'], ['bowl', 'Bowl', 'Mangkuk', '🥣'], ['knife', 'Knife', 'Pisau', '🔪'], ['kettle', 'Kettle', 'Teko', '🫖'], ['jar', 'Jar', 'Toples', '🫙'], ['salt', 'Salt', 'Garam', '🧂']]],
  ['living-2', 'Benda Ruang Tamu 2', 'Living Room 2', '🛋️', [['sofa', 'Sofa', 'Sofa', '🛋️'], ['chair', 'Chair', 'Kursi', '🪑'], ['tv', 'TV', 'TV', '📺'], ['lamp', 'Lamp', 'Lampu', '💡'], ['clock', 'Clock', 'Jam', '⏰'], ['picture', 'Picture', 'Foto', '🖼️'], ['plant', 'Plant', 'Tanaman', '🪴'], ['rug', 'Mat', 'Karpet', '🟩']]],
  ['bed-2', 'Benda Kamar Tidur 2', 'Bedroom 2', '🛏️', [['bed', 'Bed', 'Kasur', '🛏️'], ['teddy', 'Teddy', 'Boneka', '🧸'], ['lamp', 'Night Lamp', 'Lampu Tidur', '💡'], ['alarm', 'Alarm', 'Jam Weker', '⏰'], ['book', 'Story Book', 'Buku Cerita', '📖'], ['moon', 'Moon', 'Bulan', '🌙'], ['star', 'Star', 'Bintang', '⭐'], ['sleep', 'Sleep', 'Tidur', '😴']]],
  ['bath-2', 'Kamar Mandi 2', 'Bathroom 2', '🛁', [['bath', 'Bathtub', 'Bak Mandi', '🛁'], ['shower', 'Shower', 'Pancuran', '🚿'], ['soap', 'Soap', 'Sabun', '🧼'], ['sponge', 'Sponge', 'Spons', '🧽'], ['toothbrush', 'Toothbrush', 'Sikat Gigi', '🪥'], ['mirror', 'Mirror', 'Cermin', '🪞'], ['bubbles', 'Bubbles', 'Busa', '🫧'], ['duck', 'Duck', 'Bebek', '🦆']]],
  ['clothes-3', 'Pakaian Anak', 'Kids Clothes', '👕', [['tshirt', 'T-Shirt', 'Kaus', '👕'], ['shirt', 'Shirt', 'Kemeja', '👔'], ['pants', 'Pants', 'Celana', '👖'], ['shorts', 'Shorts', 'Celana Pendek', '🩳'], ['dress', 'Dress', 'Gaun', '👗'], ['coat', 'Coat', 'Jaket', '🧥'], ['socks', 'Socks', 'Kaos Kaki', '🧦'], ['shoes', 'Shoes', 'Sepatu', '👟']]],
  ['accessories-2', 'Aksesoris 2', 'Accessories 2', '👒', [['cap', 'Cap', 'Topi', '🧢'], ['hat', 'Hat', 'Topi Pantai', '👒'], ['glasses', 'Glasses', 'Kacamata', '👓'], ['sunglasses', 'Sunglasses', 'Kacamata Hitam', '🕶️'], ['watch', 'Watch', 'Jam Tangan', '⌚'], ['ring', 'Ring', 'Cincin', '💍'], ['crown', 'Crown', 'Mahkota', '👑'], ['bow', 'Bow', 'Pita', '🎀']]],
  ['vehicles-3', 'Kendaraan Kota', 'City Vehicles', '🚕', [['car', 'Car', 'Mobil', '🚗'], ['taxi', 'Taxi', 'Taksi', '🚕'], ['bus', 'Bus', 'Bus', '🚌'], ['van', 'Van', 'Van', '🚐'], ['truck', 'Truck', 'Truk', '🚚'], ['bike', 'Bike', 'Sepeda', '🚲'], ['scooter', 'Scooter', 'Skuter', '🛵'], ['motorcycle', 'Motorbike', 'Motor', '🏍️']]],
  ['vehicles-4', 'Kereta & Rel', 'Trains', '🚆', [['train', 'Train', 'Kereta', '🚆'], ['steam', 'Steam Train', 'Kereta Uap', '🚂'], ['metro', 'Metro', 'Kereta Bawah Tanah', '🚇'], ['tram', 'Tram', 'Trem', '🚊'], ['station', 'Station', 'Stasiun', '🚉'], ['ticket', 'Ticket', 'Tiket', '🎫'], ['bell', 'Bell', 'Bel', '🔔'], ['clock', 'Clock', 'Jam', '⏰']]],
  ['vehicles-5', 'Pesawat & Laut', 'Air & Water', '✈️', [['airplane', 'Airplane', 'Pesawat', '✈️'], ['helicopter', 'Helicopter', 'Helikopter', '🚁'], ['rocket', 'Rocket', 'Roket', '🚀'], ['boat', 'Boat', 'Perahu', '⛵'], ['ship', 'Ship', 'Kapal', '🚢'], ['speedboat', 'Speedboat', 'Perahu Cepat', '🚤'], ['canoe', 'Canoe', 'Kano', '🛶'], ['anchor', 'Anchor', 'Jangkar', '⚓']]],
  ['school-2', 'Alat Sekolah 2', 'School 2', '✏️', [['bag', 'Bag', 'Tas', '🎒'], ['book', 'Book', 'Buku', '📖'], ['notebook', 'Notebook', 'Buku Tulis', '📓'], ['pencil', 'Pencil', 'Pensil', '✏️'], ['pen', 'Pen', 'Pulpen', '🖊️'], ['crayon', 'Crayon', 'Krayon', '🖍️'], ['ruler', 'Ruler', 'Penggaris', '📏'], ['scissors', 'Scissors', 'Gunting', '✂️']]],
  ['music-3', 'Musik & Nada', 'Music 3', '🎹', [['piano', 'Piano', 'Piano', '🎹'], ['guitar', 'Guitar', 'Gitar', '🎸'], ['drum', 'Drum', 'Drum', '🥁'], ['trumpet', 'Trumpet', 'Terompet', '🎺'], ['violin', 'Violin', 'Biola', '🎻'], ['sax', 'Saxophone', 'Saksofon', '🎷'], ['mic', 'Microphone', 'Mikrofon', '🎤'], ['note', 'Note', 'Nada', '🎵']]],
  ['sports-2', 'Bola & Permainan', 'Balls & Games', '🏀', [['soccer', 'Soccer', 'Sepak Bola', '⚽'], ['basketball', 'Basketball', 'Basket', '🏀'], ['baseball', 'Baseball', 'Bisbol', '⚾'], ['tennis', 'Tennis', 'Tenis', '🎾'], ['volleyball', 'Volleyball', 'Voli', '🏐'], ['bowling', 'Bowling', 'Boling', '🎳'], ['trophy', 'Trophy', 'Piala', '🏆'], ['medal', 'Medal', 'Medali', '🥇']]],
  ['toys-2', 'Mainan Anak 2', 'Toys 2', '🪀', [['teddy', 'Teddy', 'Boneka', '🧸'], ['kite', 'Kite', 'Layangan', '🪁'], ['yoyo', 'Yo-Yo', 'Yoyo', '🪀'], ['puzzle', 'Puzzle', 'Puzzle', '🧩'], ['robot', 'Robot', 'Robot', '🤖'], ['balloon', 'Balloon', 'Balon', '🎈'], ['drum', 'Drum', 'Drum', '🥁'], ['blocks', 'Blocks', 'Balok', '🧱']]],
  ['party-2', 'Pesta Ceria 2', 'Party 2', '🎈', [['party', 'Party', 'Pesta', '🥳'], ['confetti', 'Confetti', 'Konfeti', '🎉'], ['balloon', 'Balloon', 'Balon', '🎈'], ['cake', 'Cake', 'Kue', '🎂'], ['candle', 'Candle', 'Lilin', '🕯️'], ['gift', 'Gift', 'Kado', '🎁'], ['ribbon', 'Ribbon', 'Pita', '🎀'], ['music', 'Music', 'Musik', '🎶']]],
  ['weather-3', 'Cuaca & Langit 3', 'Weather 3', '🌈', [['sun', 'Sun', 'Matahari', '☀️'], ['cloud', 'Cloud', 'Awan', '☁️'], ['rain', 'Rain', 'Hujan', '🌧️'], ['rainbow', 'Rainbow', 'Pelangi', '🌈'], ['wind', 'Wind', 'Angin', '💨'], ['snow', 'Snow', 'Salju', '❄️'], ['lightning', 'Lightning', 'Kilat', '⚡'], ['umbrella', 'Umbrella', 'Payung', '☂️']]],
  ['space-2', 'Bintang & Planet', 'Stars & Planets', '🪐', [['sun', 'Sun', 'Matahari', '☀️'], ['moon', 'Moon', 'Bulan', '🌙'], ['star', 'Star', 'Bintang', '⭐'], ['earth', 'Earth', 'Bumi', '🌍'], ['saturn', 'Saturn', 'Saturnus', '🪐'], ['rocket', 'Rocket', 'Roket', '🚀'], ['astronaut', 'Astronaut', 'Astronot', '👩‍🚀'], ['comet', 'Comet', 'Komet', '☄️']]],
  ['body-3', 'Anggota Tubuh 3', 'Body Parts 3', '👁️', [['eye', 'Eye', 'Mata', '👁️'], ['ear', 'Ear', 'Telinga', '👂'], ['nose', 'Nose', 'Hidung', '👃'], ['mouth', 'Mouth', 'Mulut', '👄'], ['tongue', 'Tongue', 'Lidah', '👅'], ['tooth', 'Tooth', 'Gigi', '🦷'], ['hand', 'Hand', 'Tangan', '✋'], ['foot', 'Foot', 'Kaki', '🦶']]],
  ['hands-2', 'Gerakan Tangan 2', 'Hand Signs', '👍', [['wave', 'Wave', 'Melambai', '👋'], ['clap', 'Clap', 'Tepuk', '👏'], ['thumb', 'Good', 'Bagus', '👍'], ['ok', 'OK', 'Oke', '👌'], ['peace', 'Peace', 'Damai', '✌️'], ['point', 'Point', 'Tunjuk', '👆'], ['shake', 'Handshake', 'Salaman', '🤝'], ['heart', 'Love', 'Sayang', '🫶']]],
  ['feelings-3', 'Ekspresi Ceria', 'Happy Faces', '😄', [['happy', 'Happy', 'Senang', '😄'], ['laugh', 'Laugh', 'Tertawa', '😂'], ['smile', 'Smile', 'Senyum', '😊'], ['love', 'Love', 'Sayang', '😍'], ['excited', 'Excited', 'Semangat', '🤩'], ['wink', 'Wink', 'Kedip', '😉'], ['cool', 'Cool', 'Keren', '😎'], ['hug', 'Hug', 'Peluk', '🤗']]],
  ['feelings-4', 'Ekspresi Lain', 'Other Faces', '😮', [['sad', 'Sad', 'Sedih', '😢'], ['angry', 'Angry', 'Marah', '😠'], ['sleepy', 'Sleepy', 'Ngantuk', '😪'], ['surprised', 'Surprised', 'Kaget', '😮'], ['scared', 'Scared', 'Takut', '😨'], ['shy', 'Shy', 'Malu', '😳'], ['think', 'Think', 'Berpikir', '🤔'], ['tired', 'Tired', 'Lelah', '😫']]],
  ['actions-4', 'Gerakan Tubuh', 'Body Actions', '🏃', [['run', 'Run', 'Lari', '🏃'], ['walk', 'Walk', 'Jalan', '🚶'], ['jump', 'Jump', 'Lompat', '🤸'], ['swim', 'Swim', 'Renang', '🏊'], ['dance', 'Dance', 'Tari', '💃'], ['climb', 'Climb', 'Panjat', '🧗'], ['sleep', 'Sleep', 'Tidur', '😴'], ['eat', 'Eat', 'Makan', '🍽️']]],
  ['jobs-2', 'Profesi 2', 'Jobs 2', '👩‍⚕️', [['doctor', 'Doctor', 'Dokter', '👩‍⚕️'], ['teacher', 'Teacher', 'Guru', '👩‍🏫'], ['police', 'Police', 'Polisi', '👮'], ['firefighter', 'Firefighter', 'Pemadam', '👩‍🚒'], ['chef', 'Chef', 'Koki', '👩‍🍳'], ['farmer', 'Farmer', 'Petani', '👩‍🌾'], ['pilot', 'Pilot', 'Pilot', '👩‍✈️'], ['artist', 'Artist', 'Pelukis', '👩‍🎨']]],
  ['places-2', 'Tempat Umum', 'Public Places', '🏥', [['home', 'Home', 'Rumah', '🏠'], ['school', 'School', 'Sekolah', '🏫'], ['hospital', 'Hospital', 'Rumah Sakit', '🏥'], ['park', 'Park', 'Taman', '🏞️'], ['shop', 'Shop', 'Toko', '🏪'], ['bank', 'Bank', 'Bank', '🏦'], ['hotel', 'Hotel', 'Hotel', '🏨'], ['circus', 'Circus', 'Sirkus', '🎪']]],
  ['tools-2', 'Alat Kerja 2', 'Tools 2', '🔧', [['hammer', 'Hammer', 'Palu', '🔨'], ['wrench', 'Wrench', 'Kunci', '🔧'], ['saw', 'Saw', 'Gergaji', '🪚'], ['screwdriver', 'Screwdriver', 'Obeng', '🪛'], ['ladder', 'Ladder', 'Tangga', '🪜'], ['magnet', 'Magnet', 'Magnet', '🧲'], ['toolbox', 'Toolbox', 'Kotak Alat', '🧰'], ['broom', 'Broom', 'Sapu', '🧹']]],
  ['tech-2', 'Teknologi', 'Tech', '💻', [['phone', 'Phone', 'HP', '📱'], ['laptop', 'Laptop', 'Laptop', '💻'], ['tv', 'TV', 'TV', '📺'], ['camera', 'Camera', 'Kamera', '📷'], ['speaker', 'Speaker', 'Speaker', '🔊'], ['battery', 'Battery', 'Baterai', '🔋'], ['lamp', 'Light', 'Lampu', '💡'], ['radio', 'Radio', 'Radio', '📻']]],
  ['colors-2', 'Warna Dasar 2', 'Colors 2', '🎨', [['red', 'Red', 'Merah', '🔴'], ['orange', 'Orange', 'Oranye', '🟠'], ['yellow', 'Yellow', 'Kuning', '🟡'], ['green', 'Green', 'Hijau', '🟢'], ['blue', 'Blue', 'Biru', '🔵'], ['purple', 'Purple', 'Ungu', '🟣'], ['black', 'Black', 'Hitam', '⚫'], ['white', 'White', 'Putih', '⚪']]],
  ['shapes-2', 'Bentuk Dasar 2', 'Shapes 2', '⭐', [['circle', 'Circle', 'Lingkaran', '⭕'], ['star', 'Star', 'Bintang', '⭐'], ['heart', 'Heart', 'Hati', '❤️'], ['diamond', 'Diamond', 'Berlian', '💎'], ['moon', 'Crescent', 'Sabit', '🌙'], ['square', 'Square', 'Kotak', '🟦'], ['triangle', 'Triangle', 'Segitiga', '🔺'], ['ring', 'Ring', 'Cincin', '💍']]],
  ['numbers-2', 'Angka Dasar 2', 'Numbers 2', '🔢', [['one', 'One', 'Satu', '1️⃣'], ['two', 'Two', 'Dua', '2️⃣'], ['three', 'Three', 'Tiga', '3️⃣'], ['four', 'Four', 'Empat', '4️⃣'], ['five', 'Five', 'Lima', '5️⃣'], ['six', 'Six', 'Enam', '6️⃣'], ['seven', 'Seven', 'Tujuh', '7️⃣'], ['eight', 'Eight', 'Delapan', '8️⃣']]],
  ['time-2', 'Waktu & Jam', 'Time 2', '⌚', [['morning', 'Morning', 'Pagi', '🌅'], ['noon', 'Noon', 'Siang', '☀️'], ['evening', 'Evening', 'Sore', '🌇'], ['night', 'Night', 'Malam', '🌃'], ['clock', 'Clock', 'Jam', '⏰'], ['watch', 'Watch', 'Jam Tangan', '⌚'], ['calendar', 'Calendar', 'Kalender', '📅'], ['birthday', 'Birthday', 'Ulang Tahun', '🎂']]],
  ['daily-phrases-2', 'Kalimat Pendek', 'Short Phrases', '💬', [['good-morning', 'Good Morning', 'Selamat Pagi', '🌅'], ['good-night', 'Good Night', 'Selamat Malam', '🌙'], ['thank-you', 'Thank You', 'Terima Kasih', '🙏'], ['youre-welcome', 'Welcome', 'Sama-sama', '😊'], ['i-love-you', 'Love You', 'Sayang Kamu', '❤️'], ['see-you', 'See You', 'Sampai Jumpa', '👋'], ['good-job', 'Good Job', 'Hebat', '👍'], ['lets-go', 'Lets Go', 'Ayo Pergi', '🚀']]],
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
