import React from 'react';

export const MihrabBrandLogo: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 72" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="mihrabGold" x1="10" y1="4" x2="54" y2="68" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FCE79C" />
        <stop offset="45%" stopColor="#EBB948" />
        <stop offset="100%" stopColor="#B8811B" />
      </linearGradient>
    </defs>
    {/* Outer pointed Islamic arch */}
    <path
      d="M32 4C22 14 10 22 10 38V64H54V38C54 22 42 14 32 4Z"
      stroke="url(#mihrabGold)"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    {/* Middle arch */}
    <path
      d="M32 14C25 21 17 27 17 39V64H47V39C47 27 39 21 32 14Z"
      stroke="url(#mihrabGold)"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Inner doorway */}
    <path
      d="M32 25C28 29.5 24 33.5 24 41V64H40V41C40 33.5 36 29.5 32 25Z"
      fill="url(#mihrabGold)"
      fillOpacity="0.18"
      stroke="url(#mihrabGold)"
      strokeWidth="2"
    />
    {/* Glowing inner pillar */}
    <rect x="29.5" y="37" width="5" height="27" rx="2" fill="url(#mihrabGold)" />
    {/* Base plinth */}
    <path d="M6 65.5H58" stroke="url(#mihrabGold)" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const MosqueDomeGlyph: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 36 32" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="glyphGold" x1="4" y1="2" x2="32" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FCE79C" />
        <stop offset="55%" stopColor="#E9B644" />
        <stop offset="100%" stopColor="#C18920" />
      </linearGradient>
    </defs>
    {/* Left minaret */}
    <rect x="3" y="13" width="3.5" height="16" rx="0.8" fill="url(#glyphGold)" />
    <path d="M4.75 7.5L2.5 13H7L4.75 7.5Z" fill="url(#glyphGold)" />
    <circle cx="4.75" cy="6" r="1" fill="url(#glyphGold)" />
    {/* Right minaret */}
    <rect x="29.5" y="13" width="3.5" height="16" rx="0.8" fill="url(#glyphGold)" />
    <path d="M31.25 7.5L29 13H33.5L31.25 7.5Z" fill="url(#glyphGold)" />
    <circle cx="31.25" cy="6" r="1" fill="url(#glyphGold)" />
    {/* Main dome */}
    <path
      d="M18 4C18 4 11 9.5 11 16H25C25 9.5 18 4 18 4Z"
      fill="url(#glyphGold)"
    />
    <path d="M18 1.5V4.5" stroke="url(#glyphGold)" strokeWidth="1.6" strokeLinecap="round" />
    {/* Main body with arch door */}
    <path
      d="M8.5 17H27.5V29H20.5V23.5C20.5 21.8 19.4 20.5 18 20.5C16.6 20.5 15.5 21.8 15.5 23.5V29H8.5V17Z"
      fill="url(#glyphGold)"
    />
  </svg>
);

export const GoldDiamondDivider: React.FC<{ className?: string }> = ({ className = 'w-64' }) => (
  <div className={`flex items-center justify-center gap-2 ${className}`} aria-hidden="true">
    <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#E5BA58]/70 to-[#F6D67B]" />
    <span className="w-1 h-1 rounded-full bg-[#F6D67B]/75" />
    <div className="w-2.5 h-2.5 rotate-45 bg-gradient-to-br from-[#FFF0B3] via-[#F2C357] to-[#B57D1A] shadow-[0_0_8px_rgba(245,199,86,0.7)]" />
    <span className="w-1 h-1 rounded-full bg-[#F6D67B]/75" />
    <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#E5BA58]/70 to-[#F6D67B]" />
  </div>
);

export const CrescentMoonIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="moonGold" x1="8" y1="6" x2="38" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF3BD" />
        <stop offset="50%" stopColor="#F4C756" />
        <stop offset="100%" stopColor="#C48B22" />
      </linearGradient>
      <filter id="moonGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <path
      d="M31.5 34.5C22.6 34.5 15.5 27.4 15.5 18.5C15.5 13.7 17.6 9.3 21 6.4C12.9 7.8 6.8 14.9 6.8 23.4C6.8 32.9 14.5 40.6 24 40.6C30.4 40.6 36 37.1 39 31.9C36.7 33.5 34.2 34.5 31.5 34.5Z"
      fill="url(#moonGold)"
      filter="url(#moonGlow)"
    />
  </svg>
);

