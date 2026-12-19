import React, { useState, useEffect, useCallback } from 'react';
import { X, Plus, RefreshCw, Trash2, Shield, LogOut, Gift, Users } from 'lucide-react';
import { playPop, playDing } from '../utils/sfx';

function addDaysIso(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export default function AdminModal({ isOpen, session, onClose, onLogout }) {
  const [activeTab, setActiveTab] = useState('licenses'); // 'licenses' | 'leads'
  const [licenses, setLicenses] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Create form
  const today = new Date().toISOString().slice(0, 10);
  const [isPromo, setIsPromo] = useState(false);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [customKey, setCustomKey] = useState('');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(addDaysIso(365));

  // Edit dates inline
  const [editingId, setEditingId] = useState(null);
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');

  const headers = session
    ? {
        'Content-Type': 'application/json',
        'X-Admin-Token': session.token,
      }
    : {};

  const fetchData = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError('');
    try {
      const [licRes, leadRes] = await Promise.all([
        fetch('/api/admin/licenses', { headers }),
        fetch('/api/admin/leads', { headers }),
      ]);
      const licData = await licRes.json();
      if (!licRes.ok) throw new Error(licData.error || 'Gagal memuat daftar lisensi');
      setLicenses(licData.licenses || []);

      if (leadRes.ok) {
        const leadData = await leadRes.json();
        setLeads(leadData.leads || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (isOpen && session) {
      fetchData();
    }
  }, [isOpen, session, fetchData]);

  if (!isOpen || !session) return null;

  const handleCreate = async (e) => {
    e.preventDefault();
    if ((!isPromo && !phone.trim()) || !endDate) return;
    playPop();
    setError('');
    try {
      const res = await fetch('/api/admin/licenses', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          isPromo,
          phone: isPromo ? 'PROMO-ALL' : phone,
          email,
          licenseKey: customKey.trim() || undefined,
          startDate,
          endDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menambah lisensi');
      playDing();
      setPhone('');
      setEmail('');
      setCustomKey('');
      fetchData();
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
      fetchData();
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
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleActive = async (lic) => {
    playPop();
    try {
      const res = await fetch(`/api/admin/licenses/${lic.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ isActive: lic.is_active !== 1 }),
      });
      if (!res.ok) throw new Error('Gagal mengubah status');
      playDing();
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    playPop();
    try {
      await fetch(`/api/admin/licenses/${id}`, { method: 'DELETE', headers });
      fetchData();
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

        {/* Admin Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => setActiveTab('licenses')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold border-2 cursor-pointer ${
              activeTab === 'licenses'
                ? 'bg-indigo-600 border-indigo-700 text-white'
                : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            🔑 Daftar Lisensi & Promo ({licenses.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('leads')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold border-2 inline-flex items-center gap-1 cursor-pointer ${
              activeTab === 'leads'
                ? 'bg-amber-400 border-amber-500 text-amber-950'
                : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            User Promo Belum Beli ({leads.length})
          </button>
        </div>

        {error && (
          <div className="mb-4 bg-rose-50 border-2 border-rose-300 rounded-2xl p-3 text-xs font-bold text-rose-700">
            {error}
          </div>
        )}

        {activeTab === 'leads' ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-slate-600">
                Daftar nomor HP yang pernah mencoba kode promo dan belum membeli lisensi personal:
              </p>
              <button type="button" onClick={fetchData} className="text-xs font-bold text-sky-600 hover:underline cursor-pointer">
                🔄 Refresh
              </button>
            </div>
            {leads.length === 0 ? (
              <div className="py-8 text-center text-sm font-semibold text-slate-400">
                Belum ada user promo yang tercatat.
              </div>
            ) : (
              <div className="space-y-2">
                {leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="rounded-2xl border-2 border-amber-200 bg-amber-50/70 p-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800 text-sm">{lead.phone}</span>
                      <span className="ml-2 bg-white border border-amber-300 px-2 py-0.5 rounded font-mono font-bold text-amber-800">
                        {lead.license_key}
                      </span>
                    </div>
                    <span className="text-slate-500">{lead.claimed_at}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Create New License / Promo */}
            <form onSubmit={handleCreate} className="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-bold text-sky-900">➕ Buat Lisensi / Promo Baru</h3>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPromo(false);
                      setEndDate(addDaysIso(365));
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold border cursor-pointer ${
                      !isPromo ? 'bg-sky-600 border-sky-700 text-white' : 'bg-white border-sky-300 text-sky-800'
                    }`}
                  >
                    👤 Personal (1 HP)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPromo(true);
                      setEndDate(addDaysIso(10));
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
                      isPromo ? 'bg-amber-400 border-amber-600 text-amber-950' : 'bg-white border-sky-300 text-sky-800'
                    }`}
                  >
                    <Gift className="w-3.5 h-3.5" />
                    Promo Massal (Semua Nomor)
                  </button>
                </div>
              </div>

              {isPromo && (
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-xs font-bold text-amber-900">Durasi Promo Cepat:</span>
                  <button
                    type="button"
                    onClick={() => setEndDate(addDaysIso(10))}
                    className="rounded-full bg-amber-200 border border-amber-400 px-3 py-0.5 text-xs font-bold text-amber-950 hover:bg-amber-300 cursor-pointer"
                  >
                    10 Hari
                  </button>
                  <button
                    type="button"
                    onClick={() => setEndDate(addDaysIso(25))}
                    className="rounded-full bg-amber-200 border border-amber-400 px-3 py-0.5 text-xs font-bold text-amber-950 hover:bg-amber-300 cursor-pointer"
                  >
                    25 Hari
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                {!isPromo ? (
                  <input
                    type="text"
                    placeholder="Nomor HP (contoh: 08123456789)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-sm font-semibold"
                  />
                ) : (
                  <input
                    type="text"
                    placeholder="Kode Promo (opsional, misal: PROMO10)"
                    value={customKey}
                    onChange={(e) => setCustomKey(e.target.value.toUpperCase())}
                    className="rounded-xl border-2 border-amber-300 bg-white px-3 py-2 text-sm font-semibold uppercase"
                  />
                )}
                <input
                  type="text"
                  placeholder={isPromo ? 'Catatan Promo (opsional)' : 'Email / Catatan (opsional)'}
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
                {isPromo ? 'Buat Kode Promo' : 'Buat Lisensi'}
              </button>
            </form>

            {/* License List */}
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-slate-700">Daftar Lisensi ({licenses.length})</h3>
              <button
                type="button"
                onClick={fetchData}
                className="text-xs font-bold text-sky-600 hover:underline cursor-pointer"
              >
                🔄 Refresh
              </button>
            </div>

            {loading ? (
              <div className="py-8 text-center text-sm font-bold text-slate-500">Memuat data...</div>
            ) : licenses.length === 0 ? (
              <div className="py-8 text-center text-sm font-semibold text-slate-400">
                Belum ada lisensi.
              </div>
            ) : (
              <div className="space-y-2.5">
                {licenses.map((lic) => (
                  <div
                    key={lic.id}
                    className={`rounded-2xl border-2 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      lic.is_promo === 1
                        ? 'border-amber-300 bg-amber-50/50'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {lic.is_promo === 1 ? (
                          <span className="bg-amber-300 text-amber-950 text-[11px] font-bold px-2 py-0.5 rounded-full">
                            🎁 Promo Massal
                          </span>
                        ) : (
                          <span className="font-bold text-slate-800 text-sm">{lic.phone}</span>
                        )}
                        {lic.email && <span className="text-xs text-slate-500">({lic.email})</span>}
                        <span className="bg-amber-100 border border-amber-300 text-amber-900 text-xs font-mono font-bold px-2 py-0.5 rounded-lg">
                          {lic.license_key}
                        </span>
                        {lic.is_active !== 1 && (
                          <span className="bg-rose-100 border border-rose-300 text-rose-700 text-[11px] font-bold px-2 py-0.5 rounded-full">
                            ⛔ Nonaktif
                          </span>
                        )}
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
                          {lic.is_promo === 1 ? (
                            <span className="text-amber-700 font-bold">Berlaku untuk semua nomor</span>
                          ) : lic.active_device_id ? (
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
                        onClick={() => handleToggleActive(lic)}
                        className={`rounded-full border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          lic.is_active === 1
                            ? 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
                            : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {lic.is_active === 1 ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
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
          </>
        )}
      </div>
    </div>
  );
}
