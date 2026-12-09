import React from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  RotateCw,
  SunMoon,
} from 'lucide-react';
import { CameraPresetKey, LightingPresetKey } from '../three/mosqueScene';
import { ResolvedDisplayMode } from '../types/board';
import { resolveTimeZone } from '../utils/prayerTime';

interface Scene3DControlDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  cameraPreset: CameraPresetKey;
  onSelectCamera: (preset: CameraPresetKey) => void;
  lightingMood: LightingPresetKey;
  onSelectLighting: (mood: LightingPresetKey) => void;
  sunHour: number;
  manualSunHourActive: boolean;
  onChangeSunHour: (hour: number) => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  onExit3D: () => void;
  mosqueName: string;
  activeSkyPhaseLabel: string;
  timezoneLabel?: string;
  displayMode?: ResolvedDisplayMode;
}

const CAMERA_OPTIONS: { key: CameraPresetKey; label: string }[] = [
  { key: 'facade', label: 'Fasad' },
  { key: 'mihrab', label: 'Mihrab' },
  { key: 'dome', label: 'Kubah' },
  { key: 'aerial', label: 'Udara' },
];

const LIGHTING_OPTIONS: { key: LightingPresetKey; label: string }[] = [
  { key: 'auto', label: 'Otomatis' },
  { key: 'subuh', label: 'Subuh' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'malam', label: 'Malam' },
];

function formatDecimalHour(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export const Scene3DControlDock: React.FC<Scene3DControlDockProps> = ({
  collapsed,
  onToggleCollapse,
  cameraPreset,
  onSelectCamera,
  lightingMood,
  onSelectLighting,
  sunHour,
  manualSunHourActive,
  onChangeSunHour,
  autoRotate,
  onToggleAutoRotate,
  onExit3D,
  mosqueName,
  activeSkyPhaseLabel,
  timezoneLabel = 'WIB',
  displayMode = 'desktop',
}) => {
  const tzDisplay = resolveTimeZone(timezoneLabel).displayLabel;
  const isTv = displayMode === 'tv';
  return (
    <>
      {/* Minimal Top-Left Spec Badge (Respects 5% TV Overscan Safe Area) */}
      <div
        className={`fixed z-20 pointer-events-auto flex items-center gap-3 ${
          isTv ? 'top-[4.8vh] left-[4.8vw]' : 'top-4 left-4 sm:left-5'
        }`}
      >
        <div className="rounded-xl border border-[#D9AC4A]/55 bg-[#071A13]/92 px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.55)]">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-[0.06em] uppercase text-[#F4C960]">
            <span>3D MASJID</span>
            <span aria-hidden="true" className="text-[#D4A74A]/70">·</span>
            <span className="text-slate-200 font-semibold normal-case tracking-normal">
              Langit: {manualSunHourActive ? `${formatDecimalHour(sunHour)} (${activeSkyPhaseLabel})` : lightingMood === 'auto' ? `Otomatis (${activeSkyPhaseLabel})` : activeSkyPhaseLabel}
            </span>
          </div>
          <p className="font-serif-display text-sm sm:text-base font-semibold text-white leading-tight mt-0.5">
            {mosqueName}
          </p>
        </div>
      </div>

      {/* Unified Collapsible Bottom Control Dock (Respects 5% TV Safe Area) */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none transition-transform duration-300 ease-out ${
          isTv
            ? 'bottom-[4.8vh] w-[min(1200px,90vw)]'
            : 'bottom-4 sm:bottom-5 w-[min(1040px,94vw)]'
        } ${
          collapsed ? 'translate-y-[calc(100%-2rem)]' : 'translate-y-0'
        }`}
      >
        {/* Collapse / Expand Toggle Handle */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-1.5 min-h-[2.2rem] rounded-t-xl border border-b-0 border-[#D9AC4A]/55 bg-[#071A13]/95 text-[#F4C960] text-xs font-bold tracking-wider uppercase hover:bg-[#0D2B20] transition-colors cursor-pointer"
          title="Sembunyikan / Tampilkan Kontrol (Shortcut: H)"
        >
          {collapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Tampilkan Kontrol</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Sembunyikan Kontrol</span>
            </>
          )}
        </button>

        {/* Main Compact Horizontal Control Dock */}
        <div className="pointer-events-auto w-full rounded-2xl border border-[#D9AC4A]/60 bg-[#071A13]/95 px-4 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.7)] flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Camera Presets */}
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#F4C960] shrink-0" />
              <div className="flex items-center gap-1 bg-[#0C261C] p-1 rounded-lg border border-white/10">
                {CAMERA_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onSelectCamera(opt.key)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      cameraPreset === opt.key
                        ? 'bg-[#F4C960] text-[#071A13]'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Time-of-Day Sky Presets */}
            <div className="flex items-center gap-2">
              <SunMoon className="w-4 h-4 text-[#F4C960] shrink-0" />
              <div className="flex items-center gap-1 bg-[#0C261C] p-1 rounded-lg border border-white/10 overflow-x-auto">
                {LIGHTING_OPTIONS.map((opt) => {
                  const isActive = !manualSunHourActive && lightingMood === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => onSelectLighting(opt.key)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#F4C960] text-[#071A13]'
                          : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Auto-Rotate + Return to TV Board */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleAutoRotate}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  autoRotate
                    ? 'bg-[#D9A741]/25 border-[#F4C960] text-[#F8DF8C]'
                    : 'bg-[#0C261C] border-white/15 text-slate-300 hover:bg-white/10'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Putar</span>
              </button>

              <button
                type="button"
                onClick={onExit3D}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[2.4rem] rounded-lg bg-[#F4C960] hover:bg-[#fae08e] text-[#071A13] text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Kembali ke Papan TV</span>
              </button>
            </div>
          </div>

          {/* Sun / Celestial Arc Slider */}
          <div className="flex items-center gap-3 pt-1.5 border-t border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F4C960] whitespace-nowrap shrink-0">
              Posisi Matahari
            </span>
            <input
              type="range"
              min={0}
              max={23.95}
              step={0.05}
              value={sunHour}
              onChange={(e) => onChangeSunHour(Number(e.target.value))}
              aria-label="Atur posisi matahari berdasarkan jam"
              className="w-full h-1.5 accent-[#F4C960] cursor-pointer"
            />
            <span className="text-xs font-bold tabular-nums text-white bg-[#0C261C] border border-white/15 px-2.5 py-0.5 rounded-md whitespace-nowrap shrink-0">
              {formatDecimalHour(sunHour)} {tzDisplay}
            </span>
          </div>
        </div>
      </div>
    </>
  );
};
