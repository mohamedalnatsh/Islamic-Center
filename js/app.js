import {
  ABOUT_CONTENT,
  CITY_PRESETS,
  CONTACT_DATA,
  DONATIONS_DATA,
  MOSQUE_INFO,
  PRAYER_LABELS,
  PRODUCTS_DATA,
  SERVICES_DATA,
} from './content.js';
import {
  formatPrayerArabic12h,
  getNextPrayerAndCountdown,
} from './prayer-times.js';
import {
  computeDistanceToKaabaKm,
  computeQiblaBearing,
  createQiblaCompass,
  describeCompassDirectionArabic,
} from './qibla.js';

const CITY_STORAGE_KEY = 'islamic_center_city_v1';
const CONTACT_STORAGE_KEY = 'islamic_center_messages_v1';

const PRAYER_NAME_BY_KEY = Object.fromEntries(PRAYER_LABELS.map((p) => [p.key, p.name]));

let currentLocation = { ...CITY_PRESETS[0], isCustomGps: false };
let compassController = null;
let lastRenderedDateKey = '';

function el(tag, options = {}, ...children) {
  const node = document.createElement(tag);
  if (options && typeof options === 'object') {
    for (const [k, v] of Object.entries(options)) {
      if (v === undefined || v === null) continue;
      if (k === 'className') {
        node.className = v;
      } else if (k === 'textContent') {
        node.textContent = String(v);
      } else if (k.startsWith('on') && typeof v === 'function') {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (k === 'hidden' || k === 'disabled' || k === 'selected') {
        node[k] = Boolean(v);
      } else {
        node.setAttribute(k, String(v));
      }
    }
  }

  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof Node) {
      node.appendChild(child);
    }
  }
  return node;
}

function getDateKey(d) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function renderDates(now) {
  const hijriEl = document.getElementById('hijri-date');
  const gregEl = document.getElementById('gregorian-date');

  if (hijriEl) {
    try {
      const hijriFormatted = new Intl.DateTimeFormat('ar-PS-u-ca-islamic-umalqura', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now);
      hijriEl.textContent = hijriFormatted;
    } catch {
      hijriEl.textContent = 'التقويم الهجري غير مدعوم في هذا المتصفح';
    }
  }

  if (gregEl) {
    try {
      gregEl.textContent = new Intl.DateTimeFormat('ar-PS', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now);
    } catch {
      gregEl.textContent = now.toLocaleDateString();
    }
  }
}

function renderTimetableAndCountdown(now) {
  const { lat, lng, tzOffset, timeZone } = currentLocation;
  const info = getNextPrayerAndCountdown(now, lat, lng, tzOffset, timeZone);

  const nextNameEl = document.getElementById('next-prayer-name');
  const nextTimeEl = document.getElementById('next-prayer-time');
  const countdownEl = document.getElementById('next-prayer-countdown');
  const timetableEl = document.getElementById('prayer-timetable');

  if (nextNameEl) {
    nextNameEl.textContent = PRAYER_NAME_BY_KEY[info.nextKey] || '';
  }
  if (nextTimeEl) {
    nextTimeEl.textContent = formatPrayerArabic12h(info.nextDate);
  }
  if (countdownEl) {
    countdownEl.textContent = info.countdownText;
  }

  if (timetableEl) {
    const rows = PRAYER_LABELS.map((meta) => {
      const timeDate = info.todayTimes[meta.key];
      const isActive = info.activeKey === meta.key;
      const isNext = info.nextKey === meta.key;
      const rowClasses = ['prayer-row'];
      if (isActive) rowClasses.push('is-active');
      if (isNext) rowClasses.push('is-next');

      return el(
        'div',
        { className: rowClasses.join(' ') },
        el(
          'div',
          { className: 'prayer-row-label' },
          el('strong', { textContent: meta.name }),
          el('span', { className: 'prayer-row-note', textContent: meta.note })
        ),
        el(
          'div',
          { className: 'prayer-row-time' },
          el('strong', { textContent: formatPrayerArabic12h(timeDate) }),
          isNext ? el('span', { className: 'prayer-next-pill', textContent: 'التالية' }) : null
        )
      );
    });
    timetableEl.replaceChildren(...rows);
  }
}

function updateQiblaForCurrentLocation() {
  const bearing = computeQiblaBearing(currentLocation.lat, currentLocation.lng);
  const distanceKm = computeDistanceToKaabaKm(currentLocation.lat, currentLocation.lng);
  const dirLabel = describeCompassDirectionArabic(bearing);

  const bearingTextEl = document.getElementById('qibla-bearing-text');
  const distanceTextEl = document.getElementById('qibla-distance-text');
  const coordsLabelEl = document.getElementById('coords-label');

  if (bearingTextEl) {
    bearingTextEl.textContent = `${Math.round(bearing)}° (${dirLabel})`;
  }
  if (distanceTextEl) {
    distanceTextEl.textContent = `المسافة إلى الكعبة المشرفة: ${distanceKm} كم`;
  }
  if (coordsLabelEl) {
    const sourceText = currentLocation.isCustomGps ? 'موقعك الحالي' : currentLocation.name;
    coordsLabelEl.textContent = `${sourceText} (${currentLocation.lat.toFixed(2)}°, ${currentLocation.lng.toFixed(2)}°) — رابطة العالم الإسلامي`;
  }

  if (compassController) {
    compassController.setBearing(bearing);
  }
}

