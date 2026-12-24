// 120 Coloring Templates: 40 Dasar, 40 Menengah, 40 Sulit

const DASAR_SUBJECTS = [
  ['Apel', 'Apple'], ['Jeruk', 'Orange'], ['Balon', 'Balloon'], ['Bola', 'Ball'],
  ['Bintang', 'Star'], ['Bulan', 'Moon'], ['Matahari', 'Sun'], ['Awan', 'Cloud'],
  ['Ikan', 'Fish'], ['Kupu-Kupu', 'Butterfly'], ['Bunga', 'Flower'], ['Pohon', 'Tree'],
  ['Topi', 'Hat'], ['Baju', 'Shirt'], ['Tas', 'Bag'], ['Buku', 'Book'],
  ['Cangkir', 'Cup'], ['Sendok', 'Spoon'], ['Jam', 'Clock'], ['Kunci', 'Key'],
  ['Payung', 'Umbrella'], ['Lilin', 'Candle'], ['Kue', 'Cake'], ['Donat', 'Donut'],
  ['Es Krim', 'Ice Cream'], ['Permen', 'Candy'], ['Semangka', 'Watermelon'], ['Anggur', 'Grapes'],
  ['Wortel', 'Carrot'], ['Jamur', 'Mushroom'], ['Daun', 'Leaf'], ['Hati', 'Heart'],
  ['Segitiga', 'Triangle'], ['Persegi', 'Square'], ['Lingkaran', 'Circle'], ['Berlian', 'Diamond'],
  ['Lonceng', 'Bell'], ['Hadiah', 'Gift'], ['Bendera', 'Flag'], ['Perahu', 'Boat'],
];

const MENENGAH_SUBJECTS = [
  ['Rumah', 'House'], ['Mobil', 'Car'], ['Bus', 'Bus'], ['Truk', 'Truck'],
  ['Kereta', 'Train'], ['Pesawat', 'Airplane'], ['Kapal', 'Ship'], ['Sepeda', 'Bicycle'],
  ['Kucing', 'Cat'], ['Anjing', 'Dog'], ['Kelinci', 'Rabbit'], ['Beruang', 'Bear'],
  ['Gajah', 'Elephant'], ['Singa', 'Lion'], ['Jerapah', 'Giraffe'], ['Bebek', 'Duck'],
  ['Ayam', 'Chicken'], ['Katak', 'Frog'], ['Kura-Kura', 'Turtle'], ['Lumba-Lumba', 'Dolphin'],
  ['Paus', 'Whale'], ['Gurita', 'Octopus'], ['Kepiting', 'Crab'], ['Lebah', 'Bee'],
  ['Robot', 'Robot'], ['Roket', 'Rocket'], ['Tenda', 'Tent'], ['Kincir Angin', 'Windmill'],
  ['Mercusuar', 'Lighthouse'], ['Jembatan', 'Bridge'], ['Taman', 'Park'], ['Pantai', 'Beach'],
  ['Gunung', 'Mountain'], ['Pelangi', 'Rainbow'], ['Hujan', 'Rain'], ['Salju', 'Snowman'],
  ['Gitar', 'Guitar'], ['Drum', 'Drum'], ['Piano', 'Piano'], ['Kamera', 'Camera'],
];

const SULIT_SUBJECTS = [
  ['Kastil', 'Castle'], ['Istana', 'Palace'], ['Stasiun', 'Station'], ['Bandara', 'Airport'],
  ['Pelabuhan', 'Harbor'], ['Kota', 'City'], ['Desa', 'Village'], ['Sekolah', 'School'],
  ['Perpustakaan', 'Library'], ['Museum', 'Museum'], ['Kebun Binatang', 'Zoo'], ['Akuarium', 'Aquarium'],
  ['Sirkus', 'Circus'], ['Taman Bermain', 'Playground'], ['Hutan', 'Forest'], ['Gurun', 'Desert'],
  ['Pulau', 'Island'], ['Bawah Laut', 'Underwater'], ['Luar Angkasa', 'Outer Space'], ['Planet', 'Planet'],
  ['Dinosaurus', 'Dinosaur'], ['Naga', 'Dragon'], ['Unicorn', 'Unicorn'], ['Peri', 'Fairy'],
  ['Bajak Laut', 'Pirate Ship'], ['Astronot', 'Astronaut'], ['Pemadam', 'Fire Truck'], ['Ambulans', 'Ambulance'],
  ['Helikopter', 'Helicopter'], ['Kapal Selam', 'Submarine'], ['Balon Udara', 'Hot Air Balloon'], ['Bianglala', 'Ferris Wheel'],
  ['Komedi Putar', 'Carousel'], ['Air Mancur', 'Fountain'], ['Kebun Bunga', 'Flower Garden'], ['Peternakan', 'Farm'],
  ['Pasar', 'Market'], ['Restoran', 'Restaurant'], ['Kafe', 'Cafe'], ['Pesta', 'Party'],
];

