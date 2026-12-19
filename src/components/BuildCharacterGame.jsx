import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Shuffle, Sparkles, ArrowLeft, Download, RotateCcw, Lock } from 'lucide-react';
import { playPop, playDing } from '../utils/sfx';
import { speak } from '../utils/speech';
import { isLicenseUnlocked } from '../utils/license';

const CHARACTERS = [
  { id: 'monster', ear: 'horns', en: 'Monster', speakEn: 'Funny Monster!', idName: 'Monster Lucu', icon: '👾', defaultColor: '#a78bfa', cardBg: 'bg-purple-50 border-purple-400' },
  { id: 'robot', ear: 'antenna', en: 'Robot', speakEn: 'Cool Robot!', idName: 'Robot Keren', icon: '🤖', defaultColor: '#60a5fa', cardBg: 'bg-sky-50 border-sky-400' },
  { id: 'cat', ear: 'pointy', en: 'Cat', speakEn: 'Cute Cat!', idName: 'Kucing Imut', icon: '🐱', defaultColor: '#fbbf24', cardBg: 'bg-amber-50 border-amber-400' },
  { id: 'bunny', ear: 'long', en: 'Bunny', speakEn: 'Sweet Bunny!', idName: 'Kelinci Manis', icon: '🐰', defaultColor: '#f472b6', cardBg: 'bg-pink-50 border-pink-400' },
  { id: 'dino', ear: 'spikes', en: 'Dino', speakEn: 'Happy Dino!', idName: 'Dinosaurus', icon: '🦕', defaultColor: '#4ade80', cardBg: 'bg-emerald-50 border-emerald-400' },
  { id: 'bear', ear: 'round', en: 'Bear', speakEn: 'Cuddly Bear!', idName: 'Beruang Lucu', icon: '🐻', defaultColor: '#fb923c', cardBg: 'bg-orange-50 border-orange-400' },
  { id: 'fox', ear: 'pointy', en: 'Fox', speakEn: 'Clever Fox!', idName: 'Rubah Cerdik', icon: '🦊', defaultColor: '#f97316', cardBg: 'bg-orange-50 border-orange-400' },
  { id: 'panda', ear: 'panda', en: 'Panda', speakEn: 'Cute Panda!', idName: 'Panda Gemas', icon: '🐼', defaultColor: '#f8fafc', cardBg: 'bg-slate-50 border-slate-400' },
  { id: 'lion', ear: 'mane', en: 'Lion', speakEn: 'Brave Lion!', idName: 'Singa Pemberani', icon: '🦁', defaultColor: '#facc15', cardBg: 'bg-yellow-50 border-yellow-400' },
  { id: 'frog', ear: 'frog', en: 'Frog', speakEn: 'Happy Frog!', idName: 'Katak Ceria', icon: '🐸', defaultColor: '#4ade80', cardBg: 'bg-emerald-50 border-emerald-400' },
  { id: 'owl', ear: 'pointy', en: 'Owl', speakEn: 'Wise Owl!', idName: 'Burung Hantu', icon: '🦉', defaultColor: '#a16207', cardBg: 'bg-amber-50 border-amber-400' },
  { id: 'unicorn', ear: 'pointy', en: 'Unicorn', speakEn: 'Magic Unicorn!', idName: 'Unicorn Ajaib', icon: '🦄', defaultColor: '#f472b6', cardBg: 'bg-pink-50 border-pink-400' },
  { id: 'dragon', ear: 'spikes', en: 'Dragon', speakEn: 'Friendly Dragon!', idName: 'Naga Ramah', icon: '🐉', defaultColor: '#22c55e', cardBg: 'bg-green-50 border-green-400' },
  { id: 'alien', ear: 'antenna', en: 'Alien', speakEn: 'Space Alien!', idName: 'Alien Angkasa', icon: '👽', defaultColor: '#84cc16', cardBg: 'bg-lime-50 border-lime-400' },
  { id: 'puppy', ear: 'long', en: 'Puppy', speakEn: 'Playful Puppy!', idName: 'Anak Anjing', icon: '🐶', defaultColor: '#fbbf24', cardBg: 'bg-amber-50 border-amber-400' },
  { id: 'koala', ear: 'round', en: 'Koala', speakEn: 'Sleepy Koala!', idName: 'Koala Lucu', icon: '🐨', defaultColor: '#94a3b8', cardBg: 'bg-slate-50 border-slate-400' },
  { id: 'penguin', ear: 'none', en: 'Penguin', speakEn: 'Cool Penguin!', idName: 'Penguin Keren', icon: '🐧', defaultColor: '#38bdf8', cardBg: 'bg-sky-50 border-sky-400' },
  { id: 'monkey', ear: 'round', en: 'Monkey', speakEn: 'Cheeky Monkey!', idName: 'Monyet Lincah', icon: '🐵', defaultColor: '#d97706', cardBg: 'bg-amber-50 border-amber-400' },
  { id: 'tiger', ear: 'pointy', en: 'Tiger', speakEn: 'Strong Tiger!', idName: 'Harimau Kuat', icon: '🐯', defaultColor: '#fb923c', cardBg: 'bg-orange-50 border-orange-400' },
  { id: 'octopus', ear: 'none', en: 'Octopus', speakEn: 'Funny Octopus!', idName: 'Gurita Lucu', icon: '🐙', defaultColor: '#ec4899', cardBg: 'bg-pink-50 border-pink-400' },
  { id: 'chick', ear: 'tuft', en: 'Chick', speakEn: 'Little Chick!', idName: 'Anak Ayam', icon: '🐥', defaultColor: '#fde047', cardBg: 'bg-yellow-50 border-yellow-400' },
  { id: 'bee', ear: 'feelers', en: 'Bee', speakEn: 'Busy Bee!', idName: 'Lebah Rajin', icon: '🐝', defaultColor: '#facc15', cardBg: 'bg-yellow-50 border-yellow-400' },
  { id: 'butterfly', ear: 'feelers', en: 'Butterfly', speakEn: 'Pretty Butterfly!', idName: 'Kupu-Kupu', icon: '🦋', defaultColor: '#c084fc', cardBg: 'bg-purple-50 border-purple-400' },
  { id: 'astronaut', ear: 'none', en: 'Astronaut', speakEn: 'Brave Astronaut!', idName: 'Astronot', icon: '🧑‍🚀', defaultColor: '#60a5fa', cardBg: 'bg-sky-50 border-sky-400' },
  { id: 'mermaid', ear: 'none', en: 'Mermaid', speakEn: 'Ocean Mermaid!', idName: 'Putri Duyung', icon: '🧜‍♀️', defaultColor: '#2dd4bf', cardBg: 'bg-teal-50 border-teal-400' },
  { id: 'wizard', ear: 'none', en: 'Wizard', speakEn: 'Magic Wizard!', idName: 'Penyihir Baik', icon: '🧙', defaultColor: '#818cf8', cardBg: 'bg-indigo-50 border-indigo-400' },
];

