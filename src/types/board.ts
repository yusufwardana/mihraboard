export type PrayerKey = 'subuh' | 'terbit' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';

export interface PrayerScheduleItem {
  key: PrayerKey;
  label: string;
  time: string; // HH:mm
  iqamahMinutes: number | null; // null for Terbit
}

export type BoardMode = 'NORMAL' | 'ADZAN' | 'IQAMAH' | 'SHOLAT';
export type MurotalStatus = 'SIAGA' | 'MEMUTAR' | 'NONAKTIF';
export type InfoSlideMode = 'welcome' | 'transparency' | 'announcement';
export type DisplayModePreference = 'auto' | 'mobile' | 'tablet' | 'desktop' | 'tv';
export type ResolvedDisplayMode = 'mobile' | 'tablet' | 'desktop' | 'tv';

export interface TransparencyEntry {
  id: string;
  label: string;
  amount: string;
  note: string;
}

export interface BoardConfig {
  mosqueName: string;
  mosqueAddress: string;
  hijriDateLabel: string;
  hijriSourceNote: string;
  mode: BoardMode;
  murotalStatus: MurotalStatus;
  isOnline: boolean;
  timezoneLabel: string;
  useSnapshotTime: boolean;
  snapshotIso: string;
  autoSyncClock?: boolean;
  clockOffsetSeconds?: number;
  displayMode?: DisplayModePreference;
  adzanAudioEnabled?: boolean;
  prayers: PrayerScheduleItem[];
  bigDayTitle: string;
  bigDayDaysLeft: number;
  bigDayDateText: string;
  murotalTitle: string;
  murotalLeadMinutes: number;
  murotalTargetPrayer: string;
  murotalStartTime: string;
  murotalTrackInfo: string;
  murotalOfflineNote: string;
  infoAnnouncementText: string;
  tickerText: string;
  transparencyEntries: TransparencyEntry[];
  transparencyUpdatedAt: string;
}
