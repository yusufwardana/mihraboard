/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Settings } from 'lucide-react';
import { AnnouncementTicker } from './components/AnnouncementTicker';
import { BoardHeader } from './components/BoardHeader';
import { BoardSettingsDrawer } from './components/BoardSettingsDrawer';
import { CenterMihrabSection } from './components/CenterMihrabSection';
import { InfoMasjidCard } from './components/InfoMasjidCard';
import { MosqueCanvas3D } from './components/MosqueCanvas3D';
import { BackgroundMosqueScene } from './components/Ornaments';
import { PrayerScheduleCard } from './components/PrayerScheduleCard';
import { Scene3DControlDock } from './components/Scene3DControlDock';
import { DEFAULT_BOARD_CONFIG } from './data/defaultBoardData';
import { useBoardData } from './hooks/useBoardData';
import { useDisplayMode } from './hooks/useDisplayMode';
import {
  BOARD_STORAGE_KEY,
  LOCAL_CONFIG_UPDATED_EVENT,
  loadLocalBoardConfig,
} from './lib/localBoardStorage';
import AdminPage from './pages/AdminPage';
import { CameraPresetKey, LightingPresetKey } from './three/mosqueScene';
import { getPhaseLabelForHour } from './three/skyDome';
import { BoardConfig, InfoSlideMode } from './types/board';
import { getActivePrayerKey, getJakartaParts, getNextPrayerInfo } from './utils/prayerTime';
import { autoSyncClockWithServer } from './utils/timeSync';
import { useTvRemoteNavigation } from './utils/tvRemoteNav';
import { playAdzanReminderChime } from './utils/adzanAudio';

const PRESET_PHASE_LABELS: Record<Exclude<LightingPresetKey, 'auto'>, string> = {
  subuh: 'Subuh / Fajar',
  dzuhur: 'Siang / Dzuhur',
  ashar: 'Sore / Ashar',
  maghrib: 'Senja / Maghrib',
  malam: 'Malam / Isya',
};

const PRESET_HOUR_VALUES: Record<Exclude<LightingPresetKey, 'auto'>, number> = {
  subuh: 4.55,
  dzuhur: 12.25,
  ashar: 15.65,
  maghrib: 18.0,
  malam: 21.2,
};

