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
      <div className="tv-mihrab-arch-cell rounded-2xl relative flex flex-col items-center justify-center p-4 min-h-0 bg-[#04100B]/25 border border-[#E5BA58]/35 shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
        {/* Soft Pulsing Golden Aura Behind Center Mihrab */}
        <div
          aria-hidden="true"
          className="animate-mihrab-halo pointer-events-none absolute inset-x-[12%] top-[6%] bottom-[12%] rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle at 50% 38%, rgba(246, 206, 102, 0.24) 0%, rgba(217, 161, 54, 0.08) 52%, transparent 78%)',
          }}
        />

        {/* Top Pill Badge: MENUJU ADZAN */}
        <div className="tv-fs-arch-badge animate-mihrab-badge relative z-10 -mt-1 mb-1.5 inline-flex items-center gap-[0.65em] px-[1.35em] py-[0.38em] rounded-full bg-[#091F16]/95 border-[1.5px] border-[#F5CF6B]">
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
          className="tv-fs-arch-countdown relative z-10 tabular-nums font-extrabold leading-[1.04] tracking-[0.015em] my-1"
          style={{
            color: '#2c1e17',
            fontSize: '56.9148px',
            textShadow:
              '0 0 28px rgba(246, 206, 102, 0.32), 0 4px 16px rgba(0, 0, 0, 0.72)',
          }}
        >
          {nextPrayerInfo.countdownFormatted}
        </div>

        {/* Adzan & Iqamah Info Line */}
        <p
          className="tv-fs-arch-meta relative z-10 font-medium text-center"
          style={{
            fontSize: '15px',
            marginTop: '0px',
            paddingLeft: '0px',
            paddingRight: '0px',
            paddingBottom: '0px',
            marginBottom: '-93px',
            color: '#052516',
          }}
        >
          <span style={{ color: '#121018' }}>Adzan pukul</span>{' '}
          <span className="font-bold tabular-nums" style={{ color: '#F5CB64' }}>
            {nextPrayerInfo.prayer.time}
          </span>
          . Jomaah +{nextPrayerInfo.iqamahMinutes}{' '}
          <span className="font-bold" style={{ color: '#100f0b' }}>menit</span> setelah adzan.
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
