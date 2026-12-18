import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');
const MODULES_PATH = path.join(DATA_DIR, 'modules.json');

const COLORS = [
  { color: 'from-purple-300 to-fuchsia-400', borderColor: 'border-fuchsia-500' },
  { color: 'from-emerald-300 to-teal-400', borderColor: 'border-teal-500' },
  { color: 'from-sky-300 to-blue-400', borderColor: 'border-blue-500' },
  { color: 'from-amber-300 to-orange-400', borderColor: 'border-orange-500' },
  { color: 'from-rose-300 to-pink-400', borderColor: 'border-pink-500' },
  { color: 'from-indigo-300 to-violet-400', borderColor: 'border-violet-500' },
];

function emojiSvg(emoji) {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='56%' dominant-baseline='middle' text-anchor='middle' font-size='84'>${encodeURIComponent(emoji)}</text></svg>`;
}

const SERIES = [
  {
    seriesNum: 12,
    seriesIcon: '🚀',
    themes: [
      ['Peluncuran Roket', 'Rocket Launch', '🚀', 'The powerful rocket blasted off into the dark sky.', 'Roket bertenaga besar itu meluncur ke langit gelap.', 'blasted', ['blast', 'blasted', 'blasting', 'blasts'], 'Gunakan "blasted" untuk kejadian peluncuran yang sudah berlangsung.'],
      ['Stasiun Luar Angkasa', 'Space Station', '🛰️', 'Astronauts float weightlessly inside the space station.', 'Astronot melayang tanpa bobot di dalam stasiun luar angkasa.', 'float', ['float', 'floats', 'floated', 'floating'], 'Subjek jamak "Astronauts" memakai "float".'],
      ['Bulan Purnama', 'Full Moon', '🌕', 'The bright full moon lights up the quiet night.', 'Bulan purnama yang terang menerangi malam yang tenang.', 'lights', ['light', 'lights', 'lit', 'lighting'], 'Subjek tunggal "The bright full moon" memakai "lights".'],
      ['Planet Merah Mars', 'Red Planet Mars', '🔴', 'Mars looks red because of iron dust on its surface.', 'Mars tampak merah karena debu besi di permukaannya.', 'looks', ['look', 'looks', 'looked', 'looking'], 'Subjek tunggal "Mars" memakai "looks".'],
      ['Cincin Saturnus', 'Saturn Rings', '🪐', 'Saturn has thousands of icy rings around it.', 'Saturnus memiliki ribuan cincin es di sekelilingnya.', 'has', ['have', 'has', 'had', 'having'], 'Subjek tunggal "Saturn" berpasangan dengan "has".'],
      ['Hujan Meteor', 'Meteor Shower', '☄️', 'We watched bright shooting stars cross the midnight sky.', 'Kami menyaksikan bintang jatuh terang melintasi langit tengah malam.', 'watched', ['watch', 'watched', 'watching', 'watches'], 'Gunakan "watched" untuk pengamatan yang sudah lewat.'],
      ['Teleskop Bintang', 'Star Telescope', '🔭', 'A telescope helps us see distant galaxies clearly.', 'Teleskop membantu kita melihat galaksi jauh dengan jelas.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Subjek tunggal "A telescope" memakai "helps".'],
      ['Baju Astronot', 'Space Suit', '🧑‍🚀', 'Space suits protect astronauts from extreme cold and heat.', 'Baju luar angkasa melindungi astronot dari dingin dan panas ekstrem.', 'protect', ['protect', 'protects', 'protected', 'protecting'], 'Subjek jamak "Space suits" memakai "protect".'],
      ['Gerhana Matahari', 'Solar Eclipse', '🌑', 'During a solar eclipse, the moon blocks the sun.', 'Saat gerhana matahari, bulan menutupi matahari.', 'blocks', ['block', 'blocks', 'blocked', 'blocking'], 'Subjek tunggal "the moon" memakai "blocks".'],
      ['Galaksi Bima Sakti', 'Milky Way', '🌌', 'Billions of stars shine inside our Milky Way galaxy.', 'Miliaran bintang bersinar di dalam galaksi Bima Sakti kita.', 'shine', ['shine', 'shines', 'shone', 'shining'], 'Subjek jamak "Billions of stars" memakai "shine".'],
      ['Robot Penjelajah', 'Mars Rover', '🤖', 'The rover collected rock samples on the Martian surface.', 'Robot penjelajah itu mengumpulkan sampel batu di permukaan Mars.', 'collected', ['collect', 'collected', 'collecting', 'collects'], 'Gunakan "collected" untuk misi yang sudah dilakukan.'],
      ['Rasi Bintang', 'Constellations', '✨', 'Sailors used constellations to navigate across dark oceans.', 'Pelaut menggunakan rasi bintang untuk bernavigasi di lautan gelap.', 'used', ['use', 'used', 'using', 'uses'], 'Gunakan "used" untuk kebiasaan pelaut di masa lalu.'],
    ],
  },
  {
    seriesNum: 13,
    seriesIcon: '🌊',
    themes: [
      ['Paus Biru', 'Blue Whale', '🐋', 'The blue whale is the largest animal on Earth.', 'Paus biru adalah hewan terbesar di Bumi.', 'is', ['is', 'am', 'are', 'were'], 'Subjek tunggal "The blue whale" berpasangan dengan "is".'],
      ['Lumba-Lumba Cerdas', 'Smart Dolphins', '🐬', 'Dolphins communicate using clicks and cheerful whistles.', 'Lumba-lumba berkomunikasi menggunakan suara klik dan siulan ceria.', 'communicate', ['communicate', 'communicates', 'communicated', 'communicating'], 'Subjek jamak "Dolphins" memakai "communicate".'],
      ['Penyu Laut', 'Sea Turtle', '🐢', 'Sea turtles swim thousands of miles to lay eggs.', 'Penyu laut berenang ribuan mil untuk bertelur.', 'swim', ['swim', 'swims', 'swam', 'swimming'], 'Subjek jamak "Sea turtles" memakai "swim".'],
      ['Gurita Pintar', 'Clever Octopus', '🐙', 'An octopus can change its skin color in seconds.', 'Gurita dapat mengubah warna kulitnya dalam hitungan detik.', 'change', ['change', 'changes', 'changed', 'changing'], 'Setelah "can", gunakan kata kerja dasar ("change").'],
      ['Hiu Penjaga Laut', 'Ocean Sharks', '🦈', 'Sharks help keep the ocean ecosystem balanced and healthy.', 'Hiu membantu menjaga ekosistem laut tetap seimbang dan sehat.', 'help', ['help', 'helps', 'helped', 'helping'], 'Subjek jamak "Sharks" memakai "help".'],
      ['Ubur-Ubur Bercahaya', 'Glowing Jellyfish', '🪼', 'Some jellyfish glow brightly in the deep dark sea.', 'Beberapa ubur-ubur bersinar terang di laut dalam yang gelap.', 'glow', ['glow', 'glows', 'glowed', 'glowing'], 'Subjek jamak "Some jellyfish" memakai "glow".'],
      ['Kepiting Pantai', 'Beach Crab', '🦀', 'Little crabs scuttle sideways across the wet sand.', 'Kepiting kecil berjalan menyamping di atas pasir basah.', 'scuttle', ['scuttle', 'scuttles', 'scuttled', 'scuttling'], 'Subjek jamak "Little crabs" memakai "scuttle".'],
      ['Kuda Laut', 'Seahorse', '🐴', 'Seahorses hold onto sea grass with their curly tails.', 'Kuda laut berpegangan pada lamun dengan ekornya yang melingkar.', 'hold', ['hold', 'holds', 'held', 'holding'], 'Subjek jamak "Seahorses" memakai "hold".'],
      ['Palung Laut Dalam', 'Deep Ocean Trench', '🌊', 'Submarines explore the deepest parts of the ocean.', 'Kapal selam menjelajahi bagian terdalam dari lautan.', 'explore', ['explore', 'explores', 'explored', 'exploring'], 'Subjek jamak "Submarines" memakai "explore".'],
      ['Mercusuar Pantai', 'Coastal Lighthouse', '🗼', 'The tall lighthouse guides ships safely through thick fog.', 'Mercusuar tinggi itu memandu kapal dengan aman melewati kabut tebal.', 'guides', ['guide', 'guides', 'guided', 'guiding'], 'Subjek tunggal "The tall lighthouse" memakai "guides".'],
      ['Ombak Berselancar', 'Surfing Waves', '🏄', 'Surfers ride the tall ocean waves with great balance.', 'Peselancar menaiki ombak laut yang tinggi dengan keseimbangan hebat.', 'ride', ['ride', 'rides', 'rode', 'riding'], 'Subjek jamak "Surfers" memakai "ride".'],
      ['Hutan Bakau', 'Mangrove Forest', '🌿', 'Mangrove roots protect coastlines from strong ocean waves.', 'Akar bakau melindungi garis pantai dari ombak laut yang kuat.', 'protect', ['protect', 'protects', 'protected', 'protecting'], 'Subjek jamak "Mangrove roots" memakai "protect".'],
    ],
  },
  {
    seriesNum: 14,
    seriesIcon: '🐾',
    themes: [
      ['Singa Savana', 'Savanna Lion', '🦁', 'Lions rest under shady trees during the hot afternoon.', 'Singa beristirahat di bawah pohon rindang pada siang yang panas.', 'rest', ['rest', 'rests', 'rested', 'resting'], 'Subjek jamak "Lions" memakai "rest".'],
      ['Gajah Pintar', 'Smart Elephant', '🐘', 'Elephants use their long trunks to drink and shower.', 'Gajah menggunakan belalai panjangnya untuk minum dan mandi.', 'use', ['use', 'uses', 'used', 'using'], 'Subjek jamak "Elephants" memakai "use".'],
      ['Jerapah Tinggi', 'Tall Giraffe', '🦒', 'Giraffes reach high leaves at the top of trees.', 'Jerapah menjangkau daun tinggi di puncak pohon.', 'reach', ['reach', 'reaches', 'reached', 'reaching'], 'Subjek jamak "Giraffes" memakai "reach".'],
      ['Cheetah Tercepat', 'Fastest Cheetah', '🐆', 'A cheetah runs faster than any other land animal.', 'Cheetah berlari lebih cepat daripada hewan darat lainnya.', 'runs', ['run', 'runs', 'ran', 'running'], 'Subjek tunggal "A cheetah" memakai "runs".'],
      ['Kanguru Australia', 'Australian Kangaroo', '🦘', 'Kangaroos carry their tiny babies in a warm pouch.', 'Kanguru membawa bayinya yang mungil di dalam kantong hangat.', 'carry', ['carry', 'carries', 'carried', 'carrying'], 'Subjek jamak "Kangaroos" memakai "carry".'],
      ['Panda Bambu', 'Bamboo Panda', '🐼', 'Giant pandas spend most of their day eating bamboo.', 'Panda raksasa menghabiskan sebagian besar harinya memakan bambu.', 'spend', ['spend', 'spends', 'spent', 'spending'], 'Subjek jamak "Giant pandas" memakai "spend".'],
      ['Elang Perkasa', 'Mighty Eagle', '🦅', 'An eagle spots its prey from high in the sky.', 'Elang melihat mangsanya dari ketinggian di langit.', 'spots', ['spot', 'spots', 'spotted', 'spotting'], 'Subjek tunggal "An eagle" memakai "spots".'],
      ['Burung Hantu Malam', 'Night Owl', '🦉', 'Owls hunt quietly in the forest after sunset.', 'Burung hantu berburu dengan tenang di hutan setelah matahari terbenam.', 'hunt', ['hunt', 'hunts', 'hunted', 'hunting'], 'Subjek jamak "Owls" memakai "hunt".'],
      ['Berang-Berang Sungai', 'River Beaver', '🦫', 'Beavers build strong dams across streams using branches.', 'Berang-berang membangun bendungan kuat di sungai menggunakan ranting.', 'build', ['build', 'builds', 'built', 'building'], 'Subjek jamak "Beavers" memakai "build".'],
      ['Orangutan Kalimantan', 'Borneo Orangutan', '🦧', 'Orangutans swing gracefully from branch to branch.', 'Orangutan berayun dengan anggun dari dahan ke dahan.', 'swing', ['swing', 'swings', 'swung', 'swinging'], 'Subjek jamak "Orangutans" memakai "swing".'],
      ['Komodo Raksasa', 'Komodo Dragon', '🦎', 'Komodo dragons live on sunny islands in Indonesia.', 'Komodo hidup di pulau-pulau cerah di Indonesia.', 'live', ['live', 'lives', 'lived', 'living'], 'Subjek jamak "Komodo dragons" memakai "live".'],
      ['Migrasi Burung', 'Bird Migration', '🦆', 'Flocks of birds fly south before winter arrives.', 'Kawanan burung terbang ke selatan sebelum musim dingin tiba.', 'fly', ['fly', 'flies', 'flew', 'flying'], 'Subjek jamak "Flocks of birds" memakai "fly".'],
    ],
  },
  {
    seriesNum: 15,
    seriesIcon: '🌦️',
    themes: [
      ['Prakiraan Cuaca', 'Weather Forecast', '📺', 'The weather report says it will be sunny tomorrow.', 'Prakiraan cuaca mengatakan besok akan cerah.', 'will', ['will', 'did', 'was', 'were'], 'Gunakan "will" untuk prediksi masa depan ("tomorrow").'],
      ['Angin Kencang', 'Strong Wind', '💨', 'Strong winds blew the autumn leaves across the yard.', 'Angin kencang meniup daun musim gugur melintasi halaman.', 'blew', ['blow', 'blew', 'blown', 'blows'], 'Bentuk lampau dari "blow" adalah "blew".'],
      ['Petir & Guntur', 'Thunder & Lightning', '⚡', 'We always see bright lightning before we hear thunder.', 'Kita selalu melihat kilat terang sebelum mendengar guntur.', 'hear', ['hear', 'hears', 'heard', 'hearing'], 'Subjek "we" memakai "hear".'],
      ['Salju Pertama', 'First Snow', '❄️', 'Soft white snowflakes covered the quiet mountain town.', 'Kepingan salju putih lembut menutupi kota pegunungan yang tenang.', 'covered', ['cover', 'covered', 'covering', 'covers'], 'Gunakan "covered" untuk kejadian yang sudah berlalu.'],
      ['Kabut Pagi', 'Morning Fog', '🌫️', 'Thick fog makes it hard for drivers to see clearly.', 'Kabut tebal membuat pengemudi sulit melihat dengan jelas.', 'makes', ['make', 'makes', 'made', 'making'], 'Subjek tunggal "Thick fog" memakai "makes".'],
      ['Gelombang Panas', 'Heat Wave', '🥵', 'Stay in the shade when the afternoon sun feels hot.', 'Tetaplah di tempat teduh saat matahari siang terasa panas.', 'Stay', ['Stay', 'Stays', 'Stayed', 'Staying'], 'Kalimat perintah diawali kata kerja dasar ("Stay").'],
      ['Musim Hujan', 'Rainy Season', '☔', 'Carry an umbrella in your bag during the rainy season.', 'Bawa payung di tasmu selama musim hujan.', 'Carry', ['Carry', 'Carries', 'Carried', 'Carrying'], 'Kalimat perintah diawali kata kerja dasar ("Carry").'],
      ['Awan Cumulus', 'Cumulus Clouds', '☁️', 'Fluffy white clouds look like soft cotton in the sky.', 'Awan putih lembut terlihat seperti kapas halus di langit.', 'look', ['look', 'looks', 'looked', 'looking'], 'Subjek jamak "Fluffy white clouds" memakai "look".'],
      ['Angin Tornado', 'Tornado Wind', '🌪️', 'Storm sirens warn people to find a safe shelter.', 'Sirene badai memperingatkan orang untuk mencari tempat berlindung aman.', 'warn', ['warn', 'warns', 'warned', 'warning'], 'Subjek jamak "Storm sirens" memakai "warn".'],
      ['Termometer Suhu', 'Temperature Gauge', '🌡️', 'A thermometer measures how hot or cold the air is.', 'Termometer mengukur seberapa panas atau dingin udara.', 'measures', ['measure', 'measures', 'measured', 'measuring'], 'Subjek tunggal "A thermometer" memakai "measures".'],
      ['Iklim Tropis', 'Tropical Climate', '🌴', 'Indonesia enjoys warm tropical weather all year round.', 'Indonesia menikmati cuaca tropis yang hangat sepanjang tahun.', 'enjoys', ['enjoy', 'enjoys', 'enjoyed', 'enjoying'], 'Subjek tunggal "Indonesia" memakai "enjoys".'],
      ['Menjaga Iklim', 'Climate Care', '🌬️', 'Using clean wind energy helps protect our planet.', 'Menggunakan energi angin bersih membantu melindungi planet kita.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Using clean wind energy" memakai "helps".'],
    ],
  },
  {
    seriesNum: 16,
    seriesIcon: '🏗️',
    themes: [
      ['Jembatan Gantung', 'Suspension Bridge', '🌉', 'Strong steel cables hold the long bridge above the river.', 'Kabel baja kuat menahan jembatan panjang di atas sungai.', 'hold', ['hold', 'holds', 'held', 'holding'], 'Subjek jamak "Strong steel cables" memakai "hold".'],
      ['Rumah Ramah Lingkungan', 'Eco House', '🏡', 'Green roofs keep houses cool during hot summer days.', 'Atap hijau menjaga rumah tetap sejuk saat hari musim panas.', 'keep', ['keep', 'keeps', 'kept', 'keeping'], 'Subjek jamak "Green roofs" memakai "keep".'],
      ['Terowongan Bawah Tanah', 'Underground Tunnel', '🚇', 'Subway trains travel quickly through underground tunnels.', 'Kereta bawah tanah melaju cepat melalui terowongan bawah tanah.', 'travel', ['travel', 'travels', 'traveled', 'traveling'], 'Subjek jamak "Subway trains" memakai "travel".'],
      ['Menara Jam', 'Clock Tower', '🕰️', 'The famous clock tower chimes loudly every single hour.', 'Menara jam terkenal itu berdentang keras setiap jam.', 'chimes', ['chime', 'chimes', 'chimed', 'chiming'], 'Subjek tunggal "The famous clock tower" memakai "chimes".'],
      ['Kincir Angin', 'Windmill', '🎡', 'Old windmills pumped water and ground grain for farmers.', 'Kincir angin tua memompa air dan menggiling biji-bijian untuk petani.', 'pumped', ['pump', 'pumped', 'pumping', 'pumps'], 'Gunakan "pumped" untuk fungsi di masa lalu.'],
      ['Stadion Megah', 'Grand Stadium', '🏟️', 'Thousands of fans cheered inside the modern stadium.', 'Ribuan penggemar bersorak di dalam stadion modern.', 'cheered', ['cheer', 'cheered', 'cheering', 'cheers'], 'Gunakan "cheered" untuk acara yang sudah berlangsung.'],
      ['Rumah Pohon', 'Treehouse', '🪵', 'Dad built a cozy wooden treehouse in our backyard.', 'Ayah membangun rumah pohon kayu yang nyaman di halaman belakang.', 'built', ['build', 'built', 'building', 'builds'], 'Bentuk lampau dari "build" adalah "built".'],
      ['Bendungan Air', 'Water Dam', '🌊', 'Dams store river water and generate clean electricity.', 'Bendungan menyimpan air sungai dan menghasilkan listrik bersih.', 'store', ['store', 'stores', 'stored', 'storing'], 'Subjek jamak "Dams" memakai "store".'],
      ['Arsitek Muda', 'Young Architect', '📐', 'Architects sketch careful blueprints before building begins.', 'Arsitek menggambar cetak biru dengan teliti sebelum pembangunan dimulai.', 'sketch', ['sketch', 'sketches', 'sketched', 'sketching'], 'Subjek jamak "Architects" memakai "sketch".'],
      ['Taman Kota', 'City Park', '⛲', 'Fountains and shady benches make city parks relaxing.', 'Air mancur dan bangku rindang membuat taman kota menenangkan.', 'make', ['make', 'makes', 'made', 'making'], 'Subjek jamak "Fountains and shady benches" memakai "make".'],
      ['Sekolah Masa Depan', 'Future School', '🏫', 'Bright classrooms with gardens help students feel happy.', 'Ruang kelas cerah dengan taman membantu siswa merasa senang.', 'help', ['help', 'helps', 'helped', 'helping'], 'Subjek jamak "Bright classrooms" memakai "help".'],
      ['Rumah Adat', 'Traditional House', '🏘️', 'Wooden traditional houses show clever local design.', 'Rumah adat kayu menunjukkan desain lokal yang cerdas.', 'show', ['show', 'shows', 'showed', 'showing'], 'Subjek jamak "Wooden traditional houses" memakai "show".'],
    ],
  },
  {
    seriesNum: 17,
    seriesIcon: '🩺',
    themes: [
      ['Detak Jantung', 'Heartbeat', '❤️', 'Your heart pumps blood to every part of your body.', 'Jantungmu memompa darah ke setiap bagian tubuhmu.', 'pumps', ['pump', 'pumps', 'pumped', 'pumping'], 'Subjek tunggal "Your heart" memakai "pumps".'],
      ['Paru-Paru Sehat', 'Healthy Lungs', '🫁', 'Deep breaths fill your lungs with fresh oxygen.', 'Napas dalam mengisi paru-parumu dengan oksigen segar.', 'fill', ['fill', 'fills', 'filled', 'filling'], 'Subjek jamak "Deep breaths" memakai "fill".'],
      ['Otak Cerdas', 'Smart Brain', '🧠', 'Your brain sends fast messages along your nerves.', 'Otakmu mengirim pesan cepat di sepanjang sarafmu.', 'sends', ['send', 'sends', 'sent', 'sending'], 'Subjek tunggal "Your brain" memakai "sends".'],
      ['Tulang Kuat', 'Strong Bones', '🦴', 'Milk and sunlight help our bones grow strong.', 'Susu dan sinar matahari membantu tulang kita tumbuh kuat.', 'help', ['help', 'helps', 'helped', 'helping'], 'Subjek jamak "Milk and sunlight" memakai "help".'],
      ['Merawat Gigi', 'Dental Care', '🪥', 'Brush your teeth twice a day to prevent cavities.', 'Sikat gigimu dua kali sehari untuk mencegah gigi berlubang.', 'Brush', ['Brush', 'Brushes', 'Brushed', 'Brushing'], 'Kalimat perintah diawali kata kerja dasar ("Brush").'],
      ['Cuci Tangan', 'Wash Hands', '🧼', 'Washing hands with soap removes invisible germs.', 'Mencuci tangan dengan sabun menghilangkan kuman tak terlihat.', 'removes', ['remove', 'removes', 'removed', 'removing'], 'Frasa tunggal "Washing hands with soap" memakai "removes".'],
      ['Mata Jernih', 'Clear Vision', '👀', 'Rest your eyes every twenty minutes when reading screens.', 'Istirahatkan matamu setiap dua puluh menit saat menatap layar.', 'Rest', ['Rest', 'Rests', 'Rested', 'Resting'], 'Kalimat perintah diawali kata kerja dasar ("Rest").'],
      ['Vitamin Buah', 'Fruit Vitamins', '🍊', 'Oranges contain vitamin C that boosts your immunity.', 'Jeruk mengandung vitamin C yang meningkatkan daya tahan tubuhmu.', 'contain', ['contain', 'contains', 'contained', 'containing'], 'Subjek jamak "Oranges" memakai "contain".'],
      ['Pertolongan Pertama', 'First Aid', '🩹', 'Clean a small scrape gently before putting on a bandage.', 'Bersihkan luka kecil dengan lembut sebelum menempelkan plester.', 'Clean', ['Clean', 'Cleans', 'Cleaned', 'Cleaning'], 'Kalimat instruksi diawali kata kerja dasar ("Clean").'],
      ['Dokter Gigi', 'Friendly Dentist', '🦷', 'The dentist checked my teeth and smiled warmly.', 'Dokter gigi memeriksa gigiku dan tersenyum hangat.', 'checked', ['check', 'checked', 'checking', 'checks'], 'Gunakan "checked" untuk pemeriksaan yang sudah selesai.'],
      ['Postur Tubuh', 'Good Posture', '🧍', 'Sitting up straight protects your back and neck.', 'Duduk tegak melindungi punggung dan lehermu.', 'protects', ['protect', 'protects', 'protected', 'protecting'], 'Frasa tunggal "Sitting up straight" memakai "protects".'],
      ['Tertawa Sehat', 'Healthy Laughter', '😄', 'Laughing with friends reduces stress and boosts mood.', 'Tertawa bersama teman mengurangi stres dan meningkatkan suasana hati.', 'reduces', ['reduce', 'reduces', 'reduced', 'reducing'], 'Frasa tunggal "Laughing with friends" memakai "reduces".'],
    ],
  },
  {
    seriesNum: 18,
    seriesIcon: '💰',
    themes: [
      ['Menabung di Celengan', 'Piggy Bank', '🐷', 'Saving a little money every week builds a good habit.', 'Menabung sedikit uang setiap minggu membangun kebiasaan baik.', 'builds', ['build', 'builds', 'built', 'building'], 'Frasa tunggal "Saving a little money" memakai "builds".'],
      ['Kebutuhan vs Keinginan', 'Needs vs Wants', '⚖️', 'Smart shoppers buy what they need before what they want.', 'Pembeli cerdas membeli apa yang dibutuhkan sebelum yang diinginkan.', 'buy', ['buy', 'buys', 'bought', 'buying'], 'Subjek jamak "Smart shoppers" memakai "buy".'],
      ['Bazar Sekolah', 'School Bazaar', '🛍️', 'Our class sold handmade bookmarks at the school bazaar.', 'Kelas kami menjual pembatas buku buatan tangan di bazar sekolah.', 'sold', ['sell', 'sold', 'selling', 'sells'], 'Bentuk lampau dari "sell" adalah "sold".'],
      ['Membuat Anggaran', 'Making a Budget', '📒', 'A simple budget helps you track your pocket money.', 'Anggaran sederhana membantumu mencatat uang sakumu.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Subjek tunggal "A simple budget" memakai "helps".'],
      ['Stan Limun', 'Lemonade Stand', '🍋', 'Two friends opened a sunny lemonade stand on Saturday.', 'Dua sahabat membuka stan limun yang cerah pada hari Sabtu.', 'opened', ['open', 'opened', 'opening', 'opens'], 'Gunakan "opened" untuk kejadian hari Sabtu lalu.'],
      ['Membandingkan Harga', 'Comparing Prices', '🏷️', 'Check the price tag carefully before you pay.', 'Periksa label harga dengan teliti sebelum kamu membayar.', 'Check', ['Check', 'Checks', 'Checked', 'Checking'], 'Kalimat perintah diawali kata kerja dasar ("Check").'],
      ['Rekening Tabungan', 'Savings Account', '🏦', 'Banks keep your savings safe and organized.', 'Bank menjaga tabunganmu tetap aman dan rapi.', 'keep', ['keep', 'keeps', 'kept', 'keeping'], 'Subjek jamak "Banks" memakai "keep".'],
      ['Berbagi Donasi', 'Sharing Charity', '🎁', 'Donating old toys brings joy to other children.', 'Menyumbangkan mainan lama membawa kebahagiaan bagi anak-anak lain.', 'brings', ['bring', 'brings', 'brought', 'bringing'], 'Frasa tunggal "Donating old toys" memakai "brings".'],
      ['Kerja Keras', 'Hard Work', '🛠️', 'Earning pocket money by helping at home feels rewarding.', 'Mendapatkan uang saku dengan membantu di rumah terasa membanggakan.', 'feels', ['feel', 'feels', 'felt', 'feeling'], 'Frasa tunggal "Earning pocket money" memakai "feels".'],
      ['Menghitung Kembalian', 'Counting Change', '🪙', 'Always count your change after buying something.', 'Selalu hitung uang kembalianmu setelah membeli sesuatu.', 'count', ['count', 'counts', 'counted', 'counting'], 'Setelah "Always" pada kalimat perintah, gunakan "count".'],
      ['Tujuan Menabung', 'Saving Goals', '🎯', 'She saved for three months to buy a new bicycle.', 'Dia menabung selama tiga bulan untuk membeli sepeda baru.', 'saved', ['save', 'saved', 'saving', 'saves'], 'Gunakan "saved" untuk proses menabung yang sudah selesai.'],
      ['Ide Bisnis Kecil', 'Mini Business Idea', '💡', 'Creative kids turn simple hobbies into fun projects.', 'Anak-anak kreatif mengubah hobi sederhana menjadi proyek seru.', 'turn', ['turn', 'turns', 'turned', 'turning'], 'Subjek jamak "Creative kids" memakai "turn".'],
    ],
  },
  {
    seriesNum: 19,
    seriesIcon: '✈️',
    themes: [
      ['Kereta Cepat', 'High-Speed Train', '🚄', 'Bullet trains glide smoothly at three hundred kilometers per hour.', 'Kereta cepat meluncur mulus pada kecepatan tiga ratus kilometer per jam.', 'glide', ['glide', 'glides', 'glided', 'gliding'], 'Subjek jamak "Bullet trains" memakai "glide".'],
      ['Kapal Feri', 'Ferry Boat', '⛴️', 'The large ferry carried cars and passengers across the strait.', 'Kapal feri besar itu membawa mobil dan penumpang menyeberangi selat.', 'carried', ['carry', 'carried', 'carrying', 'carries'], 'Bentuk lampau dari "carry" adalah "carried".'],
      ['Balon Udara', 'Hot Air Balloon', '🎈', 'Colorful balloons floated peacefully above the green valley.', 'Balon warna-warni melayang damai di atas lembah hijau.', 'floated', ['float', 'floated', 'floating', 'floats'], 'Gunakan "floated" untuk kejadian yang sudah lewat.'],
      ['Bus Sekolah', 'School Bus', '🚌', 'The yellow school bus stops at our corner every morning.', 'Bus sekolah kuning itu berhenti di sudut jalan kami setiap pagi.', 'stops', ['stop', 'stops', 'stopped', 'stopping'], 'Subjek tunggal "The yellow school bus" memakai "stops".'],
      ['Sepeda Listrik', 'Electric Bike', '🚲', 'Electric bikes help commuters travel without air pollution.', 'Sepeda listrik membantu komuter bepergian tanpa polusi udara.', 'help', ['help', 'helps', 'helped', 'helping'], 'Subjek jamak "Electric bikes" memakai "help".'],
      ['Pesawat Terbang', 'Airplane Flight', '✈️', 'The airplane climbed above the fluffy white clouds.', 'Pesawat terbang itu naik di atas awan putih yang lembut.', 'climbed', ['climb', 'climbed', 'climbing', 'climbs'], 'Gunakan "climbed" untuk penerbangan yang sudah berlangsung.'],
      ['Pelabuhan Sibuk', 'Busy Harbor', '⚓', 'Cargo ships unload containers at the busy harbor.', 'Kapal kargo menurunkan peti kemas di pelabuhan yang sibuk.', 'unload', ['unload', 'unloads', 'unloaded', 'unloading'], 'Subjek jamak "Cargo ships" memakai "unload".'],
      ['Rambu Lalu Lintas', 'Traffic Signs', '🚦', 'Red traffic lights tell drivers to stop safely.', 'Lampu lalu lintas merah memberi tahu pengemudi untuk berhenti dengan aman.', 'tell', ['tell', 'tells', 'told', 'telling'], 'Subjek jamak "Red traffic lights" memakai "tell".'],
      ['Sabuk Pengaman', 'Seat Belt', '💺', 'Fasten your seat belt before the car starts moving.', 'Kencangkan sabuk pengamanmu sebelum mobil mulai bergerak.', 'Fasten', ['Fasten', 'Fastens', 'Fastened', 'Fastening'], 'Kalimat perintah diawali kata kerja dasar ("Fasten").'],
      ['Stasiun Bawah Tanah', 'Metro Station', '🚇', 'Maps at the station show every train line clearly.', 'Peta di stasiun menunjukkan setiap jalur kereta dengan jelas.', 'show', ['show', 'shows', 'showed', 'showing'], 'Subjek jamak "Maps" memakai "show".'],
      ['Truk Pemadam', 'Fire Truck', '🚒', 'Firefighters drive red trucks quickly to help people.', 'Pemadam kebakaran mengendarai truk merah dengan cepat untuk menolong orang.', 'drive', ['drive', 'drives', 'drove', 'driving'], 'Subjek jamak "Firefighters" memakai "drive".'],
      ['Peta Perjalanan', 'Travel Map', '🗺️', 'We planned our route carefully before leaving home.', 'Kami merencanakan rute dengan teliti sebelum berangkat dari rumah.', 'planned', ['plan', 'planned', 'planning', 'plans'], 'Bentuk lampau dari "plan" adalah "planned".'],
    ],
  },
  {
    seriesNum: 20,
    seriesIcon: '📚',
    themes: [
      ['Kancil & Buaya', 'Mouse Deer', '🦌', 'The clever mouse deer tricked the crocodiles to cross.', 'Kancil yang cerdik mengelabui buaya untuk menyeberang.', 'tricked', ['trick', 'tricked', 'tricking', 'tricks'], 'Gunakan "tricked" untuk cerita dongeng masa lampau.'],
      ['Kura-Kura & Kelinci', 'Tortoise & Hare', '🐢', 'Slow and steady steps helped the tortoise win the race.', 'Langkah pelan dan mantap membantu kura-kura memenangkan lomba.', 'helped', ['help', 'helped', 'helping', 'helps'], 'Gunakan "helped" untuk kisah fabel yang sudah terjadi.'],
      ['Semut & Belalang', 'Ant & Grasshopper', '🐜', 'Hardworking ants stored food before winter arrived.', 'Semut yang rajin menyimpan makanan sebelum musim dingin tiba.', 'stored', ['store', 'stored', 'storing', 'stores'], 'Gunakan "stored" untuk kisah masa lampau.'],
      ['Puisi Pendek', 'Short Poem', '✒️', 'Rhyming words make short poems fun to read aloud.', 'Kata-kata berima membuat puisi pendek seru dibaca keras.', 'make', ['make', 'makes', 'made', 'making'], 'Subjek jamak "Rhyming words" memakai "make".'],
      ['Tokoh Utama', 'Main Character', '🦸', 'Brave characters face challenges and learn important lessons.', 'Tokoh pemberani menghadapi tantangan dan belajar pelajaran penting.', 'face', ['face', 'faces', 'faced', 'facing'], 'Subjek jamak "Brave characters" memakai "face".'],
      ['Latar Cerita', 'Story Setting', '🏞️', 'A vivid setting helps readers picture the story world.', 'Latar yang hidup membantu pembaca membayangkan dunia cerita.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Subjek tunggal "A vivid setting" memakai "helps".'],
      ['Pesan Moral', 'Moral Lesson', '💎', 'Every fable teaches a valuable lesson about life.', 'Setiap fabel mengajarkan pelajaran berharga tentang kehidupan.', 'teaches', ['teach', 'teaches', 'taught', 'teaching'], 'Subjek tunggal "Every fable" memakai "teaches".'],
      ['Perpustakaan Kota', 'City Library', '📚', 'I borrowed three adventure books from the library.', 'Aku meminjam tiga buku petualangan dari perpustakaan.', 'borrowed', ['borrow', 'borrowed', 'borrowing', 'borrows'], 'Gunakan "borrowed" untuk kejadian yang sudah lewat.'],
      ['Surat untuk Sahabat', 'Letter to Friend', '✉️', 'She mailed a cheerful postcard to her pen pal.', 'Dia mengirim kartu pos ceria kepada sahabat penanya.', 'mailed', ['mail', 'mailed', 'mailing', 'mails'], 'Gunakan "mailed" untuk kejadian yang sudah berlangsung.'],
      ['Kamus Bahasa', 'Language Dictionary', '📖', 'A dictionary explains the meaning and spelling of words.', 'Kamus menjelaskan arti dan ejaan kata-kata.', 'explains', ['explain', 'explains', 'explained', 'explaining'], 'Subjek tunggal "A dictionary" memakai "explains".'],
      ['Klub Buku', 'Book Club', '🪑', 'Friends meet every Friday to discuss their favorite chapters.', 'Teman-teman bertemu setiap Jumat untuk membahas bab favorit mereka.', 'meet', ['meet', 'meets', 'met', 'meeting'], 'Subjek jamak "Friends" memakai "meet".'],
      ['Akhir Bahagia', 'Happy Ending', '🌈', 'The villagers celebrated together at the end of the tale.', 'Penduduk desa merayakan bersama di akhir kisah.', 'celebrated', ['celebrate', 'celebrated', 'celebrating', 'celebrates'], 'Gunakan "celebrated" untuk akhir cerita masa lampau.'],
    ],
  },
  {
    seriesNum: 21,
    seriesIcon: '🤝',
    themes: [
      ['Ketua Kelas', 'Class Leader', '🎖️', 'A good leader listens carefully to everyone in class.', 'Ketua kelas yang baik mendengarkan setiap orang di kelas dengan saksama.', 'listens', ['listen', 'listens', 'listened', 'listening'], 'Subjek tunggal "A good leader" memakai "listens".'],
      ['Sahabat Baru', 'New Friend', '👋', 'Say hello and smile to welcome a new student.', 'Ucapkan halo dan tersenyumlah untuk menyambut siswa baru.', 'Say', ['Say', 'Says', 'Said', 'Saying'], 'Kalimat ajakan diawali kata kerja dasar ("Say").'],
      ['Berbagi Tugas', 'Sharing Duties', '🧹', 'Cleaning the classroom together finishes the job faster.', 'Membersihkan kelas bersama menyelesaikan pekerjaan lebih cepat.', 'finishes', ['finish', 'finishes', 'finished', 'finishing'], 'Frasa tunggal "Cleaning the classroom together" memakai "finishes".'],
      ['Meminta Maaf', 'Saying Sorry', '💐', 'Saying sorry sincerely helps mend a broken friendship.', 'Meminta maaf dengan tulus membantu memperbaiki persahabatan.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Saying sorry sincerely" memakai "helps".'],
      ['Mengucapkan Terima Kasih', 'Saying Thanks', '🙏', 'Thanking people shows that you appreciate their kindness.', 'Berterima kasih menunjukkan bahwa kamu menghargai kebaikan mereka.', 'shows', ['show', 'shows', 'showed', 'showing'], 'Frasa tunggal "Thanking people" memakai "shows".'],
      ['Mendengarkan Aktif', 'Active Listening', '👂', 'Look at the speaker when someone is talking to you.', 'Tatap pembicara saat seseorang sedang berbicara kepadamu.', 'Look', ['Look', 'Looks', 'Looked', 'Looking'], 'Kalimat perintah diawali kata kerja dasar ("Look").'],
      ['Mengatasi Konflik', 'Solving Conflict', '🕊️', 'Calmly talking about a problem helps everyone feel heard.', 'Membicarakan masalah dengan tenang membantu semua merasa didengar.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Calmly talking..." memakai "helps".'],
      ['Jujur Selalu', 'Always Honest', '💎', 'Telling the truth builds strong trust among friends.', 'Mengatakan kebenaran membangun kepercayaan kuat di antara teman.', 'builds', ['build', 'builds', 'built', 'building'], 'Frasa tunggal "Telling the truth" memakai "builds".'],
      ['Saling Menghargai', 'Mutual Respect', '🙌', 'Everyone deserves kindness and respect at school.', 'Setiap orang berhak mendapatkan kebaikan dan rasa hormat di sekolah.', 'deserves', ['deserve', 'deserves', 'deserved', 'deserving'], 'Kata ganti tunggal "Everyone" memakai "deserves".'],
      ['Semangat Pantang Menyerah', 'Never Give Up', '🔥', 'Keep trying even if your first attempt is not perfect.', 'Teruslah mencoba meskipun percobaan pertamamu belum sempurna.', 'Keep', ['Keep', 'Keeps', 'Kept', 'Keeping'], 'Kalimat penyemangat diawali kata kerja dasar ("Keep").'],
      ['Acara Perpisahan', 'Farewell Party', '🎉', 'We signed yearbooks and promised to stay in touch.', 'Kami menandatangani buku tahunan dan berjanji tetap berhubungan.', 'signed', ['sign', 'signed', 'signing', 'signs'], 'Gunakan "signed" untuk acara yang sudah berlangsung.'],
      ['Siap Melangkah', 'Ready to Grow', '🌱', 'You have learned so much and are ready for more.', 'Kamu sudah belajar banyak dan siap untuk hal lebih besar.', 'are', ['is', 'am', 'are', 'was'], 'Subjek "You" berpasangan dengan "are".'],
    ],
  },
];

const modules = JSON.parse(fs.readFileSync(MODULES_PATH, 'utf8'));
const existingIds = new Set(modules.map((m) => m.id));
let addedCount = 0;

for (const s of SERIES) {
  s.themes.forEach((t, idx) => {
    const themeNum = idx + 1;
    const id = `l5-s${s.seriesNum}-t${themeNum}`;
    const [title, subtitle, icon, en1, id1, gramAns, gramOpts, gramTip] = t;
    const colorScheme = COLORS[(s.seriesNum + idx) % COLORS.length];

    const moduleJson = {
      id,
      title,
      titleEn: subtitle,
      introId: `Ayo baca dan pahami cerita tentang ${title}!`,
      items: [
        { id: `${id}-1`, en: subtitle, idWord: title, sentence: en1, sentenceId: id1, image: emojiSvg(icon) },
        { id: `${id}-2`, en: 'First', idWord: 'Pertama', sentence: `First, we explore ${subtitle.toLowerCase()} together.`, sentenceId: `Pertama, kita menjelajahi ${title.toLowerCase()} bersama.`, image: emojiSvg(s.seriesIcon) },
        { id: `${id}-3`, en: 'Next', idWord: 'Berikutnya', sentence: `Next, we practice new English sentences with confidence.`, sentenceId: `Berikutnya, kita berlatih kalimat bahasa Inggris baru dengan percaya diri.`, image: emojiSvg('✨') },
        { id: `${id}-4`, en: 'Finally', idWord: 'Akhirnya', sentence: `Finally, we can share this story clearly with our friends.`, sentenceId: `Akhirnya, kita bisa membagikan kisah ini dengan jelas kepada teman-teman.`, image: emojiSvg('🌟') },
      ],
      grammar: [
        {
          prompt: en1.replace(new RegExp(`\\b${gramAns}\\b`, 'i'), '___'),
          answer: gramAns,
          options: gramOpts,
          tip: `💡 ${gramTip}`,
        },
      ],
    };

    fs.writeFileSync(path.join(DATA_DIR, `modul-${id}.json`), JSON.stringify(moduleJson, null, 2));

    if (!existingIds.has(id)) {
      modules.push({
        id,
        category: 'english',
        categoryTitle: 'Bahasa Inggris',
        categoryIcon: '🇬🇧',
        level: 'Level 5 • Mahir (11–12 Thn)',
        series: `Seri ${s.seriesNum}`,
        seriesIcon: s.seriesIcon,
        title,
        subtitle,
        description: `Seri ${s.seriesNum}: ${title}`,
        dataUrl: `/data/modul-${id}.json`,
        icon,
        color: colorScheme.color,
        borderColor: colorScheme.borderColor,
        isPremium: true,
        comingSoon: false,
      });
      existingIds.add(id);
      addedCount += 1;
    }
  });
}

fs.writeFileSync(MODULES_PATH, JSON.stringify(modules, null, 2));
console.log(`Added ${addedCount} new Level 5 modules (Series 12-21). Total modules: ${modules.length}`);
