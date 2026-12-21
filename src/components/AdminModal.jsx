import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  X,
  Plus,
  RefreshCw,
  Trash2,
  Shield,
  LogOut,
  Gift,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShoppingBag,
  Copy,
  Check,
} from 'lucide-react';
import { playPop, playDing } from '../utils/sfx';
import { useModalViewport } from '../utils/useModalViewport';

const PAGE_SIZE = 10;

function getTodayLocalIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysIso(days) {
  const now = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysFrom(baseIso, days) {
  const base = baseIso ? new Date(`${baseIso}T00:00:00`) : new Date();
  const next = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
  const y = next.getFullYear();
  const m = String(next.getMonth() + 1).padStart(2, '0');
  const d = String(next.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDaysRemaining(endDate, todayStr) {
  if (!endDate) return null;
  const end = new Date(`${endDate}T00:00:00`);
  const today = new Date(`${todayStr}T00:00:00`);
  return Math.round((end - today) / (24 * 60 * 60 * 1000));
}

function getLicenseStatus(lic, todayStr) {
  if (lic.is_active !== 1) return 'inactive';
  const days = getDaysRemaining(lic.end_date, todayStr);
  if (days === null) return 'active';
  if (days < 0) return 'expired';
  if (days <= 7) return 'expiring';
  return 'active';
}

export default function AdminModal({ isOpen, session, onClose, onLogout }) {
  const [activeTab, setActiveTab] = useState('licenses'); // 'licenses' | 'leads'
  const [licenses, setLicenses] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const hasFetchedRef = useRef(false);

  // Filter, search, sort & pagination state (all computed in-memory = 0 extra D1 queries)
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'personal' | 'promo' | 'this_month'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'expiring' | 'expired' | 'unused' | 'inactive'
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'expiring_soon' | 'expiring_late' | 'phone_asc'
  const [licPage, setLicPage] = useState(1);

  const [leadSearch, setLeadSearch] = useState('');
  const [leadSort, setLeadSort] = useState('newest'); // 'newest' | 'most_claims' | 'phone_asc'
  const [leadPage, setLeadPage] = useState(1);

  // Create form
  const todayStr = getTodayLocalIso();
  const currentMonth = todayStr.slice(0, 7);
  const monthLabel = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const [isPromo, setIsPromo] = useState(false);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [customKey, setCustomKey] = useState('');
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(addDaysIso(365));

  // Edit dates inline
  const [editingId, setEditingId] = useState(null);
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const getHeaders = useCallback(
    () =>
      session
        ? {
            'Content-Type': 'application/json',
            'X-Admin-Token': session.token,
          }
        : {},
    [session]
  );

  // Single batched endpoint (/api/admin/overview) so opening Admin only hits D1 once
  const fetchData = useCallback(
    async (force = false) => {
      if (!session) return;
      if (!force && hasFetchedRef.current) return;
      setLoading(true);
      setError('');
      try {
        const res = await fetch('/api/admin/overview', { headers: getHeaders() });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Gagal memuat data admin');
        setLicenses(data.licenses || []);
        setLeads(data.leads || []);
        hasFetchedRef.current = true;
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [session, getHeaders]
  );

  useEffect(() => {
    if (isOpen && session) {
      fetchData(false);
    }
  }, [isOpen, session, fetchData]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setLicPage(1);
  }, [searchQuery, typeFilter, statusFilter, sortBy]);

  useEffect(() => {
    setLeadPage(1);
  }, [leadSearch, leadSort]);

  const stats = useMemo(() => {
    let boughtThisMonth = 0;
    let personalActive = 0;
    let promoTotal = 0;
    let expiringSoon = 0;

    for (const lic of licenses) {
      const status = getLicenseStatus(lic, todayStr);
      const isBoughtThisMonth =
        lic.is_promo !== 1 &&
        ((lic.created_at || '').slice(0, 7) === currentMonth ||
          (lic.start_date || '').slice(0, 7) === currentMonth);

      if (isBoughtThisMonth) boughtThisMonth += 1;
      if (lic.is_promo === 1) {
        promoTotal += 1;
      } else if (status === 'active' || status === 'expiring') {
        personalActive += 1;
      }
      if (status === 'expiring') {
        expiringSoon += 1;
      }
    }

    return {
      boughtThisMonth,
      personalActive,
      promoTotal,
      expiringSoon,
      leadsTotal: leads.length,
    };
  }, [licenses, leads, todayStr, currentMonth]);

  const filteredLicenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = licenses.filter((lic) => {
      if (typeFilter === 'personal' && lic.is_promo === 1) return false;
      if (typeFilter === 'promo' && lic.is_promo !== 1) return false;
      if (typeFilter === 'this_month') {
        const inMonth =
          lic.is_promo !== 1 &&
          ((lic.created_at || '').slice(0, 7) === currentMonth ||
            (lic.start_date || '').slice(0, 7) === currentMonth);
        if (!inMonth) return false;
      }

      const status = getLicenseStatus(lic, todayStr);
      if (statusFilter === 'active' && status !== 'active' && status !== 'expiring') return false;
      if (statusFilter === 'expiring' && status !== 'expiring') return false;
      if (statusFilter === 'expired' && status !== 'expired') return false;
      if (statusFilter === 'inactive' && status !== 'inactive') return false;
      if (statusFilter === 'unused' && (lic.is_promo === 1 || lic.active_device_id)) return false;

      if (q) {
        const haystack = `${lic.phone || ''} ${lic.email || ''} ${lic.license_key || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'expiring_soon') {
        return (a.end_date || '').localeCompare(b.end_date || '');
      }
      if (sortBy === 'expiring_late') {
        return (b.end_date || '').localeCompare(a.end_date || '');
      }
      if (sortBy === 'phone_asc') {
        return `${a.phone || ''}-${a.license_key || ''}`.localeCompare(
          `${b.phone || ''}-${b.license_key || ''}`
        );
      }
      return Number(b.id) - Number(a.id);
    });
  }, [licenses, searchQuery, typeFilter, statusFilter, sortBy, todayStr, currentMonth]);

  const totalLicPages = Math.max(1, Math.ceil(filteredLicenses.length / PAGE_SIZE));
  const safeLicPage = Math.min(licPage, totalLicPages);
  const pagedLicenses = useMemo(() => {
    const start = (safeLicPage - 1) * PAGE_SIZE;
    return filteredLicenses.slice(start, start + PAGE_SIZE);
  }, [filteredLicenses, safeLicPage]);

  const filteredLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    const list = leads.filter((lead) => {
      if (!q) return true;
      return `${lead.phone || ''} ${lead.license_key || ''}`.toLowerCase().includes(q);
    });
    return [...list].sort((a, b) => {
      if (leadSort === 'most_claims') {
        return Number(b.claim_count || 1) - Number(a.claim_count || 1);
      }
      if (leadSort === 'phone_asc') {
        return String(a.phone || '').localeCompare(String(b.phone || ''));
      }
      return Number(b.id) - Number(a.id);
    });
  }, [leads, leadSearch, leadSort]);

  const totalLeadPages = Math.max(1, Math.ceil(filteredLeads.length / PAGE_SIZE));
  const safeLeadPage = Math.min(leadPage, totalLeadPages);
  const pagedLeads = useMemo(() => {
    const start = (safeLeadPage - 1) * PAGE_SIZE;
    return filteredLeads.slice(start, start + PAGE_SIZE);
  }, [filteredLeads, safeLeadPage]);

  const { backdropStyle, handleFocusCapture } = useModalViewport(isOpen && Boolean(session));

  if (!isOpen || !session) return null;

  const handleCreate = async (e) => {
    e.preventDefault();
    if ((!isPromo && !phone.trim()) || !endDate) return;
    playPop();
    setError('');
    try {
      const res = await fetch('/api/admin/licenses', {
        method: 'POST',
        headers: getHeaders(),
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
      if (data.license) {
        setLicenses((prev) => [data.license, ...prev]);
        if (!isPromo) {
          setLeads((prev) => prev.filter((l) => l.phone !== data.license.phone));
        }
      } else {
        fetchData(true);
      }
      setPhone('');
      setEmail('');
      setCustomKey('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRegenerateKey = async (id) => {
    playPop();
    try {
      const res = await fetch(`/api/admin/licenses/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ regenerateKey: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal generate ulang key');
      playDing();
      if (data.license) {
        setLicenses((prev) => prev.map((l) => (l.id === id ? data.license : l)));
      } else {
        fetchData(true);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveDates = async (id) => {
    playPop();
    try {
      const res = await fetch(`/api/admin/licenses/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ startDate: editStart, endDate: editEnd }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal update tanggal');
      setEditingId(null);
      playDing();
      if (data.license) {
        setLicenses((prev) => prev.map((l) => (l.id === id ? data.license : l)));
      } else {
        fetchData(true);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleActive = async (lic) => {
    playPop();
    try {
      const res = await fetch(`/api/admin/licenses/${lic.id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ isActive: lic.is_active !== 1 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengubah status');
      playDing();
      if (data.license) {
        setLicenses((prev) => prev.map((l) => (l.id === lic.id ? data.license : l)));
      } else {
        fetchData(true);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    playPop();
    try {
      const res = await fetch(`/api/admin/licenses/${id}`, { method: 'DELETE', headers: getHeaders() });
      if (!res.ok) throw new Error('Gagal menghapus lisensi');
      setLicenses((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCopyTutorial = async (lic) => {
    playDing();
    const phoneLine =
      lic.is_promo === 1
        ? '(isi nomor HP kakak yang aktif)'
        : lic.phone;
    const text = [
      'Halo kak! Berikut tata cara aktivasi lisensi Appin.id (https://appin.id):',
      '',
      '1. Buka https://appin.id lalu klik Mulai Belajar',
      '2. Klik menu Profil / Orang Tua (ikon orang di kanan atas)',
      '3. Isi hasil hitungan singkat dengan benar supaya bisa lanjut ke input key license',
      '4. Masukkan:',
      `Nomor HP: ${phoneLine}`,
      `License Key: ${lic.license_key}`,
      '5. Klik Submit',
      '6. Selesai! Semua materi & game sudah terbuka',
      `Masa aktif: ${lic.start_date} s/d ${lic.end_date}`,
      '',
      'Semoga bermanfaat ya kak 😊',
      'Jangan lupa follow Instagram @appin.id (https://www.instagram.com/appin.id) untuk info update modul terbaru & promo khusus!',
    ].join('\n');

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('fallback');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(lic.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === lic.id ? null : prev));
    }, 2200);
  };

  return (
    <div
      style={backdropStyle}
      onFocusCapture={handleFocusCapture}
      className="fixed inset-x-0 top-0 h-dvh z-50 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain modal-scroll"
    >
      <div className="my-auto w-full max-w-3xl bg-white rounded-3xl border-4 border-indigo-400 border-b-8 p-5 sm:p-6 shadow-2xl animate-pop-in relative">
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playPop();
                fetchData(true);
              }}
              className="rounded-full bg-sky-50 border border-sky-300 px-3 py-1 text-xs font-bold text-sky-700 flex items-center gap-1 hover:bg-sky-100 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh DB
            </button>
            <button
              type="button"
              onClick={() => {
                hasFetchedRef.current = false;
                onLogout();
              }}
              className="rounded-full bg-rose-50 border border-rose-300 px-3 py-1 text-xs font-bold text-rose-600 flex items-center gap-1 hover:bg-rose-100 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Summary Metrics Cards (Click to Quick-Filter) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
          <button
            type="button"
            onClick={() => {
              setActiveTab('licenses');
              setTypeFilter('this_month');
              setStatusFilter('all');
            }}
            className={`text-left rounded-2xl border-2 p-3 transition-all cursor-pointer ${
              activeTab === 'licenses' && typeFilter === 'this_month'
                ? 'bg-emerald-100 border-emerald-500 ring-2 ring-emerald-200'
                : 'bg-emerald-50/70 border-emerald-200 hover:bg-emerald-100/70'
            }`}
          >
            <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
              <ShoppingBag className="w-3.5 h-3.5" />
              Beli Bulan Ini
            </div>
            <div className="text-2xl font-extrabold text-emerald-900 leading-tight mt-0.5">
              {stats.boughtThisMonth}
            </div>
            <div className="text-[10px] font-semibold text-emerald-700 capitalize">{monthLabel}</div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('licenses');
              setTypeFilter('personal');
              setStatusFilter('active');
            }}
            className={`text-left rounded-2xl border-2 p-3 transition-all cursor-pointer ${
              activeTab === 'licenses' && typeFilter === 'personal' && statusFilter === 'active'
                ? 'bg-sky-100 border-sky-500 ring-2 ring-sky-200'
                : 'bg-sky-50/70 border-sky-200 hover:bg-sky-100/70'
            }`}
          >
            <div className="text-[11px] font-bold text-sky-700">👤 Personal Aktif</div>
            <div className="text-2xl font-extrabold text-sky-900 leading-tight mt-0.5">
              {stats.personalActive}
            </div>
            <div className="text-[10px] font-semibold text-sky-600">Lisensi Berbayar</div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('licenses');
              setTypeFilter('all');
              setStatusFilter('expiring');
              setSortBy('expiring_soon');
            }}
            className={`text-left rounded-2xl border-2 p-3 transition-all cursor-pointer ${
              activeTab === 'licenses' && statusFilter === 'expiring'
                ? 'bg-orange-100 border-orange-500 ring-2 ring-orange-200'
                : 'bg-orange-50/70 border-orange-200 hover:bg-orange-100/70'
            }`}
          >
            <div className="flex items-center gap-1 text-[11px] font-bold text-orange-700">
              <Clock className="w-3.5 h-3.5" />
              Mau Habis (≤7 Hr)
            </div>
            <div className="text-2xl font-extrabold text-orange-900 leading-tight mt-0.5">
              {stats.expiringSoon}
            </div>
            <div className="text-[10px] font-semibold text-orange-600">Perlu Follow-Up</div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('leads')}
            className={`text-left rounded-2xl border-2 p-3 transition-all cursor-pointer ${
              activeTab === 'leads'
                ? 'bg-amber-100 border-amber-500 ring-2 ring-amber-200'
                : 'bg-amber-50/70 border-amber-200 hover:bg-amber-100/70'
            }`}
          >
            <div className="text-[11px] font-bold text-amber-800">🎁 Promo Belum Beli</div>
            <div className="text-2xl font-extrabold text-amber-950 leading-tight mt-0.5">
              {stats.leadsTotal}
            </div>
            <div className="text-[10px] font-semibold text-amber-700">{stats.promoTotal} Kode Promo</div>
          </button>
        </div>

        {/* Admin Tabs */}
        <div className="flex flex-wrap gap-2 mb-4">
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
            <p className="text-xs font-semibold text-slate-600 mb-3">
              Daftar nomor HP unik yang pernah memakai kode promo dan belum membeli lisensi personal:
            </p>

            <div className="flex flex-col sm:flex-row gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari nomor HP atau kode promo..."
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  className="w-full rounded-xl border-2 border-amber-200 bg-white pl-8 pr-3 py-1.5 text-xs font-semibold"
                />
              </div>
              <select
                value={leadSort}
                onChange={(e) => setLeadSort(e.target.value)}
                className="rounded-xl border-2 border-amber-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <option value="newest">Urutkan: Terbaru Klaim</option>
                <option value="most_claims">Urutkan: Paling Sering Klaim</option>
                <option value="phone_asc">Urutkan: Nomor HP (A-Z)</option>
              </select>
            </div>

            {loading ? (
              <div className="py-8 text-center text-sm font-bold text-slate-500">Memuat data...</div>
            ) : filteredLeads.length === 0 ? (
              <div className="py-8 text-center text-sm font-semibold text-slate-400">
                Belum ada user promo yang sesuai filter.
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  {pagedLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-2xl border-2 border-amber-200 bg-amber-50/70 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-800 text-sm">{lead.phone}</span>
                        <span className="bg-white border border-amber-300 px-2 py-0.5 rounded font-mono font-bold text-amber-800">
                          {lead.license_key}
                        </span>
                        {Number(lead.claim_count) > 1 && (
                          <span className="bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full font-bold text-[10px]">
                            {lead.claim_count}x coba
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500">{lead.claimed_at}</span>
                        <button
                          type="button"
                          onClick={() => {
                            playPop();
                            setIsPromo(false);
                            setPhone(lead.phone);
                            setEndDate(addDaysIso(365));
                            setActiveTab('licenses');
                          }}
                          className="rounded-full bg-emerald-500 text-white px-3 py-1 font-bold hover:bg-emerald-600 cursor-pointer"
                        >
                          + Jadikan Beli
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {totalLeadPages > 1 && (
                  <div className="mt-3 flex items-center justify-between text-xs font-bold text-slate-600">
                    <button
                      type="button"
                      disabled={safeLeadPage <= 1}
                      onClick={() => setLeadPage((p) => Math.max(1, p - 1))}
                      className="rounded-full bg-slate-100 border border-slate-300 px-3 py-1 inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Sebelumnya
                    </button>
                    <span>
                      Hal {safeLeadPage} / {totalLeadPages} ({filteredLeads.length} user)
                    </span>
                    <button
                      type="button"
                      disabled={safeLeadPage >= totalLeadPages}
                      onClick={() => setLeadPage((p) => Math.min(totalLeadPages, p + 1))}
                      className="rounded-full bg-slate-100 border border-slate-300 px-3 py-1 inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                    >
                      Berikutnya
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </>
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

              {isPromo ? (
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-xs font-bold text-amber-900">Durasi Promo Cepat:</span>
                  {[
                    { label: '3 Hari', days: 3 },
                    { label: '10 Hari', days: 10 },
                    { label: '25 Hari', days: 25 },
                  ].map((opt) => (
                    <button
                      key={opt.days}
                      type="button"
                      onClick={() => {
                        playPop();
                        setEndDate(addDaysFrom(startDate || todayStr, opt.days));
                      }}
                      className={`rounded-full border px-3 py-0.5 text-xs font-bold cursor-pointer ${
                        endDate === addDaysFrom(startDate || todayStr, opt.days)
                          ? 'bg-amber-500 border-amber-700 text-white'
                          : 'bg-amber-200 border-amber-400 text-amber-950 hover:bg-amber-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-xs font-bold text-sky-900">Durasi Cepat:</span>
                  {[
                    { label: '3 Hari', days: 3 },
                    { label: '30 Hari', days: 30 },
                    { label: '1 Tahun', days: 365 },
                  ].map((opt) => (
                    <button
                      key={opt.days}
                      type="button"
                      onClick={() => {
                        playPop();
                        setEndDate(addDaysFrom(startDate || todayStr, opt.days));
                      }}
                      className={`rounded-full border px-3 py-0.5 text-xs font-bold cursor-pointer ${
                        endDate === addDaysFrom(startDate || todayStr, opt.days)
                          ? 'bg-sky-600 border-sky-700 text-white'
                          : 'bg-sky-100 border-sky-300 text-sky-900 hover:bg-sky-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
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

            {/* Filter, Search & Sort Bar */}
            <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-3 mb-3 space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari No. HP, email, atau license key..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border-2 border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs font-semibold"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Urutkan lisensi"
                  className="rounded-xl border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <option value="newest">Sort: Terbaru</option>
                  <option value="expiring_soon">Sort: Paling Cepat Habis</option>
                  <option value="expiring_late">Sort: Paling Lama Habis</option>
                  <option value="phone_asc">Sort: HP / Kode (A-Z)</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'Semua Tipe' },
                  { id: 'personal', label: '👤 Beli / Personal' },
                  { id: 'promo', label: '🎁 Pakai Promo' },
                  { id: 'this_month', label: '🛒 Beli Bulan Ini' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTypeFilter(opt.id)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold border cursor-pointer ${
                      typeFilter === opt.id
                        ? 'bg-indigo-600 border-indigo-700 text-white'
                        : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                <span className="text-slate-300 mx-0.5">|</span>
                {[
                  { id: 'all', label: 'Semua Status' },
                  { id: 'active', label: '✅ Aktif' },
                  { id: 'expiring', label: '⏳ Mau Habis (≤7 Hr)' },
                  { id: 'expired', label: '⚠️ Expired' },
                  { id: 'unused', label: '📱 Belum Dipakai' },
                  { id: 'inactive', label: '⛔ Nonaktif' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold border cursor-pointer ${
                      statusFilter === opt.id
                        ? 'bg-sky-600 border-sky-700 text-white'
                        : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* License List Header */}
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-slate-700">
                Daftar Lisensi ({filteredLicenses.length} dari {licenses.length})
              </h3>
              {(typeFilter !== 'all' || statusFilter !== 'all' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setTypeFilter('all');
                    setStatusFilter('all');
                    setSearchQuery('');
                  }}
                  className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  Reset Filter
                </button>
              )}
            </div>

            {loading ? (
              <div className="py-8 text-center text-sm font-bold text-slate-500">Memuat data...</div>
            ) : filteredLicenses.length === 0 ? (
              <div className="py-8 text-center text-sm font-semibold text-slate-400">
                Tidak ada lisensi yang sesuai filter.
              </div>
            ) : (
              <>
                <div className="space-y-2.5">
                  {pagedLicenses.map((lic) => {
                    const daysLeft = getDaysRemaining(lic.end_date, todayStr);
                    const status = getLicenseStatus(lic, todayStr);

                    return (
                      <div
                        key={lic.id}
                        className={`rounded-2xl border-2 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          lic.is_promo === 1
                            ? 'border-amber-300 bg-amber-50/50'
                            : status === 'expiring'
                            ? 'border-orange-300 bg-orange-50/60'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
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

                            {status === 'inactive' && (
                              <span className="bg-rose-100 border border-rose-300 text-rose-700 text-[11px] font-bold px-2 py-0.5 rounded-full">
                                ⛔ Nonaktif
                              </span>
                            )}
                            {status === 'expired' && (
                              <span className="bg-rose-100 border border-rose-300 text-rose-700 text-[11px] font-bold px-2 py-0.5 rounded-full">
                                ❌ Expired ({Math.abs(daysLeft)} hr lalu)
                              </span>
                            )}
                            {status === 'expiring' && (
                              <span className="bg-orange-200 border border-orange-400 text-orange-950 text-[11px] font-bold px-2 py-0.5 rounded-full">
                                ⏳ {daysLeft === 0 ? 'Habis hari ini!' : `Sisa ${daysLeft} hari`}
                              </span>
                            )}
                            {status === 'active' && daysLeft !== null && (
                              <span className="bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                                ✅ Sisa {daysLeft} hr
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
                            onClick={() => handleCopyTutorial(lic)}
                            title="Salin cara aktivasi & key untuk dikirim ke pembeli"
                            className={`rounded-full border px-2.5 py-1 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                              copiedId === lic.id
                                ? 'bg-emerald-500 border-emerald-600 text-white'
                                : 'bg-sky-50 border-sky-300 text-sky-700 hover:bg-sky-100'
                            }`}
                          >
                            {copiedId === lic.id ? (
                              <>
                                <Check className="w-3 h-3" />
                                Tersalin!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy
                              </>
                            )}
                          </button>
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
                    );
                  })}
                </div>

                {totalLicPages > 1 && (
                  <div className="mt-4 flex items-center justify-between text-xs font-bold text-slate-600">
                    <button
                      type="button"
                      disabled={safeLicPage <= 1}
                      onClick={() => setLicPage((p) => Math.max(1, p - 1))}
                      className="rounded-full bg-slate-100 border border-slate-300 px-3 py-1.5 inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer hover:bg-slate-200"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Sebelumnya
                    </button>
                    <span>
                      Hal {safeLicPage} / {totalLicPages} ({filteredLicenses.length} data)
                    </span>
                    <button
                      type="button"
                      disabled={safeLicPage >= totalLicPages}
                      onClick={() => setLicPage((p) => Math.min(totalLicPages, p + 1))}
                      className="rounded-full bg-slate-100 border border-slate-300 px-3 py-1.5 inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer hover:bg-slate-200"
                    >
                      Berikutnya
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
