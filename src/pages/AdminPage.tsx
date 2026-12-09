/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Admin page for the Mihrab Connect Board, routed at #/admin (hash routing —
 * a plain /admin path would 404 on static hosting without rewrites).
 *
 * Auth: Supabase Auth email + password only. No public sign-up form — the
 * first admin account is created in the Supabase dashboard
 * (Authentication → Users → Add user). All writes go through the
 * supabase-js client as the logged-in user; RLS allows authenticated
 * users full write access on the four board tables, anon read-only.
 *
 * Sections: Jadwal sholat, Pengumuman, Kas / transparansi, Pengaturan board.
 */

import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Eye, EyeOff, LogOut, Settings } from 'lucide-react';
import { LocalAdminWorkspace } from '../components/LocalAdminWorkspace';
import { DEFAULT_BOARD_CONFIG } from '../data/defaultBoardData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  BoardMode,
  MurotalStatus,
  PrayerKey,
  PrayerScheduleItem,
} from '../types/board';
import { getJakartaParts } from '../utils/prayerTime';

/* ------------------------------------------------------------------ */
/* Row shapes                                                          */
/* ------------------------------------------------------------------ */

interface PrayerRow {
  prayer_key: string;
  label: string;
  time: string; // "HH:MM:SS"
  iqamah_minutes: number | null;
}

interface AnnouncementRow {
  id: number;
  title: string;
  body: string;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  sort_order: number;
}

interface CashRow {
  id: number;
  label: string;
  amount: number | string;
  note: string;
  entry_date: string;
}

interface BoardConfigRow {
  mosque_name: string;
  mosque_address: string;
  hijri_date_label: string;
  mode: string;
  murotal_status: string;
  murotal_target_prayer: string;
  murotal_start_time: string | null;
  murotal_lead_minutes: number;
  big_day_title: string;
  big_day_days_left: number;
  big_day_date_text: string;
  info_announcement_text: string;
  ticker_text: string;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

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

/** Today's date in Asia/Jakarta as "YYYY-MM-DD". */
function jakartaTodayIso(): string {
  const p = getJakartaParts(new Date());
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

function shiftDate(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "03:47:00" -> "03:47". */
function toHHMM(time: string): string {
  return /^\d{2}:\d{2}/.test(time) ? time.slice(0, 5) : time;
}

/** 24850000 -> "Rp 24.850.000"; 3420000 signed -> "+ Rp 3.420.000". */
function formatRupiah(amount: number, signed: boolean): string {
  const grouped = new Intl.NumberFormat('id-ID').format(Math.abs(amount));
  if (amount < 0) return `- Rp ${grouped}`;
  if (signed && amount > 0) return `+ Rp ${grouped}`;
  return `Rp ${grouped}`;
}

/** "2026-12-05T10:00:00+00:00" -> "2026-12-05T17:00" (browser local time). */
function toDatetimeLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

/** "2026-12-05T17:00" -> ISO string, or null when empty. */
function fromDatetimeLocalInput(value: string): string | null {
  if (!value.trim()) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function errMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  return 'Terjadi kesalahan.';
}

function translateAuthError(e: unknown): string {
  const msg = errMessage(e);
  if (/invalid login credentials/i.test(msg)) {
    return 'Email atau kata sandi salah — atau akun admin belum dibuat / belum dikonfirmasi di dashboard Supabase (Authentication → Users → Add user, pastikan opsi "Auto Confirm User" dicentang).';
  }
  if (/email not confirmed/i.test(msg)) {
    return 'Email akun ini belum dikonfirmasi. Buka dashboard Supabase → Authentication → Users dan aktifkan konfirmasi email user tersebut.';
  }
  if (/rate limit|too many requests/i.test(msg)) {
    return 'Terlalu banyak percobaan login atau reset. Tunggu beberapa saat lalu coba lagi.';
  }
  return msg;
}

/* ------------------------------------------------------------------ */
/* Shared UI bits (emerald/gold, matching the board)                   */
/* ------------------------------------------------------------------ */

const inputCls =
  'w-full min-h-[2.65rem] rounded-lg bg-[#0C241B] border border-white/15 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F4C960]';
const labelCls = 'block text-xs font-medium text-slate-300 mb-1';
const goldBtnCls =
  'min-h-[2.65rem] px-4 py-2 rounded-lg bg-[#F4C960] hover:bg-[#fae08e] text-sm font-bold text-[#071812] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
const ghostBtnCls =
  'min-h-[2.65rem] px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm text-slate-200 border border-white/10 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center';
const dangerBtnCls =
  'min-h-[2.5rem] px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-xs font-medium text-red-300 border border-red-500/30 transition-colors cursor-pointer';
const cardCls =
  'rounded-xl bg-[#0B1E17] border border-[#D9AC4A]/25 p-4 sm:p-5 lg:p-6';

function Notice({
  kind,
  text,
}: {
  kind: 'ok' | 'err';
  text: string;
}) {
  return (
    <p
      className={`text-sm rounded-lg px-3 py-2 border ${
        kind === 'ok'
          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
          : 'bg-red-500/10 text-red-300 border-red-500/30'
      }`}
    >
      {text}
    </p>
  );
}

type TabKey = 'jadwal' | 'pengumuman' | 'kas' | 'pengaturan';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'jadwal', label: 'Jadwal Sholat' },
  { key: 'pengumuman', label: 'Pengumuman' },
  { key: 'kas', label: 'Kas Masjid' },
  { key: 'pengaturan', label: 'Pengaturan Board' },
];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [tab, setTab] = useState<TabKey>('jadwal');

