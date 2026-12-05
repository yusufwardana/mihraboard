/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Loads the board's live data from the standalone Supabase project
 * (mihraboard) and maps it onto BoardConfig:
 * - board_config (id = 1)            -> all scalar fields
 * - prayer_schedules (today, WIB)    -> prayers
 * - announcements (active, ordered)  -> infoAnnouncementText (first one)
 * - transparency_entries (date desc) -> transparencyEntries + computed total
 *
 * Subscribes to Realtime postgres_changes on all four tables and refetches
 * on any change. On any failure — env missing, network down, query error —
 * it falls back to DEFAULT_BOARD_CONFIG so the TV board keeps working
 * offline with the last known-good local data.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_BOARD_CONFIG } from '../data/defaultBoardData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  BoardConfig,
  BoardMode,
  MurotalStatus,
  PrayerKey,
  PrayerScheduleItem,
  TransparencyEntry,
} from '../types/board';
import { getJakartaParts } from '../utils/prayerTime';

export type BoardDataSource = 'supabase' | 'local';

export interface BoardData {
  /** Live config from Supabase, or DEFAULT_BOARD_CONFIG when offline. */
  config: BoardConfig;
  /** True until the first fetch attempt has finished. */
  loading: boolean;
  /** Where `config` came from. */
  source: BoardDataSource;
  /** Re-run the fetch manually (e.g. after a Realtime event). */
  refresh: () => Promise<void>;
}

const PRAYER_KEYS: PrayerKey[] = [
  'subuh',
  'terbit',
  'dzuhur',
  'ashar',
  'maghrib',
  'isya',
];

const BOARD_MODES: BoardMode[] = ['NORMAL', 'ADZAN', 'IQAMAH', 'SHOLAT'];
const MUROTAL_STATUSES: MurotalStatus[] = ['SIAGA', 'MEMUTAR', 'NONAKTIF'];

/* ------------------------------------------------------------------ */
/* DB row shapes (snake_case, as returned by PostgREST)                */
/* ------------------------------------------------------------------ */

interface BoardConfigRow {
  mosque_name: string;
  mosque_address: string;
  hijri_date_label: string;
  hijri_source_note: string;
  mode: string;
  murotal_status: string;
  is_online: boolean;
  timezone_label: string;
  use_snapshot_time: boolean;
  snapshot_iso: string | null;
  big_day_title: string;
  big_day_days_left: number;
  big_day_date_text: string;
  murotal_title: string;
  murotal_lead_minutes: number;
  murotal_target_prayer: string;
  murotal_start_time: string | null;
  murotal_track_info: string;
  murotal_offline_note: string;
  info_announcement_text: string;
  ticker_text: string;
  transparency_updated_at: string;
}

interface PrayerScheduleRow {
  prayer_key: string;
  label: string;
  time: string; // "HH:MM:SS"
  iqamah_minutes: number | null;
}

interface AnnouncementRow {
  title: string;
  body: string;
  starts_at: string | null;
  ends_at: string | null;
}