const KOMPLEKS_SUBJECTS = [
  ['Kota Futuristik', 'Future City'], ['Stasiun Antariksa', 'Space Station'], ['Kerajaan Awan', 'Cloud Kingdom'], ['Taman Dinosaurus', 'Dino Park'],
  ['Pelabuhan Besar', 'Grand Harbor'], ['Sirkuit Balap', 'Race Track'], ['Kebun Raya', 'Botanical Garden'], ['Observatorium', 'Observatory'],
  ['Kastil Naga', 'Dragon Castle'], ['Kapal Pesiar', 'Cruise Ship'], ['Pabrik Cokelat', 'Chocolate Factory'], ['Taman Air', 'Water Park'],
  ['Desa Salju', 'Snow Village'], ['Hutan Ajaib', 'Magic Forest'], ['Pulau Harta', 'Treasure Island'], ['Kota Bawah Laut', 'Atlantis'],
  ['Bandara Internasional', 'Intl Airport'], ['Stasiun Kereta Cepat', 'Bullet Station'], ['Pameran Sains', 'Science Fair'], ['Festival Lentera', 'Lantern Fest'],
  ['Piramida Gurun', 'Desert Pyramid'], ['Kuil Kuno', 'Ancient Temple'], ['Rumah Pohon Raksasa', 'Giant Treehouse'], ['Puncak Everest', 'Everest Peak'],
  ['Terumbu Karang', 'Coral Reef'], ['Savana Afrika', 'African Safari'], ['Kutub Selatan', 'Antarctica'], ['Laboratorium Robot', 'Robot Lab'],
  ['Studio Musik', 'Music Studio'], ['Bioskop Mini', 'Mini Cinema'], ['Perpustakaan Agung', 'Grand Library'], ['Museum Dinosaurus', 'Dino Museum'],
  ['Peternakan Modern', 'Modern Farm'], ['Kebun Anggur', 'Vineyard'], ['Pasar Terapung', 'Floating Market'], ['Karnaval Malam', 'Night Carnival'],
  ['Peluncuran Roket', 'Rocket Launch'], ['Ekspedisi Bulan', 'Moon Base'], ['Petualangan Rimba', 'Jungle Quest'], ['Pesta Kembang Api', 'Fireworks'],
];

