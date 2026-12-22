import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'public', 'data');
const MODULES_JSON_PATH = path.join(DATA_DIR, 'modules.json');

function makeSvg(bgColor, borderColor, glyph, subGlyph = '') {
  const safeGlyph = String(glyph).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeSub = String(subGlyph).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><rect x='6' y='6' width='116' height='116' rx='28' fill='${bgColor}' stroke='${borderColor}' stroke-width='6'/><text x='50%' y='${safeSub ? '46%' : '54%'}' dominant-baseline='middle' text-anchor='middle' font-size='62'>${safeGlyph}</text>${
    safeSub
      ? `<text x='50%' y='82%' dominant-baseline='middle' text-anchor='middle' font-size='22' font-weight='bold' fill='#1e293b'>${safeSub}</text>`
      : ''
  }</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 36 original + 30 new themes (10 added to each of Seri 1, Seri 2, Seri 3 = 66 per level, 264 total!)
const LEVEL_1_THEMES = [
  ['Arah Panah Atas & Bawah', 'Up & Down Arrows', '⬆️', '🤖', 'Robot', '🔋', 'Baterai', '🪨', '⭐'],
  ['Arah Kanan & Kiri', 'Left & Right Arrows', '➡️', '🐰', 'Kelinci', '🥕', 'Wortel', '💧', '🌟'],
  ['Roket ke Bintang', 'Rocket to Star', '🚀', '🚀', 'Roket', '⭐', 'Bintang', '☄️', '✨'],
  ['Ikan Cari Mutiara', 'Fish & Pearl', '🐠', '🐠', 'Ikan', '🐚', 'Mutiara', '🦀', '🫧'],
  ['Dino Makan Daun', 'Dino & Leaf', '🦕', '🦕', 'Dino', '🌿', 'Daun', '🌋', '🥚'],
  ['Lebah & Bunga', 'Bee & Flower', '🐝', '🐝', 'Lebah', '🌻', 'Bunga', '🕸️', '🍯'],
  ['Kucing & Ikan Segar', 'Cat & Fish', '🐱', '🐱', 'Kucing', '🐟', 'Ikan', '🐶', '🧶'],
  ['Katak Lompat Kolam', 'Frog Jump', '🐸', '🐸', 'Katak', '🪷', 'Teratai', '🐊', '💧'],
  ['Kereta ke Stasiun', 'Train Station', '🚂', '🚂', 'Kereta', '🚉', 'Stasiun', '🚧', '🎫'],
  ['Mobil ke Garasi', 'Car Garage', '🚗', '🚗', 'Mobil', '🏠', 'Garasi', '🚦', '🪙'],
  ['Beruang & Madu', 'Bear & Honey', '🐻', '🐻', 'Beruang', '🍯', 'Madu', '🌲', '🫐'],
  ['Panda & Bambu', 'Panda & Bamboo', '🐼', '🐼', 'Panda', '🎍', 'Bambu', '🪨', '🌸'],
  ['Monyet & Pisang', 'Monkey & Banana', '🐵', '🐵', 'Monyet', '🍌', 'Pisang', '🌴', '🥥'],
  ['Penguin & Ikan Es', 'Penguin Ice', '🐧', '🐧', 'Penguin', '🐟', 'Ikan', '🧊', '❄️'],
  ['Gajah & Semangka', 'Elephant Fruit', '🐘', '🐘', 'Gajah', '🍉', 'Semangka', '🌵', '💧'],
  ['Kupu-Kupu Taman', 'Butterfly Garden', '🦋', '🦋', 'Kupu-kupu', '🌷', 'Tulip', '🕷️', '✨'],
  ['Burung ke Sarang', 'Bird Nest', '🐦', '🐦', 'Burung', '🪺', 'Sarang', '☁️', '🪱'],
  ['Kapal ke Pulau', 'Ship Island', '⛵', '⛵', 'Kapal', '🏝️', 'Pulau', '🦈', '🪙'],
  ['Pemadam & Air', 'Fire Truck', '🚒', '🚒', 'Pemadam', '💦', 'Air', '🔥', '⭐'],
  ['Truk Pasir Pantai', 'Sand Truck', '🚚', '🚚', 'Truk', '🏖️', 'Pantai', '🪨', '🐚'],
  ['Astronot ke Bulan', 'Astronaut Moon', '👩‍🚀', '👩‍🚀', 'Astronot', '🌙', 'Bulan', '🛸', '⭐'],
  ['Bajak Laut Harta', 'Pirate Treasure', '🏴‍☠️', '🦜', 'Nuri', '💎', 'Permata', '💣', '🪙'],
  ['Peri & Tongkat', 'Fairy Wand', '🧚', '🧚', 'Peri', '🪄', 'Tongkat', '🦇', '✨'],
  ['Balon ke Awan', 'Balloon Cloud', '🎈', '🎈', 'Balon', '☁️', 'Awan', '⚡', '🌈'],
  ['Koki & Kue Manis', 'Chef Cake', '👨‍🍳', '👨‍🍳', 'Koki', '🎂', 'Kue', '🌶️', '🍓'],
  ['Petani & Tomat', 'Farmer Tomato', '🚜', '🚜', 'Traktor', '🍅', 'Tomat', '🪨', '🌻'],
  ['Bola ke Gawang', 'Ball Goal', '⚽', '⚽', 'Bola', '🥅', 'Gawang', '🚧', '🏆'],
  ['Sepeda Taman', 'Bicycle Park', '🚲', '🚲', 'Sepeda', '🌳', 'Taman', '🪵', '🌼'],
  ['Payung Saat Hujan', 'Rain Umbrella', '☂️', '🐥', 'Anak Ayam', '☂️', 'Payung', '⚡', '💧'],
  ['Lampu Warna Jalan', 'Traffic Lights', '🚦', '🚕', 'Taksi', '🟢', 'Jalan', '🔴', '⭐'],
  ['Bangun Pagi Ceria', 'Morning Routine', '☀️', '🧸', 'Boneka', '🛏️', 'Kasur', '🌙', '⭐'],
  ['Sikat Gigi Bersih', 'Brush Teeth', '🪥', '🦁', 'Singa', '🪥', 'Sikat Gigi', '🍬', '✨'],
  ['Pola Warna Pelangi', 'Rainbow Pattern', '🌈', '🦄', 'Unicorn', '🌈', 'Pelangi', '🌧️', '💎'],
  ['Pola Buah Segar', 'Fruit Pattern', '🍓', '🦔', 'Landak', '🍓', 'Stroberi', '🌵', '🍒'],
  ['Sebab & Akibat Lucu', 'Cause & Effect', '💡', '🦊', 'Rubah', '💡', 'Lampu', '🌑', '⚡'],
  ['Robot Pertama Saya', 'My First Robot', '🤖', '🤖', 'Robot', '🏆', 'Piala', '🧱', '⭐'],
  // +10 Seri 1
  ['Anak Kucing & Benang', 'Kitten Yarn', '🧶', '🐱', 'Kucing', '🧶', 'Benang', '💧', '⭐'],
  ['Bebek & Kolam Biru', 'Duck Pond', '🦆', '🦆', 'Bebek', '💦', 'Kolam', '🪨', '🪷'],
  ['Kelapa di Pantai', 'Coconut Beach', '🥥', '🦀', 'Kepiting', '🥥', 'Kelapa', '🌊', '🐚'],
  ['Kupu-Kupu & Mawar', 'Butterfly Rose', '🌹', '🦋', 'Kupu-kupu', '🌹', 'Mawar', '🕸️', '✨'],
  ['Ulat & Daun Hijau', 'Caterpillar Leaf', '🐛', '🐛', 'Ulat', '🍃', 'Daun', '🪨', '🍓'],
  ['Kura-Kura & Pasir', 'Turtle Sand', '🐢', '🐢', 'Kura-kura', '🏖️', 'Pasir', '🦀', '🌟'],
  ['Ayam & Jagung Manis', 'Chicken Corn', '🐔', '🐔', 'Ayam', '🌽', 'Jagung', '🦊', '🥚'],
  ['Domba & Rumput', 'Sheep Grass', '🐑', '🐑', 'Domba', '🌿', 'Rumput', '🪨', '🌼'],
  ['Sapi & Susu Segar', 'Cow Milk', '🐄', '🐄', 'Sapi', '🥛', 'Susu', '🚧', '🌾'],
  ['Kuda & Apel Merah', 'Horse Apple', '🐴', '🐴', 'Kuda', '🍎', 'Apel', '🪵', '⭐'],
  // +10 Seri 2
  ['Kapal Selam & Ikan', 'Submarine Fish', '🚤', '🚤', 'Kapal Selam', '🐠', 'Ikan', '🪨', '🫧'],
  ['Helikopter & Landasan', 'Heli Pad', '🚁', '🚁', 'Helikopter', '🛬', 'Landasan', '☁️', '⭐'],
  ['Balon Udara & Gunung', 'Hot Balloon', '🎈', '🎈', 'Balon Udara', '⛰️', 'Gunung', '⚡', '🌈'],
  ['Pesawat & Awan Putih', 'Plane Cloud', '✈️', '✈️', 'Pesawat', '☁️', 'Awan', '🌩️', '✨'],
  ['Bus Sekolah Ceria', 'School Bus', '🚌', '🚌', 'Bus Sekolah', '🏫', 'Sekolah', '🚦', '🎒'],
  ['Ambulans Siaga', 'Ambulance Care', '🚑', '🚑', 'Ambulans', '🏥', 'Rumah Sakit', '🚧', '❤️'],
  ['Truk Bersih Kota', 'Clean Truck', '🚛', '🚛', 'Truk', '🗑️', 'Tong', '🪨', '♻️'],
  ['Motor di Taman', 'Scooter Park', '🛵', '🛵', 'Motor', '🌳', 'Taman', '💧', '🌼'],
  ['Skuter & Es Krim', 'Skater Ice Cream', '🛴', '🛴', 'Skuter', '🍦', 'Es Krim', '🪨', '🍒'],
  ['Perahu di Danau', 'Rowboat Lake', '🚣', '🚣', 'Perahu', '🏞️', 'Danau', '🐊', '🐟'],
  // +10 Seri 3
  ['Anak & Kotak Kado', 'Gift Box', '🎁', '🧒', 'Anak', '🎁', 'Kado', '🧱', '🎈'],
  ['Peri & Pelangi Indah', 'Fairy Rainbow', '🌈', '🧚', 'Peri', '🌈', 'Pelangi', '☁️', '✨'],
  ['Pangeran & Mahkota', 'Prince Crown', '🤴', '🤴', 'Pangeran', '👑', 'Mahkota', '🐉', '💎'],
  ['Putri & Kastil Megah', 'Princess Castle', '👸', '👸', 'Putri', '🏰', 'Kastil', '🕸️', '🌸'],
  ['Koki & Pizza Hangat', 'Chef Pizza', '🍕', '👨‍🍳', 'Koki', '🍕', 'Pizza', '🔥', '🧀'],
  ['Pelukis & Kuas Warna', 'Painter Brush', '🎨', '👩‍🎨', 'Pelukis', '🖌️', 'Kuas', '💧', '🌈'],
  ['Penyanyi & Mikrofon', 'Singer Mic', '🎤', '🧑‍🎤', 'Penyanyi', '🎤', 'Mikrofon', '🔊', '🎵'],
  ['Pesulap & Topi Ajaib', 'Magician Hat', '🎩', '🧙', 'Pesulap', '🎩', 'Topi', '🦇', '✨'],
  ['Astronot & Roket Mini', 'Astro Rocket', '🚀', '👩‍🚀', 'Astronot', '🚀', 'Roket', '☄️', '🌟'],
  ['Robot & Bintang Emas', 'Robot Gold Star', '🌟', '🤖', 'Robot', '🌟', 'Bintang Emas', '⚡', '🏆'],
  // Seri 4 (10 tema)
  ['Tupai & Buah Ek', 'Squirrel Acorn', '🌰', '🐿️', 'Tupai', '🌰', 'Buah Ek', '🪨', '🍂'],
  ['Lumba-Lumba & Bola', 'Dolphin Ball', '🐬', '🐬', 'Lumba-lumba', '🏐', 'Bola', '🦈', '🫧'],
  ['Koala & Daun Eukaliptus', 'Koala Leaf', '🐨', '🐨', 'Koala', '🌿', 'Daun', '🐍', '⭐'],
  ['Flamingo & Kolam', 'Flamingo Lake', '🦩', '🦩', 'Flamingo', '💧', 'Kolam', '🐊', '🌸'],
  ['Kanguru & Kantong', 'Kangaroo Pouch', '🦘', '🦘', 'Kanguru', '🥕', 'Wortel', '🌵', '🌟'],
  ['Tupai Terbang & Pohon', 'Flying Squirrel', '🌳', '🐿️', 'Tupai', '🌳', 'Pohon', '🦉', '🌰'],
  ['Anak Anjing & Tulang', 'Puppy Bone', '🐶', '🐶', 'Anak Anjing', '🦴', 'Tulang', '🚧', '🎾'],
  ['Anak Kelinci & Kubis', 'Bunny Cabbage', '🥬', '🐰', 'Kelinci', '🥬', 'Kubis', '🦊', '🌸'],
  ['Kepik & Daun Mawar', 'Ladybug Rose', '🐞', '🐞', 'Kepik', '🌹', 'Mawar', '🕷️', '💧'],
  ['Lebah & Sarang Madu', 'Bee Honeycomb', '🍯', '🐝', 'Lebah', '🍯', 'Sarang', '🦇', '🌻'],
  // Seri 5 (10 tema)
  ['Mobil Polisi Siaga', 'Police Car Patrol', '🚓', '🚓', 'Mobil Polisi', '🚨', 'Posko', '🚧', '⭐'],
  ['Truk Pengangkut Kayu', 'Log Truck', '🪵', '🚚', 'Truk', '🪵', 'Kayu', '🪨', '🌲'],
  ['Kereta Cepat Peluru', 'Bullet Train', '🚅', '🚅', 'Kereta', '🏙️', 'Kota', '⛰️', '🎫'],
  ['Kapal Pesiar Laut', 'Cruise Ship', '🛳️', '🛳️', 'Kapal', '🏝️', 'Pulau', '🌊', '🐚'],
  ['Taksi Kuning Kota', 'Yellow Taxi', '🚕', '🚕', 'Taksi', '🏨', 'Hotel', '🚦', '🪙'],
  ['Sepeda Roda Tiga', 'Tricycle Ride', '🚲', '🧒', 'Anak', '🚲', 'Sepeda', '💧', '🎈'],
  ['Balon Gas Warna', 'Party Balloon', '🎈', '🧸', 'Boneka', '🎈', 'Balon', '🌵', '✨'],
  ['Pesawat Kertas Terbang', 'Paper Plane', '🛫', '🛫', 'Pesawat', '🎯', 'Target', '🌬️', '⭐'],
  ['Perahu Kertas Hujan', 'Paper Boat', '⛵', '⛵', 'Perahu', '🪷', 'Teratai', '🐊', '💧'],
  ['Roket Kertas Ceria', 'Craft Rocket', '🚀', '🚀', 'Roket', '🌙', 'Bulan', '☄️', '🌟'],
  // Seri 6 (10 tema)
  ['Piala Pertama Adik', 'First Trophy', '🏆', '👶', 'Adik', '🏆', 'Piala', '🧱', '⭐'],
  ['Donat Cokelat Manis', 'Choco Donut', '🍩', '🐻', 'Beruang', '🍩', 'Donat', '🐜', '🍓'],
  ['Wafel & Stroberi', 'Waffle Berry', '🧇', '🐱', 'Kucing', '🧇', 'Wafel', '🔥', '🍯'],
  ['Es Loli Warna-Warni', 'Rainbow Popsicle', '🍭', '🐧', 'Penguin', '🍭', 'Es Loli', '☀️', '❄️'],
  ['Popcorn Bioskop Seru', 'Movie Popcorn', '🍿', '🦊', 'Rubah', '🍿', 'Popcorn', '🥤', '🎟️'],
  ['Kue Mangkuk Ceria', 'Happy Cupcake', '🧁', '🐰', 'Kelinci', '🧁', 'Cupcake', '🕯️', '🍒'],
  ['Biskuit Cokelat Renyah', 'Choco Cookie', '🍪', '🐼', 'Panda', '🍪', 'Biskuit', '🥛', '✨'],
  ['Jus Jeruk Segar', 'Orange Juice', '🍊', '🐵', 'Monyet', '🧃', 'Jus Jeruk', '🌵', '🍌'],
  ['Semangka Musim Panas', 'Summer Melon', '🍉', '🐘', 'Gajah', '🍉', 'Semangka', '🪨', '💧'],
  ['Bintang Kecil Bersinar', 'Twinkle Star', '🌟', '🦄', 'Unicorn', '🌟', 'Bintang', '☁️', '🌈'],
];

const LEVEL_2_THEMES = [
  ['Rute Jalan Berbelok', 'Turn Routes', '↪️', '🤖', 'Robot', '🔋', 'Baterai', '🧱', '⭐'],
  ['Hindari Batu Besar', 'Avoid Rocks', '🪨', '🐰', 'Kelinci', '🥕', 'Wortel', '🪨', '🌟'],
  ['Ambil Bintang Dulu', 'Collect Stars', '🌟', '🚀', 'Roket', '🪐', 'Planet', '☄️', '⭐'],
  ['Pola Ulang 2x', 'Repeat 2x Loop', '🔁', '🐝', 'Lebah', '🌺', 'Bunga', '🕸️', '🍯'],
  ['Pola Ulang 3x', 'Repeat 3x Loop', '🔄', '🚂', 'Kereta', '🚉', 'Stasiun', '🚧', '🎫'],
  ['Algoritma Cuci Tangan', 'Handwash Steps', '🧼', '🐻', 'Beruang', '🧼', 'Sabun', '🦠', '🫧'],
  ['Algoritma Tanam Bunga', 'Plant Flower', '🌱', '🐢', 'Kura-kura', '🌻', 'Bunga', '🪨', '💧'],
  ['Algoritma Jus Buah', 'Make Juice', '🧃', '🐵', 'Monyet', '🍹', 'Jus', '🌶️', '🍍'],
  ['Misi Antar Paket', 'Deliver Package', '📦', '🚐', 'Kurir', '🏡', 'Rumah', '🚧', '⭐'],
  ['Labirin Kebun Raya', 'Garden Maze', '🌿', '🦋', 'Kupu-kupu', '🌸', 'Sakura', '🕷️', '✨'],
  ['Eksplorasi Dasar Laut', 'Ocean Route', '🌊', '🐳', 'Paus', '💎', 'Mutiara', '🦈', '🫧'],
  ['Rute Kereta Cepat', 'Express Train', '🚄', '🚄', 'Kereta', '🏙️', 'Kota', '⛰️', '🎫'],
  ['Petualangan Gurun', 'Desert Trail', '🏜️', '🐪', 'Unta', '🌴', 'Oasis', '🌵', '💧'],
  ['Misi Kutub Utara', 'Arctic Path', '❄️', '🐻‍❄️', 'Beruang Es', '🐟', 'Ikan', '🧊', '⭐'],
  ['Robot Pelukis Warna', 'Painter Robot', '🎨', '🤖', 'Robot', '🖼️', 'Lukisan', '💧', '🖌️'],
  ['Safari Kebun Binatang', 'Zoo Safari', '🦒', '🚙', 'Jip', '🦁', 'Singa', '🪵', '📸'],
  ['Jalur Sepeda Gunung', 'Bike Trail', '🚵', '🚲', 'Sepeda', '⛺', 'Tenda', '🪨', '🏅'],
  ['Sirkuit Balap Mini', 'Mini Racing', '🏎️', '🏎️', 'Mobil Balap', '🏁', 'Finish', '🛢️', '🏆'],
  ['Misi Pemadam Kota', 'City Rescue', '🚨', '🚒', 'Pemadam', '🏢', 'Gedung', '🔥', '💧'],
  ['Panen Kebun Sayur', 'Veggie Harvest', '🥬', '🚜', 'Traktor', '🧺', 'Keranjang', '🪨', '🥕'],
  ['Toko Roti Hangat', 'Bakery Delivery', '🥐', '🛵', 'Skuter', '🥐', 'Roti', '🚧', '⭐'],
  ['Pabrik Mainan Ceria', 'Toy Factory', '🧸', '🤖', 'Robot', '🎁', 'Kado', '⚙️', '⭐'],
  ['Rumah Pohon Rahasia', 'Treehouse Path', '🌳', '🐿️', 'Tupai', '🌰', 'Kacang', '🦉', '🍂'],
  ['Gua Kristal Berkilau', 'Crystal Cave', '💎', '⛏️', 'Penjelajah', '💎', 'Kristal', '🦇', '🔦'],
  ['Menyeberang Sungai', 'River Crossing', '🌉', '🦌', 'Rusa', '🍎', 'Apel', '🐊', '🌟'],
  ['Jembatan Pelangi', 'Rainbow Bridge', '🌈', '🦄', 'Unicorn', '🏰', 'Kastil', '⛈️', '✨'],
  ['Hutan Ajaib Kunang', 'Magic Forest', '🧚', '🦊', 'Rubah', '🍄', 'Jamur', '🕸️', '✨'],
  ['Kastil Raja Baik', 'King Castle', '🏰', '🐴', 'Kuda', '👑', 'Mahkota', '🐉', '💎'],
  ['Lab Sains Seru', 'Science Lab', '🧪', '🧑‍🔬', 'Ilmuwan', '⚗️', 'Ramuan', '💥', '⭐'],
  ['Museum Dinosaurus', 'Dino Museum', '🦖', '🧭', 'Pemandu', '🦴', 'Fosil', '🚧', '🌟'],
  ['Festival Lampion', 'Lantern Fest', '🏮', '🐼', 'Panda', '🏮', 'Lampion', '🔥', '✨'],
  ['Karnaval Balon Udara', 'Balloon Fest', '🎈', '🐶', 'Anjing', '🎪', 'Sirkus', '⚡', '🎟️'],
  ['Pelabuhan Kapal Kargo', 'Cargo Harbor', '⚓', '🚢', 'Kapal', '🏗️', 'Dermaga', '🪨', '📦'],
  ['Robot Bersih Rumah', 'Tidy Robot', '🧹', '🤖', 'Robot', '🗑️', 'Tong', '🧸', '✨'],
  ['Kompas Arah Angin', 'Compass Loop', '🧭', '⛵', 'Perahu', '🏝️', 'Pulau', '🌀', '⭐'],
  ['Juara Loop Menengah', 'Loop Master', '🏆', '🤖', 'Robot', '🏆', 'Piala', '🧱', '💎'],
  // +10 Seri 1
  ['Rute Taman Kota', 'City Park Route', '🌳', '🚲', 'Sepeda', '⛲', 'Air Mancur', '🚧', '🌼'],
  ['Loop Lompat Katak', 'Frog Hop Loop', '🐸', '🐸', 'Katak', '🪷', 'Daun Teratai', '🐊', '💧'],
  ['Urutan Sarapan Pagi', 'Breakfast Order', '🍳', '🧒', 'Anak', '🥞', 'Sarapan', '🌶️', '🥛'],
  ['Misi Kurir Sepeda', 'Bike Courier', '🚲', '🚴', 'Kurir', '📬', 'Kotak Surat', '🐕', '📦'],
  ['Pola Warna Lampu', 'Lamp Pattern', '💡', '🤖', 'Robot', '💡', 'Lampu', '🔌', '✨'],
  ['Rute Kapal Ferri', 'Ferry Route', '⛴️', '⛴️', 'Ferri', '🏝️', 'Dermaga', '🪨', '🎫'],
  ['Algoritma Tidur Malam', 'Bedtime Steps', '🌙', '🧸', 'Beruang', '🛏️', 'Kasur', '⏰', '⭐'],
  ['Panen Buah Kebun', 'Orchard Harvest', '🍎', '🚜', 'Traktor', '🧺', 'Keranjang', '🪨', '🍊'],
  ['Robot Perpustakaan', 'Library Bot', '📚', '🤖', 'Robot Buku', '📖', 'Rak Buku', '💧', '🔖'],
  ['Jalur Sepatu Roda', 'Roller Skate', '🛼', '🧒', 'Anak', '🏁', 'Garis Akhir', '🚧', '⭐'],
  // +10 Seri 2
  ['Hutan Pinus Sejuk', 'Pine Forest', '🌲', '🦊', 'Rubah', '⛺', 'Kemah', '🪨', '🍄'],
  ['Misi Kereta Wisata', 'Tour Train', '🚞', '🚞', 'Kereta', '🏔️', 'Puncak', '🚧', '📸'],
  ['Rute Pasar Pagi', 'Morning Market', '🛒', '🛵', 'Skuter', '🥬', 'Kios Sayur', '🐕', '🪙'],
  ['Loop Siram Tanaman', 'Water Plants', '🚿', '🤖', 'Robot Tani', '🌻', 'Bunga', '🪨', '💧'],
  ['Pabrik Es Krim', 'Ice Cream Shop', '🍨', '🚐', 'Truk Es', '🍨', 'Es Krim', '🔥', '🍓'],
  ['Kebun Anggur Manis', 'Grape Garden', '🍇', '🐰', 'Kelinci', '🍇', 'Anggur', '🕸️', '✨'],
  ['Stasiun Angkasa Mini', 'Mini Space', '🛸', '🚀', 'Roket', '🛰️', 'Stasiun', '☄️', '⭐'],
  ['Pulau Kura-Kura', 'Turtle Island', '🐢', '🐢', 'Kura-kura', '🏝️', 'Pulau', '🦈', '🐚'],
  ['Ekspedisi Sungai Biru', 'Blue River', '🛶', '🛶', 'Kano', '⛺', 'Posko', '🐊', '🐟'],
  ['Kota Mainan Kayu', 'Toy Town', '🧱', '🚂', 'Kereta Kayu', '🏰', 'Menara', '🚧', '⭐'],
  // +10 Seri 3
  ['Robot Tukang Kayu', 'Carpenter Bot', '🪚', '🤖', 'Robot', '🪑', 'Kursi', '🧱', '🔩'],
  ['Misi Dokter Hewan', 'Vet Mission', '🩺', '🚑', 'Klinik', '🐶', 'Anak Anjing', '🚧', '🦴'],
  ['Rute Truk Es Krim', 'Ice Cream Truck', '🍦', '🚚', 'Truk Es', '🏡', 'Taman', '🚦', '🍭'],
  ['Loop Musik Ceria', 'Music Loop', '🎶', '🤖', 'Robot Musik', '🎹', 'Piano', '🔇', '🎵'],
  ['Festival Layang-Layang', 'Kite Festival', '🪁', '🧒', 'Anak', '🪁', 'Layangan', '⚡', '🌈'],
  ['Kebun Stroberi Merah', 'Strawberry Farm', '🍓', '🐝', 'Lebah', '🍓', 'Stroberi', '🕷️', '🍯'],
  ['Gua Kelelawar Ramah', 'Friendly Cave', '🦇', '⛏️', 'Penjelajah', '💎', 'Batu Mulia', '🪨', '🔦'],
  ['Pesta Ulang Tahun', 'Birthday Party', '🎂', '🎈', 'Balon', '🎂', 'Kue', '🕯️', '🎁'],
  ['Jalur Lintas Alam', 'Nature Hike', '🥾', '🦌', 'Rusa', '⛰️', 'Bukit', '🪨', '🌿'],
  ['Juara Algoritma Cilik', 'Little Coder', '🥇', '🤖', 'Robot', '🥇', 'Medali', '🧱', '🌟'],
  // Seri 4 (10 tema)
  ['Rute Kebun Teh', 'Tea Garden Route', '🍵', '🚜', 'Traktor', '🍵', 'Kebun Teh', '🪨', '🍃'],
  ['Loop Lompat Kangguru', 'Kangaroo Loop', '🦘', '🦘', 'Kanguru', '🌿', 'Padang', '🌵', '⭐'],
  ['Urutan Mandi Pagi', 'Morning Bath', '🛁', '🐥', 'Bebek', '🛁', 'Bak Mandi', '🧼', '🫧'],
  ['Misi Kirim Surat', 'Post Office Run', '✉️', '🚐', 'Mobil Pos', '🏡', 'Rumah', '🐕', '📬'],
  ['Pola Lampu Taman', 'Garden Lights', '🏮', '🤖', 'Robot', '🏮', 'Lampu', '🔌', '✨'],
  ['Rute Perahu Kano', 'Canoe River Path', '🛶', '🛶', 'Kano', '🏝️', 'Pulau', '🐊', '💧'],
  ['Algoritma Buat Roti', 'Bake Bread Steps', '🥖', '👨‍🍳', 'Koki', '🥖', 'Roti', '🔥', '🌾'],
  ['Panen Jeruk Manis', 'Orange Harvest', '🍊', '🐻', 'Beruang', '🧺', 'Keranjang', '🪨', '🍊'],
  ['Robot Penjaga Kebun', 'Garden Guard Bot', '🌻', '🤖', 'Robot', '🌻', 'Bunga', '🐛', '💧'],
  ['Jalur Sepeda Pantai', 'Beach Bike Path', '🚲', '🚲', 'Sepeda', '🏖️', 'Pantai', '🦀', '🐚'],
  // Seri 5 (10 tema)
  ['Petualangan Lembah Hijau', 'Green Valley', '🏞️', '🦊', 'Rubah', '⛺', 'Kemah', '🪨', '🍄'],
  ['Misi Kereta Tambang', 'Mine Cart Loop', '⛏️', '🚂', 'Kereta', '💎', 'Kristal', '🦇', '🔦'],
  ['Rute Toko Buku', 'Bookstore Route', '📚', '🛵', 'Skuter', '📚', 'Toko Buku', '🚦', '🔖'],
  ['Loop Tanam Pohon', 'Plant Tree Loop', '🌱', '🤖', 'EcoBot', '🌳', 'Hutan', '🪨', '💧'],
  ['Kafe Cokelat Hangat', 'Hot Cocoa Cafe', '☕', '🐻', 'Beruang', '☕', 'Cokelat', '🔥', '🍪'],
  ['Kebun Apel Merah', 'Apple Orchard', '🍎', '🦌', 'Rusa', '🍎', 'Apel', '🕸️', '🧺'],
  ['Stasiun Cuaca Mini', 'Mini Weather', '🌤️', '🛸', 'Balon', '📡', 'Stasiun', '⛈️', '🌈'],
  ['Pulau Bintang Laut', 'Starfish Island', '🐚', '🐢', 'Penyu', '🐚', 'Bintang Laut', '🦈', '🫧'],
  ['Ekspedisi Air Terjun', 'Waterfall Trek', '💦', '🐘', 'Gajah', '💦', 'Air Terjun', '🪨', '🌿'],
  ['Kota Balok Warna', 'Color Block City', '🧱', '🤖', 'BlockBot', '🏰', 'Kastil', '🚧', '⭐'],
  // Seri 6 (10 tema)
  ['Robot Pelayan Kafe', 'Cafe Server Bot', '🍽️', '🤖', 'Robot', '🍰', 'Meja Kue', '💧', '☕'],
  ['Misi Dokter Gigi', 'Dentist Mission', '🪥', '🦁', 'Singa', '🪥', 'Klinik', '🍬', '✨'],
  ['Rute Truk Pemadam', 'Fire Engine Route', '🚒', '🚒', 'Pemadam', '💦', 'Hidran', '🔥', '⭐'],
  ['Loop Tari Robot', 'Robot Dance Loop', '💃', '🤖', 'DanceBot', '🎶', 'Panggung', '⚡', '🌟'],
  ['Festival Balon Kertas', 'Lantern Sky Fest', '🏮', '🐼', 'Panda', '🏮', 'Langit', '🌬️', '✨'],
  ['Kebun Nanas Tropis', 'Pineapple Farm', '🍍', '🐵', 'Monyet', '🍍', 'Nanas', '🌵', '🥥'],
  ['Gua Jamur Bercahaya', 'Glowing Cave', '🍄', '🦔', 'Landak', '🍄', 'Jamur', '🦇', '✨'],
  ['Pesta Kembang Api', 'Fireworks Show', '🎆', '🐶', 'Anjing', '🎆', 'Alun-Alun', '🔊', '🎈'],
  ['Jalur Pendaki Muda', 'Young Climber', '🧗', '🐐', 'Kambing', '⛰️', 'Puncak', '🪨', '🏅'],
  ['Master Urutan Logis', 'Sequence Master', '🏆', '🤖', 'Robot', '🏆', 'Trofi', '🧱', '💎'],
];

const LEVEL_3_THEMES = [
  ['Logika Jika-Maka', 'If-Else Basics', '🔀', '🤖', 'Robot', '🎯', 'Target', '⚡', '⭐'],
  ['Lampu Lalu Lintas', 'Smart Traffic', '🚦', '🚗', 'Mobil', '🏁', 'Finish', '🚧', '🪙'],
  ['Cari Bug di Kode', 'Bug Hunter', '🐛', '🕵️', 'Detektif', '✅', 'Benar', '🐛', '⭐'],
  ['Perbaiki Panah Salah', 'Fix Wrong Arrow', '🔧', '🤖', 'Robot', '🔋', 'Baterai', '🔥', '✨'],
  ['Ambil Kunci Buka Pintu', 'Key & Gate', '🔑', '🦊', 'Rubah', '🏆', 'Harta', '🧱', '💎'],
  ['Sensor Hujan Pintar', 'Rain Sensor', '🌧️', '🤖', 'Robot', '🏠', 'Rumah', '⚡', '☂️'],
  ['Sensor Cahaya Otomatis', 'Light Sensor', '💡', '🦉', 'Burung Hantu', '🌙', 'Bulan', '☁️', '⭐'],
  ['Hindari Laser Robot', 'Avoid Lasers', '⚡', '🤖', 'Robot', '💎', 'Chip', '🔴', '⭐'],
  ['Jembatan Switch Ajaib', 'Magic Switch', '🔘', '🐱', 'Kucing', '🐟', 'Ikan', '🌊', '🪙'],
  ['Pintu Rahasia Kastil', 'Secret Door', '🚪', '🤴', 'Ksatria', '👑', 'Mahkota', '🐉', '💎'],
  ['Robot Pemilah Sampah', 'Recycle Bot', '♻️', '🤖', 'Robot', '♻️', 'Daur Ulang', '☣️', '🌿'],
  ['Mobil Otonom Cerdas', 'Self-Driving Car', '🚙', '🚙', 'Mobil AI', '🅿️', 'Parkir', '🚧', '⭐'],
  ['Drone Pengantar Cepat', 'Smart Drone', '🚁', '🛸', 'Drone', '📦', 'Paket', '🌩️', '⭐'],
  ['Kapal Selam Sonar', 'Sonar Sub', '🚤', '🐟', 'Selam', '🐚', 'Mutiara', '💣', '🫧'],
  ['Satelit Orbit Bumi', 'Earth Satellite', '🛰️', '🛰️', 'Satelit', '📡', 'Antena', '☄️', '✨'],
  ['Penjelajah Planet Mars', 'Mars Rover', '🔴', '🚙', 'Rover', '🧪', 'Sampel', '🌋', '⭐'],
  ['Pencari Berlian Goa', 'Diamond Seeker', '💎', '⛏️', 'Penambang', '💎', 'Berlian', '🪨', '🔦'],
  ['Ksatria Labirin Besi', 'Iron Maze', '🛡️', '🛡️', 'Ksatria', '🏰', 'Menara', '🔥', '🪙'],
  ['Penyihir Kode Sakti', 'Code Wizard', '🧙', '🧙', 'Penyihir', '📜', 'Gulungan', '🦇', '✨'],
  ['Penjaga Hutan Hijau', 'Forest Guard', '🌲', '🦌', 'Rusa', '🌳', 'Pohon', '🔥', '💧'],
  ['Kapten Antariksa', 'Space Captain', '👩‍🚀', '🚀', 'Kapal', '🪐', 'Saturnus', '☄️', '⭐'],
  ['Insinyur Jembatan', 'Bridge Engineer', '🏗️', '👷', 'Insinyur', '🏁', 'Seberang', '🌊', '🔩'],
  ['Arsitek Kota Cerdas', 'Smart Architect', '🏙️', '🤖', 'Robot', '🏢', 'Menara', '🚧', '💡'],
  ['Detektif Logika Jitu', 'Logic Detective', '🔍', '🕵️', 'Detektif', '📁', 'Berkas', '💣', '⭐'],
  ['Kode Rahasia Brankas', 'Vault Code', '🔐', '🦝', 'Rakun', '💰', 'Brankas', '🚨', '💎'],
  ['Mesin Sortir Warna', 'Color Sorter', '🎨', '🤖', 'Robot', '🌈', 'Pelangi', '⚫', '✨'],
  ['Robot Koki Cerdas', 'Chef AI Bot', '🍳', '🤖', 'Koki Bot', '🍕', 'Pizza', '🔥', '🍅'],
  ['Sistem Irigasi Kebun', 'Smart Garden', '💧', '🚜', 'Robot Tani', '🌾', 'Panen', '🪨', '🌻'],
  ['Kereta Cepat Otomatis', 'Auto Express', '🚄', '🚄', 'Kereta', '🚉', 'Terminal', '🚧', '⚡'],
  ['Bandar Udara Pintar', 'Smart Airport', '✈️', '✈️', 'Pesawat', '🛫', 'Landasan', '⛈️', '⭐'],
  ['Pelabuhan Otomatis', 'Auto Port', '🚢', '🚢', 'Kapal', '⚓', 'Jangkar', '🪨', '📦'],
  ['Pembangkit Surya', 'Solar Grid', '☀️', '🔋', 'Baterai', '⚡', 'Listrik', '☁️', '🌟'],
  ['Taman Pintar Kota', 'Smart Park', '🏞️', '🐶', 'Anjing', '🦴', 'Tulang', '🚧', '🌼'],
  ['Rumah Pintar Masa Depan', 'Smart Home', '🏡', '🤖', 'Asisten', '💡', 'Lampu', '🔌', '⭐'],
  ['Sekolah Robotika', 'Robotics School', '🏫', '🧑‍🎓', 'Pelajar', '💻', 'Laptop', '⏰', '🏆'],
  ['Kota Robot Harmoni', 'Robot City', '🤖', '🤖', 'Robot', '🏆', 'Medali', '⚡', '💎'],
  // +10 Seri 1
  ['Sensor Suhu Ruangan', 'Temp Sensor', '🌡️', '🤖', 'Robot', '❄️', 'Pendingin', '🔥', '💡'],
  ['Debug Rute Pesawat', 'Debug Flight', '✈️', '✈️', 'Pesawat', '🛬', 'Bandara', '⛈️', '⭐'],
  ['Kondisi Lampu Hijau', 'Green Light Rule', '🟢', '🚕', 'Taksi', '🏁', 'Tujuan', '🔴', '🪙'],
  ['Kunci Gudang Rahasia', 'Warehouse Key', '🗝️', '🕵️', 'Detektif', '📦', 'Kotak', '🧱', '💎'],
  ['Robot Penjaga Malam', 'Night Guard Bot', '🔦', '🤖', 'Robot', '🛡️', 'Pos Jaga', '🦇', '⭐'],
  ['Sensor Gerak Pintar', 'Motion Sensor', '📡', '🤖', 'Robot', '🚪', 'Pintu', '⚡', '✨'],
  ['Perbaiki Loop Macet', 'Fix Stuck Loop', '🔧', '🤖', 'Robot', '⚙️', 'Mesin', '🐛', '🔩'],
  ['Jembatan Otomatis', 'Auto Bridge', '🌉', '🚙', 'Mobil', '🏝️', 'Pulau', '🌊', '🪙'],
  ['Detektif Kode Hilang', 'Missing Code', '🔎', '🕵️', 'Detektif', '📜', 'Dokumen', '💣', '⭐'],
  ['Logika Cuaca Ekstrem', 'Weather Logic', '⛈️', '🚁', 'Helikopter', '🏠', 'Hanggar', '⚡', '☂️'],
  // +10 Seri 2
  ['Robot Pengantar Obat', 'Med Delivery Bot', '💊', '🤖', 'MedBot', '🏥', 'Klinik', '🚧', '❤️'],
  ['Sensor Air Banjir', 'Flood Sensor', '🌊', '🤖', 'AquaBot', '🚧', 'Tanggul', '💧', '⭐'],
  ['Kunci Menara Jam', 'Clock Tower Key', '🕰️', '🦊', 'Rubah', '🕰️', 'Menara Jam', '🧱', '🔑'],
  ['Debug Robot Koki', 'Debug Chef Bot', '🍳', '🤖', 'KokiBot', '🍰', 'Kue', '🐛', '🍓'],
  ['Pintu Kode Warna', 'Color Code Door', '🎨', '🤖', 'Robot', '🚪', 'Gerbang', '🔴', '💎'],
  ['Drone Penjaga Pantai', 'Beach Drone', '🛸', '🛸', 'Drone', '🏖️', 'Pos Pantai', '⛈️', '⭐'],
  ['Kereta Sensor Jarak', 'Radar Train', '🚆', '🚆', 'Kereta', '🚉', 'Stasiun', '🚧', '⚡'],
  ['Pabrik Sortir Paket', 'Parcel Sorter', '📦', '🤖', 'Bot Sortir', '🚚', 'Truk', '🐛', '🏷️'],
  ['Sistem Alarm Pintar', 'Smart Alarm', '🔔', '🦉', 'Burung Hantu', '🔔', 'Bel', '💣', '✨'],
  ['Penyelamat Satelit', 'Satellite Rescue', '🛰️', '👩‍🚀', 'Astronot', '🛰️', 'Satelit', '☄️', '🔧'],
  // +10 Seri 3
  ['Agen Rahasia Logika', 'Logic Agent', '🕶️', '🕵️', 'Agen', '📁', 'Misi', '🚨', '💎'],
  ['Labirin Sensor Laser', 'Laser Grid Maze', '🔴', '🤖', 'Robot', '🔋', 'Baterai', '🔴', '⚡'],
  ['Debug Sistem Parkir', 'Debug Parking', '🅿️', '🚗', 'Mobil', '🅿️', 'Parkir', '🚧', '🪙'],
  ['Kunci Brankas Emas', 'Gold Vault Key', '🪙', '🦝', 'Rakun', '🏆', 'Emas', '💣', '🔑'],
  ['Robot Hidroponik', 'Hydroponic Bot', '🌱', '🤖', 'AgroBot', '🥬', 'Sayur', '🦠', '💧'],
  ['Kontrol Lampu Jalan', 'Streetlight Grid', '💡', '🤖', 'CityBot', '🏙️', 'Kota', '⚡', '🌟'],
  ['Penjelajah Palung Laut', 'Trench Explorer', '🌊', '🚤', 'Selam', '🏺', 'Artefak', '🦈', '🫧'],
  ['Insinyur Bendungan', 'Dam Engineer', '🏗️', '👷', 'Insinyur', '⚡', 'Turbin', '🌊', '🔧'],
  ['Detektif Bug Kota', 'City Bug Hunter', '🐛', '🕵️', 'Detektif', '💻', 'Komputer', '🐛', '⭐'],
  ['Master Debugging Cilik', 'Debug Master', '🏆', '🤖', 'Robot', '🏆', 'Trofi', '🔥', '💎'],
  // Seri 4 (10 tema)
  ['Sensor Angin Topan', 'Wind Sensor', '🌬️', '🤖', 'Robot', '🏠', 'Shelter', '⚡', '⭐'],
  ['Debug Jalur Kereta', 'Debug Rail Path', '🚆', '🚆', 'Kereta', '🚉', 'Stasiun', '🚧', '🎫'],
  ['Kondisi Hujan Lebat', 'Heavy Rain Rule', '☔', '🚗', 'Mobil', '🏠', 'Garasi', '🌊', '💡'],
  ['Kunci Ruang Kontrol', 'Control Room Key', '🔑', '👩‍🚀', 'Teknisi', '🖥️', 'Kontrol', '⚡', '💎'],
  ['Robot Penjaga Museum', 'Museum Guard Bot', '🏛️', '🤖', 'GuardBot', '🖼️', 'Galeri', '🚨', '🔦'],
  ['Sensor Jarak Aman', 'Distance Sensor', '📏', '🚙', 'Mobil AI', '🏁', 'Parkir', '🚧', '⭐'],
  ['Perbaiki Kode Lampu', 'Fix Light Code', '💡', '🦉', 'Burung Hantu', '💡', 'Lampu', '🐛', '✨'],
  ['Jembatan Sensor Berat', 'Weight Bridge', '⚖️', '🚚', 'Truk', '🏭', 'Gudang', '🌊', '🔩'],
  ['Detektif Sinyal Hilang', 'Missing Signal', '📡', '🕵️', 'Detektif', '📡', 'Menara', '⛈️', '⭐'],
  ['Logika Pintu Otomatis', 'Auto Door Logic', '🚪', '🤖', 'Robot', '🏢', 'Lobi', '🔴', '🔑'],
  // Seri 5 (10 tema)
  ['Robot Apotek Pintar', 'Smart Pharmacy', '💊', '🤖', 'PharmBot', '🏥', 'Apotek', '🚧', '❤️'],
  ['Sensor Kualitas Udara', 'Air Quality Bot', '🍃', '🤖', 'EcoBot', '🌳', 'Taman', '☣️', '💧'],
  ['Kunci Menara Mercusuar', 'Lighthouse Key', '🗼', '⛵', 'Kapal', '🗼', 'Mercusuar', '🪨', '🔑'],
  ['Debug Robot Kebun', 'Debug Garden Bot', '🌱', '🤖', 'AgroBot', '🌻', 'Kebun', '🐛', '💧'],
  ['Pintu Sandi Angka', 'Number Lock Door', '🔢', '🦊', 'Rubah', '🚪', 'Gerbang', '🚨', '💎'],
  ['Drone Patroli Hutan', 'Forest Drone', '🚁', '🛸', 'Drone', '🌲', 'Pos Hutan', '🔥', '⭐'],
  ['Kereta Sensor Terowongan', 'Tunnel Sensor', '🚇', '🚆', 'Kereta', '🚉', 'Peron', '🚧', '🔦'],
  ['Pabrik Sortir Buah', 'Fruit Sorter Bot', '🍎', '🤖', 'SortBot', '📦', 'Kotak', '🐛', '🍊'],
  ['Alarm Rumah Pintar', 'Home Alarm Grid', '🔔', '🐶', 'Penjaga', '🏡', 'Rumah', '💣', '✨'],
  ['Penyelamat Pesawat', 'Plane Rescue', '✈️', '🚁', 'Tim SAR', '✈️', 'Landasan', '⛈️', '🔧'],
  // Seri 6 (10 tema)
  ['Agen Kode Rahasia', 'Secret Code Agent', '🕵️', '🕵️', 'Agen', '📜', 'Berkas', '🚨', '💎'],
  ['Labirin Gerbang Ganda', 'Twin Gate Maze', '🚪', '🤖', 'Robot', '🏆', 'Hadiah', '⚡', '🔑'],
  ['Debug Sistem Tol', 'Debug Toll Gate', '🚧', '🚗', 'Mobil', '🛣️', 'Jalan Tol', '🔴', '🪙'],
  ['Kunci Gudang Emas', 'Gold Storage Key', '🪙', '🦝', 'Rakun', '💰', 'Gudang', '💣', '🔑'],
  ['Robot Rumah Kaca', 'Greenhouse Bot', '🌿', '🤖', 'BioBot', '🍅', 'Tomat', '🦠', '💧'],
  ['Kontrol Sinyal Kota', 'City Signal Grid', '🚦', '🤖', 'SignalBot', '🏙️', 'Simpang', '🚧', '⚡'],
  ['Penjelajah Gua Es', 'Ice Cave Logic', '🧊', '🐧', 'Pingu', '💎', 'Kristal Es', '❄️', '🔦'],
  ['Insinyur Kincir Air', 'Watermill Eng', '🌊', '👷', 'Insinyur', '⚡', 'Generator', '🪨', '🔧'],
  ['Detektif Bug Antariksa', 'Space Bug Hunt', '🛸', '👩‍🚀', 'Astronot', '🚀', 'Pesawat', '🐛', '⭐'],
  ['Juara Logika Kondisi', 'Condition Champ', '🏅', '🤖', 'Robot', '🏆', 'Piala', '🔥', '💎'],
];

const LEVEL_4_THEMES = [
  ['Fungsi Paket F1', 'Function F1', '📦', '🤖', 'Robot', '🔋', 'Inti Daya', '🧱', '⭐'],
  ['Panggil Fungsi Berulang', 'Reuse Functions', '🔁', '🚀', 'Roket', '🌌', 'Galaksi', '☄️', '✨'],
  ['Variabel Penghitung', 'Counter Variable', '🔢', '🦊', 'Rubah', '💎', 'Kristal', '⚡', '🪙'],
  ['Portal Teleportasi', 'Teleport Portals', '🌀', '👩‍🚀', 'Astronot', '🪐', 'Planet', '☄️', '⭐'],
  ['Labirin Multi-Gerbang', 'Multi-Gate Maze', '🚪', '🛡️', 'Ksatria', '👑', 'Mahkota', '🔥', '💎'],
  ['Optimasi Langkah Singkat', 'Shortest Path', '⚡', '🤖', 'Robot', '🏁', 'Finish', '🧱', '🌟'],
  ['Loop Bersarang', 'Nested Loops', '🧬', '🐝', 'Lebah', '🍯', 'Sarang', '🕸️', '🌸'],
  ['Kondisi Ganda DAN/ATAU', 'AND / OR Logic', '⚖️', '🦉', 'Burung Hantu', '📜', 'Kitab', '⚡', '✨'],
  ['Rute Hemat Energi', 'Energy Saver', '🔋', '🚙', 'Mobil Listrik', '🔌', 'Charger', '🚧', '🌿'],
  ['Algoritma Pencarian', 'Search Algorithm', '🔍', '🕵️', 'Detektif', '💎', 'Permata', '💣', '⭐'],
  ['Robot Gudang Otomatis', 'Warehouse Bot', '🏭', '🤖', 'Bot Gudang', '📦', 'Paket', '🚧', '🏷️'],
  ['Navigasi Satelit GPS', 'GPS Navigation', '📡', '🛰️', 'Satelit', '🌍', 'Bumi', '☄️', '✨'],
  ['Paket Data Internet', 'Internet Packets', '🌐', '💻', 'Komputer', '🖥️', 'Server', '🐛', '⚡'],
  ['Enkripsi Sandi Rahasia', 'Secret Encryption', '🔐', '🦝', 'Agen', '🔓', 'Brankas', '🚨', '💎'],
  ['Komputer Kuantum Mini', 'Quantum Mini', '⚛️', '🤖', 'Q-Bot', '💠', 'Inti', '⚡', '✨'],
  ['AI Pengenal Pola', 'AI Pattern Bot', '🧠', '🤖', 'AI Bot', '🎯', 'Akurat', '🐛', '⭐'],
  ['Robot Penyelamat', 'Rescue Drone', '🚁', '🚁', 'Drone', '🆘', 'Posko', '🔥', '💧'],
  ['Simulator Roket Orbit', 'Rocket Simulator', '🚀', '🚀', 'Roket', '🛰️', 'Stasiun', '☄️', '🌟'],
  ['Stasiun Luar Angkasa', 'Space Station', '🛸', '👩‍🚀', 'Komandan', '🛸', 'Kapsul', '⚡', '✨'],
  ['Kota Cyber Ceria', 'Cyber City', '🌆', '🤖', 'CyberBot', '💿', 'Data Disk', '🧱', '⚡'],
  ['Reaktor Energi Hijau', 'Green Reactor', '♻️', '🤖', 'EcoBot', '🌱', 'Energi', '☣️', '💧'],
  ['Pabrik Chip Prosesor', 'Chip Factory', '💾', '🤖', 'ChipBot', '💾', 'Prosesor', '⚡', '⭐'],
  ['Keamanan Bank Digital', 'Digital Security', '🛡️', '🦊', 'Penjaga', '🏦', 'Bank', '💣', '🪙'],
  ['Kontrol Lalu Lintas AI', 'AI Traffic Grid', '🚦', '🚕', 'SmartCab', '🏙️', 'Pusat', '🚧', '⭐'],
  ['Drone Pemetaan Hutan', 'Mapping Drone', '🗺️', '🛸', 'Drone', '🌲', 'Hutan', '⛈️', '📸'],
  ['Kapal Penjelajah Dalam', 'Deep Explorer', '🌊', '🤖', 'AquaBot', '🏺', 'Artefak', '🦈', '🫧'],
  ['Tambang Kristal Energi', 'Crystal Mine', '⛏️', '🤖', 'MinerBot', '💎', 'Kristal', '🪨', '🔦'],
  ['Ekspedisi Kutub Selatan', 'Polar Expedition', '🧊', '🐧', 'PinguBot', '📡', 'Radar', '❄️', '⭐'],
  ['Laboratorium AI Ceria', 'Happy AI Lab', '🧪', '🧑‍💻', 'Coder', '🤖', 'AI Core', '🐛', '✨'],
  ['Bengkel Mecha Pintar', 'Mecha Workshop', '⚙️', '🤖', 'Mecha', '🔧', 'Kunci Pas', '🔥', '⚡'],
  ['Turnamen Robot Nasional', 'Robot Tournament', '🏟️', '🤖', 'JuaraBot', '🏆', 'Piala', '🧱', '🥇'],
  ['Sirkuit Pro Logika', 'Pro Logic Circuit', '🔌', '⚡', 'Elektron', '💡', 'CPU', '🚧', '✨'],
  ['Labirin Dimensi Portal', 'Portal Dimension', '🌀', '🧙', 'Archmage', '🌟', 'Bintang', '🔥', '💎'],
  ['Misteri Kode Emas', 'Golden Code', '🗝️', '🕵️', 'Master', '🏆', 'Kode Emas', '💣', '🪙'],
  ['Arsitek Algoritma', 'Algorithm Architect', '📐', '🧑‍💻', 'Arsitek', '🏛️', 'Sistem', '🐛', '⭐'],
  ['Master Coder Nusantara', 'Master Coder', '👑', '🤖', 'GrandBot', '👑', 'Mahkota', '⚡', '🏆'],
  // +10 Seri 1
  ['Fungsi F1 Panen Cepat', 'F1 Fast Harvest', '🌾', '🚜', 'AgroBot', '🌾', 'Panen', '🪨', '🥕'],
  ['Variabel Penghitung Daya', 'Power Counter', '🔋', '🤖', 'PowerBot', '🔋', 'Daya', '⚡', '✨'],
  ['Portal Antar Pulau', 'Island Portal', '🏝️', '⛵', 'Kapal', '🏝️', 'Pulau', '🦈', '🪙'],
  ['Optimasi Kurir Kota', 'Optimal Courier', '🛵', '🛵', 'Kurir', '🏢', 'Kantor', '🚧', '📦'],
  ['Loop Bersarang Kebun', 'Nested Garden', '🌺', '🐝', 'Lebah', '🍯', 'Madu', '🕸️', '🌸'],
  ['Kondisi Ganda Gerbang', 'Dual Gate Logic', '🔐', '🛡️', 'Ksatria', '👑', 'Mahkota', '🔥', '🔑'],
  ['Navigasi Laut Dalam', 'Ocean Nav Algo', '🧭', '🚤', 'Kapal', '🐚', 'Mutiara', '💣', '🫧'],
  ['Fungsi Gambar Pola', 'Pattern Function', '🎨', '🤖', 'ArtBot', '🖼️', 'Karya', '💧', '🖌️'],
  ['Enkripsi Kunci Ganda', 'Dual Key Cipher', '🗝️', '🦊', 'Agen', '🔓', 'Brankas', '🚨', '💎'],
  ['Simulator Drone Pintar', 'Smart Drone Sim', '🛸', '🛸', 'Drone', '🎯', 'Target', '⛈️', '⭐'],
  // +10 Seri 2
  ['Stasiun Energi Angin', 'Wind Power Grid', '🌬️', '🤖', 'WindBot', '⚡', 'Turbin', '☁️', '🌿'],
  ['Fungsi F1 Pabrik Mobil', 'F1 Car Factory', '🚗', '🤖', 'AutoBot', '🚗', 'Mobil', '⚙️', '🔩'],
  ['Portal Labirin Es', 'Ice Portal Maze', '🧊', '🐧', 'PinguBot', '🐟', 'Ikan', '🧊', '❄️'],
  ['Variabel Waktu Tempuh', 'Timer Variable', '⏱️', '🏎️', 'Pembalap', '🏁', 'Finish', '🛢️', '🏆'],
  ['Jaringan Server Mini', 'Mini Server Net', '🖥️', '💻', 'Paket', '🖥️', 'Server', '🐛', '⚡'],
  ['AI Deteksi Sampah', 'AI Waste Vision', '♻️', '🤖', 'EcoAI', '♻️', 'Daur Ulang', '☣️', '🌱'],
  ['Optimasi Kereta Bawah', 'Subway Optimizer', '🚇', '🚇', 'Metro', '🚉', 'Terminal', '🚧', '🎫'],
  ['Reaktor Surya Kota', 'Solar City Core', '☀️', '🤖', 'SunBot', '🔋', 'Baterai', '🔥', '🌟'],
  ['Protokol Keamanan Data', 'Data Security', '🛡️', '🕵️', 'Penjaga', '💾', 'Database', '💣', '🔐'],
  ['Sistem Gudang Robot', 'Bot Warehouse Pro', '📦', '🤖', 'CargoBot', '📦', 'Kontainer', '🧱', '🏷️'],
  // +10 Seri 3
  ['Misi Koloni Mars', 'Mars Colony', '🔴', '👩‍🚀', 'Astronot', '🏠', 'Base Mars', '☄️', '⭐'],
  ['Fungsi F1 Bintang', 'F1 Star Miner', '🌟', '🚀', 'Roket', '🌟', 'Bintang', '☄️', '💎'],
  ['Portal Galaksi Jauh', 'Galaxy Portal', '🌌', '🛸', 'Pesawat', '🪐', 'Planet', '⚡', '✨'],
  ['Variabel Bahan Bakar', 'Fuel Counter', '⛽', '🚀', 'Roket', '⛽', 'Tangki', '🔥', '⭐'],
  ['AI Navigasi Pesawat', 'AI Flight Nav', '✈️', '✈️', 'Pesawat', '🛫', 'Runway', '⛈️', '📡'],
  ['Algoritma Pencari Jalur', 'Pathfinder Algo', '🗺️', '🤖', 'PathBot', '🏁', 'Tujuan', '🧱', '💎'],
  ['Simulator Kota Hijau', 'Green City Sim', '🌳', '🤖', 'GreenBot', '🌳', 'Taman', '☣️', '💧'],
  ['Laboratorium Kuantum', 'Quantum Lab Pro', '⚛️', '🧑‍💻', 'Ilmuwan', '💠', 'Inti', '⚡', '✨'],
  ['Turnamen Logika Pro', 'Pro Logic Cup', '🏅', '🤖', 'ProBot', '🏅', 'Medali', '🧱', '⭐'],
  ['Grandmaster Coding', 'Grandmaster Code', '👑', '🧑‍💻', 'Coder', '👑', 'Mahkota', '⚡', '🏆'],
  // Seri 4 (10 tema)
  ['Fungsi F1 Perakitan', 'F1 Assembly Bot', '⚙️', '🤖', 'MechaBot', '🚗', 'Mobil', '🔥', '🔩'],
  ['Variabel Skor Kombo', 'Combo Counter', '🎯', '🦊', 'Rubah', '🎯', 'Sasaran', '💣', '⭐'],
  ['Portal Kota Bawah Tanah', 'Underground Portal', '🌀', '🚇', 'MetroBot', '🚉', 'Stasiun', '🪨', '💎'],
  ['Optimasi Jalur Drone', 'Drone Path Opt', '🚁', '🛸', 'Drone', '📦', 'Tujuan', '⛈️', '⚡'],
  ['Loop Bersarang Samudra', 'Ocean Nested Loop', '🌊', '🐳', 'Paus', '🐚', 'Mutiara', '🦈', '🫧'],
  ['Gerbang Logika XOR', 'XOR Logic Gate', '⚖️', '🦉', 'Burung Hantu', '🔑', 'Brankas', '⚡', '✨'],
  ['Navigasi Kutub Utara', 'Arctic Nav Algo', '🧭', '🐧', 'PinguBot', '🚩', 'Basecamp', '🧊', '❄️'],
  ['Fungsi Cetak 3D', '3D Print Function', '🖨️', '🤖', 'PrintBot', '🏰', 'Model 3D', '🔥', '💎'],
  ['Enkripsi Sandi Bintang', 'Star Cipher Key', '🗝️', '👩‍🚀', 'Astronot', '🔓', 'Kapsul', '☄️', '🌟'],
  ['Simulator Mobil AI', 'AI Car Simulator', '🏎️', '🏎️', 'AICar', '🏁', 'Finish', '🛢️', '🏆'],
  // Seri 5 (10 tema)
  ['Pembangkit Ombak Laut', 'Wave Power Grid', '🌊', '🤖', 'WaveBot', '⚡', 'Turbin', '🦈', '💧'],
  ['Fungsi F1 Pabrik Kue', 'F1 Bakery Bot', '🎂', '🤖', 'BakeBot', '🎂', 'Kue', '🔥', '🍓'],
  ['Portal Dimensi Hutan', 'Forest Portal', '🌀', '🧚', 'Peri', '🌳', 'Pohon Suci', '🕸️', '✨'],
  ['Variabel Timer Lomba', 'Race Timer Var', '⏱️', '🏃', 'Atlet', '🏁', 'Garis Akhir', '🚧', '🥇'],
  ['Jaringan Cloud Data', 'Cloud Data Net', '☁️', '💻', 'Paket Data', '🖥️', 'Cloud', '🐛', '⚡'],
  ['AI Pemilah Kertas', 'AI Paper Sorter', '📄', '🤖', 'SortAI', '♻️', 'Daur Ulang', '🔥', '🌱'],
  ['Optimasi Jalur Kapal', 'Ship Route Opt', '🚢', '🚢', 'Kapal', '⚓', 'Pelabuhan', '🪨', '📦'],
  ['Reaktor Fusi Mini', 'Mini Fusion Core', '⚛️', '🤖', 'FusionBot', '🔋', 'Inti Energi', '⚡', '🌟'],
  ['Keamanan Jaringan Cyber', 'Cyber Defense', '🛡️', '🕵️', 'CyberCop', '🖥️', 'Firewall', '🐛', '🔐'],
  ['Armada Robot Gudang', 'Warehouse Fleet', '🏭', '🤖', 'FleetBot', '📦', 'Dermaga', '🚧', '🏷️'],
  // Seri 6 (10 tema)
  ['Koloni Bulan Pintar', 'Smart Moon Base', '🌙', '👩‍🚀', 'Komandan', '🏠', 'Kubah Bulan', '☄️', '⭐'],
  ['Fungsi F1 Penambang', 'F1 Crystal Bot', '💎', '🤖', 'DrillBot', '💎', 'Kristal', '🪨', '🔦'],
  ['Portal Nebula Ungu', 'Nebula Portal', '🌌', '🚀', 'Roket', '🪐', 'Planet Baru', '⚡', '✨'],
  ['Variabel Energi Surya', 'Solar Var Grid', '☀️', '🛰️', 'Satelit', '🔋', 'Baterai', '☄️', '🌟'],
  ['AI Autopilot Pesawat', 'AI Autopilot', '✈️', '✈️', 'Pesawat', '🛫', 'Bandara', '⛈️', '📡'],
  ['Algoritma Labirin Emas', 'Golden Maze Algo', '🗺️', '🛡️', 'Ksatria', '🏆', 'Piala Emas', '🔥', '💎'],
  ['Kota Hijau Tanpa Emisi', 'Zero Emission Sim', '🌿', '🤖', 'GreenAI', '🌳', 'Kota Hijau', '☣️', '💧'],
  ['Komputasi Awan Cerdas', 'Smart Cloud Lab', '💻', '🧑‍💻', 'Engineer', '🖥️', 'SuperCPU', '🐛', '⚡'],
  ['Olimpiade Coding Anak', 'Kids Code Games', '🏆', '🤖', 'ChampBot', '🥇', 'Medali', '🧱', '⭐'],
  ['Legenda Programmer Muda', 'Young Legend', '👑', '🧑‍💻', 'Master', '👑', 'Tahta Kode', '⚡', '🏆'],
];

// BFS verifier to guarantee every generated maze is 100% solvable
function isMazeSolvable(maze) {
  const size = maze.gridSize;
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  const obsSet = new Set((maze.obstacles || []).map((o) => `${o.r},${o.c}`));
  const trapSet = new Set((maze.traps || []).map((t) => `${t.r},${t.c}`));

  function canReach(from, to, hasKey) {
    const queue = [from];
    const seen = new Set([`${from.r},${from.c}`]);
    while (queue.length > 0) {
      const curr = queue.shift();
      if (curr.r === to.r && curr.c === to.c) return true;
      for (const [dr, dc] of dirs) {
        let nr = curr.r + dr;
        let nc = curr.c + dc;
        if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
        if (obsSet.has(`${nr},${nc}`) || trapSet.has(`${nr},${nc}`)) continue;
        if (maze.gatePos && !hasKey && maze.gatePos.r === nr && maze.gatePos.c === nc) continue;
        if (maze.portalA && maze.portalB) {
          if (nr === maze.portalA.r && nc === maze.portalA.c) {
            nr = maze.portalB.r;
            nc = maze.portalB.c;
          } else if (nr === maze.portalB.r && nc === maze.portalB.c) {
            nr = maze.portalA.r;
            nc = maze.portalA.c;
          }
        }
        const key = `${nr},${nc}`;
        if (!seen.has(key)) {
          seen.add(key);
          queue.push({ r: nr, c: nc });
        }
      }
    }
    return false;
  }

  if (maze.keyPos) {
    return canReach(maze.start, maze.keyPos, false) && canReach(maze.keyPos, maze.goal, true);
  }
  return canReach(maze.start, maze.goal, true);
}

function buildMazesForModule(levelNum, modIdx, themeMeta) {
  const [, , , heroEmoji, heroName, targetEmoji, targetName, obstacleEmoji, collectibleEmoji] = themeMeta;
  const size = levelNum === 1 ? 3 : levelNum === 2 ? 4 : 5;
  const mazes = [];

  for (let round = 0; round < 3; round += 1) {
    const start = round === 1 && size >= 4 ? { r: size - 1, c: 0 } : { r: 0, c: 0 };
    const goal =
      round === 1 && size >= 4
        ? { r: 0, c: size - 1 }
        : round === 2
        ? { r: size - 1, c: size - 1 }
        : { r: size - 1, c: size - 1 };

    const candidateObstacles = [];
    if (size === 3) {
      const patterns = [
        [{ r: 1, c: 1 }],
        [{ r: 0, c: 2 }, { r: 2, c: 0 }],
        [{ r: 1, c: 0 }, { r: 1, c: 2 }],
      ];
      candidateObstacles.push(...patterns[(modIdx + round) % patterns.length]);
    } else if (size === 4) {
      const patterns = [
        [{ r: 1, c: 1 }, { r: 2, c: 2 }],
        [{ r: 0, c: 2 }, { r: 2, c: 1 }, { r: 3, c: 2 }],
        [{ r: 1, c: 0 }, { r: 1, c: 2 }, { r: 2, c: 2 }],
      ];
      candidateObstacles.push(...patterns[(modIdx + round) % patterns.length]);
    } else {
      const patterns = [
        [{ r: 1, c: 1 }, { r: 1, c: 3 }, { r: 3, c: 1 }, { r: 2, c: 2 }],
        [{ r: 0, c: 2 }, { r: 2, c: 1 }, { r: 2, c: 3 }, { r: 4, c: 2 }],
        [{ r: 1, c: 2 }, { r: 3, c: 2 }, { r: 3, c: 3 }, { r: 1, c: 0 }],
      ];
      candidateObstacles.push(...patterns[(modIdx + round) % patterns.length]);
    }

    const keyPos =
      levelNum >= 3 && round >= 1
        ? start.r === 0
          ? { r: size - 1, c: 0 }
          : { r: 0, c: 0 }
        : null;
    const gatePos =
      levelNum >= 3 && round >= 1
        ? { r: goal.r === 0 ? 1 : goal.r - 1, c: goal.c }
        : null;

    const portalA = levelNum === 4 && round === 2 ? { r: 0, c: size - 1 } : null;
    const portalB = levelNum === 4 && round === 2 ? { r: size - 2, c: 0 } : null;

    const occupied = new Set([
      `${start.r},${start.c}`,
      `${goal.r},${goal.c}`,
      ...(keyPos ? [`${keyPos.r},${keyPos.c}`] : []),
      ...(gatePos ? [`${gatePos.r},${gatePos.c}`] : []),
      ...(portalA ? [`${portalA.r},${portalA.c}`, `${portalB.r},${portalB.c}`] : []),
    ]);

    const obstacles = candidateObstacles.filter((o) => !occupied.has(`${o.r},${o.c}`));
    obstacles.forEach((o) => occupied.add(`${o.r},${o.c}`));

    const baseMaze = {
      gridSize: size,
      start,
      goal,
      obstacles,
      traps: [],
      stars: [],
      ...(keyPos ? { keyPos, gatePos } : {}),
      ...(portalA ? { portalA, portalB } : {}),
    };

    if (!isMazeSolvable(baseMaze)) {
      // Safe fallback guaranteed open path
      baseMaze.obstacles = [];
      delete baseMaze.gatePos;
      delete baseMaze.keyPos;
      delete baseMaze.portalA;
      delete baseMaze.portalB;
    }

    // Add traps only on Level 2 (Menengah) to Level 4 (Kompleks), never on Level 1 (Dasar)
    const traps = [];
    if (levelNum >= 2) {
      const desiredTraps =
        levelNum === 2 ? (round === 0 ? 1 : 2) : levelNum === 3 ? (round === 0 ? 2 : 3) : round === 0 ? 3 : 4;
      const allCells = [];
      for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
          if (!occupied.has(`${r},${c}`)) {
            allCells.push({ r, c });
          }
        }
      }
      const rotOffset = (modIdx * 5 + round * 3) % Math.max(1, allCells.length);
      const rotatedCells = [...allCells.slice(rotOffset), ...allCells.slice(0, rotOffset)];
      for (const cand of rotatedCells) {
        if (traps.length >= desiredTraps) break;
        const candidateMaze = { ...baseMaze, traps: [...traps, cand] };
        if (isMazeSolvable(candidateMaze)) {
          traps.push(cand);
          occupied.add(`${cand.r},${cand.c}`);
        }
      }
    }

    const stars = [];
    for (let r = 0; r < size && stars.length < (levelNum === 1 ? 1 : 2); r += 1) {
      for (let c = 0; c < size && stars.length < (levelNum === 1 ? 1 : 2); c += 1) {
        if (!occupied.has(`${r},${c}`) && (r + c + modIdx + round) % 3 === 1) {
          stars.push({ r, c });
        }
      }
    }

    const maze = {
      ...baseMaze,
      traps,
      stars,
    };

    mazes.push(maze);
  }

  const TRAP_EMOJIS = ['💣', '🕳️', '⚡'];
  const trapEmoji =
    TRAP_EMOJIS.find((e) => e !== obstacleEmoji && e !== targetEmoji && e !== heroEmoji) || '⚠️';

  return {
    theme: {
      heroEmoji,
      heroName,
      targetEmoji,
      targetName,
      obstacleEmoji,
      trapEmoji,
      collectibleEmoji,
      bgGradient:
        levelNum === 1
          ? 'from-sky-100 via-amber-50 to-emerald-100'
          : levelNum === 2
          ? 'from-emerald-100 via-sky-50 to-teal-100'
          : levelNum === 3
          ? 'from-purple-100 via-sky-50 to-indigo-100'
          : 'from-indigo-100 via-fuchsia-50 to-amber-100',
    },
    mazes,
  };
}