function renderStaticContent() {
  const heroTitleEl = document.getElementById('hero-title');
  const heroSubEl = document.getElementById('hero-subtitle');
  const jumuahEl = document.getElementById('jumuah-note');
  const footerNameEl = document.getElementById('footer-mosque-name');
  const footerYearEl = document.getElementById('footer-year');

  if (heroTitleEl) heroTitleEl.textContent = MOSQUE_INFO.name;
  if (heroSubEl) heroSubEl.textContent = MOSQUE_INFO.subtitle;
  if (jumuahEl) jumuahEl.textContent = MOSQUE_INFO.jumuahNote;
  if (footerNameEl) footerNameEl.textContent = MOSQUE_INFO.name;
  if (footerYearEl) footerYearEl.textContent = String(new Date().getFullYear());

  // About
  const aboutHeadingEl = document.getElementById('about-heading');
  const aboutLeadEl = document.getElementById('about-lead');
  const aboutPillarsEl = document.getElementById('about-pillars');
  if (aboutHeadingEl) aboutHeadingEl.textContent = ABOUT_CONTENT.heading;
  if (aboutLeadEl) aboutLeadEl.textContent = ABOUT_CONTENT.lead;
  if (aboutPillarsEl) {
    aboutPillarsEl.replaceChildren(
      ...ABOUT_CONTENT.pillars.map((pillar) =>
        el(
          'article',
          { className: 'pillar-card' },
          el('h3', { textContent: pillar.title }),
          el('p', { textContent: pillar.body })
        )
      )
    );
  }

  // Services
  const servicesGridEl = document.getElementById('services-grid');
  if (servicesGridEl) {
    servicesGridEl.replaceChildren(
      ...SERVICES_DATA.map((service) =>
        el(
          'article',
          { className: 'service-card' },
          el('span', { className: 'service-schedule', textContent: service.schedule }),
          el('h3', { textContent: service.title }),
          el('p', { textContent: service.description })
        )
      )
    );
  }

  // Donations
  const donationsHeadingEl = document.getElementById('donations-heading');
  const donationsNoticeEl = document.getElementById('donations-notice');
  const donationsGridEl = document.getElementById('donations-grid');
  if (donationsHeadingEl) donationsHeadingEl.textContent = DONATIONS_DATA.heading;
  if (donationsNoticeEl) donationsNoticeEl.textContent = DONATIONS_DATA.notice;
  if (donationsGridEl) {
    donationsGridEl.replaceChildren(
      ...DONATIONS_DATA.channels.map((ch) =>
        el(
          'article',
          { className: 'donation-card' },
          el('h3', { textContent: ch.title }),
          el('p', { textContent: ch.description }),
          el(
            'div',
            { className: 'donation-ref-box' },
            el('span', { className: 'donation-ref-label', textContent: ch.referenceLabel }),
            el('code', { className: 'donation-ref-code', textContent: ch.referenceValue })
          )
        )
      )
    );
  }

  // Products
  const productsHeadingEl = document.getElementById('products-heading');
  const productsNoticeEl = document.getElementById('products-notice');
  const productsGridEl = document.getElementById('products-grid');
  if (productsHeadingEl) productsHeadingEl.textContent = PRODUCTS_DATA.heading;
  if (productsNoticeEl) productsNoticeEl.textContent = PRODUCTS_DATA.notice;
  if (productsGridEl) {
    productsGridEl.replaceChildren(
      ...PRODUCTS_DATA.items.map((item) =>
        el(
          'article',
          { className: 'product-card' },
          el('span', { className: 'product-category', textContent: item.category }),
          el('h3', { textContent: item.title }),
          el('p', { textContent: item.description }),
          el('span', { className: 'product-availability', textContent: item.availability })
        )
      )
    );
  }

  // Contact static text
  const contactHoursEl = document.getElementById('contact-hours');
  const contactLocationEl = document.getElementById('contact-location');
  if (contactHoursEl) contactHoursEl.textContent = CONTACT_DATA.hours;
  if (contactLocationEl) contactLocationEl.textContent = CONTACT_DATA.location;
}