function buildDasarParts(idx) {
  const bg = { id: 'bg', type: 'rect', props: { x: 0, y: 0, width: 300, height: 260, rx: 20 } };
  const cx = 150;
  const cy = 132;
  const rot = (idx * 27) % 360;
  const size = 48 + (idx % 5) * 6;
  const mode = idx % 10;

  if (mode === 0) {
    // Fruit / Apple / Orange / Pear style with unique leaf angle & size
    return [
      bg,
      { id: 'stem', type: 'rect', props: { x: cx - 6, y: 36, width: 12, height: 32, rx: 6 } },
      { id: 'leaf', type: 'ellipse', props: { cx: cx + 24, cy: 52, rx: 24, ry: 12, transform: `rotate(${-30 + (idx % 4) * 15} ${cx + 24} 52)` } },
      { id: 'main', type: 'circle', props: { cx, cy: cy + 12, r: size } },
    ];
  }
  if (mode === 1) {
    // Star / Sunburst with unique ray/petal count
    const rOuter = 72;
    const rInner = 34 + (idx % 3) * 6;
    const pts = [];
    const spikes = 5 + (idx % 4);
    for (let i = 0; i < spikes * 2; i += 1) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = (Math.PI * i) / spikes - Math.PI / 2;
      pts.push(`${Math.round(cx + r * Math.cos(a))},${Math.round(cy + r * Math.sin(a))}`);
    }
    return [
      bg,
      { id: 'star', type: 'polygon', props: { points: pts.join(' ') } },
      { id: 'core', type: 'circle', props: { cx, cy, r: 22 } },
      { id: 'dot', type: 'circle', props: { cx, cy, r: 9 } },
    ];
  }
  if (mode === 2) {
    // Flower with unique petal count
    const petals = 4 + (idx % 4);
    const parts = [bg];
    for (let i = 0; i < petals; i += 1) {
      const a = (2 * Math.PI * i) / petals;
      parts.push({
        id: `p${i}`,
        type: 'circle',
        props: { cx: Math.round(cx + 42 * Math.cos(a)), cy: Math.round(cy + 42 * Math.sin(a)), r: 24 },
      });
    }
    parts.push({ id: 'center', type: 'circle', props: { cx, cy, r: 24 } });
    return parts;
  }
  if (mode === 3) {
    // Boat / Sailboat
    return [
      bg,
      { id: 'water', type: 'rect', props: { x: 0, y: 195, width: 300, height: 65 } },
      { id: 'hull', type: 'polygon', props: { points: `70,165 230,165 205,200 95,200` } },
      { id: 'sail', type: 'polygon', props: { points: `${cx},45 ${cx + 55 + (idx % 3) * 10},155 ${cx},155` } },
    ];
  }
  if (mode === 4) {
    // Fish
    return [
      bg,
      { id: 'tail', type: 'polygon', props: { points: `200,130 250,90 250,170` } },
      { id: 'body', type: 'ellipse', props: { cx: 135, cy: 130, rx: 68, ry: 42 + (idx % 3) * 6 } },
      { id: 'fin', type: 'polygon', props: { points: `125,90 155,55 165,92` } },
      { id: 'eye', type: 'circle', props: { cx: 95, cy: 120, r: 10 } },
    ];
  }
  if (mode === 5) {
    // Butterfly
    return [
      bg,
      { id: 'wingL', type: 'ellipse', props: { cx: 100, cy: 115, rx: 46, ry: 56, transform: `rotate(-15 100 115)` } },
      { id: 'wingR', type: 'ellipse', props: { cx: 200, cy: 115, rx: 46, ry: 56, transform: `rotate(15 200 115)` } },
      { id: 'body', type: 'rect', props: { x: 142, y: 75, width: 16, height: 105, rx: 8 } },
    ];
  }
  if (mode === 6) {
    // Ice Cream / Cupcake
    return [
      bg,
      { id: 'cone', type: 'polygon', props: { points: `105,130 195,130 150,225` } },
      { id: 'scoop1', type: 'circle', props: { cx: 150, cy: 105, r: 44 } },
      { id: 'cherry', type: 'circle', props: { cx: 150, cy: 54, r: 14 } },
    ];
  }
  if (mode === 7) {
    // House / Tent
    return [
      bg,
      { id: 'roof', type: 'polygon', props: { points: `65,130 150,45 235,130` } },
      { id: 'wall', type: 'rect', props: { x: 85, y: 130, width: 130, height: 85, rx: 6 } },
      { id: 'door', type: 'rect', props: { x: 132, y: 160, width: 36, height: 55, rx: 4 } },
    ];
  }
  if (mode === 8) {
    // Balloon / Lollipop
    return [
      bg,
      { id: 'string', type: 'rect', props: { x: 148, y: 165, width: 4, height: 65 } },
      { id: 'balloon', type: 'ellipse', props: { cx, cy: 105, rx: 52 + (idx % 3) * 6, ry: 64 } },
      { id: 'shine', type: 'circle', props: { cx: 130, cy: 82, r: 14 } },
    ];
  }
  // mode === 9: Geometric / Diamond / Gift
  return [
    bg,
    { id: 'box', type: 'rect', props: { x: 85, y: 95, width: 130, height: 110, rx: 12, transform: `rotate(${rot % 20} 150 150)` } },
    { id: 'ribbon', type: 'rect', props: { x: 140, y: 95, width: 20, height: 110 } },
    { id: 'bow', type: 'circle', props: { cx: 150, cy: 78, r: 18 } },
  ];
}