function buildItemsForModule(levelNum, modIdx, themeMeta) {
  const [, , , heroEmoji, heroName, targetEmoji, targetName, obstacleEmoji, collectibleEmoji] = themeMeta;

  if (levelNum === 1) {
    return [
      {
        id: 'up',
        en: 'Up',
        idWord: 'Panah Atas',
        emoji: '⬆️',
        sfxType: 'up',
        voiceHint: `Panah ke atas! ${heroName} naik ke atas!`,
        image: makeSvg('#e0f2fe', '#38bdf8', '⬆️'),
      },
      {
        id: 'down',
        en: 'Down',
        idWord: 'Panah Bawah',
        emoji: '⬇️',
        sfxType: 'down',
        voiceHint: `Panah ke bawah! ${heroName} turun ke bawah!`,
        image: makeSvg('#fef3c7', '#f59e0b', '⬇️'),
      },
      {
        id: 'right',
        en: 'Right',
        idWord: 'Panah Kanan',
        emoji: '➡️',
        sfxType: 'right',
        voiceHint: `Panah ke kanan! ${heroName} jalan ke kanan!`,
        image: makeSvg('#d1fae5', '#10b981', '➡️'),
      },
      {
        id: 'left',
        en: 'Left',
        idWord: 'Panah Kiri',
        emoji: '⬅️',
        sfxType: 'left',
        voiceHint: `Panah ke kiri! ${heroName} jalan ke kiri!`,
        image: makeSvg('#fce7f3', '#ec4899', '⬅️'),
      },
      {
        id: 'hero',
        en: heroName,
        idWord: heroName,
        emoji: heroEmoji,
        sfxType: 'sparkle',
        voiceHint: `Ini ${heroName}! Ayo bantu ${heroName} jalan!`,
        image: makeSvg('#ede9fe', '#8b5cf6', heroEmoji),
      },
      {
        id: 'target',
        en: targetName,
        idWord: targetName,
        emoji: targetEmoji,
        sfxType: 'star',
        voiceHint: `Ini ${targetName}! Tujuan ${heroName} ke sini!`,
        image: makeSvg('#fef9c3', '#eab308', targetEmoji),
      },
    ];
  }

  if (levelNum === 2) {
    return [
      {
        id: 'seq',
        en: 'Sequence',
        idWord: 'Urutan Langkah',
        emoji: '1️⃣2️⃣',
        sfxType: 'right',
        voiceHint: `Urutan langkah! ${heroName} jalan satu demi satu.`,
        image: makeSvg('#e0f2fe', '#0284c7', '➡️', '1-2-3'),
      },
      {
        id: 'loop2',
        en: 'Loop 2x',
        idWord: 'Ulangi 2 Kali',
        emoji: '🔁',
        sfxType: 'sparkle',
        voiceHint: 'Blok ulangi dua kali membuat langkah lebih singkat!',
        image: makeSvg('#ede9fe', '#7c3aed', '🔁', 'x2'),
      },
      {
        id: 'avoid',
        en: 'Avoid Obstacle',
        idWord: `Hindari ${obstacleEmoji}`,
        emoji: obstacleEmoji,
        sfxType: 'boing',
        voiceHint: `Hati-hati ada rintangan! Ayo belok menghindar!`,
        image: makeSvg('#fee2e2', '#ef4444', obstacleEmoji, 'HINDARI'),
      },
      {
        id: 'star',
        en: 'Bonus Star',
        idWord: 'Ambil Bonus',
        emoji: collectibleEmoji,
        sfxType: 'star',
        voiceHint: 'Ambil bintang bonus di perjalanan!',
        image: makeSvg('#fef9c3', '#eab308', collectibleEmoji, '+1'),
      },
      {
        id: 'play',
        en: 'Run Code',
        idWord: 'Jalankan Kode',
        emoji: '▶️',
        sfxType: 'up',
        voiceHint: 'Tekan tombol Play untuk menjalankan semua kodemu!',
        image: makeSvg('#d1fae5', '#10b981', '▶️', 'PLAY'),
      },
      {
        id: 'goal',
        en: targetName,
        idWord: `Tujuan: ${targetName}`,
        emoji: targetEmoji,
        sfxType: 'star',
        voiceHint: `Misi selesai saat ${heroName} tiba di ${targetName}!`,
        image: makeSvg('#fce7f3', '#ec4899', targetEmoji, 'FINISH'),
      },
    ];
  }

  if (levelNum === 3) {
    return [
      {
        id: 'if-else',
        en: 'If / Else',
        idWord: 'Logika Jika-Maka',
        emoji: '🔀',
        sfxType: 'sparkle',
        voiceHint: 'Logika jika maka! Jika ada rintangan, maka pilih jalan lain!',
        image: makeSvg('#ede9fe', '#7c3aed', '🔀', 'JIKA'),
      },
      {
        id: 'debug',
        en: 'Debugging',
        idWord: 'Cari & Perbaiki Bug',
        emoji: '🐛',
        sfxType: 'boing',
        voiceHint: 'Bug adalah kesalahan di kode! Ayo temukan dan perbaiki!',
        image: makeSvg('#fee2e2', '#ef4444', '🐛', 'DEBUG'),
      },
      {
        id: 'key',
        en: 'Key Variable',
        idWord: 'Ambil Kunci',
        emoji: '🔑',
        sfxType: 'star',
        voiceHint: 'Ambil kunci dulu supaya pintu terkunci bisa terbuka!',
        image: makeSvg('#fef3c7', '#f59e0b', '🔑', 'KUNCI'),
      },
      {
        id: 'gate',
        en: 'Locked Gate',
        idWord: 'Pintu Terkunci',
        emoji: '🚪',
        sfxType: 'down',
        voiceHint: 'Pintu hanya terbuka setelah kamu mengambil kunci!',
        image: makeSvg('#e0e7ff', '#6366f1', '🚪', 'PINTU'),
      },
      {
        id: 'sensor',
        en: 'Sensor',
        idWord: 'Sensor Pintar',
        emoji: '📡',
        sfxType: 'right',
        voiceHint: `Sensor membantu ${heroName} mendeteksi keadaan sekitar!`,
        image: makeSvg('#cffafe', '#06b6d4', '📡', 'SENSOR'),
      },
      {
        id: 'goal',
        en: targetName,
        idWord: `Misi ${targetName}`,
        emoji: targetEmoji,
        sfxType: 'star',
        voiceHint: `Selesaikan logika untuk membawa ${heroName} ke ${targetName}!`,
        image: makeSvg('#d1fae5', '#10b981', targetEmoji, 'MISI'),
      },
    ];
  }

  // Level 4 Kompleks
  return [
    {
      id: 'func',
      en: 'Function F1',
      idWord: 'Paket Fungsi F1',
      emoji: '📦',
      sfxType: 'sparkle',
      voiceHint: 'Fungsi F1 menyimpan beberapa langkah sekaligus agar bisa dipanggil ulang!',
      image: makeSvg('#ede9fe', '#7c3aed', '📦', 'F1'),
    },
    {
      id: 'var',
      en: 'Counter Variable',
      idWord: 'Variabel Penghitung',
      emoji: '🔢',
      sfxType: 'star',
      voiceHint: 'Variabel menyimpan angka atau skor yang terus bertambah!',
      image: makeSvg('#fef3c7', '#f59e0b', '🔢', 'SKOR++'),
    },
    {
      id: 'portal',
      en: 'Teleport Portal',
      idWord: 'Portal Teleportasi',
      emoji: '🌀',
      sfxType: 'up',
      voiceHint: 'Masuk portal biru untuk berpindah cepat ke portal pasangan!',
      image: makeSvg('#e0f2fe', '#0284c7', '🌀', 'PORTAL'),
    },
    {
      id: 'nested',
      en: 'Nested Loop',
      idWord: 'Loop Bersarang',
      emoji: '🧬',
      sfxType: 'right',
      voiceHint: 'Loop bersarang mengulang pola di dalam pola lain!',
      image: makeSvg('#fce7f3', '#ec4899', '🧬', 'LOOP+'),
    },
    {
      id: 'optimize',
      en: 'Optimization',
      idWord: 'Rute Terpendek',
      emoji: '⚡',
      sfxType: 'left',
      voiceHint: 'Programmer hebat mencari langkah paling singkat dan hemat energi!',
      image: makeSvg('#d1fae5', '#10b981', '⚡', 'CEPAT'),
    },
    {
      id: 'target',
      en: targetName,
      idWord: `Tujuan ${targetName}`,
      emoji: targetEmoji,
      sfxType: 'star',
      voiceHint: `Gunakan fungsi dan portal untuk mencapai ${targetName}!`,
      image: makeSvg('#fef9c3', '#eab308', targetEmoji, 'PRO'),
    },
  ];
}

