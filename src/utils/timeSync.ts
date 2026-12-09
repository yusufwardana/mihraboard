/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Network / HTTP-Date time synchronization helper for TV boards whose local
 * system clock may drift or run in a different zone.
 */

export interface TimeSyncResult {
  offsetMs: number;
  source: 'internet' | 'server' | 'device';
}

async function fetchTimeApiOffset(): Promise<number | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3500);
  try {
    const t0 = Date.now();
    const res = await fetch(
      'https://timeapi.io/api/time/current/zone?timeZone=UTC',
      { cache: 'no-store', signal: controller.signal }
    );
    const t1 = Date.now();
    if (!res.ok) return null;
    const data = (await res.json()) as { dateTime?: string };
    if (!data.dateTime) return null;
    const utcString = data.dateTime.endsWith('Z')
      ? data.dateTime
      : `${data.dateTime}Z`;
    const serverMs = Date.parse(utcString);
    if (Number.isNaN(serverMs)) return null;
    const midpointClient = t0 + (t1 - t0) / 2;
    return serverMs - midpointClient;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchOriginHeaderOffset(): Promise<number | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3000);
  try {
    const t0 = Date.now();
    const res = await fetch(window.location.pathname || '/', {
      method: 'HEAD',
      cache: 'no-store',
      signal: controller.signal,
    });
    const t1 = Date.now();
    const dateHeader = res.headers.get('date');
    if (!dateHeader) return null;
    const serverMs = Date.parse(dateHeader);
    if (Number.isNaN(serverMs)) return null;
    const midpointClient = t0 + (t1 - t0) / 2;
    return serverMs - midpointClient;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Automatic background clock calibration on app startup:
 * - Only applies server HTTP Date header when drift is significant (>= 2s)
 *   and reasonable (< 12h) or when the device clock appears uninitialized (< 2024).
 */
export async function autoSyncClockWithServer(): Promise<TimeSyncResult> {
  const serverOffset = await fetchOriginHeaderOffset();
  if (serverOffset !== null) {
    const abs = Math.abs(serverOffset);
    const deviceYear = new Date().getFullYear();
    if (deviceYear < 2024 || (abs >= 2000 && abs <= 12 * 3600 * 1000)) {
      return { offsetMs: Math.round(serverOffset), source: 'server' };
    }
  }
  return { offsetMs: 0, source: 'device' };
}

/**
 * Explicit user-triggered sync: checks public internet NTP time first, then
 * falls back to same-origin server HTTP Date header.
 */
export async function manualSyncClockNow(): Promise<TimeSyncResult> {
  const internetOffset = await fetchTimeApiOffset();
  if (internetOffset !== null) {
    return { offsetMs: Math.round(internetOffset), source: 'internet' };
  }
  const serverOffset = await fetchOriginHeaderOffset();
  if (serverOffset !== null) {
    return { offsetMs: Math.round(serverOffset), source: 'server' };
  }
  return { offsetMs: 0, source: 'device' };
}