function buildMenengahParts(idx) {
  const sky = { id: 'sky', type: 'rect', props: { x: 0, y: 0, width: 300, height: 260, rx: 20 } };
  const mode = idx % 10;
  const sunX = 45 + ((idx * 43) % 210);

  if (mode === 0) {
    // House with chimney & tree
    return [
      sky,
      { id: 'sun', type: 'circle', props: { cx: sunX, cy: 46, r: 20 } },
      { id: 'grass', type: 'rect', props: { x: 0, y: 205, width: 300, height: 55 } },
      { id: 'chimney', type: 'rect', props: { x: 185, y: 55, width: 20, height: 40 } },
      { id: 'wall', type: 'rect', props: { x: 75, y: 120, width: 150, height: 95, rx: 6 } },
      { id: 'roof', type: 'polygon', props: { points: '55,122 150,48 245,122' } },
      { id: 'door', type: 'rect', props: { x: 132, y: 155, width: 36, height: 60, rx: 4 } },
    ];
  }
  if (mode === 1) {
    // Car
    return [
      sky,
      { id: 'road', type: 'rect', props: { x: 0, y: 200, width: 300, height: 60 } },
      { id: 'body', type: 'rect', props: { x: 55, y: 125, width: 190, height: 55, rx: 14 } },
      { id: 'cabin', type: 'rect', props: { x: 95, y: 80, width: 110, height: 48, rx: 12 } },
      { id: 'win', type: 'rect', props: { x: 110, y: 90, width: 80, height: 30, rx: 6 } },
      { id: 'wheelL', type: 'circle', props: { cx: 95, cy: 185, r: 20 } },
      { id: 'wheelR', type: 'circle', props: { cx: 205, cy: 185, r: 20 } },
    ];
  }
  if (mode === 2) {
    // Bear / Animal
    return [
      sky,
      { id: 'earL', type: 'circle', props: { cx: 95, cy: 70, r: 26 } },
      { id: 'earR', type: 'circle', props: { cx: 205, cy: 70, r: 26 } },
      { id: 'head', type: 'circle', props: { cx: 150, cy: 120, r: 58 } },
      { id: 'body', type: 'ellipse', props: { cx: 150, cy: 205, rx: 52, ry: 40 } },
      { id: 'belly', type: 'ellipse', props: { cx: 150, cy: 208, rx: 28, ry: 22 } },
      { id: 'nose', type: 'circle', props: { cx: 150, cy: 128, r: 10 } },
    ];
  }
  if (mode === 3) {
    // Train
    return [
      sky,
      { id: 'track', type: 'rect', props: { x: 0, y: 205, width: 300, height: 55 } },
      { id: 'smoke', type: 'circle', props: { cx: 85, cy: 55, r: 18 } },
      { id: 'funnel', type: 'rect', props: { x: 75, y: 78, width: 22, height: 38 } },
      { id: 'engine', type: 'rect', props: { x: 60, y: 115, width: 120, height: 70, rx: 10 } },
      { id: 'cab', type: 'rect', props: { x: 175, y: 85, width: 65, height: 100, rx: 8 } },
      { id: 'w1', type: 'circle', props: { cx: 95, cy: 192, r: 18 } },
    ];
  }
  if (mode === 4) {
    // Airplane
    return [
      sky,
      { id: 'cloud1', type: 'ellipse', props: { cx: 65, cy: 55, rx: 32, ry: 18 } },
      { id: 'cloud2', type: 'ellipse', props: { cx: 235, cy: 65, rx: 28, ry: 16 } },
      { id: 'tail', type: 'polygon', props: { points: '55,125 85,80 105,125' } },
      { id: 'fuselage', type: 'ellipse', props: { cx: 155, cy: 135, rx: 95, ry: 28 } },
      { id: 'wing', type: 'polygon', props: { points: '130,135 175,135 145,205 115,205' } },
      { id: 'win', type: 'circle', props: { cx: 195, cy: 132, r: 12 } },
    ];
  }
  if (mode === 5) {
    // Rocket
    return [
      sky,
      { id: 'planet', type: 'circle', props: { cx: sunX, cy: 55, r: 20 } },
      { id: 'finL', type: 'polygon', props: { points: '115,155 75,205 115,195' } },
      { id: 'finR', type: 'polygon', props: { points: '185,155 225,205 185,195' } },
      { id: 'flame', type: 'polygon', props: { points: '130,205 150,245 170,205' } },
      { id: 'body', type: 'rect', props: { x: 115, y: 75, width: 70, height: 130, rx: 28 } },
      { id: 'window', type: 'circle', props: { cx: 150, cy: 125, r: 20 } },
    ];
  }
  if (mode === 6) {
    // Lighthouse
    return [
      sky,
      { id: 'sea', type: 'rect', props: { x: 0, y: 205, width: 300, height: 55 } },
      { id: 'sun', type: 'circle', props: { cx: 245, cy: 52, r: 22 } },
      { id: 'base', type: 'polygon', props: { points: '115,205 185,205 170,85 130,85' } },
      { id: 'lamp', type: 'rect', props: { x: 132, y: 58, width: 36, height: 28, rx: 4 } },
      { id: 'roof', type: 'polygon', props: { points: '124,58 150,30 176,58' } },
      { id: 'door', type: 'rect', props: { x: 140, y: 170, width: 20, height: 35, rx: 8 } },
    ];
  }
  if (mode === 7) {
    // Robot
    return [
      sky,
      { id: 'ant', type: 'circle', props: { cx: 150, cy: 36, r: 10 } },
      { id: 'head', type: 'rect', props: { x: 110, y: 52, width: 80, height: 56, rx: 12 } },
      { id: 'body', type: 'rect', props: { x: 95, y: 115, width: 110, height: 90, rx: 14 } },
      { id: 'armL', type: 'rect', props: { x: 60, y: 122, width: 28, height: 65, rx: 10 } },
      { id: 'armR', type: 'rect', props: { x: 212, y: 122, width: 28, height: 65, rx: 10 } },
      { id: 'screen', type: 'rect', props: { x: 115, y: 135, width: 70, height: 40, rx: 8 } },
    ];
  }
  if (mode === 8) {
    // Mountain & Sun
    return [
      sky,
      { id: 'sun', type: 'circle', props: { cx: sunX, cy: 52, r: 24 } },
      { id: 'm1', type: 'polygon', props: { points: '20,210 110,75 200,210' } },
      { id: 'm2', type: 'polygon', props: { points: '110,210 205,65 285,210' } },
      { id: 'ground', type: 'rect', props: { x: 0, y: 210, width: 300, height: 50 } },
      { id: 'cloud', type: 'ellipse', props: { cx: 95, cy: 50, rx: 32, ry: 16 } },
      { id: 'lake', type: 'ellipse', props: { cx: 150, cy: 232, rx: 75, ry: 16 } },
    ];
  }
  // mode === 9: Guitar / Music
  return [
    sky,
    { id: 'neck', type: 'rect', props: { x: 140, y: 30, width: 20, height: 105, rx: 6 } },
    { id: 'head', type: 'rect', props: { x: 134, y: 22, width: 32, height: 20, rx: 6 } },
    { id: 'topBody', type: 'circle', props: { cx: 150, cy: 145, r: 36 } },
    { id: 'botBody', type: 'circle', props: { cx: 150, cy: 192, r: 46 } },
    { id: 'hole', type: 'circle', props: { cx: 150, cy: 165, r: 16 } },
    { id: 'star', type: 'circle', props: { cx: 245, cy: 55, r: 16 } },
  ];
}

