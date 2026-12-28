import React, { useState } from 'react';
import { X, Sparkles, CheckCircle2, ShieldCheck, Clock, ArrowLeft, Download } from 'lucide-react';
import { playPop, playSparkle } from '../utils/sfx';
import { isLicenseUnlocked, getLicenseRemainingDays, getStoredLicense } from '../utils/license';
import { trackQrisStep } from '../utils/tracking';
import { useModalViewport } from '../utils/useModalViewport';

export default function PromoModal({ isOpen, onClose, childName = 'Si Kecil' }) {
  const [step, setStep] = useState('offer'); // 'offer' | 'qris'
  const { backdropStyle } = useModalViewport(isOpen);
  const daysLeft = getLicenseRemainingDays();
  const storedLic = getStoredLicense();
  const isRenewalReminder = daysLeft !== null && daysLeft <= 1;

  if (!isOpen || (isLicenseUnlocked() && !isRenewalReminder)) return null;

  const handleClose = () => {
    playPop();
    setStep('offer');
    onClose();
  };

  return (
    <div
      style={backdropStyle}
      className="fixed inset-x-0 top-0 h-dvh z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div className="w-full max-w-md bg-white rounded-3xl border-4 border-amber-400 border-b-8 shadow-2xl animate-pop-in relative text-center max-h-full flex flex-col overflow-hidden">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Tutup promo"
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-slate-100 border-2 border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 'offer' ? (
          <>
            <div className="flex-1 overflow-y-auto modal-scroll overscroll-contain px-5 sm:px-6 pt-5 pb-3">
              <img
                src="/assets/images/logo-appin.webp"
                alt="Appin.id"
                className="w-16 h-16 sm:w-18 sm:h-18 object-contain mx-auto mb-1.5 drop-shadow-xs"
              />
              <div
                className={`inline-flex items-center gap-1.5 border-2 text-xs font-bold px-3.5 py-1 rounded-full mb-2.5 animate-pulse ${
                  isRenewalReminder
                    ? 'bg-amber-100 border-amber-400 text-amber-900'
                    : 'bg-rose-100 border-rose-300 text-rose-700'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {isRenewalReminder
                  ? daysLeft === 0
                    ? '⏰ HARI TERAKHIR! AKSES BERAKHIR MALAM INI'
                    : '⏰ TINGGAL 1 HARI LAGI! AKSES SEGERA TERKUNCI'
                  : '🔥 PROMO SPESIAL HARI INI • HEMAT 75%'}
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 leading-tight">
                {isRenewalReminder ? (
                  <>
                    Jangan Putus Semangat Belajar{' '}
                    <span className="text-rose-600">{childName}</span> Besok!
                  </>
                ) : (
                  <>
                    Buka Semua Akses Belajar <span className="text-sky-600">1 Tahun Penuh!</span>
                  </>
                )}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">
                {isRenewalReminder
                  ? `Sayang sekali jika kebiasaan belajar seru ${childName} terhenti karena masa ${
                      storedLic?.isPromo ? 'promo gratis' : 'lisensi'
                    } hampir habis. Materi akan terus kami update bersama tim pakar—amankan sekarang sebelum terkunci kembali!`
                  : `Investasi terbaik untuk tumbuh kembang bahasa & logika ${childName}—lebih murah dari segelas kopi, dan materi akan terus di-update bersama tim pakar kami!`}
              </p>

              {isRenewalReminder && (
                <div className="mt-2.5 bg-rose-50 border-2 border-rose-200 rounded-2xl p-2.5 text-left text-xs font-bold text-rose-800">
                  ⚠️ <strong>Besok akses otomatis terkunci:</strong> 1.800+ tema English, Mandarin, &amp; Game Kreatif tidak bisa dibuka lagi kecuali diperpanjang.
                </div>
              )}

              {/* Price Anchor Box */}
              <div className="my-3 bg-gradient-to-br from-amber-50 to-orange-50 border-3 border-amber-300 rounded-2xl p-3 shadow-inner">
                <div className="text-xs sm:text-sm font-bold text-slate-400 line-through">
                  Rp 399.000 / tahun
                </div>
                <div className="flex items-baseline justify-center gap-1.5 mt-0.5">
                  <span className="text-3xl sm:text-4xl font-extrabold text-emerald-600">
                    Rp 99.000
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    / 1 Tahun
                  </span>
                </div>
                <div className="text-xs font-bold text-amber-800 mt-1">
                  ✨ Cuma ~Rp 270 / hari • Sekali bayar, tanpa langganan bulanan!
                </div>
              </div>

              {/* Benefits */}
              <div className="text-left space-y-1.5 bg-sky-50/70 border-2 border-sky-200 rounded-2xl p-3">
                <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Bahasa Inggris</strong> (1.800+ tema Level 1–5 + 8 Game Kreatif)</span>
                </div>
                <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Bahasa Mandarin</strong> (54+ tema Level 1–5 lengkap Hanzi & audio)</span>
                </div>
                <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Angka &amp; Logika</strong> (240 tema Level Dasar–Kompleks + Game Berhitung!)</span>
                </div>
                <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Coding Anak &amp; 8 Game Coding</strong> (Labirin, Tarik Garis, Bug &amp; Logika)</span>
                </div>
                <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Game Puzzle Foto Real (4 Tingkat)</strong> — Dari 2×2 anak hingga 5×5 untuk dewasa!</span>
                </div>
                <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Worksheet Pintar</strong> (120 aktivitas modern + Mewarnai &amp; Jiplak!)</span>
                </div>
                <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Fitur Khusus Orang Tua:</strong> Rapor 5 Kecerdasan Anak, Sertifikat Prestasi PNG &amp; Kontrol Screen Time!</span>
                </div>
                <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-indigo-800 bg-indigo-50/80 border border-indigo-200 rounded-xl p-2">
                  <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <span><strong>Terus Update Bersama Tim Pakar:</strong> Kurikulum, kosakata &amp; game edukasi kami kembangkan rutin tanpa biaya tambahan!</span>
                </div>
                <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <span>100% Tanpa Iklan • Aman untuk anak usia 2–12 tahun</span>
                </div>
              </div>
            </div>

            {/* Pinned Always-Visible Animated CTA Footer */}
            <div className="shrink-0 bg-gradient-to-t from-white via-white to-amber-50/40 border-t-2 border-amber-200 px-5 sm:px-6 pt-3 pb-4 shadow-[0_-8px_18px_-6px_rgba(251,191,36,0.22)]">
              <button
                type="button"
                onClick={() => {
                  playSparkle();
                  trackQrisStep();
                  setStep('qris');
                }}
                className="w-full rounded-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500 border-4 border-emerald-700 border-b-8 py-3.5 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 hover:brightness-105 active:translate-y-1 active:border-b-4 transition-all cursor-pointer animate-promo-cta"
              >
                <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '4s' }} />
                {isRenewalReminder
                  ? 'Perpanjang Rp 99.000 Sekarang!'
                  : 'Ambil Promo Rp 99.000 Sekarang!'}
                <span className="text-xl animate-tap-finger" aria-hidden="true">👆</span>
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="mt-2.5 text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {isRenewalReminder ? 'Nanti saja, ingatkan lagi besok' : 'Nanti saja, lanjut coba gratis dulu'}
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto modal-scroll overscroll-contain px-5 sm:px-6 py-5">
            <button
              type="button"
              onClick={() => {
                playPop();
                setStep('offer');
              }}
              className="mb-3 inline-flex items-center gap-1 text-xs font-bold text-sky-700 bg-sky-100 border border-sky-300 rounded-full px-3 py-1 hover:bg-sky-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Detail Promo
            </button>

            <h3 className="text-xl font-bold text-slate-800">Pembayaran QRIS appin.id</h3>
            <div className="my-2 inline-block bg-emerald-50 border-2 border-emerald-300 rounded-2xl px-4 py-1.5">
              <span className="text-xs font-bold text-emerald-700">Nominal Pembayaran: </span>
              <span className="text-lg font-extrabold text-emerald-600">Rp 99.000</span>
            </div>

            {/* QRIS Image Container */}
            <div className="w-60 mx-auto mb-3 rounded-2xl border-4 border-sky-200 bg-white p-2 shadow-md">
              <img
                src="/qris-appin.jpeg"
                alt="QRIS Appin.id"
                className="w-full h-auto rounded-xl object-contain"
              />
            </div>

            <div className="flex flex-col gap-2.5">
              <a
                href="/qris-appin.jpeg"
                download="QRIS-Appin-99000.jpeg"
                onClick={() => playPop()}
                className="w-full rounded-full bg-sky-400 border-4 border-sky-600 border-b-8 py-2.5 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md hover:bg-sky-300 active:translate-y-1 active:border-b-4"
              >
                <Download className="w-4 h-4" />
                Unduh Gambar QRIS
              </a>

              <a
                href="https://www.instagram.com/appin.id"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-full bg-pink-500 border-4 border-pink-700 border-b-8 py-2.5 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md hover:bg-pink-400 active:translate-y-1 active:border-b-4"
              >
                📸 Kirim Bukti Transfer ke @appin.id
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