export const HangingLanternSVG: React.FC<{ className?: string }> = ({ className = 'w-8 h-20' }) => (
  <svg viewBox="0 0 40 100" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="lanternLight" cx="50%" cy="55%" r="50%">
        <stop offset="0%" stopColor="#FFF7C2" />
        <stop offset="55%" stopColor="#F5C044" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#F5C044" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="lanternMetal" x1="10" y1="20" x2="30" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F8D878" />
        <stop offset="100%" stopColor="#B87E1A" />
      </linearGradient>
    </defs>
    {/* Chain */}
    <line x1="20" y1="0" x2="20" y2="30" stroke="#E7BC56" strokeWidth="1.4" strokeDasharray="3 2" />
    {/* Outer glow */}
    <circle cx="20" cy="58" r="19" fill="url(#lanternLight)" />
    {/* Top cap */}
    <path d="M20 29L13 38H27L20 29Z" fill="url(#lanternMetal)" />
    {/* Glass body */}
    <path d="M12 39H28L25 71H15L12 39Z" fill="#FFE78C" fillOpacity="0.82" stroke="url(#lanternMetal)" strokeWidth="1.8" />
    <line x1="20" y1="39" x2="20" y2="71" stroke="#B87E1A" strokeWidth="1.2" />
    {/* Bottom finial */}
    <path d="M14 71H26L20 82L14 71Z" fill="url(#lanternMetal)" />
    <circle cx="20" cy="85" r="1.8" fill="#F8D878" />
  </svg>
);

export const EmeraldMosqueSilhouette: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 480 180" fill="none" preserveAspectRatio="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="emeraldDomeGlow" cx="50%" cy="70%" r="55%">
        <stop offset="0%" stopColor="#A9E34B" stopOpacity="0.55" />
        <stop offset="50%" stopColor="#2FB364" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#083A24" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="emeraldSilhouette" x1="0" y1="30" x2="0" y2="180" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#093B25" stopOpacity="0.88" />
        <stop offset="100%" stopColor="#031D12" stopOpacity="0.98" />
      </linearGradient>
    </defs>
    {/* Warm emerald/gold radial light behind domes */}
    <ellipse cx="240" cy="145" rx="220" ry="110" fill="url(#emeraldDomeGlow)" />
    {/* Background domes */}
    <path
      d="M0 180V136H34L42 108L50 136H78V118C78 100 94 88 108 88C122 88 138 100 138 118V136H172V112C172 78 208 46 240 28C272 46 308 78 308 112V136H342V118C342 100 358 88 372 88C386 88 402 100 402 118V136H430L438 108L446 136H480V180H0Z"
      fill="url(#emeraldSilhouette)"
    />
    {/* Minarets */}
    <rect x="148" y="64" width="12" height="80" fill="#062B1A" />
    <path d="M154 38L146 64H162L154 38Z" fill="#062B1A" />
    <line x1="154" y1="30" x2="154" y2="39" stroke="#C7DA63" strokeWidth="1.5" />

    <rect x="320" y="64" width="12" height="80" fill="#062B1A" />
    <path d="M326 38L318 64H334L326 38Z" fill="#062B1A" />
    <line x1="326" y1="30" x2="326" y2="39" stroke="#C7DA63" strokeWidth="1.5" />

    {/* Center spire */}
    <line x1="240" y1="12" x2="240" y2="29" stroke="#E4D468" strokeWidth="2" />
    <circle cx="240" cy="12" r="2" fill="#F2E27A" />
  </svg>
);

