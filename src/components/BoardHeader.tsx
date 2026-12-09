import React from 'react';
import { Box, Settings, SlidersHorizontal } from 'lucide-react';
import { BoardConfig, ResolvedDisplayMode } from '../types/board';
import { JakartaDateTimeParts } from '../utils/prayerTime';
import { GoldDiamondDivider, MihrabBrandLogo } from './Ornaments';

interface BoardHeaderProps {
  config: BoardConfig;
  timeParts: JakartaDateTimeParts;
  displayMode: ResolvedDisplayMode;
  onOpenSettings: () => void;
  onEnter3DMode: () => void;
}

export const BoardHeader: React.FC<BoardHeaderProps> = ({
  config,
  timeParts,
  displayMode,
  onOpenSettings,
  onEnter3DMode,
}) => {
  const isCompactStack = displayMode === 'mobile' || displayMode === 'tablet';

  return (
    <>
      {/* Grid Area: header (Adaptive 3-Zone CSS Grid) */}
      <header className="tv-area-header tv-header-grid relative z-10 w-full">
        {/* Left Zone: Mihrab Connect Board Brand */}
        <div
          className={`flex items-center gap-3.5 min-w-0 ${
            displayMode === 'mobile'
              ? 'justify-center'
              : 'justify-start'
          }`}
        >
          <MihrabBrandLogo className="w-[3rem] h-[3.4rem] shrink-0 drop-shadow-[0_0_10px_rgba(243,200,96,0.35)]" />
          <div className="flex flex-col leading-tight min-w-0">
            <span className="tv-fs-brand-title text-[#F3C860] font-bold tracking-[0.06em] uppercase whitespace-nowrap">
              MIHRAB CONNECT
            </span>
            <span className="tv-fs-brand-sub text-[#D9E2DC] font-semibold tracking-[0.44em] uppercase mt-0.5 whitespace-nowrap">
              BOARD
            </span>
          </div>
        </div>

        {/* Center Zone: Mosque Name, Diamond Divider, Address */}
        <div className="tv-header-center flex flex-col items-center text-center px-2 min-w-0">
          <h1 className="tv-fs-mosque-title font-serif-display font-semibold text-white leading-tight tracking-[0.01em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] text-balance">
            {config.mosqueName}
          </h1>
          <GoldDiamondDivider className="w-44 sm:w-56 lg:w-72 my-1.5" />
          <p className="tv-fs-mosque-addr text-[#F2C96B] font-medium tracking-[0.015em] drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)] text-balance">
            {config.mosqueAddress}
          </p>
        </div>

        {/* Right Zone: Digital Clock + Date + Hijri Date (D-Pad Focusable Button) */}
        <div
          className={`flex items-stretch min-w-0 ${
            displayMode === 'mobile' ? 'justify-center' : 'justify-end'
          }`}
        >
          {!isCompactStack && (
            <div className="w-[1.5px] bg-gradient-to-b from-[#E7BC56]/20 via-[#E7BC56]/80 to-[#E7BC56]/20 mr-4 my-0.5 rounded-full shrink-0" />
          )}
          <button
            type="button"
            onClick={onOpenSettings}
            className={`flex flex-col rounded-xl px-2.5 py-1 -mx-2.5 -my-1 transition-colors hover:bg-white/5 cursor-pointer group min-w-0 ${
              displayMode === 'mobile'
                ? 'items-center text-center'
                : 'items-end text-right'
            }`}
            title="Klik atau tekan OK untuk membuka pengaturan papan TV"
            aria-label={`Jam saat ini ${timeParts.hhmm}:${timeParts.ss} ${timeParts.timeZoneLabel}. Tekan untuk pengaturan papan TV`}
          >
            <div className="flex items-baseline leading-none tabular-nums">
              <span className="tv-fs-clock-hm text-white font-bold tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)]">
                {timeParts.hhmm}
              </span>
              <span className="tv-fs-clock-sec text-[#F5C756] font-bold ml-1.5 tracking-tight">
                :{timeParts.ss}
              </span>
              <span className="tv-fs-clock-note text-[#CFE0D6] font-bold uppercase tracking-wider ml-1.5">
                {timeParts.timeZoneLabel}
              </span>
            </div>
            <p className="tv-fs-clock-date text-[#EEF4F0] font-semibold mt-1 whitespace-nowrap">
              {timeParts.formattedDate}
            </p>
            <p className="tv-fs-clock-date text-[#F2C96B] font-semibold leading-tight mt-0.5 whitespace-nowrap">
              {config.hijriDateLabel}
            </p>
            <p className="tv-fs-clock-note text-[#A8BCB1] italic mt-0.5 group-hover:text-[#F2C96B] transition-colors whitespace-nowrap">
              {config.useSnapshotTime
                ? `${config.hijriSourceNote} · Simulasi`
                : config.hijriSourceNote}
            </p>
          </button>
        </div>
      </header>

      {/* Grid Area: status (Adaptive Status Strip + Remote-Friendly Controls) */}
      <div className="tv-area-status tv-status-grid relative z-10">
        <div className="tv-status-pill tv-fs-status-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 tracking-[0.04em] uppercase whitespace-nowrap">
          <span className="w-[0.65em] h-[0.65em] rounded-full bg-[#24D15E] shrink-0" />
          <span className="text-[#D4DFEE] font-medium">MODE</span>
          <span className="text-white font-bold">{config.mode}</span>
        </div>

        <div className="tv-status-pill tv-fs-status-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 tracking-[0.04em] uppercase whitespace-nowrap">
          <span
            className={`w-[0.65em] h-[0.65em] rounded-full shrink-0 ${
              config.murotalStatus === 'NONAKTIF' ? 'bg-slate-400' : 'bg-[#24D15E]'
            }`}
          />
          <span className="text-[#D4DFEE] font-medium">MUROTAL</span>
          <span className="text-[#F3C860] font-bold">{config.murotalStatus}</span>
        </div>

        <div className="tv-status-pill tv-fs-status-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 tracking-[0.04em] uppercase whitespace-nowrap">
          <span
            className={`w-[0.65em] h-[0.65em] rounded-full shrink-0 ${
              config.isOnline ? 'bg-[#24D15E]' : 'bg-amber-400'
            }`}
          />
          <span className="text-[#F3C860] font-bold">
            {config.isOnline ? 'ONLINE' : 'OFFLINE'}
          </span>
        </div>

        <button
          type="button"
          onClick={onEnter3DMode}
          className="tv-status-pill tv-fs-status-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 tracking-[0.04em] uppercase whitespace-nowrap hover:border-[#F6D57A] hover:bg-[#103024] transition-colors cursor-pointer"
          title="Jelajahi Arsitektur Masjid 3D (Shortcut: 3)"
        >
          <Box className="w-[1.15em] h-[1.15em] text-[#F3C860] shrink-0" />
          <span className="text-[#F3C860] font-bold">3D MASJID</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="tv-status-pill tv-fs-status-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 tracking-[0.04em] uppercase whitespace-nowrap hover:border-[#F6D57A] hover:bg-[#103024] transition-colors cursor-pointer"
          title="Buka Pengaturan Papan & Mode Tampilan (Shortcut: S)"
        >
          <SlidersHorizontal className="w-[1.15em] h-[1.15em] text-[#F3C860] shrink-0" />
          <span className="text-[#F3C860] font-bold">PENGATURAN</span>
        </button>

        <a
          href="#/admin"
          className="tv-status-pill tv-fs-status-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 tracking-[0.04em] uppercase whitespace-nowrap hover:border-[#F6D57A] hover:bg-[#103024] transition-colors cursor-pointer text-[#F3C860] no-underline"
          title="Buka Halaman Admin"
        >
          <Settings className="w-[1.15em] h-[1.15em] text-[#F3C860] shrink-0" />
          <span className="font-bold">ADMIN</span>
        </a>
      </div>
    </>
  );
};
