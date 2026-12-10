import { useEffect, useMemo, useState } from 'react';
import {
  PRAYERS,
  STATUSES,
  addDays,
  dateKey,
  fetchTimes,
  formatLongDate,
  formatShortDate,
  isComplete,
  loadDays,
  loadLang,
  loadTimes,
  prayedCount,
  saveDays,
  saveLang,
  saveTimes,
  streakOf,
} from './data';

const TEXT = {
  ar: {
    app: 'متابع الصلوات',
    tagline: 'سجّل صلواتك الخمس كل يوم، وشوف التزامك بيزيد.',
    today: 'النهارده',
    prev: 'اليوم اللي فات',
    next: 'اليوم اللي بعده',
    times: 'مواعيد الصلاة في القاهرة',
    timesLoading: 'بنجيب المواعيد…',
    timesError: 'المواعيد مش متاحة دلوقتي',
    streak: 'أيام متتالية',
    streakUnit: 'يوم',
    doneOf: (n) => `${n} من 5`,
    week: 'آخر ٧ أيام',
    prayed: 'صلّيت',
    qada: 'قضاء',
    missed: 'فوّتت',
    clear: 'مسح اليوم',
    clearAsk: 'تمسح كل تسجيلات اليوم؟',
    privacy: 'كل البيانات محفوظة على جهازك بس، مفيش حساب ولا سيرفر.',
    complete: 'تمام! اليوم كامل',
    lang: 'EN',
  },
  en: {
    app: 'Salah Tracker',
    tagline: 'Log your five daily prayers and watch your streak grow.',
    today: 'Today',
    prev: 'Previous day',
    next: 'Next day',
    times: 'Cairo prayer times',
    timesLoading: 'Loading times…',
    timesError: 'Times unavailable right now',
    streak: 'Day streak',
    streakUnit: 'days',
    doneOf: (n) => `${n} of 5`,
    week: 'Last 7 days',
    prayed: 'Prayed',
    qada: 'Qada',
    missed: 'Missed',
    clear: 'Clear day',
    clearAsk: 'Clear everything logged for this day?',
    privacy: 'Everything is stored on this device. No account, no server.',
    complete: 'All five done',
    lang: 'AR',
  },
};


export default function App() {
  const [lang, setLang] = useState(loadLang);
  const [offset, setOffset] = useState(0);
  const [days, setDays] = useState(loadDays);
  const [times, setTimes] = useState(loadTimes);
  const [timesState, setTimesState] = useState('idle');
  const t = TEXT[lang];

  const date = useMemo(() => addDays(new Date(), offset), [offset]);
  const key = dateKey(date);
  const day = days[key] || {};
  const done = prayedCount(day);
  const streak = useMemo(() => streakOf(days), [days]);
  const todayKey = dateKey(new Date());

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = lang === 'ar' ? 'متابع الصلوات' : 'Salah Tracker';
    saveLang(lang);
  }, [lang]);

  useEffect(() => {
    saveDays(days);
  }, [days]);

  useEffect(() => {
    if (times[key]) {
      setTimesState('ready');
      return;
    }
    let cancelled = false;
    setTimesState('loading');
    fetchTimes(key)
      .then((result) => {
        if (cancelled) return;
        const next = { ...times, [key]: result };
        setTimes(next);
        saveTimes(next);
        setTimesState('ready');
      })
      .catch(() => {
        if (!cancelled) setTimesState('error');
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  function setStatus(prayer, status) {
    setDays((prev) => {
      const current = { ...(prev[key] || {}) };
      if (current[prayer] === status) delete current[prayer];
      else current[prayer] = status;
      const next = { ...prev };
      if (Object.keys(current).length === 0) delete next[key];
      else next[key] = current;
      return next;
    });
  }

  function clearDay() {
    if (!Object.keys(day).length) return;
    if (!window.confirm(t.clearAsk)) return;
    setDays((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  const week = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(today, i - 6);
      const k = dateKey(d);
      return { k, d, count: prayedCount(days[k]) };
    });
  }, [days]);

  const timesForDay = times[key];

  return (
    <div className="shell">
      <header className="top">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M4 20v-6.5a8 8 0 0 1 16 0V20" />
              <path d="M12 3.5V6" />
              <path d="M9.5 20v-3.6a2.5 2.5 0 0 1 5 0V20" />
            </svg>
          </span>
          <div>
            <h1>{t.app}</h1>
            <p className="tagline">{t.tagline}</p>
          </div>
        </div>
        <button className="ghost lang" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
          {t.lang}
        </button>
      </header>

      <main>
        <section className="card day">
          <div className="day-head">
            <button className="ghost icon" onClick={() => setOffset(offset - 1)} aria-label={t.prev}>
              {lang === 'ar' ? '›' : '‹'}
            </button>
            <div className="day-label">
              <strong>{offset === 0 ? t.today : formatLongDate(date, lang)}</strong>
              {offset === 0 && <span className="sub">{formatLongDate(date, lang)}</span>}
            </div>
            <button
              className="ghost icon"
              onClick={() => setOffset(offset + 1)}
              aria-label={t.next}
              disabled={offset >= 0}
            >
              {lang === 'ar' ? '‹' : '›'}
            </button>
          </div>

          <ul className="prayers">
            {PRAYERS.map((p) => {
              const status = day[p.key];
              return (
                <li key={p.key} className={`prayer ${status || 'none'}`}>
                  <div className="prayer-name">
                    <span>{p[lang]}</span>
                    <span className="time">{timesForDay ? timesForDay[p.key] : '—'}</span>
                  </div>
                  <div className="choices">
                    {STATUSES.map((s) => (
                      <button
                        key={s}
                        className={`chip ${s} ${status === s ? 'on' : ''}`}
                        aria-pressed={status === s}
                        onClick={() => setStatus(p.key, s)}
                      >
                        {t[s]}
                      </button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="day-foot">
            <span className={done === 5 ? 'pill good' : 'pill'}>
              {done === 5 ? `✓ ${t.complete}` : t.doneOf(done)}
            </span>
            <span className="times-note">
              {timesState === 'loading' && t.timesLoading}
              {timesState === 'error' && t.timesError}
              {timesState === 'ready' && `${t.times}: ${timesForDay ? timesForDay.fajr : ''}`}
            </span>
            <button className="ghost small" onClick={clearDay} disabled={!Object.keys(day).length}>
              {t.clear}
            </button>
          </div>
        </section>

        <section className="row">
          <div className="card stat">
            <span className="stat-label">{t.streak}</span>
            <span className="stat-value">
              {streak} <small>{t.streakUnit}</small>
            </span>
          </div>
          <div className="card week">
            <span className="stat-label">{t.week}</span>
            <div className="week-strip">
              {week.map((d) => (
                <div key={d.k} className="week-day">
                  <span className={`dot d${d.count}`} title={`${d.count}/5`}>
                    {isComplete(days[d.k]) ? '✓' : d.count || ''}
                  </span>
                  <span className="week-label">{formatShortDate(d.d, lang)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <p>{t.privacy}</p>
        <p className="tiny">
          {t.times} · Aladhan API · {todayKey}
        </p>
      </footer>
    </div>
  );
}
