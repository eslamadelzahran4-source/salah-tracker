export const PRAYERS = [
  { key: 'fajr', ar: 'الفجر', en: 'Fajr' },
  { key: 'dhuhr', ar: 'الظهر', en: 'Dhuhr' },
  { key: 'asr', ar: 'العصر', en: 'Asr' },
  { key: 'maghrib', ar: 'المغرب', en: 'Maghrib' },
  { key: 'isha', ar: 'العشاء', en: 'Isha' },
];

export const STATUSES = ['prayed', 'qada', 'missed'];

const DAYS_KEY = 'salah.days.v1';
const TIMES_KEY = 'salah.times.v1';
const LANG_KEY = 'salah.lang.v1';

export function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode: keep working in memory */
  }
}

export const loadDays = () => read(DAYS_KEY, {});
export const saveDays = (days) => write(DAYS_KEY, days);
export const loadTimes = () => read(TIMES_KEY, {});
export const saveTimes = (times) => write(TIMES_KEY, times);

export const loadLang = () => {
  try {
    return localStorage.getItem(LANG_KEY) || 'ar';
  } catch {
    return 'ar';
  }
};
export const saveLang = (lang) => {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignore */
  }
};

export function prayedCount(day) {
  return PRAYERS.filter((p) => day && day[p.key] === 'prayed').length;
}

export function isComplete(day) {
  return prayedCount(day) === PRAYERS.length;
}

/** Consecutive complete days ending today (today counts only once it is complete). */
export function streakOf(days) {
  let streak = 0;
  let cursor = new Date();
  if (!isComplete(days[dateKey(cursor)])) cursor = addDays(cursor, -1);
  while (isComplete(days[dateKey(cursor)])) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function formatLongDate(date, lang) {
  return date.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatShortDate(date, lang) {
  return date.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
  });
}

export function cleanTime(value) {
  return String(value || '').split(' ')[0];
}

/** Cairo prayer times from the Aladhan API, cached per day. */
export async function fetchTimes(key) {
  const [y, m, d] = key.split('-');
  const url = `https://api.aladhan.com/v1/timingsByCity/${d}-${m}-${y}?city=Cairo&country=Egypt&method=5`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const t = json && json.data && json.data.timings;
  if (!t) throw new Error('No timings in response');
  return {
    fajr: cleanTime(t.Fajr),
    dhuhr: cleanTime(t.Dhuhr),
    asr: cleanTime(t.Asr),
    maghrib: cleanTime(t.Maghrib),
    isha: cleanTime(t.Isha),
  };
}