function buildSulitParts(idx) {
  const sky = { id: 'sky', type: 'rect', props: { x: 0, y: 0, width: 300, height: 260, rx: 20 } };
  const mode = idx % 5;
  const sunX = 45 + ((idx * 37) % 210);

  if (mode === 0) {
    // Castle (11 parts)
    return [
      sky,
      { id: 'sun', type: 'circle', props: { cx: sunX, cy: 46, r: 22 } },
      { id: 'ground', type: 'rect', props: { x: 0, y: 210, width: 300, height: 50 } },
      { id: 'towerL', type: 'rect', props: { x: 55, y: 105, width: 42, height: 108 } },
      { id: 'towerR', type: 'rect', props: { x: 203, y: 105, width: 42, height: 108 } },
      { id: 'mainWall', type: 'rect', props: { x: 97, y: 130, width: 106, height: 83 } },
      { id: 'centerTower', type: 'rect', props: { x: 125, y: 75, width: 50, height: 60 } },
      { id: 'roofL', type: 'polygon', props: { points: '50,105 76,58 102,105' } },
      { id: 'roofR', type: 'polygon', props: { points: '198,105 224,58 250,105' } },
      { id: 'roofC', type: 'polygon', props: { points: '118,75 150,25 182,75' } },
      { id: 'gate', type: 'rect', props: { x: 132, y: 162, width: 36, height: 51, rx: 18 } },
    ];
  }
  if (mode === 1) {
    // Space Rocket (11 parts)
    return [
      sky,
      { id: 'planet1', type: 'circle', props: { cx: 52, cy: 52, r: 22 } },
      { id: 'planet2', type: 'circle', props: { cx: 248, cy: 56, r: 16 } },
      { id: 'ring', type: 'ellipse', props: { cx: 52, cy: 52, rx: 34, ry: 8, transform: 'rotate(-15 52 52)' } },
      { id: 'finL', type: 'polygon', props: { points: '115,155 75,205 115,195' } },
      { id: 'finR', type: 'polygon', props: { points: '185,155 225,205 185,195' } },
      { id: 'flame', type: 'polygon', props: { points: '130,205 150,245 170,205' } },
      { id: 'body', type: 'rect', props: { x: 115, y: 75, width: 70, height: 130, rx: 28 } },
      { id: 'nose', type: 'polygon', props: { points: '115,88 150,30 185,88' } },
      { id: 'winTop', type: 'circle', props: { cx: 150, cy: 115, r: 16 } },
      { id: 'winBot', type: 'circle', props: { cx: 150, cy: 158, r: 14 } },
    ];
  }
  if (mode === 2) {
    // Pirate Ship (10 parts)
    return [
      sky,
      { id: 'sea', type: 'rect', props: { x: 0, y: 195, width: 300, height: 65 } },
      { id: 'sun', type: 'circle', props: { cx: sunX, cy: 48, r: 20 } },
      { id: 'hull', type: 'polygon', props: { points: '50,155 250,155 220,205 80,205' } },
      { id: 'mast', type: 'rect', props: { x: 145, y: 40, width: 10, height: 118 } },
      { id: 'sail1', type: 'rect', props: { x: 95, y: 65, width: 110, height: 42, rx: 8 } },
      { id: 'sail2', type: 'rect', props: { x: 105, y: 112, width: 90, height: 34, rx: 8 } },
      { id: 'flag', type: 'polygon', props: { points: '155,40 195,52 155,64' } },
      { id: 'win1', type: 'circle', props: { cx: 115, cy: 180, r: 10 } },
      { id: 'win2', type: 'circle', props: { cx: 185, cy: 180, r: 10 } },
    ];
  }
  if (mode === 3) {
    // Ferris Wheel (11 parts)
    return [
      sky,
      { id: 'ground', type: 'rect', props: { x: 0, y: 215, width: 300, height: 45 } },
      { id: 'legL', type: 'polygon', props: { points: '150,125 95,215 112,215' } },
      { id: 'legR', type: 'polygon', props: { points: '150,125 205,215 188,215' } },
      { id: 'wheel', type: 'circle', props: { cx: 150, cy: 125, r: 72 } },
      { id: 'hub', type: 'circle', props: { cx: 150, cy: 125, r: 16 } },
      { id: 'cab1', type: 'rect', props: { x: 138, y: 40, width: 24, height: 22, rx: 6 } },
      { id: 'cab2', type: 'rect', props: { x: 138, y: 188, width: 24, height: 22, rx: 6 } },
      { id: 'cab3', type: 'rect', props: { x: 66, y: 114, width: 24, height: 22, rx: 6 } },
      { id: 'cab4', type: 'rect', props: { x: 210, y: 114, width: 24, height: 22, rx: 6 } },
      { id: 'sun', type: 'circle', props: { cx: sunX, cy: 42, r: 18 } },
    ];
  }
  // mode === 4: Farm Barn & Silo (10 parts)
  return [
    sky,
    { id: 'sun', type: 'circle', props: { cx: sunX, cy: 45, r: 20 } },
    { id: 'grass', type: 'rect', props: { x: 0, y: 205, width: 300, height: 55 } },
    { id: 'silo', type: 'rect', props: { x: 52, y: 85, width: 42, height: 122 } },
    { id: 'siloTop', type: 'ellipse', props: { cx: 73, cy: 85, rx: 21, ry: 18 } },
    { id: 'barn', type: 'rect', props: { x: 105, y: 115, width: 135, height: 92 } },
    { id: 'roof', type: 'polygon', props: { points: '95,115 172,55 250,115' } },
    { id: 'door', type: 'rect', props: { x: 148, y: 148, width: 48, height: 59, rx: 4 } },
    { id: 'loft', type: 'rect', props: { x: 158, y: 85, width: 28, height: 22, rx: 4 } },
    { id: 'cloud', type: 'ellipse', props: { cx: 235, cy: 52, rx: 28, ry: 14 } },
  ];
}

