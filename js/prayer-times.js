/**
 * Self-contained solar position & prayer time calculator.
 * Convention: Muslim World League (MWL)
 *   - Fajr angle: 18.0°
 *   - Isha angle: 17.0°
 *   - Asr shadow factor: 1 (Shafi'i / Standard)
 *   - Sunrise / Maghrib solar depression: 0.833° (atmospheric refraction + solar radius)
 *
 * Based on Jean Meeus low-precision solar ephemeris & PrayTimes iterative hour-angle method.
 */

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function sinDeg(deg) {
  return Math.sin(deg * DEG_TO_RAD);
}

function cosDeg(deg) {
  return Math.cos(deg * DEG_TO_RAD);
}

function tanDeg(deg) {
  return Math.tan(deg * DEG_TO_RAD);
}

function asinDeg(x) {
  return Math.asin(Math.max(-1, Math.min(1, x))) * RAD_TO_DEG;
}

function acosDeg(x) {
  return Math.acos(Math.max(-1, Math.min(1, x))) * RAD_TO_DEG;
}

function atanDeg(x) {
  return Math.atan(x) * RAD_TO_DEG;
}

function atan2Deg(y, x) {
  return Math.atan2(y, x) * RAD_TO_DEG;
}

function fixAngle(angle) {
  const mod = angle % 360;
  return mod < 0 ? mod + 360 : mod;
}

function fixHour(hour) {
  const mod = hour % 24;
  return mod < 0 ? mod + 24 : mod;
}

function toJulianDay(year, month, day) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

function sunPosition(jd) {
  const d = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * d);
  const q = fixAngle(280.459 + 0.98564736 * d);
  const l = fixAngle(q + 1.915 * sinDeg(g) + 0.020 * sinDeg(2 * g));
  const e = 23.439 - 0.00000036 * d;

  const ra = fixHour(atan2Deg(cosDeg(e) * sinDeg(l), cosDeg(l)) / 15);
  let eqt = q / 15 - ra;
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;

  const decl = asinDeg(sinDeg(e) * sinDeg(l));
  return { decl, eqt };
}

function midDay(jd, lng, tzOffsetHours) {
  const { eqt } = sunPosition(jd);
  return fixHour(12 + tzOffsetHours - lng / 15 - eqt);
}

function sunAngleTime(jd, angleDeg, lat, lng, tzOffsetHours, direction) {
  const { decl } = sunPosition(jd);
  const noon = midDay(jd, lng, tzOffsetHours);
  const numerator = -sinDeg(angleDeg) - sinDeg(lat) * sinDeg(decl);
  const denominator = cosDeg(lat) * cosDeg(decl);
  const cosHA = denominator === 0 ? 0 : Math.max(-1, Math.min(1, numerator / denominator));
  const hourAngleHours = acosDeg(cosHA) / 15;
  return noon + (direction === 'ccw' ? -hourAngleHours : hourAngleHours);
}

function asrTime(jd, shadowFactor, lat, lng, tzOffsetHours) {
  const { decl } = sunPosition(jd);
  const noon = midDay(jd, lng, tzOffsetHours);
  const altitudeDeg = atanDeg(1 / (shadowFactor + tanDeg(Math.abs(lat - decl))));
  const numerator = sinDeg(altitudeDeg) - sinDeg(lat) * sinDeg(decl);
  const denominator = cosDeg(lat) * cosDeg(decl);
  const cosHA = denominator === 0 ? 0 : Math.max(-1, Math.min(1, numerator / denominator));
  const hourAngleHours = acosDeg(cosHA) / 15;
  return noon + hourAngleHours;
}

function hoursToDate(baseDate, decimalHours) {
  const totalMinutes = Math.round(fixHour(decimalHours) * 60);
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  return new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    hours,
    minutes,
    0,
    0
  );
}

