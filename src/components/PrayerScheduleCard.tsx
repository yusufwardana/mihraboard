import React from 'react';
import { PrayerKey, PrayerScheduleItem } from '../types/board';
import { MosqueDomeGlyph } from './Ornaments';

interface PrayerScheduleCardProps {
  prayers: PrayerScheduleItem[];
  activePrayerKey: PrayerKey;
  timezoneLabel: string;
}

export const PrayerScheduleCard: React.FC<PrayerScheduleCardProps> = ({
  prayers,
  activePrayerKey,
  timezoneLabel,
}) => {
  return (
    <section
      aria-label="Jadwal Sholat"
      className="tv-col-schedule tv-card-frame tv-prayer-card-grid relative rounded-2xl p-4 lg:p-5 overflow-hidden"
    >
      {/* Top & Bottom subtle golden border highlights */}
      <div className="pointer-events-none absolute top-0 left-6 right-6 h-[1.5px] bg-gradient-to-r from-transparent via-[#FCE69C]/75 to-transparent" />
      <div className="pointer-events-none absolute bottom-0 left-6 right-6 h-[1.5px] bg-gradient-to-r from-transparent via-[#FCE69C]/55 to-transparent" />

      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#D9AC4A]/35">
        <div className="flex items-center gap-2.5 min-w-0">
          <MosqueDomeGlyph className="w-[1.55em] h-[1.55em] tv-fs-schedule-title shrink-0" />
          <h2 className="tv-fs-schedule-title text-[#F4C960] font-bold tracking-[0.06em] uppercase truncate">
            JADWAL SHOLAT
          </h2>
        </div>
        <span className="tv-fs-schedule-tz px-[0.8em] py-[0.18em] rounded-full border border-[#D4A74A]/60 bg-[#0D241B]/85 text-[#F4C960] font-bold tracking-wider uppercase shrink-0">
          {timezoneLabel}
        </span>
      </div>

      {/* 6 Equal-Height Prayer Time Rows via CSS Grid */}
      <div className="tv-prayer-rows-grid">
        {prayers.map((prayer, index) => {
          const isActive = prayer.key === activePrayerKey;
          const isFirst = index === 0;
          return (
            <div
              key={prayer.key}
              style={isFirst ? { fontSize: '21.125px' } : undefined}
              className={`rounded-xl px-4 py-2 flex items-center justify-between gap-2 min-h-0 transition-all duration-300 ${
                isActive ? 'tv-prayer-row-active' : 'tv-prayer-row'
              }`}
            >
              <div className="flex items-baseline gap-3 min-w-0">
                <span
                  style={isFirst ? { fontSize: '22.875px' } : undefined}
                  className={`tv-fs-prayer-name font-bold w-[5.2em] shrink-0 ${
                    isActive
                      ? 'text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]'
                      : 'text-[#EDF2FA]'
                  }`}
                >
                  {prayer.label}
                </span>
                <span
                  style={isFirst ? { fontSize: '18.75px', marginLeft: '-13px' } : undefined}
                  className={`tv-fs-prayer-iq font-medium whitespace-nowrap ${
                    isActive ? 'text-[#FFF4D6]' : 'text-[#AFC2B7]'
                  }`}
                >
                  {prayer.iqamahMinutes !== null ? `Iq. +${prayer.iqamahMinutes} mnt` : '–'}
                </span>
              </div>

              <span
                className={`tv-fs-prayer-time tabular-nums font-bold tracking-tight shrink-0 ${
                  isActive
                    ? 'text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]'
                    : 'text-[#F5F8FD]'
                }`}
              >
                {prayer.time}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