function buildLogicChallenges(levelNum, modIdx, themeMeta) {
  const [, , , heroEmoji, heroName, targetEmoji, targetName, obstacleEmoji, collectibleEmoji] = themeMeta;

  if (levelNum === 1) {
    const pairs = [
      [
        { emoji: heroEmoji },
        { emoji: targetEmoji },
        { emoji: collectibleEmoji },
      ],
      [
        { emoji: '⬆️' },
        { emoji: '➡️' },
        { emoji: '⬇️' },
      ],
    ];
    const p1 = pairs[modIdx % pairs.length];
    return [
      {
        id: 'l1-pat-1',
        type: 'pattern',
        question: 'Gambar apa selanjutnya?',
        voicePrompt: 'Lihat polanya! Gambar apa yang cocok di kotak tanda tanya?',
        sequence: [p1[0], p1[1], p1[0]],
        correctId: 'b',
        options: [
          { id: 'b', emoji: p1[1].emoji },
          { id: 'a', emoji: p1[0].emoji },
          { id: 'c', emoji: p1[2].emoji },
        ],
      },
      {
        id: 'l1-cause-1',
        type: 'cause',
        question: `${heroName} mau ke kanan, pilih panah mana?`,
        voicePrompt: `${heroName} mau jalan ke sebelah kanan! Ketuk panah ke kanan!`,
        sequence: [{ emoji: heroEmoji }],
        correctId: 'right',
        options: [
          { id: 'right', emoji: '➡️', label: 'Kanan' },
          { id: 'left', emoji: '⬅️', label: 'Kiri' },
          { id: 'up', emoji: '⬆️', label: 'Atas' },
        ],
      },
      {
        id: 'l1-cause-2',
        type: 'cause',
        question: 'Jika hujan turun, kita pakai apa?',
        voicePrompt: 'Hujan turun! Pilih gambar payung ya!',
        sequence: [{ emoji: '🌧️' }],
        correctId: 'umb',
        options: [
          { id: 'umb', emoji: '☂️', label: 'Payung' },
          { id: 'rock', emoji: obstacleEmoji, label: 'Batu' },
          { id: 'ice', emoji: '🍦', label: 'Es Krim' },
        ],
      },
    ];
  }

  if (levelNum === 2) {
    return [
      {
        id: 'l2-seq-1',
        type: 'sequence',
        question: `Susun rute: Kanan ➡️, Bawah ⬇️, lalu ambil ${targetEmoji}!`,
        voicePrompt: `Ayo susun urutan langkahnya: kanan, lalu bawah, lalu ${targetName}!`,
        expectedOrder: ['r', 'd', 'goal'],
        steps: [
          { id: 'd', emoji: '⬇️', label: 'Bawah' },
          { id: 'goal', emoji: targetEmoji, label: targetName },
          { id: 'r', emoji: '➡️', label: 'Kanan' },
        ],
      },
      {
        id: 'l2-loop-1',
        type: 'pattern',
        question: '🔁 2x [➡️] sama dengan langkah mana?',
        voicePrompt: 'Ulangi dua kali panah kanan! Hasilnya yang mana?',
        sequence: [{ emoji: '🔁', sub: '2x' }, { emoji: '➡️' }],
        correctId: 'rr',
        options: [
          { id: 'rr', emoji: '➡️➡️', label: '2x Kanan', showLabel: true },
          { id: 'uu', emoji: '⬆️⬆️', label: '2x Atas', showLabel: true },
          { id: 'r', emoji: '➡️', label: '1x Kanan', showLabel: true },
        ],
      },
      {
        id: 'l2-pat-2',
        type: 'pattern',
        question: 'Lanjutkan pola langkah robot!',
        voicePrompt: 'Lihat pola langkahnya! Panah apa selanjutnya?',
        sequence: [{ emoji: '⬆️' }, { emoji: '➡️' }, { emoji: '⬆️' }],
        correctId: 'r',
        options: [
          { id: 'r', emoji: '➡️', label: 'Kanan', showLabel: true },
          { id: 'd', emoji: '⬇️', label: 'Bawah', showLabel: true },
          { id: 'l', emoji: '⬅️', label: 'Kiri', showLabel: true },
        ],
      },
    ];
  }

  if (levelNum === 3) {
    return [
      {
        id: 'l3-if-1',
        type: 'cause',
        question: `JIKA di depan ada ${obstacleEmoji}, MAKA ${heroName} harus?`,
        voicePrompt: `Jika di depan ada rintangan, maka ${heroName} harus apa?`,
        sequence: [{ emoji: obstacleEmoji, sub: 'JIKA' }],
        correctId: 'turn',
        options: [
          { id: 'turn', emoji: '↪️', label: 'Belok Hindari', showLabel: true },
          { id: 'hit', emoji: '💥', label: 'Tabrak Saja', showLabel: true },
          { id: 'stop', emoji: '😴', label: 'Tidur', showLabel: true },
        ],
      },
      {
        id: 'l3-debug-1',
        type: 'cause',
        question: 'Ada Bug 🐛! Supaya ke KANAN 2x, ganti 🐛 dengan apa?',
        visualNote: 'Perbaiki langkah yang salah!',
        voicePrompt: 'Ada bug! Supaya jalan ke kanan dua kali, ganti bug dengan panah mana?',
        sequence: [{ emoji: '➡️' }, { emoji: '🐛', sub: 'SALAH' }],
        correctId: 'r',
        options: [
          { id: 'r', emoji: '➡️', label: 'Ganti ➡️', showLabel: true },
          { id: 'l', emoji: '⬅️', label: 'Ganti ⬅️', showLabel: true },
          { id: 'd', emoji: '⬇️', label: 'Ganti ⬇️', showLabel: true },
        ],
      },
      {
        id: 'l3-seq-1',
        type: 'sequence',
        question: `Urutan dapat ${targetName}: Ambil Kunci 🔑, Buka Pintu 🔓, lalu ${targetEmoji}!`,
        voicePrompt: `Susun urutannya: ambil kunci, buka pintu, lalu ambil ${targetName}!`,
        expectedOrder: ['key', 'gate', 'goal'],
        steps: [
          { id: 'gate', emoji: '🔓', label: 'Buka Pintu' },
          { id: 'goal', emoji: targetEmoji, label: targetName },
          { id: 'key', emoji: '🔑', label: 'Ambil Kunci' },
        ],
      },
    ];
  }

  // Level 4 Kompleks
  return [
    {
      id: 'l4-func-1',
      type: 'pattern',
      question: '📦 F1 = [➡️ + ⬆️]. Jika panggil F1 dua kali?',
      visualNote: 'F1 + F1 = ?',
      voicePrompt: 'Jika fungsi F1 berisi kanan dan atas, lalu dipanggil dua kali, mana hasilnya?',
      sequence: [{ emoji: '📦', sub: 'F1' }, { emoji: '📦', sub: 'F1' }],
      correctId: 'ans',
      options: [
        { id: 'ans', emoji: '➡️⬆️➡️⬆️', label: '2x Paket F1', showLabel: true },
        { id: 'w1', emoji: '➡️➡️⬆️', label: 'Salah Urutan', showLabel: true },
        { id: 'w2', emoji: '⬅️⬇️⬅️⬇️', label: 'Terbalik', showLabel: true },
      ],
    },
    {
      id: 'l4-var-1',
      type: 'cause',
      question: `Skor awal = 0. Ambil 3 ${collectibleEmoji}, berapa Skor?`,
      voicePrompt: 'Skor awal nol. Setelah mengambil tiga bonus, berapa skor variabel sekarang?',
      sequence: [{ emoji: '🔢', sub: 'SKOR=0' }, { emoji: collectibleEmoji, sub: '+3' }],
      correctId: 's3',
      options: [
        { id: 's3', emoji: '3️⃣', label: 'Skor = 3', showLabel: true },
        { id: 's1', emoji: '1️⃣', label: 'Skor = 1', showLabel: true },
        { id: 's0', emoji: '0️⃣', label: 'Skor = 0', showLabel: true },
      ],
    },
    {
      id: 'l4-seq-1',
      type: 'sequence',
      question: `Susun urutan menuju ${targetName}: Jalan ➡️, Masuk Portal 🌀, Tiba di ${targetEmoji}!`,
      voicePrompt: `Susun urutannya: jalan ke kanan, masuk portal, lalu tiba di ${targetName}!`,
      expectedOrder: ['go', 'portal', 'win'],
      steps: [
        { id: 'portal', emoji: '🌀', label: 'Masuk Portal' },
        { id: 'win', emoji: targetEmoji, label: `Tiba di ${targetName}` },
        { id: 'go', emoji: '➡️', label: 'Jalan' },
      ],
    },
  ];
}