  // Login & password recovery form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginInfo, setLoginInfo] = useState<string | null>(null);
  const [recoveryMode, setRecoveryMode] = useState<boolean>(() =>
    window.location.hash.includes('type=recovery')
  );
  const [newPassword, setNewPassword] = useState('');
  const [recoveryBusy, setRecoveryBusy] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }
    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setAuthChecked(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        if (!mounted) return;
        setSession(nextSession);
        if (event === 'PASSWORD_RECOVERY') {
          setRecoveryMode(true);
        }
      }
    );
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async () => {
    if (!supabase) return;
    setLoginBusy(true);
    setLoginError(null);
    setLoginInfo(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
    } catch (e) {
      setLoginError(translateAuthError(e));
    } finally {
      setLoginBusy(false);
    }
  };

  const handleResetPasswordEmail = async () => {
    if (!supabase) return;
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setLoginError('Masukkan alamat email admin terlebih dahulu untuk mengirim link reset kata sandi.');
      return;
    }
    setLoginBusy(true);
    setLoginError(null);
    setLoginInfo(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/#/admin`,
      });
      if (error) throw error;
      setLoginInfo(`Link atur ulang kata sandi telah dikirim ke ${cleanEmail}. Periksa kotak masuk atau folder spam Anda.`);
    } catch (e) {
      setLoginError(translateAuthError(e));
    } finally {
      setLoginBusy(false);
    }
  };

  const handleUpdateRecoveredPassword = async () => {
    if (!supabase) return;
    if (newPassword.length < 6) {
      setLoginError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    setRecoveryBusy(true);
    setLoginError(null);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setRecoveryMode(false);
      setNewPassword('');
      window.location.hash = '#/admin';
    } catch (e) {
      setLoginError(translateAuthError(e));
    } finally {
      setRecoveryBusy(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setRecoveryMode(false);
  };

  if (!isSupabaseConfigured || !supabase) {
    return <LocalAdminWorkspace />;
  }

  if (!authChecked) {
    return (
      <AdminShell>
        <p className="text-sm text-slate-400">Memeriksa sesi login…</p>
      </AdminShell>
    );
  }

  if (recoveryMode && session) {
    return (
      <AdminShell>
        <div className={cardCls}>
          <h2 className="text-lg font-bold text-[#F4C960]">Atur Kata Sandi Baru</h2>
          <p className="text-sm text-slate-400 mt-1">
            Masukkan kata sandi baru untuk akun admin {session.user.email}.
          </p>
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void handleUpdateRecoveredPassword();
            }}
          >
            <div>
              <label className={labelCls} htmlFor="new-admin-password">
                Kata sandi baru (min. 6 karakter)
              </label>
              <input
                id="new-admin-password"
                type="password"
                minLength={6}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputCls}
                placeholder="••••••••"
              />
            </div>
            {loginError && <Notice kind="err" text={loginError} />}
            <div className="flex gap-2">
              <button type="submit" disabled={recoveryBusy} className={goldBtnCls}>
                {recoveryBusy ? 'Menyimpan…' : 'Simpan Kata Sandi'}
              </button>
              <button
                type="button"
                onClick={() => setRecoveryMode(false)}
                className={ghostBtnCls}
              >
                Lewati
              </button>
            </div>
          </form>
        </div>
      </AdminShell>
    );
  }

  if (!session) {
    return (
      <AdminShell>
        <div className={cardCls}>
          <h2 className="text-lg font-bold text-[#F4C960]">Masuk Admin</h2>
          <p className="text-sm text-slate-400 mt-1">
            Login dengan akun admin Supabase untuk mengelola jadwal, pengumuman,
            kas, dan pengaturan board.
          </p>
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void handleLogin();
            }}
          >
            <div>
              <label className={labelCls} htmlFor="admin-email">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                placeholder="admin@masjid.id"
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="admin-password">
                Kata sandi
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputCls} pr-10`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            {loginError && <Notice kind="err" text={loginError} />}
            {loginInfo && <Notice kind="ok" text={loginInfo} />}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button type="submit" disabled={loginBusy} className={goldBtnCls}>
                {loginBusy ? 'Memeriksa…' : 'Masuk'}
              </button>
              <button
                type="button"
                disabled={loginBusy}
                onClick={() => void handleResetPasswordEmail()}
                className="text-xs text-[#F4C960] hover:text-[#fae08e] underline underline-offset-4 cursor-pointer"
              >
                Lupa kata sandi?
              </button>
            </div>
          </form>
          <p className="text-xs text-slate-400 mt-4 leading-relaxed">
            Belum punya akun? Buat akun admin pertama di dashboard Supabase
            (<strong>Authentication → Users → Add user</strong>) dan pastikan{' '}
            <strong>Auto Confirm User</strong> aktif.
          </p>
        </div>
        <p className="mt-4 text-center">
          <a href="#" className="text-sm text-[#F4C960] underline underline-offset-4">
            ← Kembali ke Board
          </a>
        </p>
      </AdminShell>
    );
  }

  return (
    <div className="h-dvh w-full bg-[#06110D] text-slate-100 overflow-y-auto overflow-x-hidden">
      <header className="sticky top-0 z-10 bg-[#06110D]/98 border-b border-[#D9AC4A]/25">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-[4.8vw] py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Settings className="w-5 h-5 text-[#F4C960] shrink-0" />
            <div className="min-w-0">
              <h1 className="text-base font-bold text-[#F4C960] truncate">
                Admin Board
              </h1>
              <p className="text-xs text-slate-400 truncate">
                {session.user.email ?? 'admin'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a href="#" className={ghostBtnCls}>
              Lihat Board
            </a>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className={ghostBtnCls}
            >
              <span className="inline-flex items-center gap-1.5">
                <LogOut className="w-4 h-4" /> Keluar
              </span>
            </button>
          </div>
        </div>
        <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-[4.8vw] pb-2.5 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`min-h-[2.4rem] px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === t.key
                  ? 'bg-[#F4C960] text-[#071812] font-bold'
                  : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-[4.8vw] py-5 pb-12 space-y-4">
        {tab === 'jadwal' && <ScheduleSection />}
        {tab === 'pengumuman' && <AnnouncementsSection />}
        {tab === 'kas' && <CashSection />}
        {tab === 'pengaturan' && <SettingsSection />}
      </main>
    </div>
  );
}

