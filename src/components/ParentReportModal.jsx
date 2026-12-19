import React, { useState, useMemo } from 'react';
import { X, Star, Award, BookOpen, RotateCcw, UserCog } from 'lucide-react';

export default function ParentReportModal({
  isOpen,
  onClose,
  progress,
  profile,
  onEditProfile,
  onResetProgress,
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(false);

  const challenge = useMemo(() => {
    const a = 3 + Math.floor(Math.random() * 5);
    const b = 2 + Math.floor(Math.random() * 6);
    return { a, b, sum: a + b };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCheck = (e) => {
    e.preventDefault();
    if (Number(answer.trim()) === challenge.sum) {
      setUnlocked(true);
      setError(false);
    } else {
      setError(true);
    }
  };

  const handleClose = () => {
    setUnlocked(false);
    setAnswer('');
    setError(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border-4 border-sky-400 border-b-8 p-6 shadow-2xl animate-pop-in relative">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Tutup"
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-100 border-2 border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {!unlocked ? (
          <form onSubmit={handleCheck} className="text-center">
            <div className="text-4xl mb-2">🔒</div>
            <h3 className="text-2xl font-bold text-slate-800">Area Orang Tua</h3>
            <p className="text-sm text-slate-600 mt-1 mb-4">
              Jawab soal berikut untuk melihat laporan belajar anak:
            </p>
            <div className="text-2xl font-bold text-sky-700 bg-sky-50 border-2 border-sky-200 rounded-2xl py-3 mb-4">
              {challenge.a} + {challenge.b} = ?
            </div>
            <input
              type="number"
              inputMode="numeric"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Masukkan jawaban"
              className="w-full text-center text-xl font-bold border-3 border-slate-300 rounded-2xl py-2.5 px-4 mb-3 focus:outline-none focus:border-sky-400"
              autoFocus
            />
            {error && (
              <p className="text-rose-500 text-sm font-bold mb-3">
                Jawaban belum tepat, coba lagi ya!
              </p>
            )}
            <button
              type="submit"
              className="w-full rounded-full bg-sky-400 border-4 border-sky-600 border-b-8 py-3 text-white font-bold text-lg active:translate-y-1 active:border-b-4 transition-all cursor-pointer"
            >
              Buka Laporan
            </button>
          </form>
        ) : (
          <div>
            <div className="pr-12 mb-1">
              <h3 className="text-2xl font-bold text-slate-800">Laporan Belajar</h3>
            </div>
            <div className="flex items-center justify-between gap-2 mb-5">
              <p className="text-sm text-slate-500">
                {profile ? `${profile.name} (${profile.age} thn)` : 'Ringkasan progres tersimpan di perangkat ini.'}
              </p>
              {profile && (
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    if (onEditProfile) onEditProfile();
                  }}
                  className="text-xs font-bold bg-sky-100 text-sky-700 border border-sky-300 rounded-full px-3 py-1 flex items-center gap-1 hover:bg-sky-200 cursor-pointer shrink-0"
                >
                  <UserCog className="w-3.5 h-3.5" />
                  Ubah Profil
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3 text-center">
                <Star className="w-6 h-6 text-amber-500 fill-amber-400 mx-auto mb-1" />
                <div className="text-2xl font-bold text-amber-800">{progress.stars}</div>
                <div className="text-xs font-bold text-amber-700">Total Bintang</div>
              </div>
              <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3 text-center">
                <Award className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                <div className="text-2xl font-bold text-emerald-800">
                  {progress.completedModules.length}
                </div>
                <div className="text-xs font-bold text-emerald-700">Modul Selesai</div>
              </div>
              <div className="bg-sky-50 border-2 border-sky-300 rounded-2xl p-3 text-center">
                <BookOpen className="w-6 h-6 text-sky-500 mx-auto mb-1" />
                <div className="text-2xl font-bold text-sky-800">
                  {progress.learnedWords.length}
                </div>
                <div className="text-xs font-bold text-sky-700">Kata Dikuasai</div>
              </div>
            </div>

            {progress.learnedWords.length > 0 && (
              <div className="mb-5">
                <div className="text-xs font-bold text-slate-500 uppercase mb-2">
                  Kosakata yang sudah dipelajari:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {progress.learnedWords.map((w) => (
                    <span
                      key={w}
                      className="bg-sky-100 text-sky-800 text-xs font-bold px-2.5 py-1 rounded-full border border-sky-300"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onResetProgress}
              className="w-full rounded-full bg-rose-50 border-2 border-rose-300 py-2.5 text-rose-600 font-bold text-sm flex items-center justify-center gap-1.5 hover:bg-rose-100 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Progres Belajar
            </button>

            <div className="mt-4 text-center">
              <a
                href="https://www.instagram.com/appin.id"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 bg-pink-50 border-2 border-pink-200 rounded-full px-4 py-1.5 hover:bg-pink-100 transition-colors"
              >
                📸 Jika mengalami kendala, hubungi Instagram @appin.id
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
