import React from 'react';
import { Maximize2, Minimize2, RotateCcw, X } from 'lucide-react';
import { BoardConfig, BoardMode, MurotalStatus, PrayerKey } from '../types/board';

interface BoardSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  config: BoardConfig;
  onChange: (next: BoardConfig) => void;
  onReset: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const BoardSettingsDrawer: React.FC<BoardSettingsDrawerProps> = ({
  isOpen,
  onClose,
  config,
  onChange,
  onReset,
  isFullscreen,
  onToggleFullscreen,
}) => {
  if (!isOpen) return null;

  const updatePrayer = (key: PrayerKey, field: 'time' | 'iqamahMinutes', value: string) => {
    const updated = config.prayers.map((p) => {
      if (p.key !== key) return p;
      if (field === 'time') {
        return { ...p, time: value };
      }
      const num = value === '' ? null : Math.max(0, Number(value));
      return { ...p, iqamahMinutes: Number.isNaN(num) ? p.iqamahMinutes : num };
    });
    onChange({ ...config, prayers: updated });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75">
      <div className="w-full max-w-md h-full bg-[#071812] border-l border-[#D9AC4A]/45 text-slate-100 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D9AC4A]/30">
          <div>
            <h2 className="text-base font-bold text-[#F4C960] tracking-wide uppercase">
              Pengaturan Papan TV
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Perubahan disimpan otomatis di perangkat TV ini
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors cursor-pointer"
              title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh TV'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors cursor-pointer"
              aria-label="Tutup pengaturan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 text-sm">
          {/* Clock & Simulation Mode */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C960]">
              Waktu & Mode Tayang
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({ ...config, useSnapshotTime: false })}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  !config.useSnapshotTime
                    ? 'bg-[#D9A741]/25 border-[#F4C960] text-white'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                Jam Live (WIB)
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...config, useSnapshotTime: true })}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  config.useSnapshotTime
                    ? 'bg-[#D9A741]/25 border-[#F4C960] text-white'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                Simulasi (09:33:03)
              </button>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Mode Status Board</label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['NORMAL', 'ADZAN', 'IQAMAH', 'SHOLAT'] as BoardMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onChange({ ...config, mode })}
                    className={`py-1.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
                      config.mode === mode
                        ? 'bg-[#F4C960] text-[#071812] border-[#F4C960]'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Status Murotal</label>
                <select
                  value={config.murotalStatus}
                  onChange={(e) =>
                    onChange({ ...config, murotalStatus: e.target.value as MurotalStatus })
                  }
                  className="w-full rounded-lg bg-[#0C241B] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F4C960]"
                >
                  <option value="SIAGA">SIAGA</option>
                  <option value="MEMUTAR">MEMUTAR</option>
                  <option value="NONAKTIF">NONAKTIF</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Status Koneksi</label>
                <button
                  type="button"
                  onClick={() => onChange({ ...config, isOnline: !config.isOnline })}
                  className="w-full rounded-lg bg-[#0C241B] border border-white/15 px-3 py-2 text-xs font-semibold text-left flex items-center justify-between cursor-pointer"
                >
                  <span>{config.isOnline ? 'ONLINE' : 'OFFLINE'}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      config.isOnline ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Mosque Identity */}
          <div className="space-y-3 pt-3 border-t border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C960]">
              Identitas Masjid & Tanggal Hijriyah
            </h3>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Nama Masjid</label>
              <input
                type="text"
                value={config.mosqueName}
                onChange={(e) => onChange({ ...config, mosqueName: e.target.value })}
                className="w-full rounded-lg bg-[#0C241B] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F4C960]"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Alamat Masjid</label>
              <input
                type="text"
                value={config.mosqueAddress}
                onChange={(e) => onChange({ ...config, mosqueAddress: e.target.value })}
                className="w-full rounded-lg bg-[#0C241B] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F4C960]"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Tanggal Hijriyah</label>
              <input
                type="text"
                value={config.hijriDateLabel}
                onChange={(e) => onChange({ ...config, hijriDateLabel: e.target.value })}
                className="w-full rounded-lg bg-[#0C241B] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F4C960]"
              />
            </div>
          </div>

          {/* Prayer Times */}
          <div className="space-y-2.5 pt-3 border-t border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C960]">
              Jadwal Sholat & Iqamah (Menit)
            </h3>
            <div className="space-y-2">
              {config.prayers.map((prayer) => (
                <div key={prayer.key} className="grid grid-cols-12 items-center gap-2">
                  <span className="col-span-4 text-xs font-semibold text-slate-200">
                    {prayer.label}
                  </span>
                  <input
                    type="time"
                    value={prayer.time}
                    onChange={(e) => updatePrayer(prayer.key, 'time', e.target.value)}
                    className="col-span-4 rounded-md bg-[#0C241B] border border-white/15 px-2 py-1.5 text-xs text-white tabular-nums focus:outline-none focus:border-[#F4C960]"
                  />
                  {prayer.key !== 'terbit' ? (
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={prayer.iqamahMinutes ?? 10}
                      onChange={(e) => updatePrayer(prayer.key, 'iqamahMinutes', e.target.value)}
                      className="col-span-4 rounded-md bg-[#0C241B] border border-white/15 px-2 py-1.5 text-xs text-white tabular-nums focus:outline-none focus:border-[#F4C960]"
                      title="Durasi Iqamah (menit)"
                    />
                  ) : (
                    <span className="col-span-4 text-center text-xs text-slate-500">–</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Announcements */}
          <div className="space-y-3 pt-3 border-t border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C960]">
              Info Masjid & Teks Pengumuman
            </h3>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Pesan Panel Info Masjid
              </label>
              <textarea
                rows={2}
                value={config.infoAnnouncementText}
                onChange={(e) =>
                  onChange({ ...config, infoAnnouncementText: e.target.value })
                }
                className="w-full rounded-lg bg-[#0C241B] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F4C960]"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Teks Ticker Pengumuman Bawah
              </label>
              <textarea
                rows={2}
                value={config.tickerText}
                onChange={(e) => onChange({ ...config, tickerText: e.target.value })}
                className="w-full rounded-lg bg-[#0C241B] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F4C960]"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#D9AC4A]/30">
          <a
            href="#/admin"
            className="block text-center text-xs font-medium text-[#F4C960] hover:text-[#fae08e] underline underline-offset-4 py-1"
          >
            Buka Halaman Admin →
          </a>
          <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-300 border border-white/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Default
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#F4C960] hover:bg-[#fae08e] text-xs font-bold text-[#071812] transition-colors cursor-pointer"
          >
            Selesai
          </button>
          </div>
        </div>
      </div>
    </div>
  );
};
