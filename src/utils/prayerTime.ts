import { BoardConfig, PrayerKey, PrayerScheduleItem } from '../types/board';

const INDONESIAN_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const HIJRI_MONTHS_ID: Record<number, string> = {
  1: 'Muharram',
  2: 'Safar',
  3: 'Rabiulawal',
  4: 'Rabiulakhir',
  5: 'Jumadilawal',
  6: 'Jumadilakhir',
  7: 'Rajab',
  8: 'Syaban',
  9: 'Ramadan',
  10: 'Syawal',
  11: 'Zulkaidah',
  12: 'Zulhijah',
};

export interface JakartaDateTimeParts {
  year: number;
  month: number; // 1-12
  day: number;
  weekdayIndex: number; // 0-6
  hours: number;
  minutes: number;
  seconds: number;
  hhmm: string;
  ss: string;
  formattedDate: string; // e.g. "Sabtu, 5 Desember 2026"
  timeZoneLabel: string;
}

export function resolveTimeZone(timezoneLabel?: string): {
  ianaTimeZone: string | undefined;
  displayLabel: string;
} {
  const normalized = (timezoneLabel ?? 'WIB').trim().toUpperCase();
  if (normalized === 'WIB') {
    return { ianaTimeZone: 'Asia/Jakarta', displayLabel: 'WIB' };
  }
  if (normalized === 'WITA') {
    return { ianaTimeZone: 'Asia/Makassar', displayLabel: 'WITA' };
  }
  if (normalized === 'WIT') {
    return { ianaTimeZone: 'Asia/Jayapura', displayLabel: 'WIT' };
  }
  if (normalized === 'LOKAL' || normalized === 'LOCAL' || normalized === 'AUTO') {
    const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offsetMin = -new Date().getTimezoneOffset();
    if (offsetMin === 420) return { ianaTimeZone: localTz, displayLabel: 'WIB' };
    if (offsetMin === 480) return { ianaTimeZone: localTz, displayLabel: 'WITA' };
    if (offsetMin === 540) return { ianaTimeZone: localTz, displayLabel: 'WIT' };
    const sign = offsetMin >= 0 ? '+' : '-';
    const absH = Math.floor(Math.abs(offsetMin) / 60);
    const absM = Math.abs(offsetMin) % 60;
    const label = absM === 0 ? `UTC${sign}${absH}` : `UTC${sign}${absH}:${String(absM).padStart(2, '0')}`;
    return { ianaTimeZone: localTz, displayLabel: label };
  }
  return { ianaTimeZone: 'Asia/Jakarta', displayLabel: timezoneLabel?.trim() || 'WIB' };
}

export function getJakartaParts(
  date: Date,
  timezoneLabel = 'WIB'
): JakartaDateTimeParts {
  const { ianaTimeZone, displayLabel } = resolveTimeZone(timezoneLabel);

  const formatter = new Intl.DateTimeFormat('en-US', {
    ...(ianaTimeZone ? { timeZone: ianaTimeZone } : {}),
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = p.value;
    }
  }

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const hours = Number(map.hour) % 24;
  const minutes = Number(map.minute);
  const seconds = Number(map.second);

  const weekdayShortMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const weekdayIndex = weekdayShortMap[map.weekday] ?? 0;

  const pad = (n: number) => String(n).padStart(2, '0');
  const hhmm = `${pad(hours)}:${pad(minutes)}`;
  const ss = pad(seconds);
  const formattedDate = `${INDONESIAN_DAYS[weekdayIndex]}, ${day} ${INDONESIAN_MONTHS[month - 1]} ${year}`;

  return {
    year,
    month,
    day,
    weekdayIndex,
    hours,
    minutes,
    seconds,
    hhmm,
    ss,
    formattedDate,
    timeZoneLabel: displayLabel,
  };
}

export function formatHijriDate(date: Date, timezoneLabel = 'WIB'): string | null {
  try {
    const { ianaTimeZone } = resolveTimeZone(timezoneLabel);
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      ...(ianaTimeZone ? { timeZone: ianaTimeZone } : {}),
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = fmt.formatToParts(date);
    const map: Record<string, string> = {};
    for (const p of parts) {
      if (p.type !== 'literal') map[p.type] = p.value;
    }
    const day = Number(map.day);
    const monthNum = Number(map.month);
    const year = Number(map.year);
    const monthName = HIJRI_MONTHS_ID[monthNum];
    if (!day || !monthName || !year) return null;
    return `${day} ${monthName} ${year} H`;
  } catch {
    return null;
  }
}

