/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Adaptive display mode detector (Mobile / Tablet / Desktop / TV) based on
 * viewport dimensions, aspect ratio, and device interaction capabilities,
 * with manual override support.
 */

import { useEffect, useState } from 'react';
import { DisplayModePreference, ResolvedDisplayMode } from '../types/board';

export function detectDisplayMode(
  width: number,
  height: number
): ResolvedDisplayMode {
  if (width < 768) {
    return 'mobile';
  }

  const aspect = height > 0 ? width / height : 1.77;
  const isPortraitOrSquare = aspect < 1.25;

  if (width < 1024 || (isPortraitOrSquare && width < 1200)) {
    return 'tablet';
  }

  const hasMediaSupport =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function';

  const hasFinePointer =
    hasMediaSupport &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const isCoarseOrNoHover =
    hasMediaSupport &&
    window.matchMedia('(hover: none), (pointer: coarse)').matches;

  const isTvUserAgent =
    typeof navigator !== 'undefined' &&
    /Android TV|GoogleTV|SmartTV|SMART-TV|Tizen|Web0S|BRAVIA|AFT|Shield|TV/i.test(
      navigator.userAgent
    );

  // Standard widescreen TV resolutions: HD 1280x720, FHD 1920x1080, 2K 2560x1440, 4K 3840x2160
  const isStandardTvResolution =
    (width >= 1260 && width <= 1300 && height >= 700 && height <= 740) ||
    width >= 1800;

  if (
    isTvUserAgent ||
    isStandardTvResolution ||
    (isCoarseOrNoHover && width >= 1024 && aspect >= 1.45) ||
    (hasMediaSupport && !hasFinePointer && width >= 1200 && aspect >= 1.55)
  ) {
    return 'tv';
  }

  return 'desktop';
}

export function useDisplayMode(
  preference: DisplayModePreference = 'auto'
): {
  resolvedMode: ResolvedDisplayMode;
  autoDetectedMode: ResolvedDisplayMode;
  viewport: { width: number; height: number };
} {
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1920,
    height: typeof window !== 'undefined' ? window.innerHeight : 1080,
  }));

  useEffect(() => {
    const update = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  const autoDetectedMode = detectDisplayMode(viewport.width, viewport.height);
  const resolvedMode: ResolvedDisplayMode =
    preference === 'auto' ? autoDetectedMode : preference;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-display-mode', resolvedMode);
    root.setAttribute('data-display-pref', preference);
  }, [preference, resolvedMode]);

  return { resolvedMode, autoDetectedMode, viewport };
}
