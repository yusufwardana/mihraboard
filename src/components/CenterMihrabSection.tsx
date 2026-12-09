import React from 'react';
import { BookOpen, CalendarDays, Volume2 } from 'lucide-react';
import { BoardConfig } from '../types/board';
import { NextPrayerInfo } from '../utils/prayerTime';
import { CrescentMoonIcon, MosqueDomeGlyph } from './Ornaments';

interface CenterMihrabSectionProps {
  config: BoardConfig;
  nextPrayerInfo: NextPrayerInfo;
}

export const CenterMihrabSection: React.FC<CenterMihrabSectionProps> = ({
  config,
  nextPrayerInfo,
}) => {
  return (
    <section className="tv-col-mihrab tv-mihrab-column-grid relative">
      {/* Row 1: Top Mihrab Arch Hero (Container-query aware cell) */}
      <div className="tv-mihrab-arch-cell relative flex flex-col items-center justify-center pt-4 pb-2 px-3 min-h-0">
        {/* Soft Pulsing Golden Aura Behind Center Mihrab (pure radial gradient) */}
        <div
          aria-hidden="true"
          className="animate-mihrab-halo pointer-events-none absolute inset-x-[10%] top-[4%] bottom-[10%] rounded-full"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(246, 206, 102, 0.24) 0%, rgba(217, 161, 54, 0.08) 48%, transparent 74%)',
          }}
        />

        {/* Ornate Pointed Mihrab Arch SVG Frame */}
        <svg
          viewBox="0 0 680 330"
          fill="none"
          preserveAspectRatio="none"
          className="animate-mihrab-arch pointer-events-none absolute inset-0 w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="archStrokeGrad" x1="340" y1="0" x2="340" y2="330" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF4D0" />
              <stop offset="20%" stopColor="#E5B348" />
              <stop offset="65%" stopColor="#C98F28" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#6E4810" stopOpacity="0.3" />
            </linearGradient>
            <linearGradient id="archInnerBg" x1="340" y1="0" x2="340" y2="330" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0D2E21" stopOpacity="0.92" />
              <stop offset="45%" stopColor="#082017" stopOpacity="0.84" />
              <stop offset="100%" stopColor="#05120D" stopOpacity="0.65" />
            </linearGradient>
            <radialGradient id="archApexHalo" cx="50%" cy="14%" r="45%">
              <stop offset="0%" stopColor="#F7CF68" stopOpacity="0.46" />
              <stop offset="55%" stopColor="#D9A136" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#082017" stopOpacity="0" />
            </radialGradient>
            <filter id="goldArchGlow" x="-8%" y="-12%" width="116%" height="124%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <ellipse cx="340" cy="48" rx="185" ry="62" fill="url(#archApexHalo)" />

          <path
            d="M32 325 C 22 230, 14 195, 58 148 C 120 84, 240 68, 340 12 C 440 68, 560 84, 622 148 C 666 195, 658 230, 648 325"
            fill="url(#archInnerBg)"
            stroke="url(#archStrokeGrad)"
            strokeWidth="3.5"
            filter="url(#goldArchGlow)"
          />
          <path
            d="M46 320 C 37 235, 32 200, 72 158 C 132 97, 244 82, 340 28 C 436 82, 548 97, 608 158 C 648 200, 643 235, 634 320"
            stroke="#F4CA64"
            strokeOpacity="0.24"
            strokeWidth="1.2"
          />

          <path
            d="M210 300V220C210 175 275 142 340 116C405 142 470 175 470 220V300H210Z"
            fill="#143D2C"
            fillOpacity="0.24"
          />
          <rect x="170" y="160" width="16" height="140" fill="#143D2C" fillOpacity="0.18" />
          <rect x="494" y="160" width="16" height="140" fill="#143D2C" fillOpacity="0.18" />
        </svg>

        {/* Top Pill Badge: MENUJU ADZAN */}
        <div className="tv-fs-arch-badge animate-mihrab-badge relative z-10 -mt-2 mb-1.5 inline-flex items-center gap-[0.65em] px-[1.35em] py-[0.38em] rounded-full bg-[#091F16]/95 border-[1.5px] border-[#F5CF6B]">
          <MosqueDomeGlyph className="w-[1.35em] h-[1.35em] shrink-0" />
          <span className="text-[#F6D372] font-bold tracking-[0.09em] uppercase whitespace-nowrap">
            {nextPrayerInfo.phaseLabel}
          </span>
        </div>

        {/* Prayer Name */}
        <h2 className="tv-fs-arch-prayer relative z-10 font-serif-display font-medium text-white leading-tight tracking-[0.015em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
          {nextPrayerInfo.prayer.label}
        </h2>

        {/* Massive Tabular Countdown */}
        <div
          className="tv-fs-arch-countdown relative z-10 tabular-nums font-extrabold text-[#FFFDF5] leading-[1.04] tracking-[0.015em] my-1"
          style={{
            textShadow:
              '0 0 28px rgba(246, 206, 102, 0.32), 0 4px 16px rgba(0, 0, 0, 0.72)',
          }}
        >
          {nextPrayerInfo.countdownFormatted}
        </div>

        {/* Adzan & Iqamah Info Line */}
        <p className="tv-fs-arch-meta relative z-10 text-[#E4ECF7] font-medium mt-1.5 text-center">
          Adzan pukul{' '}
          <span className="text-[#F5CB64] font-bold tabular-nums">
            {nextPrayerInfo.prayer.time}
          </span>
          . Jomaah +{nextPrayerInfo.iqamahMinutes}{' '}
          <span className="text-[#F5CB64] font-bold">menit</span> setelah adzan.
        </p>
      </div>

      {/* Row 2: Middle Dual-Header Bar (3-Column CSS Grid) */}
      <div className="tv-subcard-frame tv-dual-bar-grid rounded-xl px-4 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <CalendarDays className="w-[1.5em] h-[1.5em] tv-fs-dual-header text-[#F4C960] shrink-0" strokeWidth={2} />
          <span className="tv-fs-dual-header text-[#F4C960] font-bold tracking-[0.04em] uppercase leading-tight">
            COUNTDOWN HARI
            <br />
            BESAR
          </span>
        </div>

        <div className="w-[1px] h-full min-h-[1.75rem] bg-[#D4A74A]/45" />

        <div className="flex items-center gap-2.5 pl-2 min-w-0">
          <BookOpen className="w-[1.5em] h-[1.5em] tv-fs-dual-header text-[#F4C960] shrink-0" strokeWidth={2} />
          <span className="tv-fs-dual-header text-[#F4C960] font-bold tracking-[0.04em] uppercase leading-tight">
            MUROTAL OTOMATIS
          </span>
        </div>
      </div>

      {/* Row 3: Bottom 2 Sub-Cards CSS Grid */}
      <div className="tv-subcards-grid">
        {/* Left: Countdown Hari Besar (Ramadan) */}
        <div className="tv-subcard-cell tv-subcard-frame rounded-2xl p-3.5 lg:p-4 flex flex-col justify-between min-h-0">
          <div className="flex items-start gap-2.5">
            <CrescentMoonIcon className="animate-float-gentle w-[2.9em] h-[2.9em] tv-fs-subcard-title shrink-0 -ml-1" />
            <div className="flex flex-col min-w-0">
              <span className="tv-fs-subcard-title text-[#E7EEF9] font-medium leading-snug">
                {config.bigDayTitle}
              </span>
              <span className="tv-fs-subcard-hero text-white font-extrabold leading-none tracking-tight tabular-nums mt-1">
                H-{config.bigDayDaysLeft}
              </span>
            </div>
          </div>
          <p className="tv-fs-subcard-body text-[#CFDCD4] leading-snug mt-2 text-center">
            {config.bigDayDateText}
          </p>
        </div>

        {/* Right: Murotal Otomatis */}
        <div className="tv-subcard-cell tv-subcard-frame rounded-2xl p-3.5 lg:p-4 flex flex-col justify-between min-h-0">
          <div className="flex items-center gap-2 mb-1">
            <Volume2 className="w-[1.35em] h-[1.35em] tv-fs-subcard-title text-[#F4C960] shrink-0" strokeWidth={2.2} />
            <span className="tv-fs-subcard-title text-[#F4C960] font-bold tracking-[0.04em] uppercase">
              {config.murotalTitle}
            </span>
          </div>
          <p className="tv-fs-subcard-body text-[#DCE7E0] leading-relaxed">
            Mulai otomatis{' '}
            <span className="text-[#F5CB64] font-semibold">
              {config.murotalLeadMinutes} menit
            </span>{' '}
            sebelum {config.murotalTargetPrayer} — pukul{' '}
            <span className="text-white font-bold tabular-nums">
              {config.murotalStartTime}
            </span>{' '}
            {config.murotalTrackInfo}. {config.murotalOfflineNote}
          </p>
        </div>
      </div>
    </section>
  );
};
