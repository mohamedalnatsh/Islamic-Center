[العربية](./README.ar.md)

# المركز الإسلامي — Mosque Portal & Prayer Times (`Islamic-Center`)

![HTML5](https://img.shields.io/badge/HTML5-Arabic%20RTL-2BB573?logo=html5&logoColor=fff)
![CSS3](https://img.shields.io/badge/CSS3-Print%20%26%20Responsive-14532D?logo=css3&logoColor=fff)
![Vanilla JS](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=000)
![Zero APIs](https://img.shields.io/badge/Prayer%20Times-100%25%20Offline%20Math-63B323)

**Live Site:** [https://mohamedalnatsh.github.io/Islamic-Center/](https://mohamedalnatsh.github.io/Islamic-Center/)

An Arabic (`RTL`) community mosque portal built with plain HTML, CSS, and vanilla JavaScript ES Modules. It is designed as a lightweight daily reference page for worshippers and neighborhood residents—providing browser-computed prayer times, a live next-prayer countdown, the Hijri date, Qibla direction, mosque programs, and a clean single-page printable timetable without relying on any external API or backend.

---

## Prayer Times, Qibla & Daily Utilities

- **Local Prayer Time Calculation (Zero APIs):** `js/prayer-times.js` computes Fajr, Sunrise, Dhuhr, Asr, Maghrib, and Isha directly in the browser from the date, coordinates, and timezone offset using solar position astronomy (Julian day, solar declination, equation of time, and hour angles) under the **Muslim World League (MWL)** convention (`Fajr 18.0°`, `Isha 17.0°`, standard Shafi'i `1x` Asr shadow).
- **City Presets & Safe Fallback:** Includes presets for **Gaza**, **Khan Younis**, **Rafah**, **Jerusalem**, and **Ramallah** (saved locally in `localStorage`), plus an optional **Locate Me (`تحديد موقعي`)** button that falls back gracefully to **Gaza** if browser location is refused or unavailable.
- **Reference Aid Notice:** Calculated prayer times are provided as an everyday convenience aid rather than an official religious authority—**the mosque's own announced Adhan and Iqama times always take precedence.**
- **Active Row & Live Countdown:** Highlights the current active prayer window and marks the upcoming prayer (`التالية`), running a 1-second `HH:MM:SS` countdown (including tomorrow's Fajr after Isha).
- **Qibla Panel:** `js/qibla.js` computes the great-circle bearing and distance in kilometers to the Kaaba (`21.4225, 39.8262`), renders an SVG compass rose, and optionally binds to the device orientation sensor when available—degrading cleanly to the calculated North-up bearing on laptops or unsupported devices.
- **Hijri Date:** Formats the Islamic Umm al-Qura calendar date in Arabic alongside the Gregorian date using the browser's built-in `Intl.DateTimeFormat` API.

---

## Running It Locally

Because the site uses native ES Modules (`<script type="module">`), opening `index.html` directly via `file://` is blocked by browser CORS rules. Serve the folder over HTTP:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000/](http://localhost:8000/) in your browser.

---

## Project Structure

```text
.
├── index.html              # Arabic RTL layout covering الرئيسية, هدفنا, خدماتنا, التبرعات, منتجاتنا, and التواصل
├── css/
│   ├── style.css           # Mosque green-and-white palette, mobile nav drawer, active/next prayer styles, and A4 print rules
│   └── all.min.css         # Font Awesome icon stylesheet
├── Images/                 # Mosque logo, banner illustration, and section background assets
├── favicon.svg             # Vector browser tab icon
├── apple-touch-icon.png    # iOS / iPadOS home-screen icon
├── icon-32.png             # 32x32 app icon
├── icon-64.png             # 64x64 app icon
├── icon-128.png            # 128x128 app icon
├── icon-512.png            # 512x512 high-resolution app icon
└── js/
    ├── prayer-times.js     # Self-contained MWL solar prayer calculator and next-prayer countdown logic
    ├── qibla.js            # Great-circle Qibla bearing, distance to Makkah, and SVG compass rose controller
    ├── content.js          # Respectful Gaza community mosque copy, city presets, services, and placeholder charity channels
    └── app.js              # Wires timetable rendering, countdown, Hijri date, mobile nav, contact form, and dynamic footer year
```

---

## What Changed From the Old Version

- **Replaced the Static Mockup:** Removed all *lorem ipsum* service and fake testimonial cards, the made-up product price tag, hardcoded `data-time="HH:MM"` prayer times, inline `onclick=""` attributes, and the hardcoded `2022` footer year.
- **Deleted `js/js.js`:** The old 3 KB time-formatting script was removed and replaced by modular ES Modules (`prayer-times.js`, `qibla.js`, `content.js`, and `app.js`).
- **Safe Demo Boundaries:** Charity references in the Donations section are clearly marked demo placeholders (`DEMO-...`) so visitors never send money to placeholder accounts, and the Contact form saves submissions locally in `localStorage` without network requests.