function buildKompleksParts(idx) {
  const sky = { id: 'sky', type: 'rect', props: { x: 0, y: 0, width: 300, height: 260, rx: 20 } };
  const sunX = 45 + ((idx * 31) % 210);
  const mode = idx % 3;

  if (mode === 0) {
    // Grand City & Bridge (14 parts)
    return [
      sky,
      { id: 'sun', type: 'circle', props: { cx: sunX, cy: 40, r: 18 } },
      { id: 'cloud', type: 'ellipse', props: { cx: 230, cy: 42, rx: 28, ry: 12 } },
      { id: 'water', type: 'rect', props: { x: 0, y: 205, width: 300, height: 55 } },
      { id: 'b1', type: 'rect', props: { x: 25, y: 95, width: 45, height: 110 } },
      { id: 'b2', type: 'rect', props: { x: 75, y: 65, width: 55, height: 140 } },
      { id: 'b3', type: 'rect', props: { x: 135, y: 80, width: 50, height: 125 } },
      { id: 'b4', type: 'rect', props: { x: 190, y: 105, width: 45, height: 100 } },
      { id: 'b5', type: 'rect', props: { x: 240, y: 75, width: 40, height: 130 } },
      { id: 'w1', type: 'rect', props: { x: 35, y: 110, width: 25, height: 22 } },
      { id: 'w2', type: 'rect', props: { x: 88, y: 82, width: 28, height: 26 } },
      { id: 'w3', type: 'rect', props: { x: 147, y: 98, width: 26, height: 24 } },
      { id: 'boat', type: 'polygon', props: { points: '90,225 180,225 165,245 105,245' } },
      { id: 'sail', type: 'polygon', props: { points: '135,190 165,222 135,222' } },
    ];
  }
  if (mode === 1) {
    // Space Station & Planets (14 parts)
    return [
      sky,
      { id: 'p1', type: 'circle', props: { cx: 48, cy: 48, r: 20 } },
      { id: 'p2', type: 'circle', props: { cx: 252, cy: 52, r: 16 } },
      { id: 'ring', type: 'ellipse', props: { cx: 48, cy: 48, rx: 32, ry: 7, transform: 'rotate(-15 48 48)' } },
      { id: 'panelL1', type: 'rect', props: { x: 25, y: 105, width: 45, height: 26, rx: 4 } },
      { id: 'panelL2', type: 'rect', props: { x: 25, y: 138, width: 45, height: 26, rx: 4 } },
      { id: 'panelR1', type: 'rect', props: { x: 230, y: 105, width: 45, height: 26, rx: 4 } },
      { id: 'panelR2', type: 'rect', props: { x: 230, y: 138, width: 45, height: 26, rx: 4 } },
      { id: 'core', type: 'rect', props: { x: 85, y: 112, width: 130, height: 46, rx: 16 } },
      { id: 'dome', type: 'circle', props: { cx: 150, cy: 96, r: 24 } },
      { id: 'win1', type: 'circle', props: { cx: 112, cy: 135, r: 10 } },
      { id: 'win2', type: 'circle', props: { cx: 150, cy: 135, r: 10 } },
      { id: 'win3', type: 'circle', props: { cx: 188, cy: 135, r: 10 } },
      { id: 'moon', type: 'ellipse', props: { cx: 150, cy: 235, rx: 110, ry: 22 } },
    ];
  }
  // mode === 2: Royal Palace & Garden (14 parts)
  return [
    sky,
    { id: 'sun', type: 'circle', props: { cx: sunX, cy: 40, r: 18 } },
    { id: 'grass', type: 'rect', props: { x: 0, y: 205, width: 300, height: 55 } },
    { id: 'tL', type: 'rect', props: { x: 40, y: 100, width: 36, height: 105 } },
    { id: 'tR', type: 'rect', props: { x: 224, y: 100, width: 36, height: 105 } },
    { id: 'wall', type: 'rect', props: { x: 76, y: 120, width: 148, height: 85 } },
    { id: 'tC', type: 'rect', props: { x: 120, y: 68, width: 60, height: 54 } },
    { id: 'rL', type: 'polygon', props: { points: '34,100 58,58 82,100' } },
    { id: 'rR', type: 'polygon', props: { points: '218,100 242,58 266,100' } },
    { id: 'rC', type: 'polygon', props: { points: '112,68 150,22 188,68' } },
    { id: 'gate', type: 'rect', props: { x: 132, y: 155, width: 36, height: 50, rx: 18 } },
    { id: 'wL', type: 'rect', props: { x: 92, y: 142, width: 24, height: 26, rx: 4 } },
    { id: 'wR', type: 'rect', props: { x: 184, y: 142, width: 24, height: 26, rx: 4 } },
    { id: 'pond', type: 'ellipse', props: { cx: 150, cy: 232, rx: 65, ry: 14 } },
  ];
}