function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-dvh w-full bg-[#06110D] text-slate-100 overflow-y-auto overflow-x-hidden flex items-start sm:items-center justify-center px-4 sm:px-6 lg:px-[4.8vw] py-10">
      <div className="w-full max-w-md my-auto">
        <h1 className="text-xl font-bold text-[#F4C960] mb-4 text-center">
          Admin Board — Mihrab Connect
        </h1>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Jadwal sholat                                                       */
/* ------------------------------------------------------------------ */

function ScheduleSection() {
  const [date, setDate] = useState<string>(jakartaTodayIso());
  const [items, setItems] = useState<PrayerScheduleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );

  const load = useCallback(async (targetDate: string) => {
    if (!supabase) return;
    setLoading(true);
    setNotice(null);
    try {
      // Exact date first.
      const { data, error } = await supabase
        .from('prayer_schedules')
        .select('prayer_key,label,time,iqamah_minutes')
        .eq('prayer_date', targetDate)
        .order('time');
      if (error) throw error;
      const rows = (data ?? []) as unknown as PrayerRow[];
      if (rows.length > 0) {
        setItems(mapPrayerRows(rows));
        return;
      }
      // No schedule yet: copy the most recent earlier day (up to 7 days back).
      for (let back = 1; back <= 7; back += 1) {
        const prevDate = shiftDate(targetDate, -back);
        const prev = await supabase
          .from('prayer_schedules')
          .select('prayer_key,label,time,iqamah_minutes')
          .eq('prayer_date', prevDate)
          .order('time');
        if (prev.error) throw prev.error;
        const prevRows = (prev.data ?? []) as unknown as PrayerRow[];
        if (prevRows.length > 0) {
          setItems(mapPrayerRows(prevRows));
          setNotice({
            kind: 'ok',
            text: `Belum ada jadwal untuk ${targetDate} — disalin dari ${prevDate}, silakan ubah lalu simpan.`,
          });
          return;
        }
      }
      setItems(DEFAULT_BOARD_CONFIG.prayers);
      setNotice({
        kind: 'ok',
        text: `Belum ada jadwal tersimpan — memakai jadwal default, silakan ubah lalu simpan.`,
      });
    } catch (e) {
      setNotice({ kind: 'err', text: `Gagal memuat jadwal: ${errMessage(e)}` });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(date);
  }, [date, load]);

  const updateItem = (key: PrayerKey, patch: Partial<PrayerScheduleItem>) => {
    setItems((prev) =>
      prev.map((p) => (p.key === key ? { ...p, ...patch } : p))
    );
  };

  const handleSave = async () => {
    if (!supabase) return;
    setSaving(true);
    setNotice(null);
    try {
      const payload = items.map((p) => ({
        prayer_date: date,
        prayer_key: p.key,
        label: p.label,
        time: `${p.time}:00`,
        iqamah_minutes: p.iqamahMinutes,
      }));
      const { error } = await supabase
        .from('prayer_schedules')
        .upsert(payload, { onConflict: 'prayer_date,prayer_key' });
      if (error) throw error;
      setNotice({ kind: 'ok', text: `Jadwal sholat ${date} tersimpan.` });
    } catch (e) {
      setNotice({ kind: 'err', text: `Gagal menyimpan: ${errMessage(e)}` });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={cardCls}>
      <h2 className="text-base font-bold text-[#F4C960]">Jadwal Sholat</h2>
      <p className="text-xs text-slate-400 mt-0.5">
        Jadwal yang disimpan akan langsung tampil di board (tanggal WIB).
      </p>
      <div className="mt-4 max-w-xs">
        <label className={labelCls} htmlFor="schedule-date">
          Tanggal
        </label>
        <input
          id="schedule-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={inputCls}
        />
      </div>
      {loading ? (
        <p className="text-sm text-slate-400 mt-4">Memuat jadwal…</p>
      ) : (
        <div className="mt-4 grid grid-cols-1 xl:grid-cols-2 gap-3">
          {items.map((p) => (
            <div
              key={p.key}
              className="grid grid-cols-[1fr_auto] sm:grid-cols-[120px_1fr_1fr] items-center gap-3 rounded-lg bg-[#0C241B] border border-white/10 px-3 py-2.5"
            >
              <span className="text-sm font-medium">{p.label}</span>
              <label className="flex items-center gap-2 text-xs text-slate-400">
                Jam
                <input
                  type="time"
                  value={p.time}
                  onChange={(e) => updateItem(p.key, { time: e.target.value })}
                  className="rounded-lg bg-[#071812] border border-white/15 px-2 py-1.5 text-sm text-white focus:outline-none focus:border-[#F4C960]"
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-400 col-span-2 sm:col-span-1">
                Iqomah (mnt)
                <input
                  type="number"
                  min={0}
                  value={p.iqamahMinutes ?? ''}
                  disabled={p.key === 'terbit'}
                  placeholder="—"
                  onChange={(e) =>
                    updateItem(p.key, {
                      iqamahMinutes:
                        e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  className="w-20 rounded-lg bg-[#071812] border border-white/15 px-2 py-1.5 text-sm text-white focus:outline-none focus:border-[#F4C960] disabled:opacity-40"
                />
              </label>
            </div>
          ))}
        </div>
      )}
      {notice && (
        <div className="mt-4">
          <Notice kind={notice.kind} text={notice.text} />
        </div>
      )}
      <button
        type="button"
        onClick={() => void handleSave()}
        disabled={saving || loading}
        className={`${goldBtnCls} mt-4`}
      >
        {saving ? 'Menyimpan…' : 'Simpan Jadwal'}
      </button>
    </section>
  );
}

function mapPrayerRows(rows: PrayerRow[]): PrayerScheduleItem[] {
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
  return PRAYER_KEYS.map(
    (key) =>
      byKey.get(key) ??
      DEFAULT_BOARD_CONFIG.prayers.find((p) => p.key === key)!
  );
}

/* ------------------------------------------------------------------ */
/* Pengumuman                                                          */
/* ------------------------------------------------------------------ */

const EMPTY_ANNOUNCEMENT: Omit<AnnouncementRow, 'id'> = {
  title: '',
  body: '',
  is_active: true,
  starts_at: null,
  ends_at: null,
  sort_order: 0,
};

function AnnouncementsSection() {
  const [rows, setRows] = useState<AnnouncementRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<AnnouncementRow, 'id'>>(EMPTY_ANNOUNCEMENT);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('sort_order')
        .order('id');
      if (error) throw error;
      setRows((data ?? []) as unknown as AnnouncementRow[]);
    } catch (e) {
      setNotice({ kind: 'err', text: `Gagal memuat pengumuman: ${errMessage(e)}` });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const startNew = () => {
    setForm(EMPTY_ANNOUNCEMENT);
    setEditingId('new');
    setNotice(null);
  };

  const startEdit = (row: AnnouncementRow) => {
    setForm({
      title: row.title,
      body: row.body,
      is_active: row.is_active,
      starts_at: row.starts_at,
      ends_at: row.ends_at,
      sort_order: row.sort_order,
    });
    setEditingId(row.id);
    setNotice(null);
  };

  const handleSave = async () => {
    if (!supabase) return;
    if (!form.title.trim() && !form.body.trim()) {
      setNotice({ kind: 'err', text: 'Judul atau isi pengumuman harus diisi.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const payload = {
        title: form.title.trim(),
        body: form.body.trim(),
        is_active: form.is_active,
        starts_at: form.starts_at,
        ends_at: form.ends_at,
        sort_order: form.sort_order,
      };
      if (editingId === 'new') {
        const { error } = await supabase.from('announcements').insert(payload);
        if (error) throw error;
        setNotice({ kind: 'ok', text: 'Pengumuman ditambahkan.' });
      } else {
        const { error } = await supabase
          .from('announcements')
          .update(payload)
          .eq('id', editingId);
        if (error) throw error;
        setNotice({ kind: 'ok', text: 'Pengumuman diperbarui.' });
      }
      setEditingId(null);
      await load();
    } catch (e) {
      setNotice({ kind: 'err', text: `Gagal menyimpan: ${errMessage(e)}` });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!supabase) return;
    setBusy(true);
    setNotice(null);
    try {
      const { error } = await supabase.from('announcements').delete().eq('id', id);
      if (error) throw error;
      setConfirmDeleteId(null);
      setNotice({ kind: 'ok', text: 'Pengumuman dihapus.' });
      await load();
    } catch (e) {
      setNotice({ kind: 'err', text: `Gagal menghapus: ${errMessage(e)}` });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={cardCls}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[#F4C960]">Pengumuman</h2>
        <button type="button" onClick={startNew} className={goldBtnCls}>
          + Tambah
        </button>
      </div>
      <p className="text-xs text-slate-400 mt-0.5">
        Board menampilkan pengumuman aktif dengan urutan terkecil; yang tidak
        aktif tidak tayang.
      </p>

      {loading ? (
        <p className="text-sm text-slate-400 mt-4">Memuat pengumuman…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-slate-400 mt-4">Belum ada pengumuman.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className="rounded-lg bg-[#0C241B] border border-white/10 px-3 py-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">
                    {row.title || '(tanpa judul)'}
                    {!row.is_active && (
                      <span className="ml-2 text-xs text-slate-400">
                        (nonaktif)
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                    {row.body}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Urutan {row.sort_order}
                    {row.starts_at ? ` · mulai ${toDatetimeLocalInput(row.starts_at).replace('T', ' ')}` : ''}
                    {row.ends_at ? ` · sampai ${toDatetimeLocalInput(row.ends_at).replace('T', ' ')}` : ''}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(row)}
                    className={ghostBtnCls}
                  >
                    Ubah
                  </button>
                  {confirmDeleteId === row.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleDelete(row.id)}
                        disabled={busy}
                        className={dangerBtnCls}
                      >
                        Yakin Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className={ghostBtnCls}
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(row.id)}
                      disabled={busy}
                      className={dangerBtnCls}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editingId !== null && (
        <div className="mt-4 rounded-lg bg-[#071812] border border-[#D9AC4A]/40 p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#F4C960]">
            {editingId === 'new' ? 'Pengumuman Baru' : 'Ubah Pengumuman'}
          </h3>
          <div>
            <label className={labelCls}>Judul</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputCls}
              placeholder="Judul pengumuman"
            />
          </div>
          <div>
            <label className={labelCls}>Isi</label>
            <textarea
              rows={3}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              className={inputCls}
              placeholder="Isi pengumuman"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Mulai (opsional)</label>
              <input
                type="datetime-local"
                value={toDatetimeLocalInput(form.starts_at)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    starts_at: fromDatetimeLocalInput(e.target.value),
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Sampai (opsional)</label>
              <input
                type="datetime-local"
                value={toDatetimeLocalInput(form.ends_at)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    ends_at: fromDatetimeLocalInput(e.target.value),
                  })
                }
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Urutan</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) =>
                  setForm({ ...form, sort_order: Number(e.target.value) || 0 })
                }
                className={inputCls}
              />
            </div>
            <label className="flex items-end gap-2 pb-2 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="w-4 h-4 accent-[#F4C960]"
              />
              Aktif (tayang di board)
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={busy}
              className={goldBtnCls}
            >
              {busy ? 'Menyimpan…' : 'Simpan'}
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className={ghostBtnCls}
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {notice && (
        <div className="mt-4">
          <Notice kind={notice.kind} text={notice.text} />
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Kas / transparansi                                                  */
/* ------------------------------------------------------------------ */

function CashSection() {
  const [rows, setRows] = useState<CashRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [direction, setDirection] = useState<'in' | 'out'>('in');
  const [note, setNote] = useState('');
  const [entryDate, setEntryDate] = useState<string>(jakartaTodayIso());
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('transparency_entries')
        .select('*')
        .order('entry_date', { ascending: false })
        .order('id', { ascending: false });
      if (error) throw error;
      setRows((data ?? []) as unknown as CashRow[]);
    } catch (e) {
      setNotice({ kind: 'err', text: `Gagal memuat kas: ${errMessage(e)}` });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const total = rows.reduce((sum, r) => {
    const n = Number(r.amount);
    return sum + (Number.isNaN(n) ? 0 : n);
  }, 0);

  const handleAdd = async () => {
    if (!supabase) return;
    const value = Number(amount);
    if (!label.trim()) {
      setNotice({ kind: 'err', text: 'Label kas harus diisi.' });
      return;
    }
    if (Number.isNaN(value) || value <= 0) {
      setNotice({ kind: 'err', text: 'Jumlah harus angka lebih dari 0.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const signed = direction === 'out' ? -Math.abs(value) : Math.abs(value);
      const { error } = await supabase.from('transparency_entries').insert({
        label: label.trim(),
        amount: signed,
        note: note.trim(),
        entry_date: entryDate,
      });
      if (error) throw error;
      setLabel('');
      setAmount('');
      setNote('');
      setNotice({ kind: 'ok', text: 'Entri kas ditambahkan.' });
      await load();
    } catch (e) {
      setNotice({ kind: 'err', text: `Gagal menyimpan: ${errMessage(e)}` });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!supabase) return;
    setBusy(true);
    setNotice(null);
    try {
      const { error } = await supabase
        .from('transparency_entries')
        .delete()
        .eq('id', id);
      if (error) throw error;
      setConfirmDeleteId(null);
      setNotice({ kind: 'ok', text: 'Entri kas dihapus.' });
      await load();
    } catch (e) {
      setNotice({ kind: 'err', text: `Gagal menghapus: ${errMessage(e)}` });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={cardCls}>
      <h2 className="text-base font-bold text-[#F4C960]">Kas Masjid</h2>
      <p className="text-sm text-slate-300 mt-2">
        Total saldo (dari semua entri):{' '}
        <span className="font-bold text-[#F4C960] tabular-nums">
          {formatRupiah(total, false)}
        </span>
      </p>

      <div className="mt-4 rounded-lg bg-[#071812] border border-[#D9AC4A]/40 p-4 space-y-3">
        <h3 className="text-sm font-bold text-[#F4C960]">Tambah Entri</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Label</label>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className={inputCls}
              placeholder="cth. Infaq Kotak Jumat"
            />
          </div>
          <div>
            <label className={labelCls}>Tanggal</label>
            <input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Jumlah (Rp)</label>
            <input
              type="number"
              min={0}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={inputCls}
              placeholder="100000"
            />
          </div>
          <div>
            <label className={labelCls}>Jenis</label>
            <select
              value={direction}
              onChange={(e) =>
                setDirection(e.target.value === 'out' ? 'out' : 'in')
              }
              className={inputCls}
            >
              <option value="in">Masuk (+)</option>
              <option value="out">Keluar (−)</option>
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls}>Catatan</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={inputCls}
            placeholder="Keterangan (opsional)"
          />
        </div>
        <button
          type="button"
          onClick={() => void handleAdd()}
          disabled={busy}
          className={goldBtnCls}
        >
          {busy ? 'Menyimpan…' : 'Tambah Entri'}
        </button>
      </div>

      {notice && (
        <div className="mt-4">
          <Notice kind={notice.kind} text={notice.text} />
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-400 mt-4">Memuat kas…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-slate-400 mt-4">Belum ada entri kas.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {rows.map((row) => {
            const n = Number(row.amount);
            return (
              <li
                key={row.id}
                className="flex items-start justify-between gap-3 rounded-lg bg-[#0C241B] border border-white/10 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{row.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {row.entry_date}
                    {row.note ? ` · ${row.note}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-sm font-bold tabular-nums ${
                      n < 0 ? 'text-red-300' : 'text-emerald-300'
                    }`}
                  >
                    {formatRupiah(Number.isNaN(n) ? 0 : n, true)}
                  </span>
                  {confirmDeleteId === row.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleDelete(row.id)}
                        disabled={busy}
                        className={dangerBtnCls}
                      >
                        Yakin Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className={ghostBtnCls}
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(row.id)}
                      disabled={busy}
                      className={dangerBtnCls}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Pengaturan board                                                    */
/* ------------------------------------------------------------------ */

function SettingsSection() {
  const [form, setForm] = useState<BoardConfigRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('board_config')
        .select('*')
        .eq('id', 1)
        .single();
      if (error) throw error;
      setForm(data as unknown as BoardConfigRow);
    } catch (e) {
      setNotice({
        kind: 'err',
        text: `Gagal memuat pengaturan: ${errMessage(e)}`,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async () => {
    if (!supabase || !form) return;
    setSaving(true);
    setNotice(null);
    try {
      const { error } = await supabase
        .from('board_config')
        .update({
          mosque_name: form.mosque_name,
          mosque_address: form.mosque_address,
          hijri_date_label: form.hijri_date_label,
          mode: form.mode,
          murotal_status: form.murotal_status,
          murotal_target_prayer: form.murotal_target_prayer,
          murotal_start_time: form.murotal_start_time
            ? `${form.murotal_start_time}:00`
            : null,
          murotal_lead_minutes: form.murotal_lead_minutes,
          big_day_title: form.big_day_title,
          big_day_days_left: form.big_day_days_left,
          big_day_date_text: form.big_day_date_text,
          info_announcement_text: form.info_announcement_text,
          ticker_text: form.ticker_text,
        })
        .eq('id', 1);
      if (error) throw error;
      setNotice({ kind: 'ok', text: 'Pengaturan board tersimpan.' });
    } catch (e) {
      setNotice({ kind: 'err', text: `Gagal menyimpan: ${errMessage(e)}` });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className={cardCls}>
        <p className="text-sm text-slate-400">Memuat pengaturan…</p>
      </section>
    );
  }

  if (!form) {
    return (
      <section className={cardCls}>
        {notice && <Notice kind={notice.kind} text={notice.text} />}
      </section>
    );
  }

  const set = <K extends keyof BoardConfigRow>(key: K, value: BoardConfigRow[K]) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));

  return (
    <section className={cardCls}>
      <h2 className="text-base font-bold text-[#F4C960]">Pengaturan Board</h2>
      <p className="text-xs text-slate-400 mt-0.5">
        Perubahan tersimpan ke database dan langsung tampil di board.
      </p>
      <div className="mt-4 space-y-3">
        <div>
          <label className={labelCls}>Nama Masjid</label>
          <input
            value={form.mosque_name}
            onChange={(e) => set('mosque_name', e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Alamat Masjid</label>
          <input
            value={form.mosque_address}
            onChange={(e) => set('mosque_address', e.target.value)}
            className={inputCls}
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Tanggal Hijriah</label>
            <input
              value={form.hijri_date_label}
              onChange={(e) => set('hijri_date_label', e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Mode Board</label>
            <select
              value={form.mode}
              onChange={(e) =>
                set('mode', (e.target.value as BoardMode) ?? 'NORMAL')
              }
              className={inputCls}
            >
              {BOARD_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls}>Pesan Panel Info Masjid</label>
          <textarea
            rows={2}
            value={form.info_announcement_text}
            onChange={(e) => set('info_announcement_text', e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Teks Ticker Bawah</label>
          <textarea
            rows={2}
            value={form.ticker_text}
            onChange={(e) => set('ticker_text', e.target.value)}
            className={inputCls}
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Status Murotal</label>
            <select
              value={form.murotal_status}
              onChange={(e) =>
                set('murotal_status', (e.target.value as MurotalStatus) ?? 'SIAGA')
              }
              className={inputCls}
            >
              {MUROTAL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Target Sholat Murotal</label>
            <input
              value={form.murotal_target_prayer}
              onChange={(e) => set('murotal_target_prayer', e.target.value)}
              className={inputCls}
              placeholder="Maghrib"
            />
          </div>
          <div>
            <label className={labelCls}>Murotal Mulai (jam)</label>
            <input
              type="time"
              value={form.murotal_start_time ? toHHMM(form.murotal_start_time) : ''}
              onChange={(e) => set('murotal_start_time', e.target.value || null)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Murotal Lead (menit)</label>
            <input
              type="number"
              min={0}
              value={form.murotal_lead_minutes}
              onChange={(e) =>
                set('murotal_lead_minutes', Number(e.target.value) || 0)
              }
              className={inputCls}
            />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Judul Hari Besar</label>
            <input
              value={form.big_day_title}
              onChange={(e) => set('big_day_title', e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Sisa Hari (H-)</label>
            <input
              type="number"
              min={0}
              value={form.big_day_days_left}
              onChange={(e) =>
                set('big_day_days_left', Number(e.target.value) || 0)
              }
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Keterangan Hari Besar</label>
          <input
            value={form.big_day_date_text}
            onChange={(e) => set('big_day_date_text', e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      {notice && (
        <div className="mt-4">
          <Notice kind={notice.kind} text={notice.text} />
        </div>
      )}
      <button
        type="button"
        onClick={() => void handleSave()}
        disabled={saving}
        className={`${goldBtnCls} mt-4`}
      >
        {saving ? 'Menyimpan…' : 'Simpan Pengaturan'}
      </button>
    </section>
  );
}
