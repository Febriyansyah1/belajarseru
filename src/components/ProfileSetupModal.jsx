import React, { useState } from 'react';
import { User, Sparkles } from 'lucide-react';
import { saveProfile } from '../utils/profile';
import { useModalViewport } from '../utils/useModalViewport';

export default function ProfileSetupModal({ initialProfile, onSave }) {
  const [name, setName] = useState(initialProfile?.name || '');
  const [age, setAge] = useState(initialProfile?.age ?? 4);
  const { backdropStyle, handleFocusCapture } = useModalViewport(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    const saved = saveProfile({ name: name || 'Teman', age });
    onSave(saved);
  };

  return (
    <div
      style={backdropStyle}
      onFocusCapture={handleFocusCapture}
      className="fixed inset-x-0 top-0 h-dvh z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain modal-scroll"
    >
      <form
        onSubmit={handleSubmit}
        className="my-auto w-full max-w-md bg-white rounded-3xl border-4 border-sky-400 border-b-8 p-6 shadow-2xl animate-pop-in"
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-12 h-12 rounded-full bg-sky-100 border-3 border-sky-300 flex items-center justify-center text-sky-600">
            <User className="w-6 h-6" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 text-center">Profil Anak</h2>
        <p className="text-xs sm:text-sm text-slate-500 text-center mb-5">
          Pengaturan singkat oleh Orang Tua agar materi sesuai usia anak.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Nama Anak</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Alya"
              className="w-full border-3 border-slate-300 rounded-2xl px-4 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-sky-400"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Umur (Tahun)</label>
            <input
              type="number"
              min={0}
              max={99}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full border-3 border-slate-300 rounded-2xl px-4 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-sky-400"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-6 w-full rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 py-3 text-white font-bold text-lg flex items-center justify-center gap-2 active:translate-y-1 active:border-b-4 transition-all cursor-pointer"
        >
          <Sparkles className="w-5 h-5" />
          Simpan & Lanjutkan
        </button>
      </form>
    </div>
  );
}
