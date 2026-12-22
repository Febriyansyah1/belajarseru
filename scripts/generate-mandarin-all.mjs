import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');
const MODULES_PATH = path.join(DATA_DIR, 'modules.json');

const COLORS = [
  { color: 'from-rose-300 to-red-400', borderColor: 'border-red-500' },
  { color: 'from-amber-300 to-orange-400', borderColor: 'border-orange-500' },
  { color: 'from-emerald-300 to-teal-400', borderColor: 'border-teal-500' },
  { color: 'from-sky-300 to-blue-400', borderColor: 'border-blue-500' },
  { color: 'from-purple-300 to-fuchsia-400', borderColor: 'border-fuchsia-500' },
];

function emojiSvg(emoji) {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='56%' dominant-baseline='middle' text-anchor='middle' font-size='84'>${encodeURIComponent(emoji)}</text></svg>`;
}

function hanziSvg(ch, hex = '#ef4444') {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='76' font-weight='bold' fill='${encodeURIComponent(hex)}'>${encodeURIComponent(ch)}</text></svg>`;
}

const MANDARIN_MODULES = [
  // Level 1 • Dasar (0–5 Thn) — melengkapi Seri 1 (10 tema lagi) + Seri 2 (12 tema)
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 1', '🀄', 'Warna Mandarin', '颜色 (Yánsè)', '🎨', [
    ['红 Hóng', 'Merah', '🔴'], ['蓝 Lán', 'Biru', '🔵'], ['黄 Huáng', 'Kuning', '🟡'], ['绿 Lǜ', 'Hijau', '🟢'],
    ['橙 Chéng', 'Jingga', '🟠'], ['紫 Zǐ', 'Ungu', '🟣'], ['白 Bái', 'Putih', '⚪'], ['黑 Hēi', 'Hitam', '⚫'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 1', '🀄', 'Buah Mandarin', '水果 (Shuǐguǒ)', '🍎', [
    ['苹果 Píngguǒ', 'Apel', '🍎'], ['香蕉 Xiāngjiāo', 'Pisang', '🍌'], ['橙子 Chéngzi', 'Jeruk', '🍊'], ['西瓜 Xīguā', 'Semangka', '🍉'],
    ['草莓 Cǎoméi', 'Stroberi', '🍓'], ['葡萄 Pútao', 'Anggur', '🍇'], ['菠萝 Bōluó', 'Nanas', '🍍'], ['桃子 Táozi', 'Persik', '🍑'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 1', '🀄', 'Keluarga Mandarin', '家人 (Jiārén)', '👨‍👩‍👧‍👦', [
    ['爸爸 Bàba', 'Ayah', '👨'], ['妈妈 Māma', 'Ibu', '👩'], ['哥哥 Gēge', 'Kakak Laki-laki', '👦'], ['姐姐 Jiějie', 'Kakak Perempuan', '👧'],
    ['弟弟 Dìdi', 'Adik Laki-laki', '🧒'], ['妹妹 Mèimei', 'Adik Perempuan', '👶'], ['爷爷 Yéye', 'Kakek', '👴'], ['奶奶 Nǎinai', 'Nenek', '👵'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 1', '🀄', 'Anggota Tubuh', '身体 (Shēntǐ)', '👀', [
    ['头 Tóu', 'Kepala', '🗣️'], ['眼睛 Yǎnjing', 'Mata', '👀'], ['鼻子 Bízi', 'Hidung', '👃'], ['嘴巴 Zuǐba', 'Mulut', '👄'],
    ['耳朵 Ěrduo', 'Telinga', '👂'], ['手 Shǒu', 'Tangan', '✋'], ['脚 Jiǎo', 'Kaki', '🦶'], ['头发 Tóufa', 'Rambut', '💇'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 1', '🀄', 'Makanan Sehari-hari', '食物 (Shíwù)', '🍚', [
    ['米饭 Mǐfàn', 'Nasi', '🍚'], ['面条 Miàntiáo', 'Mi', '🍜'], ['面包 Miànbāo', 'Roti', '🍞'], ['鸡蛋 Jīdàn', 'Telur', '🥚'],
    ['牛奶 Niúnǎi', 'Susu', '🥛'], ['水 Shuǐ', 'Air', '💧'], ['鱼 Yú', 'Ikan', '🐟'], ['肉 Ròu', 'Daging', '🍖'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 1', '🀄', 'Bentuk Dasar', '形状 (Xíngzhuàng)', '⭐', [
    ['圆形 Yuánxíng', 'Lingkaran', '⭕'], ['方形 Fāngxíng', 'Persegi', '🟦'], ['三角 Sānjiǎo', 'Segitiga', '🔺'], ['星形 Xīngxíng', 'Bintang', '⭐'],
    ['心形 Xīnxíng', 'Hati', '❤️'], ['月亮 Yuèliang', 'Bulan', '🌙'], ['太阳 Tàiyáng', 'Matahari', '☀️'], ['云 Yún', 'Awan', '☁️'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 1', '🀄', 'Pakaian Anak', '衣服 (Yīfu)', '👕', [
    ['衣服 Yīfu', 'Baju', '👕'], ['裤子 Kùzi', 'Celana', '👖'], ['裙子 Qúnzi', 'Rok', '👗'], ['鞋子 Xiézi', 'Sepatu', '👟'],
    ['袜子 Wàzi', 'Kaus Kaki', '🧦'], ['帽子 Màozi', 'Topi', '🧢'], ['眼镜 Yǎnjìng', 'Kacamata', '👓'], ['书包 Shūbāo', 'Tas Sekolah', '🎒'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 1', '🀄', 'Alam & Cuaca', '自然 (Zìrán)', '🌈', [
    ['树 Shù', 'Pohon', '🌳'], ['花 Huā', 'Bunga', '🌸'], ['草 Cǎo', 'Rumput', '🌿'], ['山 Shān', 'Gunung', '⛰️'],
    ['河 Hé', 'Sungai', '🏞️'], ['雨 Yǔ', 'Hujan', '🌧️'], ['风 Fēng', 'Angin', '💨'], ['彩虹 Cǎihóng', 'Pelangi', '🌈'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 1', '🀄', 'Kendaraan', '交通 (Jiāotōng)', '🚗', [
    ['汽车 Qìchē', 'Mobil', '🚗'], ['公交车 Gōngjiāochē', 'Bus', '🚌'], ['火车 Huǒchē', 'Kereta', '🚆'], ['飞机 Fēijī', 'Pesawat', '✈️'],
    ['船 Chuán', 'Kapal', '⛵'], ['自行车 Zìxíngchē', 'Sepeda', '🚲'], ['卡车 Kǎchē', 'Truk', '🚚'], ['火箭 Huǒjiàn', 'Roket', '🚀'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 1', '🀄', 'Mainan Lucu', '玩具 (Wánjù)', '🧸', [
    ['玩具 Wánjù', 'Mainan', '🧸'], ['球 Qiú', 'Bola', '⚽'], ['积木 Jīmù', 'Balok', '🧱'], ['风筝 Fēngzheng', 'Layang-layang', '🪁'],
    ['气球 Qìqiú', 'Balon', '🎈'], ['鼓 Gǔ', 'Drum', '🥁'], ['机器人 Jīqìrén', 'Robot', '🤖'], ['拼图 Pīntú', 'Puzzle', '🧩'],
  ]],
  // Level 1 Seri 2 (12 tema)
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Sayuran Segar', '蔬菜 (Shūcài)', '🥕', [
    ['胡萝卜 Húluóbo', 'Wortel', '🥕'], ['番茄 Fānqié', 'Tomat', '🍅'], ['黄瓜 Huángguā', 'Timun', '🥒'], ['玉米 Yùmǐ', 'Jagung', '🌽'],
    ['土豆 Tǔdòu', 'Kentang', '🥔'], ['洋葱 Yángcōng', 'Bawang', '🧅'], ['蘑菇 Mógu', 'Jamur', '🍄'], ['茄子 Qiézi', 'Terong', '🍆'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Benda di Rumah', '家里 (Jiālǐ)', '🏠', [
    ['门 Mén', 'Pintu', '🚪'], ['窗户 Chuānghu', 'Jendela', '🪟'], ['桌子 Zhuōzi', 'Meja', '🪑'], ['椅子 Yǐzi', 'Kursi', '🪑'],
    ['床 Chuáng', 'Tempat Tidur', '🛏️'], ['灯 Dēng', 'Lampu', '💡'], ['电视 Diànshì', 'Televisi', '📺'], ['钟 Zhōng', 'Jam', '⏰'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Alat Sekolah', '学习 (Xuéxí)', '✏️', [
    ['书 Shū', 'Buku', '📖'], ['笔 Bǐ', 'Pena', '🖊️'], ['铅笔 Qiānbǐ', 'Pensil', '✏️'], ['橡皮 Xiàngpí', 'Penghapus', '🩹'],
    ['尺子 Chǐzi', 'Penggaris', '📏'], ['剪刀 Jiǎndāo', 'Gunting', '✂️'], ['纸 Zhǐ', 'Kertas', '📄'], ['黑板 Hēibǎn', 'Papan Tulis', '🧑‍🏫'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Hewan Laut', '海洋 (Hǎiyáng)', '🐳', [
    ['鲸鱼 Jīngyú', 'Paus', '🐋'], ['海豚 Hǎitún', 'Lumba-lumba', '🐬'], ['鲨鱼 Shāyú', 'Hiu', '🦈'], ['章鱼 Zhāngyú', 'Gurita', '🐙'],
    ['螃蟹 Pángxiè', 'Kepiting', '🦀'], ['海龟 Hǎiguī', 'Penyu', '🐢'], ['虾 Xiā', 'Udang', '🦐'], ['贝壳 Bèiké', 'Kerang', '🐚'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Serangga Kecil', '昆虫 (Kūnchóng)', '🦋', [
    ['蝴蝶 Húdié', 'Kupu-kupu', '🦋'], ['蜜蜂 Mìfēng', 'Lebah', '🐝'], ['蚂蚁 Mǎyǐ', 'Semut', '🐜'], ['瓢虫 Piáochóng', 'Kumbang Kepik', '🐞'],
    ['蜻蜓 Qīngtíng', 'Capung', '🪰'], ['蜘蛛 Zhīzhū', 'Laba-laba', '🕷️'], ['蜗牛 Wōniú', 'Siput', '🐌'], ['毛毛虫 Máomáochóng', 'Ulat', '🐛'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Camilan Manis', '零食 (Língshí)', '🍰', [
    ['蛋糕 Dàngāo', 'Kue', '🍰'], ['冰淇淋 Bīngqílín', 'Es Krim', '🍨'], ['糖果 Tángguǒ', 'Permen', '🍬'], ['巧克力 Qiǎokèlì', 'Cokelat', '🍫'],
    ['饼干 Bǐnggān', 'Biskuit', '🍪'], ['甜甜圈 Tiántiánquān', 'Donat', '🍩'], ['果汁 Guǒzhī', 'Jus Buah', '🧃'], ['蜂蜜 Fēngmì', 'Madu', '🍯'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Perasaan Hati', '心情 (Xīnqíng)', '😊', [
    ['开心 Kāixīn', 'Senang', '😄'], ['难过 Nánguò', 'Sedih', '😢'], ['生气 Shēngqì', 'Marah', '😠'], ['害怕 Hàipà', 'Takut', '😨'],
    ['惊讶 Jīngyà', 'Terkejut', '😮'], ['累 Lèi', 'Lelah', '😴'], ['爱 Ài', 'Cinta', '❤️'], ['笑 Xiào', 'Tertawa', '😂'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Kata Kerja Dasar', '动作 (Dòngzuò)', '🏃', [
    ['走 Zǒu', 'Berjalan', '🚶'], ['跑 Pǎo', 'Berlari', '🏃'], ['跳 Tiào', 'Melompat', '🦘'], ['吃 Chī', 'Makan', '🍽️'],
    ['喝 Hē', 'Minum', '🥤'], ['睡 Shuì', 'Tidur', '😴'], ['看 Kàn', 'Melihat', '👀'], ['听 Tīng', 'Mendengar', '👂'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Angka 9–10 & Nol', '数字2 (Shùzì)', '🔢', [
    ['零 Líng', 'Nol', '0️⃣'], ['九 Jiǔ', 'Sembilan', '9️⃣'], ['十 Shí', 'Sepuluh', '🔟'], ['百 Bǎi', 'Seratus', '💯'],
    ['大 Dà', 'Besar', '🐘'], ['小 Xiǎo', 'Kecil', '🐭'], ['多 Duō', 'Banyak', '🌟'], ['少 Shǎo', 'Sedikit', '✨'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Alat Makan', '餐具 (Cānjù)', '🥢', [
    ['筷子 Kuàizi', 'Sumpit', '🥢'], ['勺子 Sháozi', 'Sendok', '🥄'], ['叉子 Chāzi', 'Garpu', '🍴'], ['碗 Wǎn', 'Mangkuk', '🥣'],
    ['盘子 Pánzi', 'Piring', '🍽️'], ['杯子 Bēizi', 'Gelas', '🥤'], ['锅 Guō', 'Panci', '🍲'], ['茶 Chá', 'Teh', '🍵'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Alat Musik', '音乐 (Yīnyuè)', '🎵', [
    ['钢琴 Gāngqín', 'Piano', '🎹'], ['吉他 Jítā', 'Gitar', '🎸'], ['小提琴 Xiǎotíqín', 'Biola', '🎻'], ['笛子 Dízi', 'Seruling', '🪈'],
    ['唱歌 Chànggē', 'Menyanyi', '🎤'], ['跳舞 Tiàowǔ', 'Menari', '💃'], ['音乐 Yīnyuè', 'Musik', '🎵'], ['铃铛 Língdang', 'Lonceng', '🔔'],
  ]],
  ['Level 1 • Dasar (0–5 Thn)', 'Seri 2', '🌸', 'Salam Dasar', '问候 (Wènhòu)', '👋', [
    ['你好 Nǐhǎo', 'Halo', '👋'], ['谢谢 Xièxie', 'Terima kasih', '🙏'], ['对不起 Duìbuqǐ', 'Maaf', '🙇'], ['再见 Zàijiàn', 'Sampai jumpa', '👋'],
    ['早安 Zǎoān', 'Selamat pagi', '🌅'], ['晚安 Wǎnān', 'Selamat malam', '🌙'], ['请 Qǐng', 'Silakan', '🤝'], ['好 Hǎo', 'Baik', '👍'],
  ]],

  // Level 2 • Pemula (4–5 Thn) — 12 tema
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Hari dalam Seminggu', '星期 (Xīngqī)', '📅', [
    ['星期一 Xīngqīyī', 'Senin', '1️⃣'], ['星期二 Xīngqīèr', 'Selasa', '2️⃣'], ['星期三 Xīngqīsān', 'Rabu', '3️⃣'], ['星期四 Xīngqīsì', 'Kamis', '4️⃣'],
    ['星期五 Xīngqīwǔ', 'Jumat', '5️⃣'], ['星期六 Xīngqīliù', 'Sabtu', '6️⃣'], ['星期日 Xīngqīrì', 'Minggu', '7️⃣'], ['今天 Jīntiān', 'Hari ini', '📆'],
  ]],
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Waktu & Musim', '时间 (Shíjiān)', '⏳', [
    ['早上 Zǎoshang', 'Pagi', '🌅'], ['中午 Zhōngwǔ', 'Siang', '☀️'], ['晚上 Wǎnshang', 'Malam', '🌃'], ['春天 Chūntiān', 'Musim Semi', '🌸'],
    ['夏天 Xiàtiān', 'Musim Panas', '🏖️'], ['秋天 Qiūtiān', 'Musim Gugur', '🍁'], ['冬天 Dōngtiān', 'Musim Dingin', '❄️'], ['明天 Míngtiān', 'Besok', '⏭️'],
  ]],
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Arah & Posisi', '方向 (Fāngxiàng)', '🧭', [
    ['上 Shàng', 'Atas', '⬆️'], ['下 Xià', 'Bawah', '⬇️'], ['左 Zuǒ', 'Kiri', '⬅️'], ['右 Yòu', 'Kanan', '➡️'],
    ['前 Qián', 'Depan', '⏫'], ['后 Hòu', 'Belakang', '⏬'], ['里面 Lǐmiàn', 'Di dalam', '📦'], ['外面 Wàimiàn', 'Di luar', '🏞️'],
  ]],
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Tempat Umum', '地方 (Dìfāng)', '🏫', [
    ['学校 Xuéxiào', 'Sekolah', '🏫'], ['医院 Yīyuàn', 'Rumah Sakit', '🏥'], ['公园 Gōngyuán', 'Taman', '🌳'], ['超市 Chāoshì', 'Supermarket', '🛒'],
    ['图书馆 Túshūguǎn', 'Perpustakaan', '📚'], ['动物园 Dòngwùyuán', 'Kebun Binatang', '🦁'], ['机场 Jīchǎng', 'Bandara', '🛫'], ['车站 Chēzhàn', 'Stasiun', '🚉'],
  ]],
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Profesi Cita-cita', '职业 (Zhíyè)', '👩‍⚕️', [
    ['老师 Lǎoshī', 'Guru', '👩‍🏫'], ['医生 Yīshēng', 'Dokter', '👩‍⚕️'], ['警察 Jǐngchá', 'Polisi', '👮'], ['消防员 Xiāofángyuán', 'Pemadam', '🚒'],
    ['厨师 Chúshī', 'Koki', '👨‍🍳'], ['画家 Huàjiā', 'Pelukis', '🎨'], ['宇航员 Yǔhángyuán', 'Astronot', '🧑‍🚀'], ['农民 Nóngmín', 'Petani', '🌾'],
  ]],
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Hobi Seru', '爱好 (Àihào)', '🎨', [
    ['画画 Huàhuà', 'Menggambar', '🖍️'], ['看书 Kànshū', 'Membaca', '📖'], ['游泳 Yóuyǒng', 'Berenang', '🏊'], ['踢球 Tīqiú', 'Main Bola', '⚽'],
    ['骑车 Qíchē', 'Bersepeda', '🚴'], ['跑步 Pǎobù', 'Berlari', '🏃'], ['写字 Xiězì', 'Menulis', '✍️'], ['玩游戏 Wán yóuxì', 'Main Game', '🎮'],
  ]],
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Kata Sifat Dasar', '形容词 (Xíngróngcí)', '✨', [
    ['高 Gāo', 'Tinggi', '🦒'], ['矮 Ǎi', 'Pendek', '🐧'], ['快 Kuài', 'Cepat', '🐆'], ['慢 Màn', 'Pelan', '🐢'],
    ['冷 Lěng', 'Dingin', '🧊'], ['热 Rè', 'Panas', '🔥'], ['新 Xīn', 'Baru', '✨'], ['旧 Jiù', 'Lama', '📜'],
  ]],
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Kamar Tidur & Mandi', '房间 (Fángjiān)', '🛁', [
    ['枕头 Zhěntou', 'Bantal', '🛏️'], ['被子 Bèizi', 'Selimut', '🛌'], ['镜子 Jìngzi', 'Cermin', '🪞'], ['肥皂 Féizào', 'Sabun', '🧼'],
    ['牙刷 Yáshuā', 'Sikat Gigi', '🪥'], ['毛巾 Máojīn', 'Handuk', '🧻'], ['浴缸 Yùgāng', 'Bak Mandi', '🛁'], ['梳子 Shūzi', 'Sisir', '💇'],
  ]],
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Olahraga Anak', '运动 (Yùndòng)', '🏅', [
    ['篮球 Lánqiú', 'Basket', '🏀'], ['羽毛球 Yǔmáoqiú', 'Bulu Tangkis', '🏸'], ['乒乓球 Pīngpāngqiú', 'Pingpong', '🏓'], ['跳绳 Tiàoshéng', 'Lompat Tali', '🤸'],
    ['滑冰 Huábīng', 'Seluncur Es', '⛸️'], ['爬山 Páshān', 'Mendaki', '🥾'], ['网球 Wǎngqiú', 'Tenis', '🎾'], ['金牌 Jīnpái', 'Medali Emas', '🥇'],
  ]],
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Teknologi Sehari-hari', '科技 (Kējì)', '💻', [
    ['电脑 Diànnǎo', 'Komputer', '💻'], ['手机 Shǒujī', 'Ponsel', '📱'], ['相机 Xiàngjī', 'Kamera', '📷'], ['耳机 Ěrjī', 'Headphone', '🎧'],
    ['打印机 Dǎyìnjī', 'Printer', '🖨️'], ['电池 Diànchí', 'Baterai', '🔋'], ['网络 Wǎngluò', 'Internet', '🌐'], ['视频 Shìpín', 'Video', '🎬'],
  ]],
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Kata Ganti Orang', '代词 (Dàicí)', '👥', [
    ['我 Wǒ', 'Saya', '🙋'], ['你 Nǐ', 'Kamu', '👉'], ['他 Tā', 'Dia (Laki-laki)', '👦'], ['她 Tā', 'Dia (Perempuan)', '👧'],
    ['我们 Wǒmen', 'Kami / Kita', '👫'], ['你们 Nǐmen', 'Kalian', '👥'], ['他们 Tāmen', 'Mereka', '🧑‍🤝‍🧑'], ['大家 Dàjiā', 'Semuanya', '🎉'],
  ]],
  ['Level 2 • Pemula (4–5 Thn)', 'Seri 1', '🐼', 'Kebiasaan Baik', '礼貌 (Lǐmào)', '🌟', [
    ['帮忙 Bāngmáng', 'Menolong', '🤝'], ['分享 Fēnxiǎng', 'Berbagi', '🎁'], ['微笑 Wēixiào', 'Tersenyum', '😊'], ['认真 Rènzhēn', 'Rajin / Serius', '📚'],
    ['勇敢 Yǒnggǎn', 'Berani', '🦁'], ['诚实 Chéngshí', 'Jujur', '💎'], ['卫生 Wèishēng', 'Bersih', '🧼'], ['加油 Jiāyóu', 'Semangat!', '💪'],
  ]],

  // Level 3 • Kalimat Dasar (6–8 Thn) — 12 tema
  ['Level 3 • Kalimat Dasar (6–8 Thn)', 'Seri 1', '💬', 'Perkenalan Diri', '自我介绍 (Jièshào)', '👋', [
    ['我叫小华 Wǒ jiào Xiǎohuá', 'Nama saya Xiaohua', '🙋'], ['我七岁 Wǒ qī suì', 'Umur saya 7 tahun', '🎂'],
    ['我是学生 Wǒ shì xuésheng', 'Saya adalah murid', '🎒'], ['我住在这里 Wǒ zhù zài zhèlǐ', 'Saya tinggal di sini', '🏠'],
    ['很高兴认识你 Hěn gāoxìng rènshi nǐ', 'Senang berkenalan denganmu', '🤝'], ['你是谁 Nǐ shì shéi', 'Siapa kamu?', '❓'],
    ['他是我朋友 Tā shì wǒ péngyou', 'Dia temanku', '👫'], ['你好吗 Nǐ hǎo ma', 'Apa kabar?', '😊'],
  ]],
  ['Level 3 • Kalimat Dasar (6–8 Thn)', 'Seri 1', '💬', 'Suka & Tidak Suka', '喜欢 (Xǐhuan)', '❤️', [
    ['我喜欢苹果 Wǒ xǐhuan píngguǒ', 'Saya suka apel', '🍎'], ['我喜欢小猫 Wǒ xǐhuan xiǎomāo', 'Saya suka kucing', '🐱'],
    ['我不喜欢下雨 Wǒ bù xǐhuan xiàyǔ', 'Saya tidak suka hujan', '🌧️'], ['我爱爸爸妈妈 Wǒ ài bàba māma', 'Saya sayang ayah ibu', '👨‍👩‍👧'],
    ['这很好吃 Zhè hěn hǎochī', 'Ini sangat enak', '😋'], ['那很漂亮 Nà hěn piàoliang', 'Itu sangat indah', '🌸'],
    ['我想要水 Wǒ xiǎng yào shuǐ', 'Saya ingin air', '💧'], ['太棒了 Tài bàng le', 'Hebat sekali!', '🌟'],
  ]],
  ['Level 3 • Kalimat Dasar (6–8 Thn)', 'Seri 1', '💬', 'Di Ruang Kelas', '教室 (Jiàoshì)', '🏫', [
    ['请打开书 Qǐng dǎkāi shū', 'Tolong buka buku', '📖'], ['请坐下 Qǐng zuòxià', 'Silakan duduk', '🪑'],
    ['举手回答 Jǔshǒu huídá', 'Angkat tangan untuk menjawab', '🙋'], ['听老师说 Tīng lǎoshī shuō', 'Dengarkan guru bicara', '👂'],
    ['我明白了 Wǒ míngbai le', 'Saya mengerti', '💡'], ['我有问题 Wǒ yǒu wèntí', 'Saya punya pertanyaan', '❓'],
    ['一起写字 Yìqǐ xiězì', 'Menulis bersama', '✍️'], ['下课了 Xiàkè le', 'Kelas sudah selesai', '🔔'],
  ]],
  ['Level 3 • Kalimat Dasar (6–8 Thn)', 'Seri 1', '💬', 'Makan Bersama', '吃饭 (Chīfàn)', '🍜', [
    ['我饿了 Wǒ è le', 'Saya lapar', '🍽️'], ['我渴了 Wǒ kě le', 'Saya haus', '🥤'],
    ['请喝茶 Qǐng hē chá', 'Silakan minum teh', '🍵'], ['吃早饭 Chī zǎofàn', 'Sarapan pagi', '🍳'],
    ['吃午饭 Chī wǔfàn', 'Makan siang', '🍚'], ['吃晚饭 Chī wǎnfàn', 'Makan malam', '🍲'],
    ['多吃水果 Duō chī shuǐguǒ', 'Banyak makan buah', '🍓'], ['我吃饱了 Wǒ chībǎo le', 'Saya sudah kenyang', '😊'],
  ]],
  ['Level 3 • Kalimat Dasar (6–8 Thn)', 'Seri 1', '💬', 'Cuaca Hari Ini', '天气 (Tiānqì)', '☀️', [
    ['今天很热 Jīntiān hěn rè', 'Hari ini sangat panas', '☀️'], ['今天很冷 Jīntiān hěn lěng', 'Hari ini sangat dingin', '❄️'],
    ['外面下雨了 Wàimiàn xiàyǔ le', 'Di luar sedang hujan', '☔'], ['天气很好 Tiānqì hěn hǎo', 'Cuacanya sangat cerah', '🌤️'],
    ['风很大 Fēng hěn dà', 'Anginnya kencang', '💨'], ['天黑了 Tiān hēi le', 'Hari sudah gelap', '🌙'],
    ['带雨伞 Dài yǔsǎn', 'Bawa payung', '☂️'], ['看彩虹 Kàn cǎihóng', 'Lihat pelangi', '🌈'],
  ]],
  ['Level 3 • Kalimat Dasar (6–8 Thn)', 'Seri 1', '💬', 'Di Taman Bermain', '公园 (Gōngyuán)', '🛝', [
    ['我们去公园 Wǒmen qù gōngyuán', 'Kita pergi ke taman', '🌳'], ['我喜欢滑梯 Wǒ xǐhuan huátī', 'Saya suka perosotan', '🛝'],
    ['一起玩球 Yìqǐ wán qiú', 'Main bola bersama', '⚽'], ['不要跑太快 Búyào pǎo tài kuài', 'Jangan lari terlalu cepat', '🏃'],
    ['小心一点 Xiǎoxīn yìdiǎn', 'Hati-hati ya', '⚠️'], ['看那只鸟 Kàn nà zhī niǎo', 'Lihat burung itu', '🐦'],
    ['花儿真香 Huār zhēn xiāng', 'Bunganya harum sekali', '🌺'], ['回家吧 Huíjiā ba', 'Ayo pulang ke rumah', '🏠'],
  ]],

  // Level 4 • Daily Conversation (9–10 Thn) — 6 tema
  ['Level 4 • Daily Conversation (9–10 Thn)', 'Seri 1', '🗣️', 'Berbelanja di Toko', '买东西 (Mǎi dōngxi)', '🛍️', [
    ['这个多少钱 Zhège duōshao qián', 'Berapa harga ini? — Harganya sepuluh yuan.', '🏷️', '十块钱 Shí kuài qián'],
    ['太贵了 Tài guì le', 'Terlalu mahal — Bisa lebih murah sedikit.', '💰', '可以便宜一点 Kěyǐ piányi yìdiǎn'],
    ['有大一点的吗 Yǒu dà yìdiǎn de ma', 'Ada yang lebih besar? — Ada, silakan lihat yang ini.', '👕', '有，请看这个 Yǒu, qǐng kàn zhège'],
    ['我要买这个 Wǒ yào mǎi zhège', 'Saya mau beli ini — Baik, totalnya dua puluh yuan.', '🛒', '好的，一共二十块 Hǎode, yígòng èrshí kuài'],
    ['有别的颜色吗 Yǒu biéde yánsè ma', 'Ada warna lain? — Ada warna merah dan biru.', '🎨', '有红色和蓝色 Yǒu hóngsè hé lánsè'],
    ['给你钱 Gěi nǐ qián', 'Ini uangnya — Terima kasih, ini kembaliannya.', '💵', '谢谢，这是找零 Xièxie, zhè shì zhǎolíng'],
    ['谢谢光临 Xièxie guānglín', 'Terima kasih sudah berkunjung — Sama-sama, sampai jumpa!', '😊', '不客气，再见 Bú kèqi, zàijiàn'],
    ['请给我袋子 Qǐng gěi wǒ dàizi', 'Tolong beri kantong — Ini kantongnya, silakan.', '🛍️', '好的，给你 Hǎode, gěi nǐ'],
  ]],
  ['Level 4 • Daily Conversation (9–10 Thn)', 'Seri 1', '🗣️', 'Menanyakan Arah', '问路 (Wènlù)', '🗺️', [
    ['请问洗手间在哪 Qǐngwèn xǐshǒujiān zài nǎ', 'Permisi, di mana toilet? — Di sebelah kanan sana.', '🚻', '就在右边 Jiù zài yòubiān'],
    ['一直往前走 Yìzhí wǎng qián zǒu', 'Jalan lurus ke depan — Baik, terima kasih banyak!', '⬆️', '好的，非常感谢 Hǎode, fēicháng gǎnxiè'],
    ['请问怎么去公园 Qǐngwèn zěnme qù gōngyuán', 'Permisi, bagaimana ke taman? — Belok ke kiri di depan.', '⬅️', '前面向左转 Qiánmiàn xiàng zuǒ zhuǎn'],
    ['向右转吗 Xiàng yòu zhuǎn ma', 'Belok ke kanan ya? — Benar, lalu jalan lurus.', '➡️', '对，然后直走 Duì, ránhòu zhí zǒu'],
    ['离这里近吗 Lí zhèlǐ jìn ma', 'Apakah dekat dari sini? — Sangat dekat, jalan lima menit.', '📍', '很近，走五分钟 Hěn jìn, zǒu wǔ fēnzhōng'],
    ['图书馆远不远 Túshūguǎn yuǎn bu yuǎn', 'Perpustakaan jauh tidak? — Tidak jauh, ada di seberang jalan.', '🗺️', '不远，在马路对面 Bù yuǎn, zài mǎlù duìmiàn'],
    ['怎么去学校 Zěnme qù xuéxiào', 'Bagaimana cara ke sekolah? — Bisa naik bus nomor dua.', '🏫', '坐二路公交车 Zuò èr lù gōngjiāochē'],
    ['谢谢你的帮忙 Xièxie nǐ de bāngmáng', 'Terima kasih bantuannya — Sama-sama!', '😊', '不客气 Bú kèqi'],
  ]],
  ['Level 4 • Daily Conversation (9–10 Thn)', 'Seri 1', '🗣️', 'Berbicara di Telepon', '打电话 (Diànhuà)', '📞', [
    ['喂，你好 Wéi, nǐhǎo', 'Halo (di telepon) — Halo, siapa ini?', '📞', '你好，请问哪位 Nǐhǎo, qǐngwèn nǎ wèi'],
    ['请问你是谁 Qǐngwèn nǐ shì shéi', 'Maaf, dengan siapa ini? — Saya adalah Xiaoming.', '🗣️', '我是小明 Wǒ shì Xiǎomíng'],
    ['爸爸在家吗 Bàba zài jiā ma', 'Apakah ayah ada di rumah? — Tunggu sebentar, saya panggilkan.', '⏳', '等一下，我叫他 Děng yíxià, wǒ jiào tā'],
    ['妈妈不在家 Māma bú zài jiā', 'Ibu sedang tidak di rumah — Baik, nanti saya telepon lagi.', '🏠', '好的，我晚点再打 Hǎode, wǒ wǎndiǎn zài dǎ'],
    ['一会儿见 Yíhuìr jiàn', 'Sampai ketemu sebentar lagi — Oke, hati-hati di jalan!', '👋', '好的，路上小心 Hǎode, lùshang xiǎoxīn'],
    ['听得见吗 Tīngdejiàn ma', 'Apakah terdengar? — Terdengar sangat jelas!', '👂', '听得很清楚 Tīngde hěn qīngchu'],
    ['声音太小了 Shēngyīn tài xiǎo le', 'Suaranya terlalu pelan — Maaf, saya bicara lebih keras.', '🔉', '抱歉，我大声一点 Bàoqiàn, wǒ dàshēng yìdiǎn'],
    ['再见拜拜 Zàijiàn bàibai', 'Sampai jumpa bye-bye — Bye-bye!', '👋', '拜拜 Bàibai'],
  ]],
  ['Level 4 • Daily Conversation (9–10 Thn)', 'Seri 1', '🗣️', 'Menjaga Kesehatan', '健康 (Jiànkāng)', '🩺', [
    ['你哪里不舒服 Nǐ nǎlǐ bù shūfu', 'Bagian mana yang sakit? — Perut saya agak sakit.', '🤒', '我肚子有点疼 Wǒ dùzi yǒudiǎn téng'],
    ['我头疼 Wǒ tóuténg', 'Kepala saya sakit — Minum air hangat dan istirahat ya.', '🤕', '多喝热水休息吧 Duō hē rèshuǐ xiūxi ba'],
    ['多喝热水 Duō hē rèshuǐ', 'Banyak minum air hangat — Baik dokter, terima kasih.', '☕', '好的医生，谢谢 Hǎode yīshēng, xièxie'],
    ['要好好休息 Yào hǎohao xiūxi', 'Harus istirahat yang cukup — Saya akan tidur lebih awal.', '🛌', '我会早点睡觉 Wǒ huì zǎodiǎn shuìjiào'],
    ['每天运动好吗 Měitiān yùndòng hǎo ma', 'Olahraga setiap hari bagus? — Sangat bagus untuk tubuh!', '🏃', '对身体很好 Duì shēntǐ hěn hǎo'],
    ['记得早睡早起 Jìde zǎoshuì zǎoqǐ', 'Ingat tidur cepat bangun pagi — Oke, saya ingat!', '⏰', '好的，我记住了 Hǎode, wǒ jìzhù le'],
    ['祝你早日康复 Zhù nǐ zǎorì kāngfù', 'Semoga cepat sembuh — Terima kasih banyak!', '💐', '非常感谢你 Fēicháng gǎnxiè nǐ'],
    ['今天感觉好多了 Jīntiān gǎnjué hǎo duō le', 'Hari ini terasa jauh lebih baik — Bagus sekali!', '😄', '太好了 Tài hǎo le'],
  ]],
  ['Level 4 • Daily Conversation (9–10 Thn)', 'Seri 1', '🗣️', 'Rencana Liburan', '旅游 (Lǚyóu)', '✈️', [
    ['周末去哪里 Zhōumò qù nǎlǐ', 'Akhir pekan mau ke mana? — Saya ingin pergi ke pantai.', '📅', '我想去海边 Wǒ xiǎng qù hǎibiān'],
    ['怎么去海边 Zěnme qù hǎibiān', 'Bagaimana pergi ke pantai? — Kita pergi naik kereta.', '🚆', '我们坐火车去 Wǒmen zuò huǒchē qù'],
    ['我们坐飞机去吧 Wǒmen zuò fēijī qù ba', 'Kita pergi naik pesawat yuk — Ide yang sangat bagus!', '✈️', '这个主意真好 Zhège zhǔyi zhēn hǎo'],
    ['记得带相机 Jìde dài xiàngjī', 'Ingat bawa kamera — Sudah saya masukkan ke tas.', '📷', '我已经放进包里了 Wǒ yǐjīng fàngjìn bāo lǐ le'],
    ['这里风景真美 Zhèlǐ fēngjǐng zhēn měi', 'Pemandangan di sini indah sekali — Iya, udaranya juga segar!', '🏞️', '是啊，空气也很清新 Shì a, kōngqì yě hěn qīngxīn'],
    ['拍一张照片吧 Pāi yì zhāng zhàopiàn ba', 'Ayo ambil satu foto — Ayo senyum: satu, dua, tiga!', '📸', '笑一个：一二三 Xiào yígè: yī èr sān'],
    ['你玩得开心吗 Nǐ wán de kāixīn ma', 'Apakah kamu senang bermain? — Saya sangat gembira!', '🎉', '我玩得非常开心 Wǒ wán de fēicháng kāixīn'],
    ['准备出发吧 Zhǔnbèi chūfā ba', 'Siap berangkat! — Ayo berangkat sekarang!', '🚀', '现在就出发 Xiànzài jiù chūfā'],
  ]],
  ['Level 4 • Daily Conversation (9–10 Thn)', 'Seri 1', '🗣️', 'Membuat Janji Teman', '约朋友 (Yuē péngyou)', '🤝', [
    ['明天有空吗 Míngtiān yǒukòng ma', 'Besok ada waktu luang? — Ada, kenapa?', '📆', '有空，怎么了 Yǒukòng, zěnme le'],
    ['几点见面 Jǐ diǎn jiànmiàn', 'Ketemu jam berapa? — Jam tiga sore saja ya.', '⌚', '下午三点吧 Xiàwǔ sān diǎn ba'],
    ['在公园门口见面 Zài gōngyuán ménkǒu jiànmiàn', 'Ketemu di gerbang taman — Oke, tidak masalah!', '🌳', '没问题 Méi wèntí'],
    ['一起写作业好吗 Yìqǐ xiě zuòyè hǎo ma', 'Kerjakan PR bersama yuk — Ayo, di rumah saya!', '📝', '好啊，来我家吧 Hǎo a, lái wǒ jiā ba'],
    ['别迟到哦 Bié chídào o', 'Jangan terlambat ya — Tenang, saya datang tepat waktu.', '⏰', '放心，我会准时到 Fàngxīn, wǒ huì zhǔnshí dào'],
    ['你准备好了吗 Nǐ zhǔnbèi hǎo le ma', 'Apakah kamu sudah siap? — Saya sudah siap!', '🎒', '我准备好了 Wǒ zhǔnbèi hǎo le'],
    ['要不要喝果汁 Yào bu yào hē guǒzhī', 'Mau minum jus buah? — Boleh, terima kasih!', '🧃', '好的，谢谢你 Hǎode, xièxie nǐ'],
    ['我们是好朋友 Wǒmen shì hǎo péngyou', 'Kita sahabat baik — Sahabat baik selamanya!', '🤝', '永远的好朋友 Yǒngyuǎn de hǎo péngyou'],
  ]],

  // Level 5 • Mahir (11–12 Thn) — 6 tema Mandarin
  ['Level 5 • Mahir (11–12 Thn)', 'Seri 1', '🏮', 'Peribahasa Sederhana', '成语 (Chéngyǔ)', '📜', [
    ['一心一意 Yìxīnyíyì', 'Sepenuh hati dan fokus', '🎯'], ['天天向上 Tiāntiān xiàngshàng', 'Setiap hari makin maju', '📈'],
    ['画龙点睛 Huàlóng diǎnjīng', 'Sentuhan akhir yang sempurna', '🐉'], ['助人为乐 Zhùrén wéilè', 'Senang menolong sesama', '🤝'],
    ['半途而废 Bàntú érfèi', 'Menyerah di tengah jalan', '⚠️'], ['坚持不懈 Jiānchí búxiè', 'Pantang menyerah terus berusaha', '💪'],
    ['举一反三 Jǔyī fǎnsān', 'Cepat memahami dari satu contoh', '💡'], ['水滴石穿 Shuǐdī shíchuān', 'Ketekunan menembus rintangan', '💧'],
  ]],
  ['Level 5 • Mahir (11–12 Thn)', 'Seri 1', '🏮', 'Festival Musim Semi', '春节 (Chūnjié)', '🧧', [
    ['新年快乐 Xīnnián kuàilè', 'Selamat Tahun Baru', '🎊'], ['红包 Hóngbāo', 'Angpao merah', '🧧'],
    ['舞狮 Wǔshī', 'Barongsai', '🦁'], ['放烟花 Fàng yānhuā', 'Menyalakan kembang api', '🎆'],
    ['贴春联 Tiē chūnlián', 'Menempel syair musim semi', '🏮'], ['吃饺子 Chī jiǎozi', 'Makan pangsit', '🥟'],
    ['团圆饭 Tuányuánfàn', 'Makan malam keluarga', '🍲'], ['恭喜发财 Gōngxǐ fācái', 'Semoga makmur dan sejahtera', '💰'],
  ]],
  ['Level 5 • Mahir (11–12 Thn)', 'Seri 1', '🏮', 'Sains & Antariksa', '科学 (Kēxué)', '🚀', [
    ['宇宙 Yǔzhòu', 'Alam semesta', '🌌'], ['地球 Dìqiú', 'Bumi', '🌍'],
    ['星星 Xīngxing', 'Bintang-bintang', '✨'], ['望远镜 Wàngyuǎnjìng', 'Teleskop', '🔭'],
    ['实验 Shíyàn', 'Eksperimen', '🧪'], ['发明 Fāmíng', 'Penemuan', '💡'],
    ['重力 Zhònglì', 'Gravitasi', '🍎'], ['太阳能 Tàiyángnéng', 'Energi surya', '☀️'],
  ]],
  ['Level 5 • Mahir (11–12 Thn)', 'Seri 1', '🏮', 'Menjaga Lingkungan', '环保 (Huánbǎo)', '♻️', [
    ['保护环境 Bǎohù huánjìng', 'Melindungi lingkungan', '🌿'], ['回收利用 Huíshōu lìyòng', 'Daur ulang', '♻️'],
    ['节约用水 Jiéyuē yòngshuǐ', 'Menghemat air', '💧'], ['节约用电 Jiéyuē yòngdiàn', 'Menghemat listrik', '💡'],
    ['植树造林 Zhíshù zàolín', 'Menanam pohon', '🌱'], ['减少塑料 Jiǎnshǎo sùliào', 'Mengurangi plastik', '🛍️'],
    ['爱护动物 Àihù dòngwù', 'Menyayangi hewan', '🐼'], ['绿色地球 Lǜsè dìqiú', 'Bumi yang hijau', '🌎'],
  ]],
  ['Level 5 • Mahir (11–12 Thn)', 'Seri 1', '🏮', 'Impian & Masa Depan', '梦想 (Mèngxiǎng)', '🌟', [
    ['我的梦想 Wǒ de mèngxiǎng', 'Mimpiku', '🌟'], ['努力学习 Nǔlì xuéxí', 'Belajar dengan giat', '📚'],
    ['环游世界 Huányóu shìjiè', 'Keliling dunia', '🌍'], ['成为科学家 Chéngwéi kēxuéjiā', 'Menjadi ilmuwan', '🔬'],
    ['帮助别人 Bāngzhù biérén', 'Membantu orang lain', '🤝'], ['相信自己 Xiāngxìn zìjǐ', 'Percaya pada diri sendiri', '💪'],
    ['克服困难 Kèfú kùnnan', 'Mengatasi kesulitan', '⛰️'], ['未来可期 Wèilái kěqī', 'Masa depan yang cerah', '🚀'],
  ]],
  ['Level 5 • Mahir (11–12 Thn)', 'Seri 1', '🏮', 'Cerita Pendek Mandarin', '小故事 (Xiǎo gùshi)', '📖', [
    ['从前 Cóngqián', 'Dahulu kala', '⏳'], ['一只聪明的兔子 Yì zhī cōngming de tùzi', 'Seekor kelinci cerdik', '🐰'],
    ['突然 Tūrán', 'Tiba-tiba', '⚡'], ['想出一个办法 Xiǎngchū yígè bànfǎ', 'Menemukan sebuah ide', '💡'],
    ['大家一起合作 Dàjiā yìqǐ hézuò', 'Semua bekerja sama', '🤝'], ['终于成功了 Zhōngyú chénggōng le', 'Akhirnya berhasil', '🏆'],
    ['学到重要道理 Xuédào zhòngyào dàolǐ', 'Belajar pesan penting', '💎'], ['快乐地生活 Kuàilè de shēnghuó', 'Hidup dengan bahagia', '🌈'],
  ]],
];

