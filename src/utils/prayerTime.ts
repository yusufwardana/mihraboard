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
}

export function getJakartaParts(date: Date): JakartaDateTimeParts {
  // Format in Asia/Jakarta (UTC+7 / WIB)
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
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
  };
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

  // Determine the next prayer (skipping Terbit for adzan countdown if needed, or keeping next adzan prayer)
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
