import React, { useState, useEffect, useCallback } from 'react';
import { X, Plus, RefreshCw, Trash2, Shield, LogOut } from 'lucide-react';
import { playPop, playDing } from '../utils/sfx';

export default function AdminModal({ isOpen, session, onClose, onLogout }) {
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Create form
  const today = new Date().toISOString().slice(0, 10);
  const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(nextYear);

  // Edit dates inline
  const [editingId, setEditingId] = useState(null);
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');

  const headers = session
    ? {
        'Content-Type': 'application/json',
        'X-Admin-Email': session.email,
        'X-Admin-Password': session.password,
      }
    : {};

  const fetchLicenses = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/licenses', { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memuat daftar lisensi');
      setLicenses(data.licenses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (isOpen && session) {
      fetchLicenses();
    }
  }, [isOpen, session, fetchLicenses]);

  if (!isOpen || !session) return null;

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!phone.trim() || !endDate) return;
    playPop();
    setError('');
    try {
      const res = await fetch('/api/admin/licenses', {
        method: 'POST',
        headers,
        body: JSON.stringify({ phone, email, startDate, endDate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menambah user');
      playDing();
      setPhone('');
      setEmail('');
      fetchLicenses();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRegenerateKey = async (id) => {
    playPop();
    try {
      const res = await fetch(`/api/admin/licenses/${id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ regenerateKey: true }),
      });
      if (!res.ok) throw new Error('Gagal generate ulang key');
      playDing();
      fetchLicenses();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveDates = async (id) => {
    playPop();
    try {
      const res = await fetch(`/api/admin/licenses/${id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ startDate: editStart, endDate: editEnd }),
      });
      if (!res.ok) throw new Error('Gagal update tanggal');
      setEditingId(null);
      playDing();
      fetchLicenses();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    playPop();
    try {
      await fetch(`/api/admin/licenses/${id}`, { method: 'DELETE', headers });
      fetchLicenses();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white rounded-3xl border-4 border-indigo-400 border-b-8 p-5 sm:p-6 shadow-2xl animate-pop-in relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Admin"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 border-2 border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 pr-12 mb-4">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-600" />
            <div>
              <h2 className="text-xl font-bold text-slate-800">Panel Admin Lisensi</h2>
              <p className="text-xs text-slate-500">{session.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-full bg-rose-50 border border-rose-300 px-3 py-1 text-xs font-bold text-rose-600 flex items-center gap-1 hover:bg-rose-100 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout Admin
          </button>
        </div>

        {error && (
          <div className="mb-4 bg-rose-50 border-2 border-rose-300 rounded-2xl p-3 text-xs font-bold text-rose-700">
            {error}
          </div>
        )}

        {/* Create New License */}
        <form onSubmit={handleCreate} className="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
          <h3 className="text-sm font-bold text-sky-900 mb-3">➕ Tambah User & Generate License Key</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
            <input
              type="text"
              placeholder="Nomor HP (contoh: 08123456789)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-sm font-semibold"
            />
            <input
              type="email"
              placeholder="Email (opsional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-sm font-semibold"
            />
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-0.5">Start License</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="w-full rounded-xl border-2 border-sky-200 bg-white px-3 py-1.5 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-0.5">End License</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="w-full rounded-xl border-2 border-sky-200 bg-white px-3 py-1.5 text-sm font-semibold"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-6 px-5 py-2 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Buat Lisensi
          </button>
        </form>

        {/* User List */}
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold text-slate-700">Daftar User ({licenses.length})</h3>
          <button
            type="button"
            onClick={fetchLicenses}
            className="text-xs font-bold text-sky-600 hover:underline cursor-pointer"
          >
            🔄 Refresh
          </button>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm font-bold text-slate-500">Memuat data...</div>
        ) : licenses.length === 0 ? (
          <div className="py-8 text-center text-sm font-semibold text-slate-400">
            Belum ada user berlisensi.
          </div>
        ) : (
          <div className="space-y-2.5">
            {licenses.map((lic) => (
              <div
                key={lic.id}
                className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-800 text-sm">{lic.phone}</span>
                    {lic.email && <span className="text-xs text-slate-500">({lic.email})</span>}
                    <span className="bg-amber-100 border border-amber-300 text-amber-900 text-xs font-mono font-bold px-2 py-0.5 rounded-lg">
                      {lic.license_key}
                    </span>
                  </div>

                  {editingId === lic.id ? (
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <input
                        type="date"
                        value={editStart}
                        onChange={(e) => setEditStart(e.target.value)}
                        className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                      />
                      <span className="text-xs">s/d</span>
                      <input
                        type="date"
                        value={editEnd}
                        onChange={(e) => setEditEnd(e.target.value)}
                        className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveDates(lic.id)}
                        className="bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg cursor-pointer"
                      >
                        Simpan
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="bg-slate-200 text-slate-700 text-xs font-bold px-2.5 py-1 rounded-lg cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 mt-1">
                      Masa aktif: <strong>{lic.start_date}</strong> s/d <strong>{lic.end_date}</strong> •{' '}
                      {lic.active_device_id ? (
                        <span className="text-emerald-600 font-bold">📱 Terpasang 1 perangkat</span>
                      ) : (
                        <span className="text-slate-400">Belum dipakai</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(lic.id);
                      setEditStart(lic.start_date);
                      setEditEnd(lic.end_date);
                    }}
                    className="rounded-full bg-white border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Edit Tanggal
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRegenerateKey(lic.id)}
                    title="Acak ulang password/key & reset perangkat"
                    className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-1 text-xs font-bold text-amber-800 flex items-center gap-1 hover:bg-amber-200 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Acak Ulang Key
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(lic.id)}
                    aria-label="Hapus"
                    className="rounded-full bg-rose-100 border border-rose-300 p-1.5 text-rose-600 hover:bg-rose-200 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