interface TransparencyEntryRow {
  id: number;
  label: string;
  amount: number | string;
  note: string;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Today's date in Asia/Jakarta as "YYYY-MM-DD". */
function jakartaTodayIso(): string {
  const p = getJakartaParts(new Date());
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** "03:47:00" -> "03:47". Falls back to the raw value when unexpected. */
function toHHMM(time: string): string {
  return /^\d{2}:\d{2}/.test(time) ? time.slice(0, 5) : time;
}

/**
 * 24850000 -> "Rp 24.850.000"
 *  3420000 -> "+ Rp 3.420.000" (signed)
 * -1150000 -> "- Rp 1.150.000"
 */
function formatRupiah(amount: number, signed: boolean): string {
  const grouped = new Intl.NumberFormat('id-ID').format(Math.abs(amount));
  if (amount < 0) return `- Rp ${grouped}`;
  if (signed && amount > 0) return `+ Rp ${grouped}`;
  return `Rp ${grouped}`;
}

function isValidMode(value: string): value is BoardMode {
  return (BOARD_MODES as string[]).includes(value);
}

function isValidMurotalStatus(value: string): value is MurotalStatus {
  return (MUROTAL_STATUSES as string[]).includes(value);
}

/* ------------------------------------------------------------------ */
/* Mapping                                                             */
/* ------------------------------------------------------------------ */

function mapBoardConfig(
  row: BoardConfigRow,
  prayers: PrayerScheduleItem[],
  infoAnnouncementText: string,
  transparencyEntries: TransparencyEntry[]
): BoardConfig {
  return {
    mosqueName: row.mosque_name,
    mosqueAddress: row.mosque_address,
    hijriDateLabel: row.hijri_date_label,
    hijriSourceNote: row.hijri_source_note,
    mode: isValidMode(row.mode) ? row.mode : DEFAULT_BOARD_CONFIG.mode,
    murotalStatus: isValidMurotalStatus(row.murotal_status)
      ? row.murotal_status
      : DEFAULT_BOARD_CONFIG.murotalStatus,
    isOnline: row.is_online,
    timezoneLabel: row.timezone_label || 'WIB',
    useSnapshotTime: row.use_snapshot_time,
    snapshotIso: row.snapshot_iso ?? DEFAULT_BOARD_CONFIG.snapshotIso,
    prayers,
    bigDayTitle: row.big_day_title,
    bigDayDaysLeft: row.big_day_days_left,
    bigDayDateText: row.big_day_date_text,
    murotalTitle: row.murotal_title,
    murotalLeadMinutes: row.murotal_lead_minutes,
    murotalTargetPrayer: row.murotal_target_prayer,
    murotalStartTime: row.murotal_start_time
      ? toHHMM(row.murotal_start_time)
      : DEFAULT_BOARD_CONFIG.murotalStartTime,
    murotalTrackInfo: row.murotal_track_info,
    murotalOfflineNote: row.murotal_offline_note,
    infoAnnouncementText,
    tickerText: row.ticker_text,
    transparencyEntries,
    transparencyUpdatedAt: row.transparency_updated_at,
  };
}

function mapPrayers(rows: PrayerScheduleRow[]): PrayerScheduleItem[] {
  const byKey = new Map<PrayerKey, PrayerScheduleItem>();
  for (const row of rows) {
    if (!(PRAYER_KEYS as string[]).includes(row.prayer_key)) continue;
    byKey.set(row.prayer_key as PrayerKey, {
      key: row.prayer_key as PrayerKey,
      label: row.label,
      time: toHHMM(row.time),
      iqamahMinutes: row.iqamah_minutes,
    });
  }
  // Keep the canonical prayer order; fill any missing key from the default.
  return PRAYER_KEYS.map(
    (key) =>
      byKey.get(key) ??
      DEFAULT_BOARD_CONFIG.prayers.find((p) => p.key === key)!
  );
}

/** Active announcements, earliest sort order first, within their window. */
function pickAnnouncementText(rows: AnnouncementRow[]): string | null {
  const now = Date.now();
  const active = rows.find((row) => {
    if (row.starts_at && Date.parse(row.starts_at) > now) return false;
    if (row.ends_at && Date.parse(row.ends_at) < now) return false;
    return true;
  });
  if (!active) return null;
  const title = active.title.trim();
  const body = active.body.trim();
  if (title && body) return `${title} — ${body}`;
  return body || title || null;
}

function mapTransparencyEntries(rows: TransparencyEntryRow[]): TransparencyEntry[] {
  const entries: TransparencyEntry[] = rows.map((row) => {
    const amount = Number(row.amount);
    return {
      id: String(row.id),
      label: row.label,
      amount: formatRupiah(Number.isNaN(amount) ? 0 : amount, true),
      note: row.note,
    };
  });
  // The board renders the last entry as the total row, so append the
  // computed balance (sum of all entries) to mirror the hardcoded default.
  const total = rows.reduce((sum, row) => {
    const amount = Number(row.amount);
    return sum + (Number.isNaN(amount) ? 0 : amount);
  }, 0);
  entries.push({
    id: 'saldo-akhir',
    label: 'Total Saldo Kas Masjid Saat Ini',
    amount: formatRupiah(total, false),
    note: 'Siap disalurkan untuk kemakmuran masjid',
  });
  return entries;
}

/* ------------------------------------------------------------------ */
/* Fetch                                                               */
/* ------------------------------------------------------------------ */

async function fetchBoardConfig(): Promise<BoardConfig> {
  if (!supabase) throw new Error('Supabase is not configured');
  const today = jakartaTodayIso();
  const [configRes, prayersRes, announcementsRes, entriesRes] = await Promise.all([
    supabase.from('board_config').select('*').eq('id', 1).single(),
    supabase
      .from('prayer_schedules')
      .select('*')
      .eq('prayer_date', today)
      .order('time'),
    supabase
      .from('announcements')
      .select('*')
      .eq('is_active', true)
      .order('sort_order'),
    supabase
      .from('transparency_entries')
      .select('*')
      .order('entry_date', { ascending: false })
      .order('id', { ascending: false }),
  ]);
  for (const res of [configRes, prayersRes, announcementsRes, entriesRes]) {
    if (res.error) throw res.error;
  }

  const row = configRes.data as unknown as BoardConfigRow;
  const prayerRows = (prayersRes.data ?? []) as unknown as PrayerScheduleRow[];
  const announcementRows =
    (announcementsRes.data ?? []) as unknown as AnnouncementRow[];
  const entryRows =
    (entriesRes.data ?? []) as unknown as TransparencyEntryRow[];

  // No schedule published for today yet: keep the default times instead of
  // showing an empty prayer card.
  const prayers =
    prayerRows.length > 0
      ? mapPrayers(prayerRows)
      : DEFAULT_BOARD_CONFIG.prayers;

  return mapBoardConfig(
    row,
    prayers,
    pickAnnouncementText(announcementRows) ?? row.info_announcement_text,
    entryRows.length > 0
      ? mapTransparencyEntries(entryRows)
      : DEFAULT_BOARD_CONFIG.transparencyEntries
  );
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

export function useBoardData(): BoardData {
  const [config, setConfig] = useState<BoardConfig>(DEFAULT_BOARD_CONFIG);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [source, setSource] = useState<BoardDataSource>('local');
  const mountedRef = useRef(true);
  const lastFetchedDateRef = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      if (mountedRef.current) {
        setConfig(DEFAULT_BOARD_CONFIG);
        setSource('local');
        setLoading(false);
      }
      return;
    }
    try {
      const next = await fetchBoardConfig();
      if (!mountedRef.current) return;
      lastFetchedDateRef.current = jakartaTodayIso();
      setConfig(next);
      setSource('supabase');
    } catch {
      // Offline / query failed: keep the board alive on local data.
      if (!mountedRef.current) return;
      setConfig(DEFAULT_BOARD_CONFIG);
      setSource('local');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  // Initial load.
  useEffect(() => {
    mountedRef.current = true;
    void refresh();
    return () => {
      mountedRef.current = false;
    };
  }, [refresh]);

  // Realtime: any change in the four tables refetches the board.
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;
    const channel = client
      .channel('mihraboard-board')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'board_config' },
        () => void refresh()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'prayer_schedules' },
        () => void refresh()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'announcements' },
        () => void refresh()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'transparency_entries' },
        () => void refresh()
      )
      .subscribe();
    return () => {
      void client.removeChannel(channel);
    };
  }, [refresh]);

  // A TV board can stay on past midnight: refetch when the WIB date rolls over.
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const timer = window.setInterval(() => {
      if (lastFetchedDateRef.current !== jakartaTodayIso()) {
        void refresh();
      }
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  return { config, loading, source, refresh };
}
