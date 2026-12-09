import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RefreshCw, RotateCcw, X } from 'lucide-react';
import {
  BoardConfig,
  BoardMode,
  DisplayModePreference,
  MurotalStatus,
  PrayerKey,
  ResolvedDisplayMode,
} from '../types/board';
import { computeMurotalStartTime } from '../utils/prayerTime';
import { manualSyncClockNow } from '../utils/timeSync';
import { playAdzanReminderChime } from '../utils/adzanAudio';

interface BoardSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  config: BoardConfig;
  onChange: (next: BoardConfig) => void;
  onReset: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  resolvedDisplayMode: ResolvedDisplayMode;
  autoDetectedDisplayMode: ResolvedDisplayMode;
}

const DISPLAY_MODE_OPTIONS: { value: DisplayModePreference; label: string }[] = [
  { value: 'auto', label: 'Otomatis' },
  { value: 'tv', label: 'TV 16:9' },
  { value: 'desktop', label: 'Desktop' },
  { value: 'tablet', label: 'Tablet' },
  { value: 'mobile', label: 'Mobile' },
];

export const BoardSettingsDrawer: React.FC<BoardSettingsDrawerProps> = ({
  isOpen,
  onClose,
  config,
  onChange,
  onReset,
  isFullscreen,
  onToggleFullscreen,
  resolvedDisplayMode,
  autoDetectedDisplayMode,
}) => {
  const [syncingClock, setSyncingClock] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      closeBtnRef.current?.focus();
    }
  }, [isOpen]);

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
    const nextMurotalStart = computeMurotalStartTime(
      updated,
      config.murotalTargetPrayer,
      config.murotalLeadMinutes,
      config.murotalStartTime
    );
    onChange({ ...config, prayers: updated, murotalStartTime: nextMurotalStart });
  };

  const handleSyncClockNow = async () => {
    setSyncingClock(true);
    setSyncMessage(null);
    try {
      const res = await manualSyncClockNow();
      const offsetSec = Math.round(res.offsetMs / 1000);
      onChange({
        ...config,
        useSnapshotTime: false,
        autoSyncClock: true,
        clockOffsetSeconds: offsetSec,
      });
      const sign = offsetSec >= 0 ? `+${offsetSec}` : `${offsetSec}`;
      setSyncMessage(
        res.source === 'device'
          ? 'Mengikuti jam perangkat saat ini.'
          : `Jam tersinkron (${sign} dtk vs jam perangkat).`
      );
    } finally {
      setSyncingClock(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Papan TV"
      data-tv-modal="true"
    >
      <div className="w-full max-w-lg h-full bg-[#071812] border-l border-[#D9AC4A]/45 text-slate-100 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D9AC4A]/30">
          <div>
            <h2 className="text-base font-bold text-[#F4C960] tracking-wide uppercase">
              Pengaturan Papan TV
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Perubahan disimpan otomatis di perangkat ini
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors cursor-pointer"
              title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh TV'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors cursor-pointer"
              aria-label="Tutup pengaturan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 text-sm">
          {/* Adaptive Display Mode */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C960]">
                Mode Tampilan Layar
              </h3>
              <span className="text-[11px] text-slate-300">
                Aktif: <strong className="text-[#F4C960] uppercase">{resolvedDisplayMode}</strong>
                {(config.displayMode ?? 'auto') === 'auto'
                  ? ` (Auto: ${autoDetectedDisplayMode.toUpperCase()})`
                  : ' (Manual)'}
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {DISPLAY_MODE_OPTIONS.map((opt) => {
                const active = (config.displayMode ?? 'auto') === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange({ ...config, displayMode: opt.value })}
                    className={`py-2 px-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F4C960] text-[#071812] border-[#F4C960]'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clock & Simulation Mode */}
          <div className="space-y-3 pt-3 border-t border-white/10">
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
                Jam Live ({config.timezoneLabel})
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

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Zona Waktu</label>
                <select
                  value={config.timezoneLabel}
                  onChange={(e) =>
                    onChange({ ...config, timezoneLabel: e.target.value })
                  }
                  className="w-full rounded-lg bg-[#0C241B] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F4C960]"
                >
                  <option value="WIB">WIB (UTC+7)</option>
                  <option value="WITA">WITA (UTC+8)</option>
                  <option value="WIT">WIT (UTC+9)</option>
                  <option value="LOKAL">Lokal Perangkat</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Koreksi Jam (dtk)</label>
                <input
                  type="number"
                  value={config.clockOffsetSeconds ?? 0}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      clockOffsetSeconds: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-lg bg-[#0C241B] border border-white/15 px-3 py-2 text-xs text-white tabular-nums focus:outline-none focus:border-[#F4C960]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => void handleSyncClockNow()}
                disabled={syncingClock}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0C241B] hover:bg-[#123326] border border-[#D9AC4A]/45 text-xs font-semibold text-[#F4C960] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingClock ? 'animate-spin' : ''}`} />
                <span>{syncingClock ? 'Menyinkronkan…' : 'Sinkronkan Jam Internet'}</span>
              </button>
              {syncMessage && (
                <span className="text-[11px] text-emerald-300">{syncMessage}</span>
              )}
            </div>

            {/* Audio Adzan Reminder */}
            <div className="space-y-2 pt-3 border-t border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C960]">
                Audio Pengingat Adzan Otomatis
              </h3>
              <div className="flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.adzanAudioEnabled !== false}
                    onChange={(e) =>
                      onChange({ ...config, adzanAudioEnabled: e.target.checked })
                    }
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
