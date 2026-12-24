import React, { useState, useMemo, useEffect } from 'react';
import { X, Star, Award, BookOpen, RotateCcw, UserCog, KeyRound, ShieldCheck, RefreshCw, Download, AlertTriangle, Clock, BarChart3, Sparkles } from 'lucide-react';
import {
  activateLicense,
  verifyLicenseIfNeeded,
  getStoredLicense,
  getLicenseRemainingDays,
  adminLogin,
} from '../utils/license';
import {
  computeSkillReport,
  downloadCertificatePng,
  getScreenTimeState,
  setScreenTimeLimit,
} from '../utils/childProgress';
import { useModalViewport } from '../utils/useModalViewport';

export default function ParentReportModal({
  isOpen,
  onClose,
  progress,
  profile,
  onEditProfile,
  onResetProgress,
  onLicenseChange,
  onAdminLoginSuccess,
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(false);

  // License state
  const [phoneInput, setPhoneInput] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [licMsg, setLicMsg] = useState('');
  const [licErr, setLicErr] = useState('');
  const [licLoading, setLicLoading] = useState(false);
  const [storedLic, setStoredLic] = useState(() => getStoredLicense());
  const [licLockUntil, setLicLockUntil] = useState(() => Number(localStorage.getItem('appin_lic_lock_until') || 0));

  // Reset confirmation modal
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetDoneMsg, setResetDoneMsg] = useState('');

  // Screen time limit state
  const [screenTime, setScreenTime] = useState(() => getScreenTimeState());

  useEffect(() => {
    if (isOpen) {
      setScreenTime(getScreenTimeState());
    }
  }, [isOpen]);

  const skillReport = useMemo(() => computeSkillReport(progress), [progress, isOpen]);

  // Admin login state
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminErr, setAdminErr] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminLockUntil, setAdminLockUntil] = useState(() => Number(localStorage.getItem('appin_admin_lock_until') || 0));
  const [nowTs, setNowTs] = useState(() => Date.now());

  const licCooldownSec = Math.max(0, Math.ceil((licLockUntil - nowTs) / 1000));
  const adminCooldownSec = Math.max(0, Math.ceil((adminLockUntil - nowTs) / 1000));

  useEffect(() => {
    if (licCooldownSec <= 0 && adminCooldownSec <= 0) return undefined;
    const timer = setInterval(() => setNowTs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [licCooldownSec, adminCooldownSec]);

  // Learned vocabulary filter/search/pagination
  const [vocabFilter, setVocabFilter] = useState('all'); // 'all' | 'english' | 'mandarin'
  const [vocabQuery, setVocabQuery] = useState('');
  const [vocabPage, setVocabPage] = useState(1);

  const filteredVocab = useMemo(() => {
    const isMandarin = (w) => /[\u4e00-\u9fff]/.test(w);
    const q = vocabQuery.trim().toLowerCase();
    return (progress?.learnedWords || []).filter((w) => {
      if (vocabFilter === 'mandarin' && !isMandarin(w)) return false;
      if (vocabFilter === 'english' && isMandarin(w)) return false;
      if (q && !w.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [progress?.learnedWords, vocabFilter, vocabQuery]);

  const VOCAB_PER_PAGE = 10;
  const totalVocabPages = Math.max(1, Math.ceil(filteredVocab.length / VOCAB_PER_PAGE));
  const safeVocabPage = Math.min(vocabPage, totalVocabPages);
  const visibleVocab = filteredVocab.slice(
    (safeVocabPage - 1) * VOCAB_PER_PAGE,
    safeVocabPage * VOCAB_PER_PAGE
  );

  const { backdropStyle, handleFocusCapture } = useModalViewport(isOpen);

  const handleExportVocab = () => {
    const words = progress?.learnedWords || [];
    if (words.length === 0) return;
    const isMandarin = (w) => /[\u4e00-\u9fff]/.test(w);
    const today = new Date().toISOString().slice(0, 10);
    const childLabel = profile?.name || 'Anak';
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['No', 'Kosakata', 'Bahasa', 'Nama Anak', 'Tanggal Export', 'Evaluasi Orang Tua']
        .map(escapeCsv)
        .join(','),
      ...words.map((word, idx) =>
        [idx + 1, word, isMandarin(word) ? 'Mandarin' : 'English', childLabel, today, '']
          .map(escapeCsv)
          .join(',')
      ),
    ];
    const blob = new Blob([`\uFEFF${rows.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kosakata-${childLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${today}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const challenge = useMemo(() => {
    const a = 2 + Math.floor(Math.random() * 4);
    const b = 2 + Math.floor(Math.random() * 4);
    return { a, b, answer: a * b };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCheck = (e) => {
    e.preventDefault();
    if (Number(answer.trim()) === challenge.answer) {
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
    setConfirmResetOpen(false);
    setResetDoneMsg('');
    setShowAdminLogin(false);
    setAdminErr('');
    onClose();
  };

  return (
    <div
      style={backdropStyle}
      onFocusCapture={handleFocusCapture}
      className="fixed inset-x-0 top-0 h-dvh z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain modal-scroll"
    >
      <div className="my-auto w-full max-w-md bg-white rounded-3xl border-4 border-sky-400 border-b-8 p-5 sm:p-6 shadow-2xl animate-pop-in relative">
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
              {challenge.a} × {challenge.b} = ?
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

            {/* Rapor 5 Kecerdasan Anak + Sertifikat Prestasi */}
            <div className="mb-5 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/70 border-2 border-indigo-200 rounded-2xl p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h4 className="text-xs sm:text-sm font-extrabold text-indigo-900 flex items-center gap-1.5">
                  <img
                    src="/assets/images/categories/cert-badge.webp"
                    alt="Rapor"
                    className="w-6 h-6 object-contain shrink-0"
                  />
                  Rapor Perkembangan {profile?.name || 'Si Kecil'}
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    downloadCertificatePng({
                      childName: profile?.name || 'Si Kecil',
                      stars: progress?.stars || 0,
                      completedCount: progress?.completedModules?.length || 0,
                      wordsCount: progress?.learnedWords?.length || 0,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-extrabold px-3 py-1 shadow-xs cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  Unduh Sertifikat PNG
                </button>
              </div>
              <div className="space-y-2">
                {skillReport.map((sk) => (
                  <div key={sk.id}>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-0.5">
                      <span>{sk.label}</span>
                      <span className="text-slate-500">
                        {sk.detail} ({sk.scorePct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${sk.barClass} transition-all duration-500`}
                        style={{ width: `${sk.scorePct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Kontrol Batas Waktu Layar (Screen Time) */}
            <div className="mb-5 bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-3.5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h4 className="text-xs sm:text-sm font-extrabold text-amber-900 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-600" />
                  Kontrol Waktu Layar Harian (Anti Kecanduan)
                </h4>
                <span className="text-[11px] font-bold text-amber-800 bg-white border border-amber-200 px-2 py-0.5 rounded-full">
                  Terpakai: {screenTime.usedMinutes} mnt
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-600 mb-2">
                Jika batas waktu tercapai, maskot Appin.id akan mengajak anak istirahat mata dengan ramah.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { mins: 0, label: 'Tanpa Batas' },
                  { mins: 15, label: '15 Menit' },
                  { mins: 30, label: '30 Menit' },
                  { mins: 45, label: '45 Menit' },
                  { mins: 60, label: '60 Menit' },
                ].map((opt) => (
                  <button
                    key={opt.mins}
                    type="button"
                    onClick={() => {
                      const updated = setScreenTimeLimit(opt.mins);
                      setScreenTime(updated);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition-all ${
                      screenTime.limitMinutes === opt.mins
                        ? 'bg-amber-500 border-amber-600 text-white shadow-xs'
                        : 'bg-white border-amber-200 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {progress.learnedWords.length > 0 && (
              <div className="mb-5 bg-sky-50/60 border-2 border-sky-200 rounded-2xl p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="text-xs font-bold text-slate-600 uppercase">
                    Kosakata dipelajari ({progress.learnedWords.length})
                  </div>
                  <button
                    type="button"
                    onClick={handleExportVocab}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-1 shadow-xs cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    Export All
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1 mb-2">
                  {[
                    ['all', 'Semua'],
                    ['english', 'English'],
                    ['mandarin', 'Mandarin'],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setVocabFilter(id);
                        setVocabPage(1);
                      }}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                        vocabFilter === id
                          ? 'bg-sky-500 border-sky-600 text-white'
                          : 'bg-white border-sky-200 text-sky-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={vocabQuery}
                  onChange={(e) => {
                    setVocabQuery(e.target.value);
                    setVocabPage(1);
                  }}
                  placeholder="Cari kata..."
                  className="w-full mb-2 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold"
                />

                <div className="max-h-40 overflow-y-auto modal-scroll pr-1 flex flex-wrap gap-1.5">
                  {visibleVocab.length === 0 ? (
                    <span className="text-xs text-slate-400 font-semibold py-2">
                      Tidak ada kata yang cocok.
                    </span>
                  ) : (
                    visibleVocab.map((w) => (
                      <span
                        key={w}
                        className="bg-white text-sky-800 text-xs font-bold px-2.5 py-1 rounded-full border border-sky-300"
                      >
                        {w}
                      </span>
                    ))
                  )}
                </div>

                <div className="mt-2 pt-2 border-t border-sky-200/70 flex items-center justify-between text-[11px] font-bold text-sky-700">
                  <button
                    type="button"
                    disabled={safeVocabPage <= 1}
                    onClick={() => setVocabPage((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-1 rounded-lg bg-white border border-sky-200 disabled:opacity-40 cursor-pointer"
                  >
                    &lt; Prev
                  </button>
                  <span>
                    Hal {safeVocabPage}/{totalVocabPages} • {filteredVocab.length} kata (10/hal)
                  </span>
                  <button
                    type="button"
                    disabled={safeVocabPage >= totalVocabPages}
                    onClick={() => setVocabPage((p) => Math.min(totalVocabPages, p + 1))}
                    className="px-2.5 py-1 rounded-lg bg-white border border-sky-200 disabled:opacity-40 cursor-pointer"
                  >
                    Next &gt;
                  </button>
                </div>
              </div>
            )}

            <div className="mb-5 bg-emerald-50/70 border-2 border-emerald-200 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h4 className="text-sm font-bold text-emerald-900 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-emerald-600" />
                  Aktivasi Lisensi (1 Perangkat)
                </h4>
                {storedLic?.valid && (
                  <button
                    type="button"
                    disabled={licLoading}
                    onClick={async () => {
                      setLicLoading(true);
                      setLicMsg('');
                      setLicErr('');
                      const res = await verifyLicenseIfNeeded(true);
                      setStoredLic(getStoredLicense());
                      if (onLicenseChange) onLicenseChange();
                      if (res.valid) {
                        setLicMsg('✅ Lisensi masih aktif & terhubung ke perangkat ini.');
                      } else {
                        setLicErr('⚠️ Lisensi tidak aktif atau dipakai di perangkat lain.');
                      }
                      setLicLoading(false);
                    }}
                    className="text-[11px] font-bold bg-white border border-emerald-300 text-emerald-700 rounded-full px-2.5 py-0.5 flex items-center gap-1 hover:bg-emerald-100 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Cek Status
                  </button>
                )}
              </div>

              {storedLic?.valid ? (
                <div className="text-xs font-semibold text-emerald-800 bg-white rounded-xl p-2.5 border border-emerald-200 mb-2">
                  ✅ Aktif ({storedLic.phone}) • Masa berlaku: <strong>{storedLic.startDate}</strong> s/d <strong>{storedLic.endDate}</strong>
                  {(() => {
                    const left = getLicenseRemainingDays();
                    if (left === null || left > 1) return null;
                    return (
                      <div className="mt-1.5 text-rose-700 font-bold bg-rose-50 border border-rose-200 rounded-lg px-2 py-1">
                        ⏰ {left === 0 ? 'Hari ini terakhir!' : 'Tinggal 1 hari lagi!'} Segera perpanjang agar akses belajar tidak terkunci besok.
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <p className="text-xs text-slate-600 mb-2">
                  Masukkan Nomor HP & License Key untuk membuka semua materi (cek berkala ke server setiap 4 hari).
                </p>
              )}

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (licCooldownSec > 0) return;
                  setLicLoading(true);
                  setLicMsg('');
                  setLicErr('');
                  try {
                    const saved = await activateLicense(phoneInput, keyInput);
                    localStorage.removeItem('appin_lic_lock_until');
                    setLicLockUntil(0);
                    setStoredLic(saved);
                    if (onLicenseChange) onLicenseChange();
                    setLicMsg('🎉 Lisensi berhasil diaktifkan! Semua modul terbuka.');
                    setPhoneInput('');
                    setKeyInput('');
                  } catch (err) {
                    const waitMs =
                      err.lockedUntil && err.lockedUntil > Date.now()
                        ? err.lockedUntil
                        : Date.now() + ((err.retryAfterSeconds || 6) * 1000);
                    localStorage.setItem('appin_lic_lock_until', String(waitMs));
                    setNowTs(Date.now());
                    setLicLockUntil(waitMs);
                    setLicErr(err.message);
                  } finally {
                    setLicLoading(false);
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2"
              >
                <input
                  type="text"
                  placeholder="Nomor HP"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  disabled={licCooldownSec > 0}
                  required
                  className="min-w-0 rounded-xl border-2 border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-60"
                />
                <input
                  type="text"
                  placeholder="License Key (BS-XXXX-XXXX)"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  disabled={licCooldownSec > 0}
                  required
                  className="min-w-0 rounded-xl border-2 border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={licLoading || licCooldownSec > 0}
                  className="rounded-xl bg-emerald-500 text-white font-bold text-xs px-4 py-1.5 hover:bg-emerald-600 cursor-pointer shrink-0 disabled:bg-slate-400 disabled:cursor-not-allowed"
                >
                  {licLoading ? 'Proses...' : licCooldownSec > 0 ? `Tunggu ${licCooldownSec}d` : 'Submit'}
                </button>
              </form>
              {licMsg && <p className="text-xs font-bold text-emerald-700 mt-1.5">{licMsg}</p>}
              {licErr && (
                <p className="text-xs font-bold text-rose-600 mt-1.5">
                  {licErr} {licCooldownSec > 0 ? `(${licCooldownSec}d)` : ''}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setResetDoneMsg('');
                setConfirmResetOpen(true);
              }}
              className="w-full rounded-full bg-rose-50 border-2 border-rose-300 py-2.5 text-rose-600 font-bold text-sm flex items-center justify-center gap-1.5 hover:bg-rose-100 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Progres Belajar
            </button>
            {resetDoneMsg && (
              <p className="mt-2 text-center text-xs font-bold text-emerald-700">{resetDoneMsg}</p>
            )}

            <div className="mt-4 text-center relative">
              <a
                href="https://www.instagram.com/appin.id"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 bg-pink-50 border-2 border-pink-200 rounded-full px-4 py-1.5 hover:bg-pink-100 transition-colors"
              >
                📸 Jika mengalami kendala, hubungi Instagram @appin.id
              </a>

              {/* Invisible Admin Trigger in bottom-right corner */}
              {!showAdminLogin && (
                <button
                  type="button"
                  onClick={() => setShowAdminLogin(true)}
                  aria-label="Pengaturan"
                  className="absolute right-0 bottom-0 w-8 h-8 opacity-0 cursor-default"
                />
              )}
            </div>

            {showAdminLogin && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (adminCooldownSec > 0) return;
                  setAdminLoading(true);
                  setAdminErr('');
                  try {
                    const session = await adminLogin(adminEmail, adminPass);
                    localStorage.removeItem('appin_admin_lock_until');
                    setAdminLockUntil(0);
                    if (onAdminLoginSuccess) onAdminLoginSuccess(session);
                    handleClose();
                  } catch (err) {
                    const waitMs =
                      err.lockedUntil && err.lockedUntil > Date.now()
                        ? err.lockedUntil
                        : Date.now() + ((err.retryAfterSeconds || 6) * 1000);
                    localStorage.setItem('appin_admin_lock_until', String(waitMs));
                    setNowTs(Date.now());
                    setAdminLockUntil(waitMs);
                    setAdminErr(err.message);
                  } finally {
                    setAdminLoading(false);
                  }
                }}
                className="mt-3 bg-indigo-50 border border-indigo-200 rounded-2xl p-3 text-left space-y-2"
              >
                <div className="text-xs font-bold text-indigo-900">🛡️ Akses Pengelola</div>
                <input
                  type="email"
                  placeholder="Email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  disabled={adminCooldownSec > 0}
                  required
                  className="w-full rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs disabled:opacity-60"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  disabled={adminCooldownSec > 0}
                  required
                  className="w-full rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs disabled:opacity-60"
                />
                {adminErr && (
                  <p className="text-xs font-bold text-rose-600">
                    {adminErr} {adminCooldownSec > 0 ? `(${adminCooldownSec}d)` : ''}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={adminLoading || adminCooldownSec > 0}
                    className="rounded-lg bg-indigo-600 text-white text-xs font-bold px-3 py-1.5 cursor-pointer disabled:bg-slate-400 disabled:cursor-not-allowed"
                  >
                    {adminLoading ? 'Proses...' : adminCooldownSec > 0 ? `Tunggu ${adminCooldownSec}d` : 'Masuk'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAdminLogin(false)}
                    className="rounded-lg bg-white border border-slate-300 text-slate-600 text-xs font-bold px-3 py-1.5 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {confirmResetOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto overscroll-contain modal-scroll">
          <div className="my-auto w-full max-w-sm bg-white rounded-3xl border-4 border-rose-400 border-b-8 p-5 shadow-2xl animate-pop-in">
            <div className="w-12 h-12 rounded-full bg-rose-100 border-2 border-rose-300 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-800 text-center">
              Yakin Reset Progres Belajar?
            </h4>
            <p className="text-xs font-semibold text-slate-600 text-center mt-1 mb-3">
              Tindakan ini tidak dapat dibatalkan. Hal berikut akan terjadi:
            </p>
            <ul className="text-xs font-semibold text-slate-700 bg-rose-50/70 border-2 border-rose-200 rounded-2xl p-3 space-y-1.5 mb-4">
              <li>• ⭐ <strong>Total Bintang ({progress.stars})</strong> kembali ke <strong>0</strong>.</li>
              <li>• 🏆 <strong>{progress.completedModules.length} Modul Selesai</strong> &amp; koleksi stiker akan dihapus (tanda selesai hilang).</li>
              <li>• 📖 <strong>{progress.learnedWords.length} Kosakata Dipelajari</strong> akan dikosongkan (gunakan <em>Export All</em> dulu jika ingin disimpan).</li>
              <li className="text-emerald-700">• ✅ Profil anak &amp; Lisensi aktif <strong>tetap aman</strong>.</li>
            </ul>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-full bg-slate-100 border-2 border-slate-300 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setVocabPage(1);
                  setConfirmResetOpen(false);
                  setResetDoneMsg('✅ Progres belajar berhasil direset ke awal.');
                }}
                className="rounded-full bg-rose-500 border-2 border-rose-700 border-b-4 py-2.5 text-xs font-bold text-white hover:bg-rose-600 active:translate-y-0.5 cursor-pointer"
              >
                Ya, Reset Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