function buildQuizForModule(levelNum, themeMeta) {
  const [, , , heroEmoji, heroName, targetEmoji, targetName, obstacleEmoji] = themeMeta;

  if (levelNum === 1) {
    return [
      {
        id: 'q1',
        topic: 'Panah Atas',
        question: 'Mana panah ke ATAS?',
        voicePrompt: 'Mana panah ke atas? Ayo ketuk gambarnya!',
        visualPrompt: '⬆️ ?',
        correctId: 'up',
        options: [
          { id: 'up', emoji: '⬆️', image: makeSvg('#e0f2fe', '#38bdf8', '⬆️') },
          { id: 'down', emoji: '⬇️', image: makeSvg('#fef3c7', '#f59e0b', '⬇️') },
          { id: 'left', emoji: '⬅️', image: makeSvg('#fce7f3', '#ec4899', '⬅️') },
          { id: 'right', emoji: '➡️', image: makeSvg('#d1fae5', '#10b981', '➡️') },
        ],
      },
      {
        id: 'q2',
        topic: 'Panah Kanan',
        question: `${heroName} mau ke ${targetName} di sebelah kanan!`,
        voicePrompt: `${heroName} mau jalan ke kanan! Ketuk panah ke kanan!`,
        visualPrompt: `${heroEmoji} ➔ ${targetEmoji}`,
        correctId: 'right',
        options: [
          { id: 'left', emoji: '⬅️', image: makeSvg('#fce7f3', '#ec4899', '⬅️') },
          { id: 'right', emoji: '➡️', image: makeSvg('#d1fae5', '#10b981', '➡️') },
          { id: 'up', emoji: '⬆️', image: makeSvg('#e0f2fe', '#38bdf8', '⬆️') },
          { id: 'down', emoji: '⬇️', image: makeSvg('#fef3c7', '#f59e0b', '⬇️') },
        ],
      },
      {
        id: 'q3',
        topic: 'Pola Gambar',
        question: 'Mana yang cocok untuk melanjutkan pola?',
        voicePrompt: 'Lihat polanya! Mana gambar yang cocok?',
        visualPrompt: `${heroEmoji} ${targetEmoji} ${heroEmoji} ?`,
        correctId: 'target',
        options: [
          { id: 'target', emoji: targetEmoji, image: makeSvg('#fef9c3', '#eab308', targetEmoji) },
          { id: 'hero', emoji: heroEmoji, image: makeSvg('#ede9fe', '#8b5cf6', heroEmoji) },
          { id: 'obs', emoji: obstacleEmoji, image: makeSvg('#fee2e2', '#ef4444', obstacleEmoji) },
          { id: 'moon', emoji: '🌙', image: makeSvg('#e0e7ff', '#6366f1', '🌙') },
        ],
      },
      {
        id: 'q4',
        topic: 'Panah Bawah',
        question: 'Mana panah ke BAWAH?',
        voicePrompt: 'Satu lagi! Mana panah ke bawah?',
        visualPrompt: '⬇️ ?',
        correctId: 'down',
        options: [
          { id: 'up', emoji: '⬆️', image: makeSvg('#e0f2fe', '#38bdf8', '⬆️') },
          { id: 'right', emoji: '➡️', image: makeSvg('#d1fae5', '#10b981', '➡️') },
          { id: 'down', emoji: '⬇️', image: makeSvg('#fef3c7', '#f59e0b', '⬇️') },
          { id: 'left', emoji: '⬅️', image: makeSvg('#fce7f3', '#ec4899', '⬅️') },
        ],
      },
    ];
  }

  if (levelNum === 2) {
    return [
      {
        id: 'q1',
        topic: 'Loop 2x',
        question: 'Kode mana yang berarti 2 langkah ke kanan?',
        voicePrompt: 'Kode mana yang berarti dua langkah ke kanan?',
        visualPrompt: '🔁 2x ➡️',
        correctId: '2r',
        options: [
          { id: '2r', emoji: '➡️➡️', label: '2 Kanan', showLabel: true },
          { id: '2u', emoji: '⬆️⬆️', label: '2 Atas', showLabel: true },
          { id: '1r', emoji: '➡️', label: '1 Kanan', showLabel: true },
          { id: 'rl', emoji: '➡️⬅️', label: 'Kanan Kiri', showLabel: true },
        ],
      },
      {
        id: 'q2',
        topic: 'Rute Aman',
        question: `Di kanan ada ${obstacleEmoji}! Belok ke mana supaya aman?`,
        voicePrompt: 'Di kanan ada rintangan! Belok ke mana supaya aman?',
        visualPrompt: `${heroEmoji} ${obstacleEmoji}`,
        correctId: 'down',
        options: [
          { id: 'down', emoji: '⬇️', label: 'Turun Bawah', showLabel: true },
          { id: 'right', emoji: '➡️', label: 'Tabrak Kanan', showLabel: true },
          { id: 'stop', emoji: '🛑', label: 'Diam Saja', showLabel: true },
          { id: 'bug', emoji: '🐛', label: 'Bug', showLabel: true },
        ],
      },
      {
        id: 'q3',
        topic: 'Jalankan Kode',
        question: 'Tombol apa untuk menjalankan susunan blok kode?',
        voicePrompt: 'Tombol apa untuk menjalankan semua blok kode?',
        visualPrompt: '➡️ ⬇️ ➡️ ➔ ?',
        correctId: 'play',
        options: [
          { id: 'play', emoji: '▶️', label: 'Tombol Play', showLabel: true },
          { id: 'trash', emoji: '🗑️', label: 'Hapus', showLabel: true },
          { id: 'lock', emoji: '🔒', label: 'Kunci', showLabel: true },
          { id: 'sleep', emoji: '💤', label: 'Tidur', showLabel: true },
        ],
      },
    ];
  }

  if (levelNum === 3) {
    return [
      {
        id: 'q1',
        topic: 'Jika-Maka',
        question: 'JIKA lampu merah 🔴 menyala, MAKA?',
        voicePrompt: 'Jika lampu merah menyala, maka robot harus apa?',
        visualPrompt: '🔴 ➔ ?',
        correctId: 'stop',
        options: [
          { id: 'stop', emoji: '🛑', label: 'Berhenti', showLabel: true },
          { id: 'fast', emoji: '💨', label: 'Ngebut', showLabel: true },
          { id: 'jump', emoji: '🦘', label: 'Lompat', showLabel: true },
          { id: 'spin', emoji: '🌀', label: 'Berputar', showLabel: true },
        ],
      },
      {
        id: 'q2',
        topic: 'Debugging',
        question: 'Apa arti Bug 🐛 dalam coding?',
        voicePrompt: 'Apa arti bug dalam dunia coding?',
        visualPrompt: '🐛 = ?',
        correctId: 'err',
        options: [
          { id: 'err', emoji: '🔧', label: 'Kesalahan Kode', showLabel: true },
          { id: 'cake', emoji: '🎂', label: 'Kue Ulang Tahun', showLabel: true },
          { id: 'star', emoji: '⭐', label: 'Hadiah Bintang', showLabel: true },
          { id: 'car', emoji: '🚗', label: 'Mobil Cepat', showLabel: true },
        ],
      },
      {
        id: 'q3',
        topic: 'Kunci & Pintu',
        question: 'Sebelum melewati pintu terkunci 🚪, ambil apa?',
        voicePrompt: 'Sebelum membuka pintu terkunci, apa yang harus diambil dulu?',
        visualPrompt: '🚪 ➔ ?',
        correctId: 'key',
        options: [
          { id: 'key', emoji: '🔑', label: 'Kunci', showLabel: true },
          { id: 'rock', emoji: '🪨', label: 'Batu', showLabel: true },
          { id: 'cloud', emoji: '☁️', label: 'Awan', showLabel: true },
          { id: 'leaf', emoji: '🍃', label: 'Daun', showLabel: true },
        ],
      },
    ];
  }

  // Level 4 Kompleks
  return [
    {
      id: 'q1',
      topic: 'Fungsi F1',
      question: 'Mengapa programmer memakai Fungsi 📦 F1?',
      voicePrompt: 'Mengapa programmer memakai paket fungsi F1?',
      visualPrompt: '📦 F1',
      correctId: 'reuse',
      options: [
        { id: 'reuse', emoji: '🔁', label: 'Dipakai Ulang & Rapi', showLabel: true },
        { id: 'del', emoji: '🗑️', label: 'Menghapus Game', showLabel: true },
        { id: 'slow', emoji: '🐢', label: 'Membuat Lambat', showLabel: true },
        { id: 'off', emoji: '🔌', label: 'Mematikan Layar', showLabel: true },
      ],
    },
    {
      id: 'q2',
      topic: 'Variabel',
      question: 'Blok mana yang cocok untuk menyimpan Skor game?',
      voicePrompt: 'Blok mana yang berfungsi menyimpan skor di dalam game?',
      visualPrompt: 'Skor = 10',
      correctId: 'var',
      options: [
        { id: 'var', emoji: '🔢', label: 'Variabel', showLabel: true },
        { id: 'wall', emoji: '🧱', label: 'Tembok', showLabel: true },
        { id: 'portal', emoji: '🌀', label: 'Portal', showLabel: true },
        { id: 'bug', emoji: '🐛', label: 'Bug', showLabel: true },
      ],
    },
    {
      id: 'q3',
      topic: 'Optimasi',
      question: 'Mana kode paling singkat untuk maju 4 langkah ke kanan?',
      voicePrompt: 'Mana penulisan kode paling singkat untuk maju empat kali ke kanan?',
      visualPrompt: '➡️➡️➡️➡️ = ?',
      correctId: 'opt',
      options: [
        { id: 'opt', emoji: '🔁', label: 'Ulangi 4x [➡️]', showLabel: true },
        { id: 'long', emoji: '⬆️⬇️', label: 'Atas Bawah 4x', showLabel: true },
        { id: 'one', emoji: '➡️', label: '1x Kanan Saja', showLabel: true },
        { id: 'left', emoji: '⬅️', label: 'Ulangi 4x [⬅️]', showLabel: true },
      ],
    },
  ];
}