const BANANA_DASAR_TEMPLATES = [
  {
    id: 'banana-cat',
    title: 'Kucing Lucu (Cute Cat)',
    imageUrl: '/assets/images/coloring/banana-cat.webp',
  },
  {
    id: 'banana-dino',
    title: 'Dinosaurus (Baby Dino)',
    imageUrl: '/assets/images/coloring/banana-dino.webp',
  },
];

const BANANA_MENENGAH_TEMPLATES = [
  {
    id: 'banana-unicorn',
    title: 'Unicorn & Pelangi (Rainbow Unicorn)',
    imageUrl: '/assets/images/coloring/banana-unicorn.webp',
  },
  {
    id: 'banana-rocket-color',
    title: 'Roket Angkasa (Space Rocket)',
    imageUrl: '/assets/images/coloring/banana-rocket-color.webp',
  },
];

const BANANA_SULIT_TEMPLATES = [
  {
    id: 'banana-castle',
    title: 'Kastil Dongeng (Fairytale Castle)',
    imageUrl: '/assets/images/coloring/banana-castle.webp',
  },
  {
    id: 'banana-whale',
    title: 'Paus Bawah Laut (Underwater Whale)',
    imageUrl: '/assets/images/coloring/banana-whale.webp',
  },
];

const BANANA_KOMPLEKS_TEMPLATES = [
  {
    id: 'banana-station',
    title: 'Stasiun Antariksa (Space Station)',
    imageUrl: '/assets/images/coloring/banana-station.webp',
  },
  {
    id: 'banana-castle-kompleks',
    title: 'Kerajaan Kastil (Royal Castle)',
    imageUrl: '/assets/images/coloring/banana-castle.webp',
  },
];