export function formatPrayerClock(dateObj) {
  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return '--:--';
  const hh = String(dateObj.getHours()).padStart(2, '0');
  const mm = String(dateObj.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatPrayerArabic12h(dateObj) {
  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return '--:--';
  const hours24 = dateObj.getHours();
  const minutes = String(dateObj.getMinutes()).padStart(2, '0');
  const period = hours24 >= 12 ? 'م' : 'ص';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${minutes} ${period}`;
}

export function getTimeZoneOffsetHours(date, timeZone, fallbackHours = 2) {
  if (!timeZone) return fallbackHours;
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset',
    }).formatToParts(date);
    const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value || '';
    const match = tzPart.match(/^GMT([+-]\d{1,2})(?::(\d{2}))?$/);
    if (!match) return fallbackHours;
    const hrs = Number(match[1]);
    const mins = Number(match[2] || 0);
    return hrs >= 0 ? hrs + mins / 60 : hrs - mins / 60;
  } catch {
    return fallbackHours;
  }
}

export function computePrayerTimes(date, latitude, longitude, tzOffsetHours) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const baseJd = toJulianDay(year, month, day) - longitude / (15 * 24);

  // Initial estimates in day-fraction for iterative solar refinement
  const approx = {
    fajr: 5 / 24,
    sunrise: 6 / 24,
    dhuhr: 12 / 24,
    asr: 15 / 24,
    maghrib: 18 / 24,
    isha: 19.5 / 24,
  };

  // Muslim World League (MWL): Fajr 18°, Isha 17°
  const fajrHours = sunAngleTime(baseJd + approx.fajr, 18.0, latitude, longitude, tzOffsetHours, 'ccw');
  const sunriseHours = sunAngleTime(baseJd + approx.sunrise, 0.833, latitude, longitude, tzOffsetHours, 'ccw');
  const dhuhrHours = midDay(baseJd + approx.dhuhr, longitude, tzOffsetHours);
  const asrHours = asrTime(baseJd + approx.asr, 1, latitude, longitude, tzOffsetHours);
  const maghribHours = sunAngleTime(baseJd + approx.maghrib, 0.833, latitude, longitude, tzOffsetHours, 'cw');
  const ishaHours = sunAngleTime(baseJd + approx.isha, 17.0, latitude, longitude, tzOffsetHours, 'cw');

  return {
    convention: 'Muslim World League (MWL)',
    fajr: hoursToDate(date, fajrHours),
    sunrise: hoursToDate(date, sunriseHours),
    dhuhr: hoursToDate(date, dhuhrHours),
    asr: hoursToDate(date, asrHours),
    maghrib: hoursToDate(date, maghribHours),
    isha: hoursToDate(date, ishaHours),
  };
}

const ORDERED_KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const PRAYER_ACTIVE_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export function getNextPrayerAndCountdown(now, latitude, longitude, tzOffsetHours, timeZone = null) {
  const effectiveTz = timeZone ? getTimeZoneOffsetHours(now, timeZone, tzOffsetHours) : tzOffsetHours;
  const todayTimes = computePrayerTimes(now, latitude, longitude, effectiveTz);

  let nextKey = null;
  let nextDate = null;

  for (const key of ORDERED_KEYS) {
    if (todayTimes[key].getTime() > now.getTime()) {
      nextKey = key;
      nextDate = todayTimes[key];
      break;
    }
  }

  // If all prayers for today have passed, next prayer is tomorrow's Fajr
  if (!nextKey) {
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const tomorrowTz = timeZone ? getTimeZoneOffsetHours(tomorrow, timeZone, tzOffsetHours) : tzOffsetHours;
    const tomorrowTimes = computePrayerTimes(tomorrow, latitude, longitude, tomorrowTz);
    nextKey = 'fajr';
    nextDate = tomorrowTimes.fajr;
  }

  // Determine which prayer window is currently active
  let activeKey = 'isha';
  for (let i = PRAYER_ACTIVE_KEYS.length - 1; i >= 0; i -= 1) {
    const k = PRAYER_ACTIVE_KEYS[i];
    if (now.getTime() >= todayTimes[k].getTime()) {
      activeKey = k;
      break;
    }
  }
  if (now.getTime() < todayTimes.fajr.getTime()) {
    activeKey = 'isha';
  }

  const remainingMs = Math.max(0, nextDate.getTime() - now.getTime());
  const totalSec = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  return {
    todayTimes,
    activeKey,
    nextKey,
    nextDate,
    remainingMs,
    countdownText: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
  };
}