const COLORS = [
  { id: 'blue', en: 'Blue!', hex: '#60a5fa' },
  { id: 'pink', en: 'Pink!', hex: '#f472b6' },
  { id: 'green', en: 'Green!', hex: '#4ade80' },
  { id: 'yellow', en: 'Yellow!', hex: '#facc15' },
  { id: 'purple', en: 'Purple!', hex: '#a78bfa' },
  { id: 'orange', en: 'Orange!', hex: '#fb923c' },
];

const EYES = [
  { id: 'two', en: 'Two eyes!', icon: '👀' },
  { id: 'one', en: 'One big eye!', icon: '👁️' },
  { id: 'star', en: 'Star eyes!', icon: '🤩' },
  { id: 'cool', en: 'Cool glasses!', icon: '😎' },
];

const MOUTHS = [
  { id: 'smile', en: 'Big smile!', icon: '😄' },
  { id: 'tooth', en: 'Cute tooth!', icon: '😁' },
  { id: 'surprised', en: 'Surprised!', icon: '😮' },
  { id: 'tongue', en: 'Playful tongue!', icon: '😛' },
];

const HATS = [
  { id: 'none', en: 'No hat!', icon: '🚫' },
  { id: 'crown', en: 'Crown!', icon: '👑' },
  { id: 'party', en: 'Party hat!', icon: '🥳' },
  { id: 'bow', en: 'Pink bow!', icon: '🎀' },
  { id: 'headphones', en: 'Headphones!', icon: '🎧' },
];

