import React from 'react';
import { BoardConfig, InfoSlideMode } from '../types/board';
import {
  EmeraldMosqueSilhouette,
  GoldDiamondDivider,
  HangingLanternSVG,
} from './Ornaments';

interface InfoMasjidCardProps {
  config: BoardConfig;
  slideMode: InfoSlideMode;
  onToggleSlide: () => void;
}

export const InfoMasjidCard: React.FC<InfoMasjidCardProps> = ({
  config,
  slideMode,
  onToggleSlide,
}) => {
  return (
    <section
      aria-label="Info Masjid"
      className="tv-col-info tv-card-frame tv-info-card-grid relative rounded-2xl p-4 lg:p-5 overflow-hidden"
    >
      {/* Top & Bottom subtle golden border highlights */}
      <div className="pointer-events-none absolute top-0 left-6 right-6 h-[1.5px] bg-gradient-to-r from-transparent via-[#FCE69C]/75 to-transparent" />
      <div className="pointer-events-none absolute bottom-0 left-6 right-6 h-[1.5px] bg-gradient-to-r from-transparent via-[#FCE69C]/55 to-transparent" />

      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#D9AC4A]/35">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="tv-fs-info-title w-[1.45em] h-[1.45em] rounded-full bg-gradient-to-b from-[#FCE69C] to-[#D19B2E] text-[#071A12] font-extrabold flex items-center justify-center shadow-[0_0_10px_rgba(244,198,84,0.4)] shrink-0">
            i
          </span>
          <h2 className="tv-fs-info-title text-[#F4C960] font-bold tracking-[0.06em] uppercase truncate">
            INFO MASJID
          </h2>
        </div>

        <button
          type="button"
          onClick={onToggleSlide}
          className="tv-fs-info-action font-medium text-[#E5ECF6] hover:text-[#F4C960] transition-colors flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer shrink-0 min-h-[2.35rem]"
          title="Klik untuk beralih antara Info Masjid dan Transparansi Kas"
        >
          <span>{slideMode === 'transparency' ? 'Info Masjid' : 'Transparansi'}</span>
          <span className="text-[#D4A74A]/80">|</span>
        </button>
      </div>

      {/* Main Panel Content */}
      {slideMode === 'transparency' ? (
        <div
          className="relative rounded-xl overflow-hidden border border-[#C8A14A]/35 p-4 flex flex-col justify-between min-h-0"
          style={{
            background:
              'linear-gradient(168deg, #092B1E 0%, #0C3A28 42%, #07251A 74%, #04160F 100%)',
          }}
        >
          <div className="min-h-0 overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between mb-3 gap-2">
              <span className="tv-gold-pill tv-fs-info-pill px-3.5 py-1 rounded-full font-extrabold tracking-[0.06em] text-[#071A12] uppercase whitespace-nowrap">
                TRANSPARANSI INFAQ & KAS
              </span>
              <span className="tv-fs-info-pill text-[#C6DFD1] whitespace-nowrap">
                {config.transparencyUpdatedAt}
              </span>
            </div>

            <div className="space-y-2.5 mt-2">
              {config.transparencyEntries.map((entry, idx) => {
                const isTotal = idx === config.transparencyEntries.length - 1;
                return (
                  <div
                    key={entry.id}
                    className={`rounded-lg px-3 py-2.5 border ${
                      isTotal
                        ? 'bg-[#D9A741]/18 border-[#F4C960]/70'
                        : 'bg-black/25 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`tv-fs-info-action font-semibold ${
                          isTotal ? 'text-[#F8DF8C]' : 'text-[#EAF4EE]'
                        }`}
                      >
                        {entry.label}
                      </span>
                      <span
                        className={`tv-fs-info-body tabular-nums font-bold whitespace-nowrap ${
                          isTotal ? 'text-[#FFE899]' : 'text-white'
                        }`}
                      >
                        {entry.amount}
                      </span>
                    </div>
                    <p className="tv-fs-info-pill text-[#A8C8B7] mt-0.5">
                      {entry.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSlide}
            className="tv-fs-info-pill mt-3 w-full py-2 min-h-[2.4rem] rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 font-medium text-[#E4F2EA] transition-colors cursor-pointer shrink-0"
          >
            Kembali ke Tampilan Utama
          </button>
        </div>
      ) : (
        <div
          className="relative rounded-xl overflow-hidden border border-[#C8A14A]/35 flex flex-col items-center justify-center text-center px-5 py-6 min-h-[280px] lg:min-h-0"
          style={{
            background:
              'radial-gradient(ellipse 92% 78% at 50% 38%, rgba(24, 96, 62, 0.88) 0%, rgba(13, 58, 39, 0.94) 38%, rgba(7, 35, 24, 0.98) 70%, rgba(4, 19, 13, 1) 100%)',
          }}
        >
          {/* Subtle golden pointed arch frame inside emerald card */}
          <svg
            viewBox="0 0 360 400"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-30"
            aria-hidden="true"
          >
            <path
              d="M28 380V170C28 110 100 58 180 18C260 58 332 110 332 170V380"
              stroke="#E7C266"
              strokeWidth="1.5"
            />
            <path
              d="M44 380V176C44 122 108 75 180 38C252 75 316 122 316 176V380"
              stroke="#E7C266"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
          </svg>

          <HangingLanternSVG className="animate-lantern pointer-events-none absolute top-0 left-3 lg:left-4 w-7 lg:w-8 h-20 lg:h-24" />
          <HangingLanternSVG
            className="animate-lantern-delayed pointer-events-none absolute top-0 right-3 lg:right-4 w-7 lg:w-8 h-20 lg:h-24"
          />
          <EmeraldMosqueSilhouette className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-[38%]" />

          {/* Rising Golden Light Motes over Emerald Mosque */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {[
              { left: '18%', bottom: '18%', delay: '0s', dur: '6.2s' },
              { left: '34%', bottom: '14%', delay: '1.4s', dur: '7.1s' },
              { left: '50%', bottom: '20%', delay: '2.6s', dur: '5.8s' },
              { left: '66%', bottom: '15%', delay: '0.8s', dur: '6.8s' },
              { left: '82%', bottom: '19%', delay: '3.1s', dur: '6.4s' },
            ].map((mote, i) => (
              <span
                key={i}
                className="animate-mote-rise absolute w-1.5 h-1.5 rounded-full bg-[#FFE694] shadow-[0_0_8px_#FFD666]"
                style={{
                  left: mote.left,
                  bottom: mote.bottom,
                  animationDelay: mote.delay,
                  animationDuration: mote.dur,
                }}
              />
            ))}
          </div>

          <div className="relative z-10 flex flex-col items-center -mt-4">
            <div className="tv-gold-pill tv-fs-info-pill px-[1.3em] py-[0.35em] rounded-full mb-3.5">
              <span className="text-[#071A12] font-extrabold tracking-[0.07em] uppercase whitespace-nowrap">
                MIHRAB CONNECT BOARD
              </span>
            </div>

            <h3 className="tv-fs-info-mosque font-serif-display font-medium text-white leading-[1.18] tracking-[0.01em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] max-w-[9.5em] text-balance">
              {config.mosqueName}
            </h3>

            <GoldDiamondDivider className="w-48 lg:w-56 my-3.5" />

            <p className="tv-fs-info-body text-[#F1F6F3] font-medium leading-relaxed max-w-[18em] drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
              {config.infoAnnouncementText}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
