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
      <radialGradient id="emeraldDomeGlow" cx="50%" cy="76%" r="54%">
        <stop offset="0%" stopColor="#D6EC91" stopOpacity="0.42" />
        <stop offset="48%" stopColor="#2FB364" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#083A24" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="emeraldFarSilhouette" x1="0" y1="50" x2="0" y2="180" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0C4A2E" stopOpacity="0.48" />
        <stop offset="100%" stopColor="#041F13" stopOpacity="0.88" />
      </linearGradient>
      <linearGradient id="emeraldSilhouette" x1="0" y1="30" x2="0" y2="180" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#07311E" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#02170D" stopOpacity="0.99" />
      </linearGradient>
    </defs>
    {/* Warm horizon mist behind architectural domes */}
    <ellipse cx="240" cy="148" rx="220" ry="105" fill="url(#emeraldDomeGlow)" />
    {/* Distant layered wing arcades & flanking domes */}
    <path
      d="M0 180V146H54V126C54 112 72 100 88 100C104 100 122 112 122 126V146H358V126C358 112 376 100 392 100C408 100 426 112 426 126V146H480V180H0Z"
      fill="url(#emeraldFarSilhouette)"
    />
    {/* Primary classical main dome & stepped parapet */}
    <path
      d="M0 180V148H154V118H178C184 82 212 52 240 36C268 52 296 82 302 118H326V148H480V180H0Z"
      fill="url(#emeraldSilhouette)"
    />
    {/* Subtle stone colonnade arch cutouts */}
    <path
      d="M174 176V156C174 148 184 148 184 156V176H174ZM204 176V154C204 145 215 145 215 154V176H204ZM234 176V150C234 140 246 140 246 150V176H234ZM265 176V154C265 145 276 145 276 154V176H265ZM296 176V156C296 148 306 148 306 156V176H296Z"
      fill="#1E7B48"
      fillOpacity="0.22"
    />
    {/* Slender left & right minarets with tiered balconies */}
    <rect x="148" y="62" width="8" height="88" fill="#052617" />
    <rect x="145" y="76" width="14" height="3" fill="#083B24" />
    <path d="M152 38L147 62H157L152 38Z" fill="#052617" />
    <line x1="152" y1="30" x2="152" y2="39" stroke="#D5C878" strokeWidth="1.1" />

    <rect x="324" y="62" width="8" height="88" fill="#052617" />
    <rect x="321" y="76" width="14" height="3" fill="#083B24" />
    <path d="M328 38L323 62H333L328 38Z" fill="#052617" />
    <line x1="328" y1="30" x2="328" y2="39" stroke="#D5C878" strokeWidth="1.1" />

    {/* Delicate center alem finial */}
    <line x1="240" y1="20" x2="240" y2="37" stroke="#E4D47A" strokeWidth="1.4" />
    <circle cx="240" cy="24" r="1.6" fill="#EDE08A" />
  </svg>
);

export const BackgroundMosqueScene: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-hidden="true">
    {/* Velvety multi-stop emerald-obsidian vignette framing the 3D mosque & atmospheric sky */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 95% 85% at 50% 36%, rgba(8, 28, 20, 0.06) 0%, rgba(6, 24, 17, 0.28) 45%, rgba(4, 16, 11, 0.58) 76%, rgba(3, 10, 7, 0.78) 100%)',
      }}
    />
    {/* Soft ambient emerald-to-gold halo behind center mihrab apex */}
    <div
      className="absolute left-1/2 top-[16%] -translate-x-1/2 w-[62vw] max-w-[700px] h-[30vh] max-h-[320px] rounded-full opacity-40"
      style={{
        background:
          'radial-gradient(ellipse at center, rgba(246, 206, 98, 0.34) 0%, rgba(212, 162, 56, 0.16) 32%, rgba(28, 92, 62, 0.12) 58%, transparent 78%)',
      }}
    />
  </div>
);

export const IslamicLatticeCorner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 260 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="latticeFade" x1="0" y1="0" x2="260" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3D9970" stopOpacity="0" />
        <stop offset="45%" stopColor="#52B788" stopOpacity="0.42" />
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
