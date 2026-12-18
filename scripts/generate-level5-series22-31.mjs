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
    seriesNum: 22,
    seriesIcon: '🎵',
    themes: [
      ['Alat Musik Angklung', 'Bamboo Angklung', '🎋', 'Players shake bamboo angklung together to create harmony.', 'Pemain menggoyangkan angklung bambu bersama untuk menciptakan harmoni.', 'shake', ['shake', 'shakes', 'shook', 'shaking'], 'Subjek jamak "Players" memakai "shake".'],
      ['Belajar Piano', 'Learning Piano', '🎹', 'She practices piano scales every afternoon after school.', 'Dia berlatih tangga nada piano setiap sore sepulang sekolah.', 'practices', ['practice', 'practices', 'practiced', 'practicing'], 'Subjek tunggal "She" memakai "practices".'],
      ['Gamelan Jawa', 'Javanese Gamelan', '🥁', 'Bronze gamelan instruments produce a rich, warm sound.', 'Alat musik gamelan perunggu menghasilkan suara yang kaya dan hangat.', 'produce', ['produce', 'produces', 'produced', 'producing'], 'Subjek jamak "Bronze gamelan instruments" memakai "produce".'],
      ['Biola Klasik', 'Classical Violin', '🎻', 'The young violinist tuned her strings before the recital.', 'Pemain biola muda itu menyetem senarnya sebelum resital.', 'tuned', ['tune', 'tuned', 'tuning', 'tunes'], 'Gunakan "tuned" untuk kejadian sebelum resital yang sudah lewat.'],
      ['Irama & Tempo', 'Rhythm & Tempo', '⏱️', 'A steady beat helps musicians stay in time together.', 'Ketukan yang stabil membantu musisi tetap kompak bersama.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Subjek tunggal "A steady beat" memakai "helps".'],
      ['Menulis Lagu', 'Songwriting', '🎼', 'He wrote a cheerful song about friendship and nature.', 'Dia menulis lagu ceria tentang persahabatan dan alam.', 'wrote', ['write', 'wrote', 'written', 'writes'], 'Bentuk lampau dari "write" adalah "wrote".'],
      ['Gitar Akustik', 'Acoustic Guitar', '🎸', 'Strumming an acoustic guitar around a campfire feels cozy.', 'Memetik gitar akustik di sekitar api unggun terasa nyaman.', 'feels', ['feel', 'feels', 'felt', 'feeling'], 'Frasa tunggal "Strumming an acoustic guitar..." memakai "feels".'],
      ['Orkestra Sekolah', 'School Orchestra', '🎺', 'Fifty students performed together in the school orchestra.', 'Lima puluh siswa tampil bersama dalam orkestra sekolah.', 'performed', ['perform', 'performed', 'performing', 'performs'], 'Gunakan "performed" untuk pertunjukan yang sudah berlangsung.'],
      ['Musik Tradisional', 'Folk Music', '🪘', 'Traditional songs pass stories down from generation to generation.', 'Lagu tradisional mewariskan cerita dari generasi ke generasi.', 'pass', ['pass', 'passes', 'passed', 'passing'], 'Subjek jamak "Traditional songs" memakai "pass".'],
      ['Rekaman Studio', 'Studio Recording', '🎙️', 'Microphones capture clear vocals inside a quiet studio.', 'Mikrofon menangkap vokal yang jernih di dalam studio yang tenang.', 'capture', ['capture', 'captures', 'captured', 'capturing'], 'Subjek jamak "Microphones" memakai "capture".'],
      ['Menghargai Musik', 'Music Appreciation', '🎶', 'Listening to calm music helps us relax after studying.', 'Mendengarkan musik tenang membantu kita rileks setelah belajar.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Listening to calm music" memakai "helps".'],
      ['Panggung Bakat', 'Talent Show', '🌟', 'Everyone clapped loudly when the band finished playing.', 'Semua orang bertepuk tangan meriah saat band selesai bermain.', 'clapped', ['clap', 'clapped', 'clapping', 'claps'], 'Bentuk lampau dari "clap" adalah "clapped".'],
    ],
  },
  {
    seriesNum: 23,
    seriesIcon: '⛰️',
    themes: [
      ['Puncak Gunung', 'Mountain Peak', '🏔️', 'Cool clouds often wrap around the high mountain peak.', 'Awan sejuk sering menyelimuti puncak gunung yang tinggi.', 'wrap', ['wrap', 'wraps', 'wrapped', 'wrapping'], 'Subjek jamak "Cool clouds" memakai "wrap".'],
      ['Lembah Hijau', 'Green Valley', '🏞️', 'A winding river flows gently through the green valley.', 'Sungai berkelok mengalir lembut melalui lembah hijau.', 'flows', ['flow', 'flows', 'flowed', 'flowing'], 'Subjek tunggal "A winding river" memakai "flows".'],
      ['Air Terjun', 'Waterfall', '💦', 'The tall waterfall crashed onto the smooth rocks below.', 'Air terjun tinggi itu jatuh ke bebatuan halus di bawah.', 'crashed', ['crash', 'crashed', 'crashing', 'crashes'], 'Gunakan "crashed" untuk kejadian yang sudah dilihat.'],
      ['Gua Stalaktit', 'Limestone Cave', '🪨', 'Water drops slowly form stone icicles inside dark caves.', 'Tetesan air perlahan membentuk batu runcing di dalam gua gelap.', 'form', ['form', 'forms', 'formed', 'forming'], 'Subjek jamak "Water drops" memakai "form".'],
      ['Danau Toba', 'Lake Toba', '🛶', 'Lake Toba is the largest volcanic lake in Indonesia.', 'Danau Toba adalah danau vulkanik terbesar di Indonesia.', 'is', ['is', 'am', 'are', 'were'], 'Subjek tunggal "Lake Toba" berpasangan dengan "is".'],
      ['Ngarai Curam', 'Deep Canyon', '🏜️', 'Rivers carved deep canyons through solid rock over millions of years.', 'Sungai mengukir ngarai dalam menembus batu keras selama jutaan tahun.', 'carved', ['carve', 'carved', 'carving', 'carves'], 'Gunakan "carved" untuk proses geologi masa lampau.'],
      ['Garis Khatulistiwa', 'Equator Line', '🌐', 'Countries near the equator receive plenty of warm sunshine.', 'Negara di dekat khatulistiwa menerima banyak sinar matahari hangat.', 'receive', ['receive', 'receives', 'received', 'receiving'], 'Subjek jamak "Countries" memakai "receive".'],
      ['Kepulauan Nusantara', 'Indonesian Archipelago', '🏝️', 'Indonesia consists of more than seventeen thousand islands.', 'Indonesia terdiri dari lebih dari tujuh belas ribu pulau.', 'consists', ['consist', 'consists', 'consisted', 'consisting'], 'Subjek tunggal "Indonesia" memakai "consists".'],
      ['Gletser Es', 'Ice Glacier', '🧊', 'Massive glaciers move very slowly down cold mountain slopes.', 'Gletser besar bergerak sangat lambat menuruni lereng gunung dingin.', 'move', ['move', 'moves', 'moved', 'moving'], 'Subjek jamak "Massive glaciers" memakai "move".'],
      ['Delta Sungai', 'River Delta', '🌾', 'Rich soil at river deltas helps farmers grow healthy crops.', 'Tanah subur di delta sungai membantu petani menanam tanaman sehat.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Subjek tunggal "Rich soil" memakai "helps".'],
      ['Tebing Pantai', 'Coastal Cliff', '🌊', 'Ocean waves crash against the steep rocky cliffs.', 'Ombak laut menghantam tebing batu yang curam.', 'crash', ['crash', 'crashes', 'crashed', 'crashing'], 'Subjek jamak "Ocean waves" memakai "crash".'],
      ['Membaca Atlas', 'Reading an Atlas', '🗺️', 'An atlas shows mountains, rivers, and borders of countries.', 'Atlas menunjukkan gunung, sungai, dan batas negara.', 'shows', ['show', 'shows', 'showed', 'showing'], 'Subjek tunggal "An atlas" memakai "shows".'],
    ],
  },
  {
    seriesNum: 24,
    seriesIcon: '🔋',
    themes: [
      ['Turbin Angin', 'Wind Turbine', '🌬️', 'Tall wind turbines spin to generate clean electricity.', 'Turbin angin tinggi berputar untuk menghasilkan listrik bersih.', 'spin', ['spin', 'spins', 'spun', 'spinning'], 'Subjek jamak "Tall wind turbines" memakai "spin".'],
      ['Tenaga Air', 'Hydro Power', '💧', 'Fast-flowing water turns giant turbines inside power dams.', 'Air yang mengalir deras memutar turbin raksasa di dalam bendungan.', 'turns', ['turn', 'turns', 'turned', 'turning'], 'Subjek tunggal "Fast-flowing water" memakai "turns".'],
      ['Mobil Listrik', 'Electric Car', '🚗', 'Electric cars run quietly without burning gasoline.', 'Mobil listrik berjalan senyap tanpa membakar bensin.', 'run', ['run', 'runs', 'ran', 'running'], 'Subjek jamak "Electric cars" memakai "run".'],
      ['Energi Panas Bumi', 'Geothermal Energy', '🌋', 'Heat from deep underground warms water to make steam.', 'Panas dari dalam bumi memanaskan air untuk menghasilkan uap.', 'warms', ['warm', 'warms', 'warmed', 'warming'], 'Subjek tunggal "Heat" memakai "warms".'],
      ['Lampu LED Hemat', 'LED Bulbs', '💡', 'LED bulbs use much less electricity than old bulbs.', 'Lampu LED menggunakan listrik jauh lebih sedikit daripada lampu lama.', 'use', ['use', 'uses', 'used', 'using'], 'Subjek jamak "LED bulbs" memakai "use".'],
      ['Baterai Isi Ulang', 'Rechargeable Battery', '🔋', 'Rechargeable batteries reduce waste and save money.', 'Baterai isi ulang mengurangi sampah dan menghemat uang.', 'reduce', ['reduce', 'reduces', 'reduced', 'reducing'], 'Subjek jamak "Rechargeable batteries" memakai "reduce".'],
      ['Rumah Pintar', 'Smart Home', '🏠', 'Smart sensors turn off lights when nobody is inside.', 'Sensor pintar mematikan lampu saat tidak ada orang di dalam.', 'turn', ['turn', 'turns', 'turned', 'turning'], 'Subjek jamak "Smart sensors" memakai "turn".'],
      ['Kereta Maglev', 'Maglev Train', '🚅', 'Magnets lift maglev trains slightly above the track.', 'Magnet mengangkat kereta maglev sedikit di atas rel.', 'lift', ['lift', 'lifts', 'lifted', 'lifting'], 'Subjek jamak "Magnets" memakai "lift".'],
      ['Desalinasi Air', 'Water Desalination', '🚰', 'Special filters remove salt from seawater to make drinking water.', 'Filter khusus menghilangkan garam dari air laut untuk membuat air minum.', 'remove', ['remove', 'removes', 'removed', 'removing'], 'Subjek jamak "Special filters" memakai "remove".'],
      ['Satelit Cuaca', 'Weather Satellite', '🛰️', 'Weather satellites send images of storms from space.', 'Satelit cuaca mengirim gambar badai dari luar angkasa.', 'send', ['send', 'sends', 'sent', 'sending'], 'Subjek jamak "Weather satellites" memakai "send".'],
      ['Tangan Bionic', 'Bionic Hand', '🦾', 'Engineers design helpful bionic limbs for people in need.', 'Insinyur merancang anggota tubuh bionik yang membantu orang membutuhkan.', 'design', ['design', 'designs', 'designed', 'designing'], 'Subjek jamak "Engineers" memakai "design".'],
      ['Penemu Cilik', 'Young Inventor', '🧠', 'Curious students can invent clever solutions for daily problems.', 'Siswa yang ingin tahu bisa menciptakan solusi cerdas untuk masalah sehari-hari.', 'invent', ['invent', 'invents', 'invented', 'inventing'], 'Setelah "can", gunakan kata kerja dasar ("invent").'],
    ],
  },
  {
    seriesNum: 25,
    seriesIcon: '🎭',
    themes: [
      ['Batik Nusantara', 'Indonesian Batik', '👘', 'Artisans draw intricate patterns on cloth using hot wax.', 'Pengrajin menggambar pola rumit di kain menggunakan lilin panas.', 'draw', ['draw', 'draws', 'drew', 'drawing'], 'Subjek jamak "Artisans" memakai "draw".'],
      ['Wayang Kulit', 'Shadow Puppet', '🎭', 'A master puppeteer tells epic stories behind a lit screen.', 'Dalang ahli menceritakan kisah epik di balik layar bercahaya.', 'tells', ['tell', 'tells', 'told', 'telling'], 'Subjek tunggal "A master puppeteer" memakai "tells".'],
      ['Tari Pendet', 'Pendet Dance', '💃', 'Dancers scatter flower petals as a warm welcome.', 'Penari menaburkan kelopak bunga sebagai sambutan hangat.', 'scatter', ['scatter', 'scatters', 'scattered', 'scattering'], 'Subjek jamak "Dancers" memakai "scatter".'],
      ['Keris Pusaka', 'Traditional Keris', '🗡️', 'Skilled smiths forged wavy blades with great care.', 'Empu terampil menempa bilah berkelok dengan sangat hati-hati.', 'forged', ['forge', 'forged', 'forging', 'forges'], 'Gunakan "forged" untuk kerajinan sejarah masa lalu.'],
      ['Tenun Ikat', 'Ikat Weaving', '🧶', 'Weavers dye threads in natural colors before weaving.', 'Penenun mewarnai benang dengan warna alami sebelum menenun.', 'dye', ['dye', 'dyes', 'dyed', 'dying'], 'Subjek jamak "Weavers" memakai "dye".'],
      ['Upacara Panen', 'Harvest Festival', '🌾', 'Villagers gathered to give thanks for a rich rice harvest.', 'Penduduk desa berkumpul untuk bersyukur atas panen padi yang melimpah.', 'gathered', ['gather', 'gathered', 'gathering', 'gathers'], 'Gunakan "gathered" untuk perayaan yang sudah lewat.'],
      ['Perahu Pinisi', 'Pinisi Schooner', '⛵', 'Bugis shipbuilders crafted strong wooden Pinisi boats.', 'Pembuat kapal Bugis membuat perahu kayu Pinisi yang kuat.', 'crafted', ['craft', 'crafted', 'crafting', 'crafts'], 'Gunakan "crafted" untuk keahlian sejarah.'],
      ['Kopi Nusantara', 'Indonesian Coffee', '☕', 'Rich volcanic soil grows flavorful coffee beans.', 'Tanah vulkanik yang subur menumbuhkan biji kopi yang nikmat.', 'grows', ['grow', 'grows', 'grew', 'growing'], 'Subjek tunggal "Rich volcanic soil" memakai "grows".'],
      ['Permainan Congklak', 'Congklak Game', '🐚', 'Two players count shells into small wooden holes.', 'Dua pemain menghitung kerang ke dalam lubang kayu kecil.', 'count', ['count', 'counts', 'counted', 'counting'], 'Subjek jamak "Two players" memakai "count".'],
      ['Layang-Layang Hias', 'Decorated Kite', '🪁', 'Bright kites danced high in the breezy afternoon sky.', 'Layang-layang cerah menari tinggi di langit sore yang berangin.', 'danced', ['dance', 'danced', 'dancing', 'dances'], 'Gunakan "danced" untuk kejadian yang sudah berlalu.'],
      ['Gotong Royong', 'Community Spirit', '🤝', 'Neighbors work together to keep the village clean.', 'Tetangga bekerja sama menjaga desa tetap bersih.', 'work', ['work', 'works', 'worked', 'working'], 'Subjek jamak "Neighbors" memakai "work".'],
      ['Bhinneka Tunggal Ika', 'Unity in Diversity', '🇮🇩', 'Different cultures make our nation strong and colorful.', 'Budaya yang berbeda membuat bangsa kita kuat dan penuh warna.', 'make', ['make', 'makes', 'made', 'making'], 'Subjek jamak "Different cultures" memakai "make".'],
    ],
  },
  {
    seriesNum: 26,
    seriesIcon: '🏕️',
    themes: [
      ['Mendirikan Tenda', 'Pitching a Tent', '⛺', 'We hammered tent pegs firmly into the flat ground.', 'Kami menancapkan pasak tenda dengan kuat ke tanah datar.', 'hammered', ['hammer', 'hammered', 'hammering', 'hammers'], 'Gunakan "hammered" untuk kegiatan yang sudah dilakukan.'],
      ['Simpul Tali', 'Tying Knots', '🪢', 'Scouts learn useful knots for camping and hiking.', 'Pramuka mempelajari simpul berguna untuk berkemah dan mendaki.', 'learn', ['learn', 'learns', 'learned', 'learning'], 'Subjek jamak "Scouts" memakai "learn".'],
      ['Membaca Kompas', 'Using a Compass', '🧭', 'Hold the compass flat to read the direction accurately.', 'Pegang kompas secara datar untuk membaca arah dengan akurat.', 'Hold', ['Hold', 'Holds', 'Held', 'Holding'], 'Kalimat instruksi diawali kata kerja dasar ("Hold").'],
      ['Api Unggun Aman', 'Safe Campfire', '🔥', 'Always pour water on ashes before leaving a campsite.', 'Selalu siramkan air pada abu sebelum meninggalkan perkemahan.', 'pour', ['pour', 'pours', 'poured', 'pouring'], 'Setelah "Always" pada kalimat perintah, gunakan "pour".'],
      ['Jejak Hewan', 'Animal Tracks', '🐾', 'We spotted deer footprints near the muddy stream.', 'Kami menemukan jejak kaki rusa di dekat sungai berlumpur.', 'spotted', ['spot', 'spotted', 'spotting', 'spots'], 'Gunakan "spotted" untuk temuan yang sudah lewat.'],
      ['Senter Malam', 'Night Flashlight', '🔦', 'Pack extra batteries for your flashlight before camping.', 'Bawa baterai cadangan untuk sentertmu sebelum berkemah.', 'Pack', ['Pack', 'Packs', 'Packed', 'Packing'], 'Kalimat perintah diawali kata kerja dasar ("Pack").'],
      ['Menjaga Jalur', 'Stay on Trail', '🥾', 'Staying on marked trails protects delicate forest plants.', 'Tetap di jalur bertanda melindungi tanaman hutan yang rapuh.', 'protects', ['protect', 'protects', 'protected', 'protecting'], 'Frasa tunggal "Staying on marked trails" memakai "protects".'],
      ['Mengamati Burung', 'Bird Watching', '🔭', 'Binoculars help us watch shy birds without disturbing them.', 'Teropong membantu kita mengamati burung pemalu tanpa mengganggunya.', 'help', ['help', 'helps', 'helped', 'helping'], 'Subjek jamak "Binoculars" memakai "help".'],
      ['Kotak P3K', 'First Aid Kit', '🧰', 'Every hiking group carries a compact first aid kit.', 'Setiap kelompok pendaki membawa kotak P3K yang ringkas.', 'carries', ['carry', 'carries', 'carried', 'carrying'], 'Subjek tunggal "Every hiking group" memakai "carries".'],
      ['Bintang di Langit', 'Stargazing', '🌌', 'Away from city lights, thousands of stars shine clearly.', 'Jauh dari lampu kota, ribuan bintang bersinar terang.', 'shine', ['shine', 'shines', 'shone', 'shining'], 'Subjek jamak "thousands of stars" memakai "shine".'],
      ['Memasak di Alam', 'Camp Cooking', '🍳', 'Warm soup tastes extra delicious after a long hike.', 'Sup hangat terasa jauh lebih lezat setelah pendakian panjang.', 'tastes', ['taste', 'tastes', 'tasted', 'tasting'], 'Subjek tunggal "Warm soup" memakai "tastes".'],
      ['Tidak Meninggalkan Sampah', 'Leave No Trace', '🗑️', 'Carry all your wrappers back home in your backpack.', 'Bawa pulang semua bungkus makananmu di dalam tas punggung.', 'Carry', ['Carry', 'Carries', 'Carried', 'Carrying'], 'Kalimat perintah diawali kata kerja dasar ("Carry").'],
    ],
  },
  {
    seriesNum: 27,
    seriesIcon: '📰',
    themes: [
      ['Koran Sekolah', 'School Newspaper', '📰', 'Student reporters write weekly news about school events.', 'Reporter siswa menulis berita mingguan tentang acara sekolah.', 'write', ['write', 'writes', 'wrote', 'writing'], 'Subjek jamak "Student reporters" memakai "write".'],
      ['Wawancara Seru', 'Fun Interview', '🎤', 'She asked the principal five thoughtful questions.', 'Dia mengajukan lima pertanyaan mendalam kepada kepala sekolah.', 'asked', ['ask', 'asked', 'asking', 'asks'], 'Gunakan "asked" untuk wawancara yang sudah dilakukan.'],
      ['Judul Menarik', 'Catchy Headline', '✍️', 'A clear headline summarizes the main idea of a story.', 'Judul yang jelas merangkum ide utama sebuah berita.', 'summarizes', ['summarize', 'summarizes', 'summarized', 'summarizing'], 'Subjek tunggal "A clear headline" memakai "summarizes".'],
      ['Cek Fakta', 'Fact Checking', '🔍', 'Good journalists always check facts before publishing news.', 'Jurnalis yang baik selalu memeriksa fakta sebelum menerbitkan berita.', 'check', ['check', 'checks', 'checked', 'checking'], 'Subjek jamak "Good journalists" memakai "check".'],
      ['Foto Berita', 'News Photo', '📸', 'A strong photo tells half the story at a glance.', 'Foto yang kuat menceritakan separuh kisah dalam sekejap.', 'tells', ['tell', 'tells', 'told', 'telling'], 'Subjek tunggal "A strong photo" memakai "tells".'],
      ['Podcast Anak', 'Kids Podcast', '🎧', 'We recorded a short podcast about our favorite books.', 'Kami merekam podcast singkat tentang buku favorit kami.', 'recorded', ['record', 'recorded', 'recording', 'records'], 'Gunakan "recorded" untuk rekaman yang sudah selesai.'],
      ['Siaran Radio', 'School Radio', '📻', 'Morning announcements share reminders with every classroom.', 'Pengumuman pagi membagikan pengingat ke setiap ruang kelas.', 'share', ['share', 'shares', 'shared', 'sharing'], 'Subjek jamak "Morning announcements" memakai "share".'],
      ['Opini & Fakta', 'Fact vs Opinion', '⚖️', 'Facts can be proven true, while opinions show feelings.', 'Fakta dapat dibuktikan kebenarannya, sedangkan opini menunjukkan perasaan.', 'show', ['show', 'shows', 'showed', 'showing'], 'Subjek jamak "opinions" memakai "show".'],
      ['Menyunting Naskah', 'Editing Drafts', '📝', 'Editing helps fix spelling mistakes and unclear sentences.', 'Menyunting membantu memperbaiki kesalahan ejaan dan kalimat tidak jelas.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Subjek tunggal "Editing" memakai "helps".'],
      ['Kartun Editorial', 'Editorial Cartoon', '🖍️', 'Funny drawings can express clever ideas in newspapers.', 'Gambar lucu dapat menyampaikan ide cerdas di koran.', 'express', ['express', 'expresses', 'expressed', 'expressing'], 'Setelah "can", gunakan kata kerja dasar ("express").'],
      ['Batas Waktu', 'Meeting Deadlines', '⏰', 'Reporters submit their articles before Friday afternoon.', 'Reporter mengumpulkan artikel mereka sebelum Jumat sore.', 'submit', ['submit', 'submits', 'submitted', 'submitting'], 'Subjek jamak "Reporters" memakai "submit".'],
      ['Membaca Kritis', 'Critical Reading', '🧠', 'Always ask who wrote the article and why.', 'Selalu tanyakan siapa yang menulis artikel itu dan mengapa.', 'ask', ['ask', 'asks', 'asked', 'asking'], 'Setelah "Always" pada kalimat perintah, gunakan "ask".'],
    ],
  },
  {
    seriesNum: 28,
    seriesIcon: '⚖️',
    themes: [
      ['Aturan Bersama', 'Shared Rules', '📜', 'Fair rules keep everyone safe in the classroom.', 'Aturan yang adil menjaga semua orang aman di ruang kelas.', 'keep', ['keep', 'keeps', 'kept', 'keeping'], 'Subjek jamak "Fair rules" memakai "keep".'],
      ['Memilih Ketua', 'Class Election', '🗳️', 'Students voted fairly to choose their class president.', 'Siswa memilih secara adil untuk menentukan ketua kelas mereka.', 'voted', ['vote', 'voted', 'voting', 'votes'], 'Gunakan "voted" untuk pemilihan yang sudah berlangsung.'],
      ['Hak & Kewajiban', 'Rights & Duties', '⚖️', 'Every student has the right to learn in peace.', 'Setiap siswa berhak belajar dengan tenang.', 'has', ['have', 'has', 'had', 'having'], 'Subjek tunggal "Every student" memakai "has".'],
      ['Menghormati Perbedaan', 'Respecting Differences', '🌍', 'Friends from different backgrounds teach us new perspectives.', 'Teman dari latar belakang berbeda mengajari kita sudut pandang baru.', 'teach', ['teach', 'teaches', 'taught', 'teaching'], 'Subjek jamak "Friends" memakai "teach".'],
      ['Antre Tertib', 'Waiting in Line', '🧍', 'Waiting patiently in line shows respect for others.', 'Mengantre dengan sabar menunjukkan rasa hormat kepada orang lain.', 'shows', ['show', 'shows', 'showed', 'showing'], 'Frasa tunggal "Waiting patiently in line" memakai "shows".'],
      ['Menjaga Fasilitas', 'Public Facilities', '🏛️', 'Keep parks and libraries clean for everyone to enjoy.', 'Jaga taman dan perpustakaan tetap bersih agar dinikmati semua orang.', 'Keep', ['Keep', 'Keeps', 'Kept', 'Keeping'], 'Kalimat perintah diawali kata kerja dasar ("Keep").'],
      ['Kerja Bakti', 'Community Service', '🧹', 'Volunteering on weekends helps make our neighborhood better.', 'Menjadi sukarelawan di akhir pekan membantu membuat lingkungan lebih baik.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Volunteering on weekends" memakai "helps".'],
      ['Diskusi Damai', 'Peaceful Discussion', '💬', 'Listen respectfully even when you disagree with a friend.', 'Dengarkan dengan hormat meskipun kamu tidak setuju dengan teman.', 'Listen', ['Listen', 'Listens', 'Listened', 'Listening'], 'Kalimat perintah diawali kata kerja dasar ("Listen").'],
      ['Menepati Janji', 'Keeping Promises', '🤞', 'Keeping your promises makes people trust and respect you.', 'Menepati janjimu membuat orang percaya dan menghormatimu.', 'makes', ['make', 'makes', 'made', 'making'], 'Frasa tunggal "Keeping your promises" memakai "makes".'],
      ['Empati Sesama', 'Showing Empathy', '💗', 'Notice when a classmate looks lonely and invite them to play.', 'Perhatikan saat teman sekelas tampak kesepian dan ajak mereka bermain.', 'Notice', ['Notice', 'Notices', 'Noticed', 'Noticing'], 'Kalimat ajakan diawali kata kerja dasar ("Notice").'],
      ['Berani Berkata Benar', 'Speaking Up', '🗣️', 'Stand up politely when you see something unfair.', 'Beranilah bicara dengan sopan saat melihat sesuatu yang tidak adil.', 'Stand', ['Stand', 'Stands', 'Stood', 'Standing'], 'Kalimat perintah diawali kata kerja dasar ("Stand").'],
      ['Warga Dunia', 'Global Citizen', '🕊️', 'Caring for people and nature makes us good global citizens.', 'Peduli pada sesama dan alam menjadikan kita warga dunia yang baik.', 'makes', ['make', 'makes', 'made', 'making'], 'Frasa tunggal "Caring for people and nature" memakai "makes".'],
    ],
  },
  {
    seriesNum: 29,
    seriesIcon: '🎬',
    themes: [
      ['Papan Cerita', 'Storyboard', '📋', 'Filmmakers sketch scenes on a storyboard before filming.', 'Pembuat film menggambar adegan di papan cerita sebelum syuting.', 'sketch', ['sketch', 'sketches', 'sketched', 'sketching'], 'Subjek jamak "Filmmakers" memakai "sketch".'],
      ['Animasi Stop-Motion', 'Stop-Motion', '🧸', 'We moved clay figures slightly between every single photo.', 'Kami menggerakkan figur tanah liat sedikit di antara setiap foto.', 'moved', ['move', 'moved', 'moving', 'moves'], 'Gunakan "moved" untuk proses yang sudah dilakukan.'],
      ['Efek Suara', 'Sound Effects', '🔊', 'Coconut shells can sound just like horse hooves in movies.', 'Tempurung kelapa bisa terdengar seperti tapal kuda di film.', 'sound', ['sound', 'sounds', 'sounded', 'sounding'], 'Setelah "can", gunakan kata kerja dasar ("sound").'],
      ['Pencahayaan Adegan', 'Scene Lighting', '💡', 'Warm lighting makes a movie scene feel cozy and safe.', 'Pencahayaan hangat membuat adegan film terasa nyaman dan aman.', 'makes', ['make', 'makes', 'made', 'making'], 'Subjek tunggal "Warm lighting" memakai "makes".'],
      ['Kostum Karakter', 'Character Costumes', '👗', 'Costumes help actors step into their roles completely.', 'Kostum membantu aktor masuk ke dalam peran mereka sepenuhnya.', 'help', ['help', 'helps', 'helped', 'helping'], 'Subjek jamak "Costumes" memakai "help".'],
      ['Menulis Naskah', 'Script Writing', '📄', 'A good script includes clear dialogue and stage actions.', 'Naskah yang baik mencakup dialog yang jelas dan aksi panggung.', 'includes', ['include', 'includes', 'included', 'including'], 'Subjek tunggal "A good script" memakai "includes".'],
      ['Sutradara Cilik', 'Young Director', '🎬', 'The director shouted action and the cameras started rolling.', 'Sutradara berteriak aksi dan kamera mulai merekam.', 'shouted', ['shout', 'shouted', 'shouting', 'shouts'], 'Gunakan "shouted" untuk kejadian yang sudah berlalu.'],
      ['Mengedit Video', 'Video Editing', '✂️', 'Video editors trim extra clips to keep the story exciting.', 'Editor video memotong klip berlebih agar cerita tetap seru.', 'trim', ['trim', 'trims', 'trimmed', 'trimming'], 'Subjek jamak "Video editors" memakai "trim".'],
      ['Musik Latar', 'Background Score', '🎼', 'Fast music builds excitement during an adventure scene.', 'Musik cepat membangun ketegangan selama adegan petualangan.', 'builds', ['build', 'builds', 'built', 'building'], 'Subjek tunggal "Fast music" memakai "builds".'],
      ['Poster Film', 'Movie Poster', '🖼️', 'An eye-catching poster invites people to watch the film.', 'Poster yang menarik mengundang orang untuk menonton film.', 'invites', ['invite', 'invites', 'invited', 'inviting'], 'Subjek tunggal "An eye-catching poster" memakai "invites".'],
      ['Pemutaran Perdana', 'Movie Premiere', '🍿', 'Families enjoyed popcorn together at the school film night.', 'Keluarga menikmati berondong jagung bersama di malam film sekolah.', 'enjoyed', ['enjoy', 'enjoyed', 'enjoying', 'enjoys'], 'Gunakan "enjoyed" untuk acara yang sudah berlangsung.'],
      ['Ulasan Film', 'Film Review', '⭐', 'Writing a review helps you explain what you liked most.', 'Menulis ulasan membantumu menjelaskan apa yang paling kamu sukai.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Writing a review" memakai "helps".'],
    ],
  },
  {
    seriesNum: 30,
    seriesIcon: '🧶',
    themes: [
      ['Menjahit Kancing', 'Sewing Buttons', '🪡', 'Thread a needle carefully before sewing a loose button.', 'Masukkan benang ke jarum dengan hati-hati sebelum menjahit kancing lepas.', 'Thread', ['Thread', 'Threads', 'Threaded', 'Threading'], 'Kalimat instruksi diawali kata kerja dasar ("Thread").'],
      ['Gelang Persahabatan', 'Friendship Bracelet', '📿', 'We braided colorful threads into bright friendship bracelets.', 'Kami mengepang benang warna-warni menjadi gelang persahabatan cerah.', 'braided', ['braid', 'braided', 'braiding', 'braids'], 'Gunakan "braided" untuk kegiatan yang sudah selesai.'],
      ['Kartu Ucapan', 'Greeting Card', '💌', 'Handmade cards show extra care for someone special.', 'Kartu buatan tangan menunjukkan perhatian lebih untuk orang spesial.', 'show', ['show', 'shows', 'showed', 'showing'], 'Subjek jamak "Handmade cards" memakai "show".'],
      ['Kolase Majalah', 'Paper Collage', '✂️', 'Cut interesting shapes from old magazines to make art.', 'Potong bentuk menarik dari majalah lama untuk membuat karya seni.', 'Cut', ['Cut', 'Cuts', 'Cutting', 'Cuted'], 'Kalimat instruksi diawali kata kerja dasar ("Cut").'],
      ['Cat Air', 'Watercolor Art', '🎨', 'Add a little water to blend soft pastel colors smoothly.', 'Tambahkan sedikit air untuk membaurkan warna pastel lembut dengan mulus.', 'Add', ['Add', 'Adds', 'Added', 'Adding'], 'Kalimat instruksi diawali kata kerja dasar ("Add").'],
      ['Celengan Botol', 'Bottle Piggy Bank', '🍾', 'Turn an empty plastic bottle into a cute coin bank.', 'Ubah botol plastik kosong menjadi celengan koin yang lucu.', 'Turn', ['Turn', 'Turns', 'Turned', 'Turning'], 'Kalimat instruksi diawali kata kerja dasar ("Turn").'],
      ['Pembatas Buku', 'Bookmark Craft', '🔖', 'A sturdy bookmark keeps your page safe without folding.', 'Pembatas buku yang kokoh menjaga halamanmu aman tanpa melipat.', 'keeps', ['keep', 'keeps', 'kept', 'keeping'], 'Subjek tunggal "A sturdy bookmark" memakai "keeps".'],
      ['Lilin Aromaterapi', 'Candle Craft', '🕯️', 'Adults help melt wax safely when making decorative candles.', 'Orang dewasa membantu melelehkan lilin dengan aman saat membuat lilin hias.', 'help', ['help', 'helps', 'helped', 'helping'], 'Subjek jamak "Adults" memakai "help".'],
      ['Cap Kentang', 'Potato Stamp', '🥔', 'Dip the carved potato into paint and stamp on paper.', 'Celupkan kentang berukir ke dalam cat dan cap di atas kertas.', 'Dip', ['Dip', 'Dips', 'Dipped', 'Dipping'], 'Kalimat instruksi diawali kata kerja dasar ("Dip").'],
      ['Bingkai Foto', 'Photo Frame', '🖼️', 'Decorate a cardboard frame with seashells from the beach.', 'Hias bingkai kardus dengan kerang laut dari pantai.', 'Decorate', ['Decorate', 'Decorates', 'Decorated', 'Decorating'], 'Kalimat instruksi diawali kata kerja dasar ("Decorate").'],
      ['Menggambar Perspektif', 'Perspective Drawing', '📏', 'Using a ruler helps draw straight buildings and roads.', 'Menggunakan penggaris membantu menggambar bangunan dan jalan yang lurus.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Using a ruler" memakai "helps".'],
      ['Bangga Berkarya', 'Proud Creator', '✨', 'Making something with your own hands feels truly wonderful.', 'Membuat sesuatu dengan tanganmu sendiri terasa sungguh luar biasa.', 'feels', ['feel', 'feels', 'felt', 'feeling'], 'Frasa tunggal "Making something..." memakai "feels".'],
    ],
  },
  {
    seriesNum: 31,
    seriesIcon: '🏆',
    themes: [
      ['Olimpiade Sains', 'Science Olympiad', '🧪', 'Students solved tricky science questions at the competition.', 'Siswa memecahkan soal sains yang menantang di kompetisi.', 'solved', ['solve', 'solved', 'solving', 'solves'], 'Gunakan "solved" untuk lomba yang sudah berlangsung.'],
      ['Lomba Mengeja', 'Spelling Bee', '🐝', 'She spelled every difficult English word without a mistake.', 'Dia mengeja setiap kata bahasa Inggris yang sulit tanpa kesalahan.', 'spelled', ['spell', 'spelled', 'spelling', 'spells'], 'Gunakan "spelled" untuk lomba yang sudah selesai.'],
      ['Cerdas Cermat', 'Quiz Bowl', '🔔', 'Teams pressed the buzzer quickly to answer first.', 'Tim menekan bel dengan cepat untuk menjawab lebih dulu.', 'pressed', ['press', 'pressed', 'pressing', 'presses'], 'Gunakan "pressed" untuk kejadian di masa lampau.'],
      ['Lomba Pidato', 'Speech Contest', '🎙️', 'Clear pronunciation helps speakers win the judges’ praise.', 'Pelafalan yang jelas membantu pembicara meraih pujian juri.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Subjek tunggal "Clear pronunciation" memakai "helps".'],
      ['Tantangan Matematika', 'Math Challenge', '➗', 'Practice every day to solve math problems faster.', 'Berlatihlah setiap hari untuk memecahkan soal matematika lebih cepat.', 'Practice', ['Practice', 'Practices', 'Practiced', 'Practicing'], 'Kalimat ajakan diawali kata kerja dasar ("Practice").'],
      ['Pameran Inovasi', 'Innovation Fair', '💡', 'Young inventors presented their helpful projects to visitors.', 'Penemu muda mempresentasikan proyek bermanfaat mereka kepada pengunjung.', 'presented', ['present', 'presented', 'presenting', 'presents'], 'Gunakan "presented" untuk pameran yang sudah lewat.'],
      ['Menang & Kalah', 'Winning & Losing', '🤝', 'Congratulate the winner and learn from every experience.', 'Ucapkan selamat kepada pemenang dan belajarlah dari setiap pengalaman.', 'Congratulate', ['Congratulate', 'Congratulates', 'Congratulated', 'Congratulating'], 'Kalimat ajakan diawali kata kerja dasar ("Congratulate").'],
      ['Persiapan Lomba', 'Contest Prep', '📚', 'Reviewing notes calmly before a test reduces nervousness.', 'Mengulang catatan dengan tenang sebelum ujian mengurangi rasa gugup.', 'reduces', ['reduce', 'reduces', 'reduced', 'reducing'], 'Frasa tunggal "Reviewing notes calmly..." memakai "reduces".'],
      ['Kerja Tim Hebat', 'Great Teamwork', '🧩', 'Combining everyone’s strengths helps a team succeed.', 'Menggabungkan kekuatan setiap orang membantu tim berhasil.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Combining everyone’s strengths" memakai "helps".'],
      ['Sertifikat Penghargaan', 'Award Certificate', '📜', 'He hung his science certificate proudly on the wall.', 'Dia menggantung sertifikat sainsnya dengan bangga di dinding.', 'hung', ['hang', 'hung', 'hanging', 'hangs'], 'Bentuk lampau dari "hang" adalah "hung".'],
      ['Berbagi Ilmu', 'Sharing Knowledge', '🗣️', 'Teaching a friend what you know helps you remember better.', 'Mengajari teman apa yang kamu tahu membantumu mengingat lebih baik.', 'helps', ['help', 'helps', 'helped', 'helping'], 'Frasa tunggal "Teaching a friend..." memakai "helps".'],
      ['Juara Sejati', 'True Champion', '🏆', 'A true champion never stops learning and growing.', 'Juara sejati tidak pernah berhenti belajar dan berkembang.', 'stops', ['stop', 'stops', 'stopped', 'stopping'], 'Subjek tunggal "A true champion" memakai "stops".'],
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
console.log(`Added ${addedCount} new Level 5 modules (Series 22-31). Total modules: ${modules.length}`);