export const BackgroundMosqueScene: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-hidden="true">
    {/* Translucent royal sapphire vignette letting the animated time-of-day sky breathe behind */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 50% 34%, rgba(8, 24, 58, 0.16) 0%, rgba(5, 16, 44, 0.44) 50%, rgba(3, 10, 28, 0.72) 100%)',
      }}
    />
    {/* Subtle warm golden halo behind center arch apex */}
    <div
      className="absolute left-1/2 top-[22%] -translate-x-1/2 w-[480px] h-[220px] rounded-full blur-3xl opacity-35"
      style={{
        background: 'radial-gradient(circle, rgba(246, 200, 86, 0.55) 0%, rgba(212, 152, 42, 0.14) 55%, transparent 100%)',
      }}
    />
    {/* Translucent mosque skyline silhouette across upper/middle canvas */}
    <svg
      viewBox="0 0 1920 1080"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full opacity-[0.22]"
    >
      <defs>
        <linearGradient id="skylineGrad" x1="0" y1="150" x2="0" y2="900" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B4F9E" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#040D22" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Left distant domes */}
      <path
        d="M120 740V460C120 390 195 340 245 310C295 340 370 390 370 460V740H120Z"
        fill="url(#skylineGrad)"
      />
      <rect x="75" y="230" width="22" height="510" fill="url(#skylineGrad)" />
      <path d="M86 155L70 230H102L86 155Z" fill="url(#skylineGrad)" />
      {/* Center-right minarets & domes */}
      <rect x="1150" y="185" width="20" height="520" fill="url(#skylineGrad)" />
      <path d="M1160 115L1146 185H1174L1160 115Z" fill="url(#skylineGrad)" />
      <rect x="1220" y="220" width="24" height="500" fill="url(#skylineGrad)" />
      <path d="M1232 140L1215 220H1249L1232 140Z" fill="url(#skylineGrad)" />
      <path
        d="M1275 740V430C1275 345 1370 285 1445 250C1520 285 1615 345 1615 430V740H1275Z"
        fill="url(#skylineGrad)"
      />
      <rect x="1660" y="190" width="26" height="550" fill="url(#skylineGrad)" />
      <path d="M1673 105L1654 190H1692L1673 105Z" fill="url(#skylineGrad)" />
      <path
        d="M1705 740V480C1705 420 1765 375 1825 350C1885 375 1920 420 1920 480V740H1705Z"
        fill="url(#skylineGrad)"
      />
    </svg>
    {/* Subtle starlight particles */}
    <svg viewBox="0 0 1920 1080" fill="none" className="absolute inset-0 w-full h-full opacity-45">
      <circle cx="290" cy="145" r="1.5" fill="#FDE6A8" />
      <circle cx="445" cy="95" r="1.2" fill="#FDE6A8" />
      <circle cx="670" cy="175" r="1.4" fill="#FDE6A8" />
      <circle cx="1180" cy="150" r="1.3" fill="#FDE6A8" />
      <circle cx="1365" cy="90" r="1.6" fill="#FDE6A8" />
      <circle cx="1520" cy="175" r="1.2" fill="#FDE6A8" />
      <circle cx="960" cy="130" r="1.8" fill="#FFF3C8" />
      <circle cx="880" cy="180" r="1.1" fill="#FDE6A8" />
      <circle cx="1040" cy="190" r="1.2" fill="#FDE6A8" />
    </svg>
  </div>
);

export const IslamicLatticeCorner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 260 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="latticeFade" x1="0" y1="0" x2="260" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#5890D8" stopOpacity="0" />
        <stop offset="45%" stopColor="#6EA8E8" stopOpacity="0.45" />
        <stop offset="85%" stopColor="#E6B954" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#E6B954" stopOpacity="0.2" />
      </linearGradient>
    </defs>
    <g stroke="url(#latticeFade)" strokeWidth="1.2">
      {/* Geometric interlocking 8-point star / diamond lattice */}
      {[40, 88, 136, 184, 232].map((cx) => (
        <g key={cx}>
          <polygon points={`${cx},6 ${cx + 22},32 ${cx},58 ${cx - 22},32`} />
          <rect x={cx - 15} y="17" width="30" height="30" />
          <circle cx={cx} cy="32" r="7" />
        </g>
      ))}
    </g>
  </svg>
);