const LEVELS = [
  {
    levelNum: 1,
    levelLabel: 'Level 1 • Dasar (2–3 Thn)',
    themes: LEVEL_1_THEMES,
    colors: [
      ['from-sky-300 to-cyan-400', 'border-cyan-500'],
      ['from-amber-300 to-orange-400', 'border-orange-500'],
      ['from-pink-300 to-rose-400', 'border-rose-500'],
      ['from-emerald-300 to-green-400', 'border-green-500'],
    ],
  },
  {
    levelNum: 2,
    levelLabel: 'Level 2 • Menengah (4–6 Thn)',
    themes: LEVEL_2_THEMES,
    colors: [
      ['from-emerald-300 to-teal-400', 'border-teal-500'],
      ['from-indigo-300 to-blue-400', 'border-blue-500'],
      ['from-yellow-300 to-amber-400', 'border-amber-500'],
    ],
  },
  {
    levelNum: 3,
    levelLabel: 'Level 3 • Sulit (7–9 Thn)',
    themes: LEVEL_3_THEMES,
    colors: [
      ['from-purple-300 to-indigo-400', 'border-indigo-500'],
      ['from-rose-300 to-pink-400', 'border-pink-500'],
      ['from-cyan-300 to-sky-400', 'border-sky-500'],
    ],
  },
  {
    levelNum: 4,
    levelLabel: 'Level 4 • Kompleks (10–12 Thn)',
    themes: LEVEL_4_THEMES,
    colors: [
      ['from-amber-300 to-rose-400', 'border-rose-500'],
      ['from-violet-300 to-purple-500', 'border-purple-600'],
      ['from-teal-300 to-emerald-500', 'border-emerald-600'],
    ],
  },
];

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getSeriesForIndex(idx) {
  // Indices 0..11 -> Seri 1, 12..23 -> Seri 2, 24..35 -> Seri 3
  // Indices 36..45 -> Seri 1 (+10), 46..55 -> Seri 2 (+10), 56..65 -> Seri 3 (+10)
  // Indices 66..75 -> Seri 4 (10), 76..85 -> Seri 5 (10), 86..95 -> Seri 6 (10)
  if (idx < 12) return 'Seri 1';
  if (idx < 24) return 'Seri 2';
  if (idx < 36) return 'Seri 3';
  if (idx < 46) return 'Seri 1';
  if (idx < 56) return 'Seri 2';
  if (idx < 66) return 'Seri 3';
  if (idx < 76) return 'Seri 4';
  if (idx < 86) return 'Seri 5';
  return 'Seri 6';
}

