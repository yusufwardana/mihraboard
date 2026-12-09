/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Full-featured Local Admin Workspace (persisted in localStorage and synced
 * live to the TV board) used when Supabase env vars are not configured.
 */

import { useEffect, useState } from 'react';
import { RefreshCw, RotateCcw, Settings } from 'lucide-react';
import { DEFAULT_BOARD_CONFIG } from '../data/defaultBoardData';
import {
  computeMurotalStartTime,
  formatHijriDate,
  getJakartaParts,
} from '../utils/prayerTime';
import { manualSyncClockNow } from '../utils/timeSync';
import { playAdzanReminderChime } from '../utils/adzanAudio';
import {
  formatRupiahAmount,
  loadLocalAnnouncements,
  loadLocalBoardConfig,
  LocalAnnouncementItem,
  parseRupiahAmount,
  pickActiveAnnouncementText,
  rebuildTransparencyWithTotal,
  resetLocalBoardConfig,
  saveLocalAnnouncements,
  saveLocalBoardConfig,
} from '../lib/localBoardStorage';
import {
  BoardConfig,
  BoardMode,
  DisplayModePreference,
  MurotalStatus,
  PrayerKey,
  PrayerScheduleItem,
  TransparencyEntry,
} from '../types/board';

type TabKey = 'jadwal' | 'pengumuman' | 'kas' | 'pengaturan';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'jadwal', label: 'Jadwal Sholat' },
  { key: 'pengumuman', label: 'Pengumuman' },
  { key: 'kas', label: 'Kas Masjid' },
  { key: 'pengaturan', label: 'Pengaturan Board' },
];

const BOARD_MODES: BoardMode[] = ['NORMAL', 'ADZAN', 'IQAMAH', 'SHOLAT'];
const MUROTAL_STATUSES: MurotalStatus[] = ['SIAGA', 'MEMUTAR', 'NONAKTIF'];
const DISPLAY_MODE_OPTIONS: { value: DisplayModePreference; label: string }[] = [
  { value: 'auto', label: 'Otomatis (Sesuai Layar)' },
  { value: 'tv', label: 'TV 16:9 (Safe Area 5%)' },
  { value: 'desktop', label: 'Desktop / Laptop' },
  { value: 'tablet', label: 'Tablet' },
  { value: 'mobile', label: 'Mobile' },
];

const inputCls =
  'w-full min-h-[2.65rem] rounded-lg bg-[#0C241B] border border-white/15 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F4C960]';
const labelCls = 'block text-xs font-medium text-slate-300 mb-1';
const goldBtnCls =
  'min-h-[2.65rem] px-4 py-2 rounded-lg bg-[#F4C960] hover:bg-[#fae08e] text-sm font-bold text-[#071812] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
const ghostBtnCls =
  'min-h-[2.65rem] px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm text-slate-200 border border-white/10 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center';
const dangerBtnCls =
  'min-h-[2.5rem] px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-xs font-medium text-red-300 border border-red-500/30 transition-colors cursor-pointer';
const cardCls =
  'rounded-xl bg-[#0B1E17] border border-[#D9AC4A]/25 p-4 sm:p-5 lg:p-6';

function LocalNotice({
  kind,
  text,
}: {
  kind: 'ok' | 'info' | 'err';
  text: string;
}) {
  const style =
    kind === 'ok'
      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
      : kind === 'info'
        ? 'bg-[#D9AC4A]/10 text-[#F8DF8C] border-[#D9AC4A]/35'
        : 'bg-red-500/10 text-red-300 border-red-500/30';
  return <p className={`text-sm rounded-lg px-3 py-2 border ${style}`}>{text}</p>;
}

function toDatetimeLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocalInput(value: string): string | null {
  if (!value.trim()) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function LocalAdminWorkspace() {
  const [tab, setTab] = useState<TabKey>('jadwal');
  const [config, setConfig] = useState<BoardConfig>(() => loadLocalBoardConfig());

  const persistConfig = (next: BoardConfig) => {
    const saved = saveLocalBoardConfig(next);
    setConfig(saved);
  };

  const handleResetAll = () => {
    const reset = resetLocalBoardConfig();
    setConfig(reset);
  };

  return (
    <div className="h-dvh w-full bg-[#06110D] text-slate-100 overflow-y-auto overflow-x-hidden">
      <header className="sticky top-0 z-10 bg-[#06110D]/95 border-b border-[#D9AC4A]/25">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-[4.8vw] py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Settings className="w-5 h-5 text-[#F4C960] shrink-0" />
            <div className="min-w-0">
              <h1 className="text-base font-bold text-[#F4C960] truncate">
                Admin Board — {config.mosqueName}
              </h1>
              <p className="text-xs text-slate-400 truncate flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                Mode Lokal (tersimpan di perangkat ini)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a href="#" className={ghostBtnCls}>
              ← Lihat Board
            </a>
          </div>
        </div>
        <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-[4.8vw] pb-2.5 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`min-h-[2.4rem] px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === t.key
                  ? 'bg-[#F4C960] text-[#071812] font-bold'
                  : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-[4.8vw] py-5 pb-12 space-y-4">
        <LocalNotice
          kind="info"
          text="Mode Lokal aktif: semua perubahan langsung tersimpan di perangkat ini dan tampil di Board TV. Untuk sinkronisasi multi-TV cloud, atur VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY pada environment aplikasi."
        />

        {tab === 'jadwal' && (
          <LocalScheduleSection config={config} onSaveConfig={persistConfig} />
        )}
        {tab === 'pengumuman' && (
          <LocalAnnouncementsSection config={config} onSaveConfig={persistConfig} />
        )}
        {tab === 'kas' && (
          <LocalCashSection config={config} onSaveConfig={persistConfig} />
        )}
        {tab === 'pengaturan' && (
          <LocalSettingsSection
            config={config}
            onSaveConfig={persistConfig}
            onResetAll={handleResetAll}
          />
        )}
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Jadwal Sholat                                                    */
/* ------------------------------------------------------------------ */

function LocalScheduleSection({
  config,
  onSaveConfig,
}: {
  config: BoardConfig;
  onSaveConfig: (next: BoardConfig) => void;
}) {
  const [items, setItems] = useState<PrayerScheduleItem[]>(config.prayers);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );

  useEffect(() => {
    setItems(config.prayers);
  }, [config.prayers]);

  const updateItem = (key: PrayerKey, patch: Partial<PrayerScheduleItem>) => {
    setItems((prev) =>
      prev.map((p) => (p.key === key ? { ...p, ...patch } : p))
    );
  };

  const handleSave = () => {
    const nextMurotalStart = computeMurotalStartTime(
      items,
      config.murotalTargetPrayer,
      config.murotalLeadMinutes,
      config.murotalStartTime
    );
    onSaveConfig({
      ...config,
      prayers: items,
      murotalStartTime: nextMurotalStart,
    });
    setNotice({
      kind: 'ok',
      text: 'Jadwal sholat, iqamah, dan waktu mulai murotal tersimpan dan langsung tampil di board.',
    });
  };

  const handleResetPrayers = () => {
    setItems(DEFAULT_BOARD_CONFIG.prayers);
    onSaveConfig({ ...config, prayers: DEFAULT_BOARD_CONFIG.prayers });
    setNotice({
      kind: 'ok',
      text: 'Jadwal sholat dikembalikan ke pengaturan default.',
    });
  };

  return (
    <section className={cardCls}>
      <h2 className="text-base font-bold text-[#F4C960]">Jadwal Sholat & Iqamah</h2>
      <p className="text-xs text-slate-400 mt-0.5">
        Ubah nama waktu, jam sholat, dan jeda iqamah (dalam menit) untuk board ini.
      </p>

      <div className="mt-4 grid grid-cols-1 xl:grid-cols-2 gap-3">
        {items.map((p) => (
          <div
            key={p.key}
            className="grid grid-cols-1 sm:grid-cols-[1fr_140px_130px] items-center gap-3 rounded-lg bg-[#0C241B] border border-white/10 px-3 py-2.5"
          >
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Label ({p.key})
              </label>
              <input
                type="text"
                value={p.label}
                onChange={(e) => updateItem(p.key, { label: e.target.value })}
                className="w-full rounded-lg bg-[#071812] border border-white/15 px-2.5 py-1.5 text-sm text-white focus:outline-none focus:border-[#F4C960]"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Jam ({config.timezoneLabel})
              </label>
              <input
                type="time"
                value={p.time}
                onChange={(e) => updateItem(p.key, { time: e.target.value })}
                className="w-full rounded-lg bg-[#071812] border border-white/15 px-2.5 py-1.5 text-sm text-white tabular-nums focus:outline-none focus:border-[#F4C960]"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Iqamah (menit)
              </label>
              <input
                type="number"
                min={0}
                max={60}
                value={p.iqamahMinutes ?? ''}
                disabled={p.key === 'terbit'}
                placeholder="—"
                onChange={(e) =>
                  updateItem(p.key, {
                    iqamahMinutes:
                      e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                  })
                }
                className="w-full rounded-lg bg-[#071812] border border-white/15 px-2.5 py-1.5 text-sm text-white tabular-nums focus:outline-none focus:border-[#F4C960] disabled:opacity-40"
              />
            </div>
          </div>
        ))}
      </div>

      {notice && (
        <div className="mt-4">
          <LocalNotice kind={notice.kind} text={notice.text} />
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleSave} className={goldBtnCls}>
          Simpan Jadwal
        </button>
        <button type="button" onClick={handleResetPrayers} className={ghostBtnCls}>
          <span className="inline-flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" /> Reset Jadwal Default
          </span>
        </button>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Pengumuman & Ticker                                              */
/* ------------------------------------------------------------------ */

const EMPTY_LOCAL_ANNOUNCEMENT: Omit<LocalAnnouncementItem, 'id'> = {
  title: '',
  body: '',
  isActive: true,
  startsAt: null,
  endsAt: null,
  sortOrder: 0,
};

function LocalAnnouncementsSection({
  config,
  onSaveConfig,
}: {
  config: BoardConfig;
  onSaveConfig: (next: BoardConfig) => void;
}) {
  const [infoText, setInfoText] = useState(config.infoAnnouncementText);
  const [tickerText, setTickerText] = useState(config.tickerText);
  const [rows, setRows] = useState<LocalAnnouncementItem[]>(() =>
    loadLocalAnnouncements()
  );
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<Omit<LocalAnnouncementItem, 'id'>>(
    EMPTY_LOCAL_ANNOUNCEMENT
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );

  useEffect(() => {
    setInfoText(config.infoAnnouncementText);
    setTickerText(config.tickerText);
  }, [config.infoAnnouncementText, config.tickerText]);

  const handleSaveDirectTexts = () => {
    onSaveConfig({
      ...config,
      infoAnnouncementText:
        infoText.trim() || DEFAULT_BOARD_CONFIG.infoAnnouncementText,
      tickerText: tickerText.trim() || DEFAULT_BOARD_CONFIG.tickerText,
    });
    setNotice({
      kind: 'ok',
      text: 'Pesan Info Masjid dan teks ticker bawah tersimpan.',
    });
  };

  const syncListToBoard = (nextRows: LocalAnnouncementItem[]) => {
    saveLocalAnnouncements(nextRows);
    setRows(nextRows);
    const activeText = pickActiveAnnouncementText(nextRows);
    if (activeText) {
      setInfoText(activeText);
      onSaveConfig({
        ...config,
        infoAnnouncementText: activeText,
        tickerText,
      });
    } else if (nextRows.length === 0 || nextRows.every((r) => !r.isActive)) {
      const fallback = DEFAULT_BOARD_CONFIG.infoAnnouncementText;
      setInfoText(fallback);
      onSaveConfig({
        ...config,
        infoAnnouncementText: fallback,
        tickerText,
      });
    }
  };

  const startNew = () => {
    setForm({ ...EMPTY_LOCAL_ANNOUNCEMENT, sortOrder: rows.length });
    setEditingId('new');
    setNotice(null);
  };

  const startEdit = (row: LocalAnnouncementItem) => {
    setForm({
      title: row.title,
      body: row.body,
      isActive: row.isActive,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      sortOrder: row.sortOrder,
    });
    setEditingId(row.id);
    setNotice(null);
  };

  const handleSaveItem = () => {
    if (!form.title.trim() && !form.body.trim()) {
      setNotice({ kind: 'err', text: 'Judul atau isi pengumuman harus diisi.' });
      return;
    }
    const cleanItem: Omit<LocalAnnouncementItem, 'id'> = {
      title: form.title.trim(),
      body: form.body.trim(),
      isActive: form.isActive,
      startsAt: form.startsAt,
      endsAt: form.endsAt,
      sortOrder: form.sortOrder,
    };

    let nextRows: LocalAnnouncementItem[];
    if (editingId === 'new') {
      nextRows = [
        ...rows,
        { id: `ann-${Date.now()}`, ...cleanItem },
      ];
      setNotice({ kind: 'ok', text: 'Pengumuman ditambahkan ke daftar.' });
    } else {
      nextRows = rows.map((r) =>
        r.id === editingId ? { ...r, ...cleanItem } : r
      );
      setNotice({ kind: 'ok', text: 'Pengumuman diperbarui.' });
    }
    nextRows.sort((a, b) => a.sortOrder - b.sortOrder);
    syncListToBoard(nextRows);
    setEditingId(null);
  };

  const handleDeleteItem = (id: string) => {
    const nextRows = rows.filter((r) => r.id !== id);
    syncListToBoard(nextRows);
    setConfirmDeleteId(null);
    setNotice({ kind: 'ok', text: 'Pengumuman dihapus.' });
  };

  const handleToggleActive = (id: string) => {
    const nextRows = rows.map((r) =>
      r.id === id ? { ...r, isActive: !r.isActive } : r
    );
    syncListToBoard(nextRows);
    setNotice({ kind: 'ok', text: 'Status tayang pengumuman diperbarui.' });
  };

  return (
    <div className="space-y-4">
      <section className={cardCls}>
        <h2 className="text-base font-bold text-[#F4C960]">
          Teks Tayang Utama & Ticker Bawah
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Edit langsung pesan di kartu Info Masjid dan running text di bagian bawah TV.
        </p>

        <div className="mt-4 space-y-3">
          <div>
            <label className={labelCls}>Pesan Panel Info Masjid</label>
            <textarea
              rows={2}
              value={infoText}
              onChange={(e) => setInfoText(e.target.value)}
              className={inputCls}
              placeholder="Belum ada pengumuman tayang."
            />
          </div>
          <div>
            <label className={labelCls}>Teks Ticker Berjalan Bawah</label>
            <textarea
              rows={2}
              value={tickerText}
              onChange={(e) => setTickerText(e.target.value)}
              className={inputCls}
              placeholder="Mihrab Connect Board — ..."
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveDirectTexts}
          className={`${goldBtnCls} mt-4`}
        >
          Simpan Teks Tayang
        </button>
      </section>

      <section className={cardCls}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#F4C960]">
              Daftar Pengumuman Terjadwal
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Pengumuman aktif dengan urutan terkecil otomatis tayang di panel Info Masjid.
            </p>
          </div>
          <button type="button" onClick={startNew} className={goldBtnCls}>
            + Tambah
          </button>
        </div>

        {rows.length === 0 ? (
          <p className="text-sm text-slate-400 mt-4">
            Belum ada daftar pengumuman tersimpan. Klik + Tambah untuk membuat jadwal
            pengumuman.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {rows.map((row) => (
              <li
                key={row.id}
                className="rounded-lg bg-[#0C241B] border border-white/10 px-3 py-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {row.title || '(tanpa judul)'}
                      <span
                        className={`ml-2 text-xs ${
                          row.isActive ? 'text-emerald-300' : 'text-slate-400'
                        }`}
                      >
                        {row.isActive ? '(aktif)' : '(nonaktif)'}
                      </span>
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5">{row.body}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Urutan {row.sortOrder}
                      {row.startsAt
                        ? ` · mulai ${toDatetimeLocalInput(row.startsAt).replace('T', ' ')}`
                        : ''}
                      {row.endsAt
                        ? ` · sampai ${toDatetimeLocalInput(row.endsAt).replace('T', ' ')}`
                        : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(row.id)}
                      className={ghostBtnCls}
                    >
                      {row.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(row)}
                      className={ghostBtnCls}
                    >
                      Ubah
                    </button>
                    {confirmDeleteId === row.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(row.id)}
                          className={dangerBtnCls}
                        >
                          Yakin Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className={ghostBtnCls}
                        >
                          Batal
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(row.id)}
                        className={dangerBtnCls}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {editingId !== null && (
          <div className="mt-4 rounded-lg bg-[#071812] border border-[#D9AC4A]/40 p-4 space-y-3">
            <h3 className="text-sm font-bold text-[#F4C960]">
              {editingId === 'new' ? 'Pengumuman Baru' : 'Ubah Pengumuman'}
            </h3>
            <div>
              <label className={labelCls}>Judul</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputCls}
                placeholder="cth. Kajian Rutin Malam Jumat"
              />
            </div>
            <div>
              <label className={labelCls}>Isi</label>
              <textarea
                rows={3}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                className={inputCls}
                placeholder="Isi pengumuman untuk jamaah"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Mulai (opsional)</label>
                <input
                  type="datetime-local"
                  value={toDatetimeLocalInput(form.startsAt)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      startsAt: fromDatetimeLocalInput(e.target.value),
                    })
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Sampai (opsional)</label>
                <input
                  type="datetime-local"
                  value={toDatetimeLocalInput(form.endsAt)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      endsAt: fromDatetimeLocalInput(e.target.value),
                    })
                  }
                  className={inputCls}
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Urutan</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
                  }
                  className={inputCls}
                />
              </div>
              <label className="flex items-end gap-2 pb-2 text-sm text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[#F4C960]"
                />
                Aktif (tayang di board)
              </label>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={handleSaveItem} className={goldBtnCls}>
                Simpan
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className={ghostBtnCls}
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {notice && (
          <div className="mt-4">
            <LocalNotice kind={notice.kind} text={notice.text} />
          </div>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Kas Masjid / Transparansi                                        */
/* ------------------------------------------------------------------ */

function LocalCashSection({
  config,
  onSaveConfig,
}: {
  config: BoardConfig;
  onSaveConfig: (next: BoardConfig) => void;
}) {
  const lineEntries = config.transparencyEntries.filter(
    (e) => e.id !== 'saldo-akhir'
  );
  const totalRow = config.transparencyEntries.find((e) => e.id === 'saldo-akhir');
  const totalBalance = lineEntries.reduce(
    (sum, item) => sum + parseRupiahAmount(item.amount),
    0
  );

  const [updatedAt, setUpdatedAt] = useState(config.transparencyUpdatedAt);
  const [totalNote, setTotalNote] = useState(
    totalRow?.note ?? 'Siap disalurkan untuk kemakmuran masjid'
  );

  // Add/Edit form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [direction, setDirection] = useState<'in' | 'out' | 'base'>('in');
  const [note, setNote] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );

  useEffect(() => {
    setUpdatedAt(config.transparencyUpdatedAt);
  }, [config.transparencyUpdatedAt]);

  const commitEntries = (
    nextLineEntries: TransparencyEntry[],
    nextUpdatedAt = updatedAt,
    nextTotalNote = totalNote
  ) => {
    const rebuilt = rebuildTransparencyWithTotal(nextLineEntries, nextTotalNote);
    onSaveConfig({
      ...config,
      transparencyUpdatedAt: nextUpdatedAt.trim() || config.transparencyUpdatedAt,
      transparencyEntries: rebuilt,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setLabel('');
    setAmount('');
    setDirection('in');
    setNote('');
  };

  const handleStartEdit = (entry: TransparencyEntry) => {
    const parsed = parseRupiahAmount(entry.amount);
    const trimmed = entry.amount.trim();
    setEditingId(entry.id);
    setLabel(entry.label);
    setAmount(String(Math.abs(parsed)));
    setDirection(
      trimmed.startsWith('-')
        ? 'out'
        : trimmed.startsWith('+')
          ? 'in'
          : 'base'
    );
    setNote(entry.note);
    setNotice(null);
  };

  const handleSubmitEntry = () => {
    const num = Number(amount);
    if (!label.trim()) {
      setNotice({ kind: 'err', text: 'Label kas harus diisi.' });
      return;
    }
    if (Number.isNaN(num) || num < 0) {
      setNotice({ kind: 'err', text: 'Jumlah harus berupa angka valid.' });
      return;
    }

    const signedNum = direction === 'out' ? -Math.abs(num) : Math.abs(num);
    const formatted = formatRupiahAmount(signedNum, direction !== 'base');

    if (editingId) {
      const next = lineEntries.map((e) =>
        e.id === editingId
          ? { ...e, label: label.trim(), amount: formatted, note: note.trim() }
          : e
      );
      commitEntries(next);
      setNotice({ kind: 'ok', text: 'Entri kas diperbarui.' });
      resetForm();
      return;
    }

    const next: TransparencyEntry[] = [
      ...lineEntries,
      {
        id: `kas-${Date.now()}`,
        label: label.trim(),
        amount: formatted,
        note: note.trim(),
      },
    ];
    commitEntries(next);
    setNotice({ kind: 'ok', text: 'Entri kas ditambahkan dan total saldo diperbarui.' });
    resetForm();
  };

  const handleDeleteEntry = (id: string) => {
    const next = lineEntries.filter((e) => e.id !== id);
    commitEntries(next);
    setConfirmDeleteId(null);
    setNotice({ kind: 'ok', text: 'Entri kas dihapus.' });
  };

  const handleSaveMeta = () => {
    commitEntries(lineEntries, updatedAt, totalNote);
    setNotice({ kind: 'ok', text: 'Keterangan transparansi kas tersimpan.' });
  };

  const handleResetCash = () => {
    onSaveConfig({
      ...config,
      transparencyUpdatedAt: DEFAULT_BOARD_CONFIG.transparencyUpdatedAt,
      transparencyEntries: DEFAULT_BOARD_CONFIG.transparencyEntries,
    });
    setUpdatedAt(DEFAULT_BOARD_CONFIG.transparencyUpdatedAt);
    setTotalNote('Siap disalurkan untuk kemakmuran masjid');
    resetForm();
    setNotice({ kind: 'ok', text: 'Data kas dikembalikan ke default.' });
  };

  return (
    <section className={cardCls}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#F4C960]">
            Transparansi Infaq & Kas Masjid
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            Total Saldo Saat Ini:{' '}
            <span className="font-bold text-[#F4C960] tabular-nums">
              {formatRupiahAmount(totalBalance, false)}
            </span>
          </p>
        </div>
        <button type="button" onClick={handleResetCash} className={ghostBtnCls}>
          <span className="inline-flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" /> Reset Kas Default
          </span>
        </button>
      </div>

      {/* Period & summary note */}
      <div className="mt-4 grid sm:grid-cols-2 gap-3 rounded-lg bg-[#0C241B] border border-white/10 p-3.5">
        <div>
          <label className={labelCls}>Tanggal / Periode Laporan</label>
          <input
            value={updatedAt}
            onChange={(e) => setUpdatedAt(e.target.value)}
            className={inputCls}
            placeholder="cth. Per Jumat, 4 Desember 2026"
          />
        </div>
        <div>
          <label className={labelCls}>Catatan Total Saldo</label>
          <div className="flex gap-2">
            <input
              value={totalNote}
              onChange={(e) => setTotalNote(e.target.value)}
              className={inputCls}
              placeholder="Siap disalurkan untuk kemakmuran masjid"
            />
            <button
              type="button"
              onClick={handleSaveMeta}
              className={`${ghostBtnCls} shrink-0`}
            >
              Simpan
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Entry Form */}
      <div className="mt-4 rounded-lg bg-[#071812] border border-[#D9AC4A]/40 p-4 space-y-3">
        <h3 className="text-sm font-bold text-[#F4C960]">
          {editingId ? 'Ubah Entri Kas' : 'Tambah Entri Kas'}
        </h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Label</label>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className={inputCls}
              placeholder="cth. Infaq Kotak Jumat & Jamaah"
            />
          </div>
          <div>
            <label className={labelCls}>Jenis</label>
            <select
              value={direction}
              onChange={(e) =>
                setDirection(e.target.value as 'in' | 'out' | 'base')
              }
              className={inputCls}
            >
              <option value="in">Pemasukan (+)</option>
              <option value="out">Pengeluaran (−)</option>
              <option value="base">Saldo Awal (tanpa tanda +/-)</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Nominal (Rp)</label>
            <input
              type="number"
              min={0}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={inputCls}
              placeholder="100000"
            />
          </div>
          <div>
            <label className={labelCls}>Catatan / Keterangan</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={inputCls}
              placeholder="Keterangan singkat (opsional)"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSubmitEntry}
            className={goldBtnCls}
          >
            {editingId ? 'Simpan Perubahan' : 'Tambah Entri'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className={ghostBtnCls}>
              Batal
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="mt-4">
          <LocalNotice kind={notice.kind} text={notice.text} />
        </div>
      )}

      {lineEntries.length === 0 ? (
        <p className="text-sm text-slate-400 mt-4">Belum ada entri kas.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {lineEntries.map((entry) => {
            const parsed = parseRupiahAmount(entry.amount);
            return (
              <li
                key={entry.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[#0C241B] border border-white/10 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{entry.label}</p>
                  {entry.note && (
                    <p className="text-xs text-slate-400 mt-0.5">{entry.note}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span
                    className={`text-sm font-bold tabular-nums mr-1 ${
                      parsed < 0
                        ? 'text-red-300'
                        : entry.amount.trim().startsWith('+')
                          ? 'text-emerald-300'
                          : 'text-[#F4C960]'
                    }`}
                  >
                    {entry.amount}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStartEdit(entry)}
                    className={ghostBtnCls}
                  >
                    Ubah
                  </button>
                  {confirmDeleteId === entry.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(entry.id)}
                        className={dangerBtnCls}
                      >
                        Yakin Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className={ghostBtnCls}
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(entry.id)}
                      className={dangerBtnCls}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Pengaturan Lengkap Board                                         */
/* ------------------------------------------------------------------ */

function LocalSettingsSection({
  config,
  onSaveConfig,
  onResetAll,
}: {
  config: BoardConfig;
  onSaveConfig: (next: BoardConfig) => void;
  onResetAll: () => void;
}) {
  const [form, setForm] = useState<BoardConfig>(config);
  const [confirmReset, setConfirmReset] = useState(false);
  const [syncingClock, setSyncingClock] = useState(false);
  const [livePreviewTime, setLivePreviewTime] = useState(() =>
    getJakartaParts(
      new Date(Date.now() + (config.clockOffsetSeconds ?? 0) * 1000),
      config.timezoneLabel
    )
  );
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );

  useEffect(() => {
    setForm(config);
  }, [config]);

  useEffect(() => {
    const updatePreview = () => {
      const targetDate = form.useSnapshotTime
        ? new Date(form.snapshotIso)
        : new Date(Date.now() + (form.clockOffsetSeconds ?? 0) * 1000);
      setLivePreviewTime(getJakartaParts(targetDate, form.timezoneLabel));
    };
    updatePreview();
    const timer = window.setInterval(updatePreview, 1000);
    return () => window.clearInterval(timer);
  }, [
    form.clockOffsetSeconds,
    form.snapshotIso,
    form.timezoneLabel,
    form.useSnapshotTime,
  ]);

  const set = <K extends keyof BoardConfig>(key: K, value: BoardConfig[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSyncClock = async () => {
    setSyncingClock(true);
    setNotice(null);
    try {
      const res = await manualSyncClockNow();
      const offsetSec = Math.round(res.offsetMs / 1000);
      const nextForm: BoardConfig = {
        ...form,
        useSnapshotTime: false,
        autoSyncClock: true,
        clockOffsetSeconds: offsetSec,
      };
      setForm(nextForm);
      onSaveConfig(nextForm);
      const sign = offsetSec >= 0 ? `+${offsetSec}` : `${offsetSec}`;
      setNotice({
        kind: 'ok',
        text:
          res.source === 'device'
            ? 'Jam disetel mengikuti jam perangkat lokal.'
            : `Jam berhasil disinkronkan (${sign} detik dari jam perangkat).`,
      });
    } finally {
      setSyncingClock(false);
    }
  };

  const handleSyncHijri = () => {
    const computed = formatHijriDate(
      new Date(Date.now() + (form.clockOffsetSeconds ?? 0) * 1000),
      form.timezoneLabel
    );
    if (computed) {
      set('hijriDateLabel', computed);
      setNotice({
        kind: 'ok',
        text: `Tanggal Hijriyah disinkronkan menjadi "${computed}". Klik Simpan Semua Pengaturan untuk menerapkan.`,
      });
    }
  };

  const handleSave = () => {
    onSaveConfig(form);
    setNotice({
      kind: 'ok',
      text: 'Semua pengaturan board tersimpan dan langsung aktif di layar TV.',
    });
  };

  return (
    <section className={cardCls}>
      <h2 className="text-base font-bold text-[#F4C960]">Pengaturan Lengkap Board</h2>
      <p className="text-xs text-slate-400 mt-0.5">
        Atur identitas masjid, tanggal Hijriyah, sinkronisasi jam, mode tayang, murotal,
        hingga countdown hari besar.
      </p>

      <div className="mt-4 space-y-5">
        {/* Identitas */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C960]">
            Identitas Masjid & Kalender
          </h3>
          <div>
            <label className={labelCls}>Nama Masjid</label>
            <input
              value={form.mosqueName}
              onChange={(e) => set('mosqueName', e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Alamat Masjid</label>
            <input
              value={form.mosqueAddress}
              onChange={(e) => set('mosqueAddress', e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Tanggal Hijriyah</label>
              <div className="flex gap-1.5">
                <input
                  value={form.hijriDateLabel}
                  onChange={(e) => set('hijriDateLabel', e.target.value)}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={handleSyncHijri}
                  className={`${ghostBtnCls} px-2.5 shrink-0`}
                  title="Hitung otomatis tanggal Hijriyah dari tanggal hari ini"
                >
                  Auto
                </button>
              </div>
            </div>
            <div>
              <label className={labelCls}>Sumber / Catatan Hijriyah</label>
              <input
                value={form.hijriSourceNote}
                onChange={(e) => set('hijriSourceNote', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Zona Waktu Board</label>
              <select
                value={form.timezoneLabel}
                onChange={(e) => set('timezoneLabel', e.target.value)}
                className={inputCls}
              >
                <option value="WIB">WIB (UTC+7)</option>
                <option value="WITA">WITA (UTC+8)</option>
                <option value="WIT">WIT (UTC+9)</option>
                <option value="LOKAL">Lokal Perangkat</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mode & Waktu */}
        <div className="space-y-3 pt-4 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C960]">
              Mode Board, Sinkronisasi Jam & Waktu
            </h3>
            <span className="text-xs font-bold tabular-nums text-[#F4C960] bg-[#0C241B] border border-[#D9AC4A]/35 px-2.5 py-1 rounded-md">
              Jam Aktif: {livePreviewTime.hhmm}:{livePreviewTime.ss} {livePreviewTime.timeZoneLabel}
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className={labelCls}>Mode Tampilan Layar</label>
              <select
                value={form.displayMode ?? 'auto'}
                onChange={(e) =>
                  set('displayMode', e.target.value as DisplayModePreference)
                }
                className={inputCls}
              >
                {DISPLAY_MODE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Mode Board</label>
              <select
                value={form.mode}
                onChange={(e) => set('mode', e.target.value as BoardMode)}
                className={inputCls}
              >
                {BOARD_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Status Koneksi</label>
              <select
                value={form.isOnline ? 'online' : 'offline'}
                onChange={(e) => set('isOnline', e.target.value === 'online')}
                className={inputCls}
              >
                <option value="online">ONLINE</option>
                <option value="offline">OFFLINE</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Sumber Jam</label>
              <select
                value={form.useSnapshotTime ? 'snapshot' : 'live'}
                onChange={(e) =>
                  set('useSnapshotTime', e.target.value === 'snapshot')
                }
                className={inputCls}
              >
                <option value="live">Jam Live</option>
                <option value="snapshot">Mode Simulasi</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Koreksi Jam (detik)</label>
              <input
                type="number"
                value={form.clockOffsetSeconds ?? 0}
                onChange={(e) =>
                  set('clockOffsetSeconds', Number(e.target.value) || 0)
                }
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleSyncClock()}
              disabled={syncingClock}
              className={ghostBtnCls}
            >
              <span className="inline-flex items-center gap-1.5 text-[#F4C960]">
                <RefreshCw className={`w-3.5 h-3.5 ${syncingClock ? 'animate-spin' : ''}`} />
                {syncingClock ? 'Menyinkronkan…' : 'Sinkronkan Jam Internet Sekarang'}
              </span>
            </button>
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.autoSyncClock !== false}
                onChange={(e) => set('autoSyncClock', e.target.checked)}
                className="w-4 h-4 accent-[#F4C960]"
              />
              Sinkronisasi otomatis dengan waktu server saat startup
            </label>
          </div>

          {form.useSnapshotTime && (
            <div>
              <label className={labelCls}>Waktu Simulasi (ISO)</label>
              <input
                value={form.snapshotIso}
                onChange={(e) => set('snapshotIso', e.target.value)}
                className={inputCls}
                placeholder="2026-12-05T09:33:03+07:00"
              />
            </div>
          )}

          {/* Audio Adzan Reminder */}
          <div className="space-y-2 pt-3 border-t border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C960]">
              Audio Pengingat Adzan Otomatis
            </h3>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.adzanAudioEnabled !== false}
                  onChange={(e) => set('adzanAudioEnabled', e.target.checked)}
                  className="w-4 h-4 accent-[#F4C960]"
                />
                Bunyikan pengingat adzan saat waktu sholat tiba
              </label>
              <button
                type="button"
                onClick={() => playAdzanReminderChime()}
                className="px-3 py-1.5 rounded-lg bg-[#D9A741]/25 hover:bg-[#D9A741]/40 border border-[#F4C960] text-xs font-bold text-[#F4C960] transition-colors cursor-pointer shrink-0"
              >
                Uji Audio
              </button>
            </div>
          </div>
        </div>

        {/* Murotal */}
        <div className="space-y-3 pt-4 border-t border-white/10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C960]">
            Pengaturan Murotal Otomatis
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Status Murotal</label>
              <select
                value={form.murotalStatus}
                onChange={(e) =>
                  set('murotalStatus', e.target.value as MurotalStatus)
                }
                className={inputCls}
              >
                {MUROTAL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Label Badge Murotal</label>
              <input
                value={form.murotalTitle}
                onChange={(e) => set('murotalTitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Target Sholat Murotal</label>
              <input
                value={form.murotalTargetPrayer}
                onChange={(e) => {
                  const target = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    murotalTargetPrayer: target,
                    murotalStartTime: computeMurotalStartTime(
                      prev.prayers,
                      target,
                      prev.murotalLeadMinutes,
                      prev.murotalStartTime
                    ),
                  }));
                }}
                className={inputCls}
                placeholder="Maghrib"
              />
            </div>
            <div>
              <label className={labelCls}>Jam Mulai Murotal</label>
              <input
                type="time"
                value={form.murotalStartTime}
                onChange={(e) => set('murotalStartTime', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Jeda Sebelum Adzan (menit)</label>
              <input
                type="number"
                min={0}
                value={form.murotalLeadMinutes}
                onChange={(e) => {
                  const lead = Math.max(0, Number(e.target.value) || 0);
                  setForm((prev) => ({
                    ...prev,
                    murotalLeadMinutes: lead,
                    murotalStartTime: computeMurotalStartTime(
                      prev.prayers,
                      prev.murotalTargetPrayer,
                      lead,
                      prev.murotalStartTime
                    ),
                  }));
                }}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Info Surat / Qari</label>
              <input
                value={form.murotalTrackInfo}
                onChange={(e) => set('murotalTrackInfo', e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Catatan Cache Offline Murotal</label>
            <input
              value={form.murotalOfflineNote}
              onChange={(e) => set('murotalOfflineNote', e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        {/* Hari Besar */}
        <div className="space-y-3 pt-4 border-t border-white/10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C960]">
            Countdown Hari Besar Islam
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Judul Hari Besar</label>
              <input
                value={form.bigDayTitle}
                onChange={(e) => set('bigDayTitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Sisa Hari (H-)</label>
              <input
                type="number"
                min={0}
                value={form.bigDayDaysLeft}
                onChange={(e) =>
                  set('bigDayDaysLeft', Math.max(0, Number(e.target.value) || 0))
                }
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Keterangan Tanggal Hari Besar</label>
            <input
              value={form.bigDayDateText}
              onChange={(e) => set('bigDayDateText', e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {notice && (
        <div className="mt-4">
          <LocalNotice kind={notice.kind} text={notice.text} />
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
        <button type="button" onClick={handleSave} className={goldBtnCls}>
          Simpan Semua Pengaturan
        </button>

        {confirmReset ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-red-300">Reset semua data?</span>
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
                setNotice({
                  kind: 'ok',
                  text: 'Semua data papan dikembalikan ke pengaturan default.',
                });
              }}
              className={dangerBtnCls}
            >
              Ya, Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className={ghostBtnCls}
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className={ghostBtnCls}
          >
            <span className="inline-flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" /> Reset Semua Default
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