export function computeMurotalStartTime(
  prayers: PrayerScheduleItem[],
  targetPrayer: string,
  leadMinutes: number,
  fallback = '17:36'
): string {
  const normalizedTarget = targetPrayer.trim().toLowerCase();
  const match = prayers.find(
    (p) =>
      p.label.trim().toLowerCase() === normalizedTarget ||
      p.key.toLowerCase() === normalizedTarget
  );
  if (!match || !/^\d{2}:\d{2}/.test(match.time)) return fallback;
  const [hh, mm] = match.time.split(':').map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return fallback;
  const totalMinutes = ((hh * 60 + mm - leadMinutes) % 1440 + 1440) % 1440;
  const outH = Math.floor(totalMinutes / 60);
  const outM = totalMinutes % 60;
  return `${String(outH).padStart(2, '0')}:${String(outM).padStart(2, '0')}`;
}

export interface NextPrayerInfo {
  prayer: PrayerScheduleItem;
  countdownFormatted: string;
  totalSecondsRemaining: number;
  phaseLabel: string;
  iqamahMinutes: number;
}

function parseTimeToSeconds(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr) || 0;
  const m = Number(mStr) || 0;
  return h * 3600 + m * 60;
}

export function formatDurationHMS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function getNextPrayerInfo(
  nowParts: JakartaDateTimeParts,
  config: BoardConfig
): NextPrayerInfo {
  const nowSeconds = nowParts.hours * 3600 + nowParts.minutes * 60 + nowParts.seconds;

  // Determine the next prayer (skipping Terbit for adzan countdown)
  const adzanPrayers = config.prayers.filter((p) => p.key !== 'terbit');
  const sorted = [...adzanPrayers].sort(
    (a, b) => parseTimeToSeconds(a.time) - parseTimeToSeconds(b.time)
  );

  let nextPrayer = sorted[0];
  let diffSeconds = 0;

  const upcoming = sorted.find((p) => parseTimeToSeconds(p.time) > nowSeconds);
  if (upcoming) {
    nextPrayer = upcoming;
    diffSeconds = parseTimeToSeconds(upcoming.time) - nowSeconds;
  } else {
    // Wrap to Subuh tomorrow
    nextPrayer = sorted[0];
    diffSeconds = 24 * 3600 - nowSeconds + parseTimeToSeconds(nextPrayer.time);
  }

  // Handle simulated board modes (ADZAN / IQAMAH / SHOLAT)
  if (config.mode === 'ADZAN') {
    return {
      prayer: nextPrayer,
      countdownFormatted: '00:03:20',
      totalSecondsRemaining: 200,
      phaseLabel: 'WAKTU ADZAN',
      iqamahMinutes: nextPrayer.iqamahMinutes ?? 10,
    };
  }

  if (config.mode === 'IQAMAH') {
    const iqMin = nextPrayer.iqamahMinutes ?? 10;
    return {
      prayer: nextPrayer,
      countdownFormatted: `00:${String(iqMin).padStart(2, '0')}:00`,
      totalSecondsRemaining: iqMin * 60,
      phaseLabel: 'MENUJU IQAMAH',
      iqamahMinutes: iqMin,
    };
  }

  if (config.mode === 'SHOLAT') {
    return {
      prayer: nextPrayer,
      countdownFormatted: '00:00:00',
      totalSecondsRemaining: 0,
      phaseLabel: 'SEDANG SHOLAT',
      iqamahMinutes: nextPrayer.iqamahMinutes ?? 10,
    };
  }

  return {
    prayer: nextPrayer,
    countdownFormatted: formatDurationHMS(diffSeconds),
    totalSecondsRemaining: diffSeconds,
    phaseLabel: 'MENUJU ADZAN',
    iqamahMinutes: nextPrayer.iqamahMinutes ?? 10,
  };
}

export function getActivePrayerKey(nextPrayer: PrayerScheduleItem): PrayerKey {
  return nextPrayer.key;
}
