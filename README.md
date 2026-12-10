# Salah Tracker

A small React app for keeping track of the five daily prayers.

**Live:** https://eslamadelzahran4-source.github.io/salah-tracker/

## What it does

- Shows today (or any past day) with Fajr, Dhuhr, Asr, Maghrib and Isha.
- Each prayer can be marked **prayed**, **qada** (made up later) or **missed**. Tapping the same choice again clears it.
- A streak counter for consecutive days where all five are marked prayed.
- A seven-day strip so you can see the week at a glance.
- Prayer times for Cairo from the [Aladhan API](https://aladhan.com/prayer-times-api), fetched once per day and cached in `localStorage`, so the app keeps working offline.
- Arabic and English, with a real right-to-left layout (`dir="rtl"`), not just translated strings.

Everything is stored in `localStorage` on the device. There is no account, no backend and no analytics.

## Tech

React 18 (hooks only, no state library), Vite, plain CSS with custom properties and logical layout. The build is inlined into a single `docs/index.html` by `vite-plugin-singlefile`, which is what GitHub Pages serves.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # writes docs/index.html
```

## Structure

```
index.html        entry document
main.jsx          mounts <App />
App.jsx           screen, state and handlers
data.js           prayer list, storage helpers, streak logic, Aladhan fetch
styles.css        layout and theme
docs/index.html   built output (served by GitHub Pages)
```

## Notes

- Streak logic lives in `streakOf()` in `data.js`: it walks back from today, and only counts today once today is complete.
- If the API fails, times show as `—` and the tracker keeps working; the data that matters is the user's own log.

## Deploy

GitHub Pages is set to deploy from the `main` branch, `/docs` folder. Rebuild with `npm run build` and commit the new `docs/index.html`.