function main() {
  const existingModules = JSON.parse(fs.readFileSync(MODULES_JSON_PATH, 'utf8'));
  const nonCoding = existingModules.filter((m) => m.category !== 'coding');

  const codingEntries = [];
  let createdFiles = 0;

  for (const lvl of LEVELS) {
    const levelEntries = [];
    lvl.themes.forEach((themeMeta, idx) => {
      const [title, titleEn, icon] = themeMeta;
      const id = `coding-l${lvl.levelNum}-${idx + 1}-${slugify(titleEn)}`;
      const fileName = `modul-${id}.json`;
      const dataUrl = `/data/${fileName}`;
      const [color, borderColor] = lvl.colors[idx % lvl.colors.length];
      const series = getSeriesForIndex(idx);

      const { theme, mazes } = buildMazesForModule(lvl.levelNum, idx, themeMeta);
      const items = buildItemsForModule(lvl.levelNum, idx, themeMeta);
      const logicChallenges = buildLogicChallenges(lvl.levelNum, idx, themeMeta);
      const quiz = buildQuizForModule(lvl.levelNum, themeMeta);

      const moduleDoc = {
        id,
        category: 'coding',
        levelNum: lvl.levelNum,
        series,
        title,
        titleEn,
        introId:
          lvl.levelNum === 1
            ? `Ayo bermain coding gambar ${title}!`
            : `Selamat datang di misi coding ${title}!`,
        theme,
        items,
        logicChallenges,
        mazes,
        quiz,
      };

      fs.writeFileSync(path.join(DATA_DIR, fileName), JSON.stringify(moduleDoc, null, 2));
      createdFiles += 1;

      levelEntries.push({
        id,
        category: 'coding',
        categoryTitle: 'Coding Anak',
        categoryIcon: '💻',
        level: lvl.levelLabel,
        levelNum: lvl.levelNum,
        series,
        title,
        subtitle: titleEn,
        description:
          lvl.levelNum === 1
            ? `Full gambar: belajar logika & arah ${title} sejak usia 2 tahun!`
            : `Latih algoritma, loop, logika & game D-Pad: ${title}!`,
        dataUrl,
        icon,
        color,
        borderColor,
        isPremium: idx >= 2,
        comingSoon: false,
      });
    });

    // Order cleanly by Seri 1..6 so first 2 of Seri 1 stay free
    const seriesOrder = { 'Seri 1': 1, 'Seri 2': 2, 'Seri 3': 3, 'Seri 4': 4, 'Seri 5': 5, 'Seri 6': 6 };
    levelEntries.sort((a, b) => seriesOrder[a.series] - seriesOrder[b.series]);
    codingEntries.push(...levelEntries);
  }

  const combined = [...nonCoding, ...codingEntries];
  fs.writeFileSync(MODULES_JSON_PATH, JSON.stringify(combined, null, 2));
  console.log(`Generated ${createdFiles} coding module JSON files. Total modules: ${combined.length}`);
}

main();
