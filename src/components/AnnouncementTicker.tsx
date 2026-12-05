import React from 'react';
import { Volume2 } from 'lucide-react';
import { IslamicLatticeCorner } from './Ornaments';

interface AnnouncementTickerProps {
  text: string;
}

export const AnnouncementTicker: React.FC<AnnouncementTickerProps> = ({ text }) => {
  return (
    <footer
      aria-label="Pengumuman Berjalan"
      className="tv-area-ticker tv-ticker-grid relative z-10 w-full rounded-2xl overflow-hidden border border-[#D9AC4A]/65 bg-gradient-to-r from-[#071812]/95 via-[#0B231A]/95 to-[#06140F]/95 shadow-[0_8px_28px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,228,150,0.22)]"
    >
      {/* Column 1: Left Solid Gold PENGUMUMAN Tab */}
      <div className="tv-gold-pill tv-fs-ticker-label h-full px-4 lg:px-6 flex items-center gap-[0.65em] rounded-r-full">
        <Volume2 className="w-[1.35em] h-[1.35em] text-[#091A13] shrink-0" strokeWidth={2.4} />
        <span className="text-[#091A13] font-extrabold tracking-[0.06em] uppercase whitespace-nowrap">
          PENGUMUMAN
        </span>
      </div>

      {/* Column 2: Vertical Gold Hairline Separator */}
      <div className="w-[1.5px] h-7 bg-[#E7BC56]/75 mx-4" />

      {/* Column 3: Smooth Continuous Running Ticker */}
      <div className="overflow-hidden relative flex items-center pr-24 min-w-0">
        <div className="animate-ticker tv-fs-ticker-text text-[#F2F6FC] font-medium">
          <span className="pr-12">{text}</span>
          <span className="pr-12 text-[#F4C960]" aria-hidden="true">◆</span>
          <span className="pr-12">{text}</span>
          <span className="pr-12 text-[#F4C960]" aria-hidden="true">◆</span>
          <span className="pr-12">{text}</span>
          <span className="pr-12 text-[#F4C960]" aria-hidden="true">◆</span>
          <span className="pr-12">{text}</span>
          <span className="pr-12 text-[#F4C960]" aria-hidden="true">◆</span>
        </div>
      </div>

      {/* Right Decorative Islamic Lattice Fade */}
      <IslamicLatticeCorner className="pointer-events-none absolute right-0 top-0 bottom-0 h-full w-48 lg:w-64" />
    </footer>
  );
};