const MANDARIN_LEVEL5_GRAMMAR = [
  {
    prompt: '我 ___ 每天努力学习。(Saya setiap hari belajar dengan giat)',
    answer: '会 huì',
    options: ['会 huì', '的 de', '吗 ma', '了 le'],
    tip: 'Tips: "会 (huì)" menyatakan akan/bisa melakukan sesuatu dengan tekun.',
  },
  {
    prompt: '我们一起保护美丽 ___ 地球。(Kita bersama menjaga bumi yang indah)',
    answer: '的 de',
    options: ['的 de', '吗 ma', '呢 ne', '不 bù'],
    tip: 'Tips: "的 (de)" menghubungkan kata sifat (美丽) dengan kata benda (地球).',
  },
  {
    prompt: '大家合作，终于成功 ___！(Semua bekerja sama, akhirnya berhasil!)',
    answer: '了 le',
    options: ['了 le', '吗 ma', '谁 shéi', '哪 nǎ'],
    tip: 'Tips: "了 (le)" menandakan kejadian yang sudah berhasil terjadi.',
  },
];

const modules = JSON.parse(fs.readFileSync(MODULES_PATH, 'utf8'));
const existingIds = new Set(modules.map((m) => m.id));
let added = 0;

MANDARIN_MODULES.forEach((mod, idx) => {
  const [level, series, seriesIcon, title, subtitle, icon, rawItems] = mod;
  const id = `mandarin-m${idx + 1}`;
  const colorScheme = COLORS[idx % COLORS.length];

  const jsonContent = {
    id,
    title,
    titleEn: subtitle,
    lang: 'zh-CN',
    introId: `Ayo belajar ${title} dalam bahasa Mandarin!`,
    items: rawItems.map(([en, idWord, emoji, reply], iIdx) => ({
      id: `${id}-${iIdx + 1}`,
      en,
      idWord,
      ...(reply ? { reply } : {}),
      image: emoji ? emojiSvg(emoji) : hanziSvg(en.split(' ')[0]),
    })),
    ...(level.includes('Level 5') ? { grammar: MANDARIN_LEVEL5_GRAMMAR } : {}),
  };

  fs.writeFileSync(path.join(DATA_DIR, `modul-${id}.json`), JSON.stringify(jsonContent, null, 2));

  if (!existingIds.has(id)) {
    modules.push({
      id,
      category: 'mandarin',
      categoryTitle: 'Bahasa Mandarin',
      categoryIcon: '🇨🇳',
      level,
      series,
      seriesIcon,
      title,
      subtitle,
      description: `${series}: ${title}`,
      dataUrl: `/data/modul-${id}.json`,
      icon,
      color: colorScheme.color,
      borderColor: colorScheme.borderColor,
      isPremium: level !== 'Level 1 • Dasar (0–5 Thn)',
      comingSoon: false,
    });
    existingIds.add(id);
    added += 1;
  }
});

fs.writeFileSync(MODULES_PATH, JSON.stringify(modules, null, 2));
console.log(`Added ${added} Mandarin modules across Level 1-5. Total modules: ${modules.length}`);