const BACKGROUNDS = [
  { id: 'sky', en: 'Sky!', icon: '☁️', bg: '#e0f2fe' },
  { id: 'forest', en: 'Forest!', icon: '🌲', bg: '#dcfce7' },
  { id: 'space', en: 'Space!', icon: '🌌', bg: '#1e1b4b' },
  { id: 'party', en: 'Party!', icon: '🎉', bg: '#fef3c7' },
  { id: 'beach', en: 'Beach!', icon: '🏖️', bg: '#bae6fd' },
];

const TABS = [
  { id: 'color', label: '🎨 Warna' },
  { id: 'eyes', label: '👀 Mata' },
  { id: 'mouth', label: '😄 Mulut' },
  { id: 'hat', label: '👑 Topi' },
  { id: 'bg', label: '🏞️ Latar' },
];

export default function BuildCharacterGame({ childName = 'Teman', onLockedClick }) {
  const [character, setCharacter] = useState(null);
  const [activeTab, setActiveTab] = useState('color');
  const [color, setColor] = useState('#60a5fa');
  const [eyes, setEyes] = useState('two');
  const [mouth, setMouth] = useState('smile');
  const [hat, setHat] = useState('crown');
  const [bgId, setBgId] = useState('sky');
  const [animKey, setAnimKey] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [showcaseMode, setShowcaseMode] = useState(false);
  const svgRef = useRef(null);
  const unlocked = isLicenseUnlocked();

  useEffect(() => {
    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 160);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  const triggerBounce = () => setAnimKey((k) => k + 1);

  if (!character) {
    return (
      <div className="w-full max-w-2xl mx-auto text-center">
        <h3 className="text-xl sm:text-2xl font-bold text-slate-800 mb-4">
          Pilih Karaktermu!
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {CHARACTERS.map((c, idx) => {
            const isLocked = !unlocked && idx >= 2;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  playPop();
                  if (isLocked) {
                    onLockedClick?.();
                    return;
                  }
                  setCharacter(c);
                  setColor(c.defaultColor);
                  setShowcaseMode(false);
                  speak(c.speakEn, { lang: 'en-US', rate: 0.9, pitch: 1.25 });
                }}
                style={{ animationDelay: `${(idx % 4) * 0.35}s` }}
                className={`relative rounded-3xl border-4 border-b-8 ${
                  isLocked ? 'bg-slate-100 border-slate-300 opacity-80' : c.cardBg
                } p-5 flex flex-col items-center justify-center gap-2 shadow-md animate-float-slow hover:scale-[1.03] active:translate-y-1 active:border-b-4 transition-all cursor-pointer`}
              >
                {isLocked && (
                  <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-amber-400 border-2 border-white text-amber-950 flex items-center justify-center shadow">
                    <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                )}
                <span className="text-5xl">{c.icon}</span>
                <span className="text-lg font-bold text-slate-800">{c.en}</span>
                <span className="text-xs font-bold text-slate-500">{c.idName}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const handleTapCharacter = () => {
    playPop();
    setIsJumping(true);
    setTimeout(() => setIsJumping(false), 600);
    const phrases = [`Hi ${childName}!`, 'Hehe!'];
    speak(phrases[Math.floor(Math.random() * phrases.length)], { lang: 'en-US', rate: 0.95, pitch: 1.35 });
  };

  const handleRandom = () => {
    playPop();
    setColor(COLORS[Math.floor(Math.random() * COLORS.length)].hex);
    setEyes(EYES[Math.floor(Math.random() * EYES.length)].id);
    setMouth(MOUTHS[Math.floor(Math.random() * MOUTHS.length)].id);
    setHat(HATS[Math.floor(Math.random() * HATS.length)].id);
    setBgId(BACKGROUNDS[Math.floor(Math.random() * BACKGROUNDS.length)].id);
    triggerBounce();
  };

  const handleFinish = () => {
    playDing();
    confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
    setShowcaseMode(true);
    speak(`Awesome! Look at your ${character.en}!`, { lang: 'en-US', rate: 0.88, pitch: 1.25 });
  };

  const handleSavePhoto = () => {
    if (!svgRef.current) return;
    playPop();
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgRef.current);
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 560;
      canvas.height = 640;
      const ctx = canvas.getContext('2d');

      // Polaroid white frame
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Background & character
      ctx.fillStyle = currentBg.bg;
      ctx.fillRect(20, 20, 520, 540);
      ctx.drawImage(img, 20, 20, 520, 540);
      URL.revokeObjectURL(svgUrl);

      // Caption text
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 26px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`✨ ${character.en} by ${childName}`, canvas.width / 2, 605);

      const jpgUrl = canvas.toDataURL('image/jpeg', 0.92);
      const a = document.createElement('a');
      a.href = jpgUrl;
      a.download = `${character.en.toLowerCase()}-${childName.toLowerCase()}.jpg`;
      a.click();
    };
    img.src = svgUrl;
  };

  const currentBg = BACKGROUNDS.find((b) => b.id === bgId) || BACKGROUNDS[0];

  const renderCharacterSvg = (extraClass = '') => (
    <svg
      ref={svgRef}
      key={animKey}
      viewBox="0 0 260 270"
      onClick={handleTapCharacter}
      style={{ backgroundColor: currentBg.bg }}
      className={`rounded-3xl border-4 border-sky-200 shadow-inner cursor-pointer select-none ${
        isJumping ? 'animate-bounce' : 'animate-float-slow'
      } ${extraClass}`}
    >
      {/* Background Scenery */}
      {bgId === 'sky' && (
        <g>
          <ellipse cx="60" cy="48" rx="32" ry="14" fill="white" opacity="0.9" />
          <ellipse cx="205" cy="58" rx="28" ry="12" fill="white" opacity="0.9" />
          <rect x="0" y="235" width="260" height="35" fill="#86efac" />
        </g>
      )}
      {bgId === 'forest' && (
        <g>
          <polygon points="35,235 60,155 85,235" fill="#16a34a" />
          <polygon points="185,235 215,145 245,235" fill="#15803d" />
          <rect x="0" y="230" width="260" height="40" fill="#4ade80" />
        </g>
      )}
      {bgId === 'space' && (
        <g>
          <circle cx="42" cy="42" r="3" fill="#fef08a" />
          <circle cx="215" cy="48" r="4" fill="#fef08a" />
          <circle cx="70" cy="95" r="2.5" fill="white" />
          <circle cx="225" cy="120" r="3" fill="white" />
          <circle cx="45" cy="200" r="14" fill="#f472b6" opacity="0.85" />
        </g>
      )}
      {bgId === 'party' && (
        <g>
          <circle cx="40" cy="45" r="6" fill="#f43f5e" />
          <circle cx="220" cy="42" r="6" fill="#3b82f6" />
          <rect x="55" y="75" width="10" height="10" rx="2" fill="#a855f7" />
          <rect x="200" y="85" width="10" height="10" rx="2" fill="#22c55e" />
          <rect x="0" y="235" width="260" height="35" fill="#fde68a" />
        </g>
      )}
      {bgId === 'beach' && (
        <g>
          <circle cx="218" cy="44" r="18" fill="#facc15" />
          <rect x="0" y="195" width="260" height="35" fill="#38bdf8" />
          <rect x="0" y="225" width="260" height="45" fill="#fde047" />
        </g>
      )}

      {/* Wings for Bee / Butterfly */}
      {(character.id === 'bee' || character.id === 'butterfly') && (
        <g>
          <ellipse cx="64" cy="148" rx="34" ry="44" fill="#e0f2fe" stroke="#334155" strokeWidth="3" transform="rotate(-20 64 148)" />
          <ellipse cx="196" cy="148" rx="34" ry="44" fill="#e0f2fe" stroke="#334155" strokeWidth="3" transform="rotate(20 196 148)" />
        </g>
      )}

      {/* Lion Fluffy Mane */}
      {character.ear === 'mane' && (
        <g fill="#d97706" stroke="#92400e" strokeWidth="3">
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * Math.PI * 2) / 12;
            return (
              <circle
                key={i}
                cx={Math.round(130 + 62 * Math.cos(a))}
                cy={Math.round(114 + 56 * Math.sin(a))}
                r="22"
              />
            );
          })}
        </g>
      )}

      {/* Full Body: Legs & Arms & Torso */}
      <g>
        {/* Legs */}
        <rect x="98" y="205" width="20" height="32" rx="10" fill={color} stroke="#334155" strokeWidth="4" />
        <rect x="142" y="205" width="20" height="32" rx="10" fill={color} stroke="#334155" strokeWidth="4" />
        {/* Arms */}
        <rect x="52" y="156" width="32" height="18" rx="9" fill={color} stroke="#334155" strokeWidth="4" transform="rotate(-20 68 165)" />
        <rect x="176" y="156" width="32" height="18" rx="9" fill={color} stroke="#334155" strokeWidth="4" transform="rotate(20 192 165)" />
        {/* Torso */}
        <ellipse cx="130" cy="186" rx="44" ry="34" fill={color} stroke="#334155" strokeWidth="4" />
        <ellipse cx="130" cy="190" rx="24" ry="18" fill="white" opacity="0.5" />
      </g>

      {/* Character-specific ears / horns / spikes / frog bumps */}
      {character.ear === 'panda' && (
        <g>
          <circle cx="82" cy="66" r="20" fill="#1e293b" stroke="#0f172a" strokeWidth="4" />
          <circle cx="178" cy="66" r="20" fill="#1e293b" stroke="#0f172a" strokeWidth="4" />
        </g>
      )}
      {character.ear === 'frog' && (
        <g>
          <circle cx="96" cy="68" r="22" fill={color} stroke="#334155" strokeWidth="4" />
          <circle cx="164" cy="68" r="22" fill={color} stroke="#334155" strokeWidth="4" />
        </g>
      )}
      {character.ear === 'feelers' && (
        <g stroke="#334155" strokeWidth="4" strokeLinecap="round">
          <path d="M108 64 Q95 36 86 38" fill="none" />
          <path d="M152 64 Q165 36 174 38" fill="none" />
          <circle cx="86" cy="38" r="6" fill="#facc15" />
          <circle cx="174" cy="38" r="6" fill="#facc15" />
        </g>
      )}
      {character.ear === 'tuft' && (
        <path d="M122 58 Q130 34 138 58" fill={color} stroke="#334155" strokeWidth="3" />
      )}
      {character.ear === 'long' && (
        <g>
          <ellipse cx="98" cy="42" rx="14" ry="34" fill={color} stroke="#334155" strokeWidth="4" />
          <ellipse cx="162" cy="42" rx="14" ry="34" fill={color} stroke="#334155" strokeWidth="4" />
          <ellipse cx="98" cy="44" rx="7" ry="20" fill="#fbcfe8" />
          <ellipse cx="162" cy="44" rx="7" ry="20" fill="#fbcfe8" />
        </g>
      )}
      {character.ear === 'pointy' && (
        <g>
          <polygon points="74,80 84,36 114,68" fill={color} stroke="#334155" strokeWidth="4" />
          <polygon points="186,80 176,36 146,68" fill={color} stroke="#334155" strokeWidth="4" />
        </g>
      )}
      {character.ear === 'round' && (
        <g>
          <circle cx="82" cy="66" r="20" fill={color} stroke="#334155" strokeWidth="4" />
          <circle cx="178" cy="66" r="20" fill={color} stroke="#334155" strokeWidth="4" />
          <circle cx="82" cy="66" r="9" fill="#fde68a" />
          <circle cx="178" cy="66" r="9" fill="#fde68a" />
        </g>
      )}
      {character.ear === 'horns' && (
        <g>
          <polygon points="88,72 78,40 106,64" fill="#facc15" stroke="#334155" strokeWidth="3" />
          <polygon points="172,72 182,40 154,64" fill="#facc15" stroke="#334155" strokeWidth="3" />
        </g>
      )}
      {character.ear === 'antenna' && (
        <g>
          <line x1="130" y1="60" x2="130" y2="30" stroke="#334155" strokeWidth="5" />
          <circle cx="130" cy="26" r="9" fill="#ef4444" stroke="#334155" strokeWidth="3" />
        </g>
      )}
      {character.ear === 'spikes' && (
        <g>
          <polygon points="118,60 130,32 142,60" fill="#f97316" stroke="#334155" strokeWidth="3" />
          <polygon points="90,72 96,46 110,64" fill="#f97316" stroke="#334155" strokeWidth="3" />
          <polygon points="170,72 164,46 150,64" fill="#f97316" stroke="#334155" strokeWidth="3" />
        </g>
      )}

      {/* Head */}
      {character.id === 'robot' ? (
        <rect x="70" y="60" width="120" height="106" rx="22" fill={color} stroke="#334155" strokeWidth="4" />
      ) : (
        <ellipse cx="130" cy="114" rx="62" ry="56" fill={color} stroke="#334155" strokeWidth="4" />
      )}

      {/* Panda Eye Patches */}
      {character.id === 'panda' && (
        <g>
          <ellipse cx="104" cy="106" rx="20" ry="16" fill="#1e293b" transform="rotate(-15 104 106)" />
          <ellipse cx="156" cy="106" rx="20" ry="16" fill="#1e293b" transform="rotate(15 156 106)" />
        </g>
      )}

      {/* Tiger Stripes */}
      {character.id === 'tiger' && (
        <g stroke="#1e293b" strokeWidth="4" strokeLinecap="round">
          <line x1="74" y1="110" x2="88" y2="114" />
          <line x1="72" y1="124" x2="86" y2="124" />
          <line x1="186" y1="110" x2="172" y2="114" />
          <line x1="188" y1="124" x2="174" y2="124" />
        </g>
      )}

      {/* Cat / Fox Whiskers */}
      {(character.id === 'cat' || character.id === 'fox') && (
        <g stroke="#334155" strokeWidth="3" strokeLinecap="round">
          <line x1="60" y1="118" x2="84" y2="122" />
          <line x1="60" y1="130" x2="84" y2="130" />
          <line x1="200" y1="118" x2="176" y2="122" />
          <line x1="200" y1="130" x2="176" y2="130" />
        </g>
      )}

      {/* Unicorn Horn */}
      {character.id === 'unicorn' && (
        <polygon points="120,62 130,22 140,62" fill="#facc15" stroke="#ca8a04" strokeWidth="3" />
      )}

      {/* Bird Beak (Owl, Penguin, Chick) */}
      {(character.id === 'owl' || character.id === 'penguin' || character.id === 'chick') && (
        <polygon points="122,122 138,122 130,136" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
      )}

      {/* Astronaut Helmet Visor Ring */}
      {character.id === 'astronaut' && (
        <ellipse cx="130" cy="114" rx="54" ry="48" fill="none" stroke="#e2e8f0" strokeWidth="6" />
      )}

      {/* Mermaid Tail Fin */}
      {character.id === 'mermaid' && (
        <polygon points="110,232 150,232 172,258 130,246 88,258" fill="#14b8a6" stroke="#0f766e" strokeWidth="3" />
      )}

      {/* Octopus Tentacles */}
      {character.id === 'octopus' && (
        <g fill={color} stroke="#334155" strokeWidth="3">
          <circle cx="84" cy="222" r="12" />
          <circle cx="114" cy="228" r="12" />
          <circle cx="146" cy="228" r="12" />
          <circle cx="176" cy="222" r="12" />
        </g>
      )}

      {/* Koala Oval Nose */}
      {character.id === 'koala' && (
        <ellipse cx="130" cy="120" rx="10" ry="14" fill="#334155" />
      )}

      {/* Monkey Tail */}
      {character.id === 'monkey' && (
        <path d="M172 195 Q215 190 212 155" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" />
      )}

      {/* Frog Cheeks */}
      {character.id === 'frog' && (
        <g fill="#f472b6" opacity="0.6">
          <circle cx="84" cy="130" r="10" />
          <circle cx="176" cy="130" r="10" />
        </g>
      )}

      {/* Wizard Beard */}
      {character.id === 'wizard' && (
        <polygon points="100,152 160,152 130,205" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
      )}

      {/* Hat / Props */}
      {hat === 'crown' && (
        <polygon points="94,58 105,32 120,48 130,26 140,48 155,32 166,58" fill="#facc15" stroke="#ca8a04" strokeWidth="3" />
      )}
      {hat === 'party' && (
        <g>
          <polygon points="106,60 130,18 154,60" fill="#a855f7" stroke="#7e22ce" strokeWidth="3" />
          <circle cx="130" cy="18" r="7" fill="#facc15" />
        </g>
      )}
      {hat === 'bow' && (
        <g>
          <polygon points="130,56 102,40 102,72" fill="#ec4899" stroke="#be185d" strokeWidth="3" />
          <polygon points="130,56 158,40 158,72" fill="#ec4899" stroke="#be185d" strokeWidth="3" />
          <circle cx="130" cy="56" r="8" fill="#f472b6" />
        </g>
      )}
      {hat === 'headphones' && (
        <g>
          <path d="M68 112 C68 48, 192 48, 192 112" fill="none" stroke="#334155" strokeWidth="8" />
          <rect x="54" y="96" width="18" height="34" rx="8" fill="#ef4444" stroke="#334155" strokeWidth="3" />
          <rect x="188" y="96" width="18" height="34" rx="8" fill="#ef4444" stroke="#334155" strokeWidth="3" />
        </g>
      )}

      {/* Eyes (with auto-blink) */}
      {isBlinking ? (
        <g>
          <line x1="92" y1="104" x2="116" y2="104" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          <line x1="144" y1="104" x2="168" y2="104" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
        </g>
      ) : eyes === 'two' ? (
        <g>
          <circle cx="106" cy="104" r="14" fill="white" stroke="#334155" strokeWidth="3" />
          <circle cx="154" cy="104" r="14" fill="white" stroke="#334155" strokeWidth="3" />
          <circle cx="108" cy="104" r="6.5" fill="#0f172a" />
          <circle cx="156" cy="104" r="6.5" fill="#0f172a" />
        </g>
      ) : eyes === 'one' ? (
        <g>
          <circle cx="130" cy="102" r="22" fill="white" stroke="#334155" strokeWidth="3" />
          <circle cx="130" cy="102" r="10" fill="#0f172a" />
        </g>
      ) : eyes === 'star' ? (
        <g>
          <text x="106" y="112" textAnchor="middle" fontSize="26">⭐</text>
          <text x="154" y="112" textAnchor="middle" fontSize="26">⭐</text>
        </g>
      ) : (
        <g>
          <rect x="86" y="92" width="38" height="22" rx="6" fill="#0f172a" />
          <rect x="136" y="92" width="38" height="22" rx="6" fill="#0f172a" />
          <line x1="124" y1="102" x2="136" y2="102" stroke="#0f172a" strokeWidth="4" />
        </g>
      )}

      {/* Mouth */}
      {mouth === 'smile' && (
        <path d="M104 136 Q130 162 156 136" fill="none" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
      )}
      {mouth === 'tooth' && (
        <g>
          <path d="M104 136 Q130 160 156 136 Z" fill="#0f172a" />
          <rect x="122" y="136" width="14" height="9" rx="2" fill="white" />
        </g>
      )}
      {mouth === 'surprised' && <circle cx="130" cy="144" r="11" fill="#0f172a" />}
      {mouth === 'tongue' && (
        <g>
          <path d="M106 136 Q130 154 154 136" fill="none" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="130" cy="150" rx="9" ry="11" fill="#fb7185" stroke="#be123c" strokeWidth="2" />
        </g>
      )}
    </svg>
  );

  // Showcase Polaroid Mode
  if (showcaseMode) {
    return (
      <div className="w-full max-w-md mx-auto text-center animate-pop-in">
        <div className="mb-3">
          <span className="inline-block bg-amber-300 border-4 border-amber-500 rounded-full px-5 py-1.5 text-sm sm:text-base font-bold text-amber-950 shadow-md">
            🎉 Hebat {childName}! {character.en} kamu keren!
          </span>
        </div>

        <div className="bg-white p-4 pb-6 rounded-3xl border-4 border-slate-200 shadow-2xl inline-block">
          {renderCharacterSvg('w-64 h-64 sm:w-72 sm:h-72')}
          <p className="mt-3 text-base font-bold text-slate-700">
            ✨ {character.en} by {childName}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleSavePhoto}
            className="rounded-full bg-sky-400 border-4 border-sky-600 border-b-8 px-5 py-2 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer active:translate-y-1 active:border-b-4"
          >
            <Download className="w-4 h-4" />
            Simpan Foto
          </button>
          <button
            type="button"
            onClick={() => {
              playPop();
              setShowcaseMode(false);
            }}
            className="rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 px-5 py-2 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer active:translate-y-1 active:border-b-4"
          >
            <RotateCcw className="w-4 h-4" />
            Main Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            playPop();
            setCharacter(null);
          }}
          className="rounded-full bg-white border-2 border-sky-300 px-3.5 py-1.5 text-xs font-bold text-sky-700 flex items-center gap-1 hover:bg-sky-50 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Ganti Karakter
        </button>
        <span className="text-xs font-bold text-slate-500">
          Ketuk karakter untuk menyapa!
        </span>
      </div>

      <div className="bg-white/95 rounded-3xl border-4 border-purple-300 border-b-8 p-4 sm:p-5 shadow-md">
        <div className="flex justify-center mb-4">
          {renderCharacterSvg('w-56 h-56 sm:w-64 sm:h-64')}
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-4">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playPop();
                setActiveTab(t.id);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border-2 transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-purple-500 border-purple-700 text-white shadow-sm'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Active Tab Items */}
        <div className="flex flex-wrap justify-center gap-2.5 min-h-[52px]">
          {activeTab === 'color' &&
            COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  playPop();
                  setColor(c.hex);
                  triggerBounce();
                  speak(c.en, { lang: 'en-US', rate: 0.9, pitch: 1.25 });
                }}
                style={{ backgroundColor: c.hex }}
                className={`w-11 h-11 rounded-2xl border-4 cursor-pointer transition-transform ${
                  color === c.hex ? 'border-slate-800 scale-110' : 'border-white shadow-sm'
                }`}
              />
            ))}

          {activeTab === 'eyes' &&
            EYES.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => {
                  playPop();
                  setEyes(e.id);
                  triggerBounce();
                  speak(e.en, { lang: 'en-US', rate: 0.9, pitch: 1.25 });
                }}
                className={`w-12 h-11 rounded-2xl border-3 text-2xl flex items-center justify-center cursor-pointer transition-transform ${
                  eyes === e.id ? 'border-sky-500 bg-sky-100 scale-110' : 'border-slate-200 bg-white'
                }`}
              >
                {e.icon}
              </button>
            ))}

          {activeTab === 'mouth' &&
            MOUTHS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  playPop();
                  setMouth(m.id);
                  triggerBounce();
                  speak(m.en, { lang: 'en-US', rate: 0.9, pitch: 1.25 });
                }}
                className={`w-12 h-11 rounded-2xl border-3 text-2xl flex items-center justify-center cursor-pointer transition-transform ${
                  mouth === m.id ? 'border-rose-500 bg-rose-100 scale-110' : 'border-slate-200 bg-white'
                }`}
              >
                {m.icon}
              </button>
            ))}

          {activeTab === 'hat' &&
            HATS.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  playPop();
                  setHat(h.id);
                  triggerBounce();
                  speak(h.en, { lang: 'en-US', rate: 0.9, pitch: 1.25 });
                }}
                className={`w-12 h-11 rounded-2xl border-3 text-2xl flex items-center justify-center cursor-pointer transition-transform ${
                  hat === h.id ? 'border-amber-500 bg-amber-100 scale-110' : 'border-slate-200 bg-white'
                }`}
              >
                {h.icon}
              </button>
            ))}

          {activeTab === 'bg' &&
            BACKGROUNDS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  playPop();
                  setBgId(b.id);
                  speak(b.en, { lang: 'en-US', rate: 0.9, pitch: 1.25 });
                }}
                className={`w-12 h-11 rounded-2xl border-3 text-2xl flex items-center justify-center cursor-pointer transition-transform ${
                  bgId === b.id ? 'border-emerald-500 bg-emerald-100 scale-110' : 'border-slate-200 bg-white'
                }`}
              >
                {b.icon}
              </button>
            ))}
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleRandom}
            className="rounded-full bg-amber-300 border-4 border-amber-500 border-b-8 px-5 py-2 text-amber-950 font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer active:translate-y-1 active:border-b-4"
          >
            <Shuffle className="w-4 h-4" />
            Acak!
          </button>
          <button
            type="button"
            onClick={handleFinish}
            className="rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 px-6 py-2 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer active:translate-y-1 active:border-b-4"
          >
            <Sparkles className="w-4 h-4" />
            Selesai!
          </button>
        </div>
      </div>
    </div>
  );
}
