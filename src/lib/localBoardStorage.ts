/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Shared localStorage persistence and cross-view sync helpers for
 * Mihrab Connect Board when running in Local Mode (without Supabase env vars).
 */

import { DEFAULT_BOARD_CONFIG } from '../data/defaultBoardData';
import { BoardConfig, TransparencyEntry } from '../types/board';

export const BOARD_STORAGE_KEY = 'mihrab_connect_board_config_v1';
export const LOCAL_ANNOUNCEMENTS_KEY = 'mihrab_connect_local_announcements_v1';
export const LOCAL_CONFIG_UPDATED_EVENT = 'mihrab-local-config-updated';

export interface LocalAnnouncementItem {
  id: string;
  title: string;
  body: string;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  sortOrder: number;
}

export function loadLocalBoardConfig(): BoardConfig {
  try {
    const saved = localStorage.getItem(BOARD_STORAGE_KEY);
    if (!saved) return DEFAULT_BOARD_CONFIG;
    const parsed = JSON.parse(saved) as Partial<BoardConfig>;
    return {
      ...DEFAULT_BOARD_CONFIG,
      ...parsed,
      prayers:
        Array.isArray(parsed.prayers) && parsed.prayers.length > 0
          ? parsed.prayers
          : DEFAULT_BOARD_CONFIG.prayers,
      transparencyEntries:
        Array.isArray(parsed.transparencyEntries) &&
        parsed.transparencyEntries.length > 0
          ? parsed.transparencyEntries
          : DEFAULT_BOARD_CONFIG.transparencyEntries,
    };
  } catch {
    return DEFAULT_BOARD_CONFIG;
  }
}

export function saveLocalBoardConfig(next: BoardConfig): BoardConfig {
  try {
    localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(LOCAL_CONFIG_UPDATED_EVENT));
  } catch {
    // Ignore storage quota or private-mode errors
  }
  return next;
}

export function resetLocalBoardConfig(): BoardConfig {
  try {
    localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(DEFAULT_BOARD_CONFIG));
    localStorage.removeItem(LOCAL_ANNOUNCEMENTS_KEY);
    window.dispatchEvent(new CustomEvent(LOCAL_CONFIG_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_BOARD_CONFIG;
}

export function loadLocalAnnouncements(): LocalAnnouncementItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_ANNOUNCEMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalAnnouncementItem[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalAnnouncements(items: LocalAnnouncementItem[]): void {
  try {
    localStorage.setItem(LOCAL_ANNOUNCEMENTS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function pickActiveAnnouncementText(
  items: LocalAnnouncementItem[]
): string | null {
  const now = Date.now();
  const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
  const active = sorted.find((row) => {
    if (!row.isActive) return false;
    if (row.startsAt && Date.parse(row.startsAt) > now) return false;
    if (row.endsAt && Date.parse(row.endsAt) < now) return false;
    return true;
  });
  if (!active) return null;
  const title = active.title.trim();
  const body = active.body.trim();
  if (title && body) return `${title} — ${body}`;
  return body || title || null;
}

/**
 * Parses formatted Rupiah strings such as:
 * "Rp 24.850.000" -> 24850000
 * "+ Rp 3.420.000" -> 3420000
 * "- Rp 1.150.000" -> -1150000
 */
export function parseRupiahAmount(formatted: string): number {
  const trimmed = formatted.trim();
  const negative = trimmed.startsWith('-');
  const digits = trimmed.replace(/[^\d]/g, '');
  if (!digits) return 0;
  const num = Number(digits);
  if (Number.isNaN(num)) return 0;
  return negative ? -num : num;
}

export function formatRupiahAmount(amount: number, signed: boolean): string {
  const grouped = new Intl.NumberFormat('id-ID').format(Math.abs(amount));
  if (amount < 0) return `- Rp ${grouped}`;
  if (signed && amount > 0) return `+ Rp ${grouped}`;
  return `Rp ${grouped}`;
}

export function rebuildTransparencyWithTotal(
  items: TransparencyEntry[],
  totalNote = 'Siap disalurkan untuk kemakmuran masjid'
): TransparencyEntry[] {
  const cleanItems = items.filter((e) => e.id !== 'saldo-akhir');
  const total = cleanItems.reduce(
    (sum, entry) => sum + parseRupiahAmount(entry.amount),
    0
  );
  return [
    ...cleanItems,
    {
      id: 'saldo-akhir',
      label: 'Total Saldo Kas Masjid Saat Ini',
      amount: formatRupiahAmount(total, false),
      note: totalNote,
    },
  ];
}