function wireCityControls() {
  const selectEl = document.getElementById('city-select');
  const locateBtn = document.getElementById('locate-btn');

  if (selectEl) {
    selectEl.replaceChildren(
      ...CITY_PRESETS.map((city) =>
        el('option', { value: city.id, textContent: city.name })
      )
    );

    try {
      const savedId = localStorage.getItem(CITY_STORAGE_KEY);
      const found = CITY_PRESETS.find((c) => c.id === savedId);
      if (found) {
        currentLocation = { ...found, isCustomGps: false };
      }
    } catch {
      // Ignore storage access restrictions
    }
    selectEl.value = currentLocation.id;

    selectEl.addEventListener('change', () => {
      const chosen = CITY_PRESETS.find((c) => c.id === selectEl.value);
      if (!chosen) return;
      currentLocation = { ...chosen, isCustomGps: false };
      try {
        localStorage.setItem(CITY_STORAGE_KEY, chosen.id);
      } catch {
        // Ignore storage errors
      }
      updateQiblaForCurrentLocation();
      renderTimetableAndCountdown(new Date());
    });
  }

  if (locateBtn) {
    locateBtn.addEventListener('click', () => {
      if (!('geolocation' in navigator)) {
        locateBtn.textContent = 'تحديد الموقع غير مدعوم';
        return;
      }

      locateBtn.disabled = true;
      locateBtn.textContent = 'جارٍ التحديد...';

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          currentLocation = {
            id: 'gps',
            name: 'موقعي الحالي',
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            tzOffset: -new Date().getTimezoneOffset() / 60,
            timeZone: null,
            isCustomGps: true,
          };
          locateBtn.disabled = false;
          locateBtn.textContent = 'تحديث موقعي';
          updateQiblaForCurrentLocation();
          renderTimetableAndCountdown(new Date());
        },
        () => {
          locateBtn.disabled = false;
          locateBtn.textContent = 'تعذر تحديد الموقع (غزة افتراضياً)';
        },
        { enableHighAccuracy: false, timeout: 7000 }
      );
    });
  }
}

function wireMobileNav() {
  const toggleBtn = document.getElementById('mobile-nav-toggle');
  const navEl = document.getElementById('main-nav');
  if (!toggleBtn || !navEl) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = navEl.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  for (const link of navEl.querySelectorAll('.nav-link')) {
    link.addEventListener('click', () => {
      navEl.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  }
}

function wireContactForm() {
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const subjectInput = document.getElementById('contact-subject');
  const msgInput = document.getElementById('contact-message');
  const feedbackEl = document.getElementById('contact-feedback');
  if (!form || !feedbackEl) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    feedbackEl.hidden = false;

    const name = nameInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const subject = subjectInput?.value.trim() || '';
    const message = msgInput?.value.trim() || '';
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (name.length < 2) {
      feedbackEl.className = 'form-feedback is-error';
      feedbackEl.textContent = 'يرجى إدخال الاسم (حرفان على الأقل).';
      return;
    }
    if (!emailValid) {
      feedbackEl.className = 'form-feedback is-error';
      feedbackEl.textContent = 'يرجى إدخال بريد إلكتروني صحيح.';
      return;
    }
    if (subject.length < 3) {
      feedbackEl.className = 'form-feedback is-error';
      feedbackEl.textContent = 'يرجى كتابة موضوع الرسالة.';
      return;
    }
    if (message.length < 8) {
      feedbackEl.className = 'form-feedback is-error';
      feedbackEl.textContent = 'يرجى كتابة رسالة لا تقل عن 8 أحرف.';
      return;
    }

    try {
      const existing = JSON.parse(localStorage.getItem(CONTACT_STORAGE_KEY) || '[]');
      const list = Array.isArray(existing) ? existing : [];
      list.unshift({
        name,
        email,
        subject,
        message,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(list.slice(0, 10)));
    } catch {
      // Proceed with local confirmation even if storage is unavailable
    }

    feedbackEl.className = 'form-feedback is-success';
    feedbackEl.textContent = `تم حفظ رسالتك محلياً يا ${name}. (${CONTACT_DATA.demoNotice})`;
    form.reset();
  });
}

function boot() {
  renderStaticContent();
  wireMobileNav();
  wireCityControls();
  wireContactForm();

  const compassMount = document.getElementById('qibla-compass-mount');
  const qiblaStatusEl = document.getElementById('qibla-status-text');
  const compassBtn = document.getElementById('qibla-compass-btn');

  compassController = createQiblaCompass(compassMount, {
    onStatusChange: (msg) => {
      if (qiblaStatusEl) qiblaStatusEl.textContent = msg;
    },
  });

  if (compassBtn) {
    compassBtn.addEventListener('click', () => {
      compassController.enableLiveCompass();
    });
  }

  updateQiblaForCurrentLocation();

  const tick = () => {
    const now = new Date();
    const key = getDateKey(now);
    if (key !== lastRenderedDateKey) {
      lastRenderedDateKey = key;
      renderDates(now);
    }
    renderTimetableAndCountdown(now);
  };

  tick();
  window.setInterval(tick, 1000);
}

boot();