export default function App() {
  // Hash routing: #/admin renders the admin page, anything else the board.
  // (No router dependency — a plain /admin path would 404 on static hosting.)
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const [config, setConfig] = useState<BoardConfig>(() => loadLocalBoardConfig());

  const [now, setNow] = useState<Date>(() => new Date());
  const [serverOffsetMs, setServerOffsetMs] = useState<number>(0);
  const [slideMode, setSlideMode] = useState<InfoSlideMode>('welcome');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Live data from Supabase (falls back to DEFAULT_BOARD_CONFIG offline).
  // The DB is the source of truth: when the remote config arrives or changes
  // (including via Realtime), it replaces the local state. Drawer edits made
  // after that still apply on top until the next remote change.
  const board = useBoardData();
  const remoteConfigRef = useRef<BoardConfig | null>(null);
  useEffect(() => {
    if (board.source !== 'supabase' || board.loading) return;
    const next = board.config;
    if (
      remoteConfigRef.current &&
      JSON.stringify(remoteConfigRef.current) === JSON.stringify(next)
    ) {
      return;
    }
    remoteConfigRef.current = next;
    setConfig(next);
  }, [board.config, board.loading, board.source]);

  // Three.js 3D Sanctuary State (sky automatically interprets live clock by default)
  const [viewMode, setViewMode] = useState<'board' | 'scene3d'>('board');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>('facade');
  const [lightingMood, setLightingMood] = useState<LightingPresetKey>('auto');
  const [manualSunHour, setManualSunHour] = useState<number | null>(null);
  const [autoRotate3D, setAutoRotate3D] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  // Persist config changes
  useEffect(() => {
    try {
      localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage write error
    }
  }, [config]);

  // Keep board state synchronized with changes made in Local Admin (#/admin) or another tab
  useEffect(() => {
    if (board.source === 'supabase') return;
    const syncFromStorage = () => {
      setConfig(loadLocalBoardConfig());
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === BOARD_STORAGE_KEY) syncFromStorage();
    };
    window.addEventListener(LOCAL_CONFIG_UPDATED_EVENT, syncFromStorage);
    window.addEventListener('storage', onStorage);
    if (hash !== '#/admin' && !hash.startsWith('#/admin/')) {
      syncFromStorage();
    }
    return () => {
      window.removeEventListener(LOCAL_CONFIG_UPDATED_EVENT, syncFromStorage);
      window.removeEventListener('storage', onStorage);
    };
  }, [board.source, hash]);

  // Background server clock calibration when autoSyncClock is enabled
  useEffect(() => {
    if (config.autoSyncClock === false) {
      setServerOffsetMs(0);
      return;
    }
    let cancelled = false;
    void autoSyncClockWithServer().then((res) => {
      if (!cancelled) setServerOffsetMs(res.offsetMs);
    });
    return () => {
      cancelled = true;
    };
  }, [config.autoSyncClock]);

  const effectiveOffsetMs =
    (config.autoSyncClock === false ? 0 : serverOffsetMs) +
    (config.clockOffsetSeconds ?? 0) * 1000;

  // Exact second-aligned clock tick + instant refresh on tab focus/visibility
  useEffect(() => {
    let timerId = 0;
    const scheduleTick = () => {
      const current = new Date();
      setNow(current);
      const adjustedMs = current.getTime() + effectiveOffsetMs;
      const delay = 1000 - (((adjustedMs % 1000) + 1000) % 1000);
      timerId = window.setTimeout(scheduleTick, Math.max(50, delay + 10));
    };
    const handleResume = () => {
      window.clearTimeout(timerId);
      scheduleTick();
    };
    scheduleTick();
    window.addEventListener('focus', handleResume);
    document.addEventListener('visibilitychange', handleResume);
    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('focus', handleResume);
      document.removeEventListener('visibilitychange', handleResume);
    };
  }, [effectiveOffsetMs]);

  const { resolvedMode, autoDetectedMode } = useDisplayMode(
    config.displayMode ?? 'auto'
  );

  const handleRemoteBack = useCallback((): boolean => {
    if (settingsOpen) {
      setSettingsOpen(false);
      return true;
    }
    if (hash === '#/admin' || hash.startsWith('#/admin/')) {
      window.location.hash = '#';
      return true;
    }
    if (viewMode === 'scene3d') {
      setViewMode('board');
      return true;
    }
    return false;
  }, [hash, settingsOpen, viewMode]);

  useTvRemoteNavigation({ onBack: handleRemoteBack });

  // Keyboard shortcuts: 's' settings, 'f' fullscreen, '3' toggle 3D scene, 'h' collapse 3D dock
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      const key = e.key.toLowerCase();
      if (key === 's') {
        setSettingsOpen((prev) => !prev);
      } else if (key === 'f') {
        toggleFullscreen();
      } else if (key === '3') {
        setViewMode((prev) => (prev === 'board' ? 'scene3d' : 'board'));
      } else if (key === 'h') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked in embedded iframe
    }
  };

  const activeDate = useMemo(() => {
    if (config.useSnapshotTime) {
      return new Date(config.snapshotIso);
    }
    return new Date(now.getTime() + effectiveOffsetMs);
  }, [config.useSnapshotTime, config.snapshotIso, now, effectiveOffsetMs]);

  const timeParts = useMemo(
    () => getJakartaParts(activeDate, config.timezoneLabel),
    [activeDate, config.timezoneLabel]
  );

  const lastChimeKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (config.adzanAudioEnabled === false) return;
    const currentHHMM = timeParts.hhmm;
    const currentSec = timeParts.seconds;
    if (currentSec <= 3) {
      const matchingPrayer = config.prayers.find(
        (p) => p.key !== 'terbit' && p.time === currentHHMM
      );
      if (matchingPrayer) {
        const chimeKey = `${currentHHMM}-${matchingPrayer.key}`;
        if (lastChimeKeyRef.current !== chimeKey) {
          lastChimeKeyRef.current = chimeKey;
          playAdzanReminderChime();
        }
      }
    }
  }, [timeParts.hhmm, timeParts.seconds, config.prayers, config.adzanAudioEnabled]);

  const timeOfDayHour = useMemo(
    () => timeParts.hours + timeParts.minutes / 60 + timeParts.seconds / 3600,
    [timeParts]
  );
  const activeSunHour =
    manualSunHour !== null
      ? manualSunHour
      : lightingMood === 'auto'
        ? timeOfDayHour
        : PRESET_HOUR_VALUES[lightingMood];
  const effectiveLightingMood: LightingPresetKey =
    manualSunHour !== null ? 'auto' : lightingMood;
  const activeSkyPhaseLabel =
    manualSunHour !== null
      ? getPhaseLabelForHour(manualSunHour)
      : lightingMood === 'auto'
        ? getPhaseLabelForHour(timeOfDayHour)
        : PRESET_PHASE_LABELS[lightingMood];

  const nextPrayerInfo = useMemo(
    () => getNextPrayerInfo(timeParts, config),
    [timeParts, config]
  );
  const activePrayerKey = getActivePrayerKey(nextPrayerInfo.prayer);

  const handleToggleSlide = () => {
    setSlideMode((prev) => (prev === 'transparency' ? 'welcome' : 'transparency'));
  };

  const handleReset = () => {
    // Restore the DB-fetched config when available, else the hardcoded default.
    setConfig(remoteConfigRef.current ?? DEFAULT_BOARD_CONFIG);
    try {
      localStorage.removeItem(BOARD_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  // Hash-routed admin page (checked after all hooks above).
  if (
    hash === '#/admin' ||
    hash.startsWith('#/admin/') ||
    hash.includes('type=recovery')
  ) {
    return <AdminPage />;
  }

  const isWidescreenFixed =
    resolvedMode === 'desktop' || resolvedMode === 'tv';

  return (
    <div
      className={`relative w-full bg-[#06110D] select-none ${
        isWidescreenFixed ? 'h-dvh overflow-hidden' : 'min-h-dvh overflow-x-hidden'
      }`}
    >
      {/* Persistent Full-Bleed Three.js 3D Mosque Sanctuary + Time-Aware Animated Sky */}
      <MosqueCanvas3D
        cameraPreset={cameraPreset}
        lightingMood={effectiveLightingMood}
        timeOfDayHour={activeSunHour}
        autoRotate={autoRotate3D}
        interactive={viewMode === 'scene3d'}
      />

      {viewMode === 'board' ? (
        <>
          {/* Translucent Emerald-Obsidian Vignette Overlay */}
          <BackgroundMosqueScene />

          {/* Subtle mouse-hover corner settings trigger inside TV safe area */}
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setSettingsOpen(true)}
            className={`fixed z-30 p-2 rounded-full bg-[#0B1E17]/88 border border-[#D9AC4A]/40 text-[#F4C960] opacity-0 hover:opacity-100 transition-opacity duration-200 cursor-pointer ${
              resolvedMode === 'tv' ? 'top-[4.8vh] right-[4.8vw]' : 'top-2 right-2'
            }`}
            title="Pengaturan Papan TV (Shortcut: S)"
            aria-label="Pengaturan Papan TV"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Master Responsive TV CSS Grid Shell */}
          <main className="tv-dashboard-grid relative z-10">
            <BoardHeader
              config={config}
              timeParts={timeParts}
              displayMode={resolvedMode}
              onOpenSettings={() => setSettingsOpen(true)}
              onEnter3DMode={() => setViewMode('scene3d')}
            />

            <div className="tv-area-content tv-content-grid">
              <PrayerScheduleCard
                prayers={config.prayers}
                activePrayerKey={activePrayerKey}
                timezoneLabel={config.timezoneLabel}
              />

              <CenterMihrabSection
                config={config}
                nextPrayerInfo={nextPrayerInfo}
              />

              <InfoMasjidCard
                config={config}
                slideMode={slideMode}
                onToggleSlide={handleToggleSlide}
              />
            </div>

            <AnnouncementTicker text={config.tickerText} />
          </main>
        </>
      ) : (
        /* Unobstructed 3D Sanctuary Viewport + Collapsible Bottom Dock */
        <Scene3DControlDock
          collapsed={dockCollapsed}
          onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
          cameraPreset={cameraPreset}
          onSelectCamera={setCameraPreset}
          lightingMood={lightingMood}
          onSelectLighting={(mood) => {
            setManualSunHour(null);
            setLightingMood(mood);
          }}
          sunHour={activeSunHour}
          manualSunHourActive={manualSunHour !== null}
          onChangeSunHour={(hour) => setManualSunHour(hour)}
          autoRotate={autoRotate3D}
          onToggleAutoRotate={() => setAutoRotate3D((prev) => !prev)}
          onExit3D={() => setViewMode('board')}
          mosqueName={config.mosqueName}
          activeSkyPhaseLabel={activeSkyPhaseLabel}
          timezoneLabel={config.timezoneLabel}
          displayMode={resolvedMode}
        />
      )}

      {/* Discreet Slide-Over Admin Drawer */}
      <BoardSettingsDrawer
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        config={config}
        onChange={setConfig}
        onReset={handleReset}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        resolvedDisplayMode={resolvedMode}
        autoDetectedDisplayMode={autoDetectedMode}
      />
    </div>
  );
}