export const COLORING_LEVELS = [
  {
    id: 'dasar',
    title: 'Dasar',
    icon: '🌱',
    desc: '42 Gambar Mudah (Gratis 2 Gambar Lucu)',
    color: 'border-emerald-400 bg-emerald-50',
    templates: [
      ...BANANA_DASAR_TEMPLATES,
      ...DASAR_SUBJECTS.map(([idName, enName], idx) => ({
        id: `dasar-${idx + 1}`,
        title: `${idName} (${enName})`,
        parts: buildDasarParts(idx),
      })),
    ],
  },
  {
    id: 'menengah',
    title: 'Menengah',
    icon: '🚀',
    desc: '42 Gambar Seru (Gratis 2 Gambar Lucu)',
    color: 'border-amber-400 bg-amber-50',
    templates: [
      ...BANANA_MENENGAH_TEMPLATES,
      ...MENENGAH_SUBJECTS.map(([idName, enName], idx) => ({
        id: `menengah-${idx + 1}`,
        title: `${idName} (${enName})`,
        parts: buildMenengahParts(idx),
      })),
    ],
  },
  {
    id: 'sulit',
    title: 'Sulit',
    icon: '🏆',
    desc: '42 Gambar Detail (Gratis 2 Gambar Lucu)',
    color: 'border-rose-400 bg-rose-50',
    templates: [
      ...BANANA_SULIT_TEMPLATES,
      ...SULIT_SUBJECTS.map(([idName, enName], idx) => ({
        id: `sulit-${idx + 1}`,
        title: `${idName} (${enName})`,
        parts: buildSulitParts(idx),
      })),
    ],
  },
  {
    id: 'kompleks',
    title: 'Kompleks',
    icon: '👑',
    desc: '42 Gambar Ekstra Detail (Gratis 2 Gambar Lucu)',
    color: 'border-purple-400 bg-purple-50',
    templates: [
      ...BANANA_KOMPLEKS_TEMPLATES,
      ...KOMPLEKS_SUBJECTS.map(([idName, enName], idx) => ({
        id: `kompleks-${idx + 1}`,
        title: `${idName} (${enName})`,
        parts: buildKompleksParts(idx),
      })),
    ],
  },
];
