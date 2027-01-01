const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const SVG_NS = 'http://www.w3.org/2000/svg';

export function computeQiblaBearing(latitude, longitude) {
  const lat1 = latitude * DEG_TO_RAD;
  const lat2 = KAABA_LAT * DEG_TO_RAD;
  const deltaLng = (KAABA_LNG - longitude) * DEG_TO_RAD;

  const y = Math.sin(deltaLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLng);

  const rawBearing = Math.atan2(y, x) * RAD_TO_DEG;
  return (rawBearing + 360) % 360;
}

export function computeDistanceToKaabaKm(latitude, longitude) {
  const earthRadiusKm = 6371;
  const dLat = (KAABA_LAT - latitude) * DEG_TO_RAD;
  const dLng = (KAABA_LNG - longitude) * DEG_TO_RAD;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(latitude * DEG_TO_RAD) * Math.cos(KAABA_LAT * DEG_TO_RAD) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadiusKm * c);
}

export function describeCompassDirectionArabic(bearingDeg) {
  const dirs = [
    'شمال',
    'شمال شرق',
    'شرق',
    'جنوب شرق',
    'جنوب',
    'جنوب غرب',
    'غرب',
    'شمال غرب',
  ];
  const idx = Math.round(((bearingDeg % 360) / 45)) % 8;
  return dirs[idx];
}

function svgEl(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  if (text !== null) {
    node.textContent = String(text);
  }
  return node;
}

export function createQiblaCompass(mountEl, { onStatusChange } = {}) {
  let qiblaBearing = 153.3;
  let deviceHeading = null;
  let listenerActive = false;
  let sensorTimeoutId = null;

  const svg = svgEl('svg', {
    viewBox: '0 0 220 220',
    width: '220',
    height: '220',
    class: 'qibla-svg',
    role: 'img',
    'aria-label': 'بوصلة اتجاه القبلة',
  });

  // Outer fixed bezel
  svg.appendChild(
    svgEl('circle', {
      cx: 110,
      cy: 110,
      r: 102,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      opacity: 0.28,
    })
  );

  // Rotating compass rose group
  const dialGroup = svgEl('g', {
    id: 'qibla-dial-group',
    transform: 'rotate(0 110 110)',
  });

  dialGroup.appendChild(
    svgEl('circle', {
      cx: 110,
      cy: 110,
      r: 84,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.5,
      'stroke-dasharray': '4 4',
      opacity: 0.35,
    })
  );

  const cardinals = [
    { label: 'ش', x: 110, y: 24 },
    { label: 'شر', x: 196, y: 115 },
    { label: 'ج', x: 110, y: 204 },
    { label: 'غ', x: 24, y: 115 },
  ];

  for (const c of cardinals) {
    dialGroup.appendChild(
      svgEl(
        'text',
        {
          x: c.x,
          y: c.y,
          'text-anchor': 'middle',
          'font-size': '13',
          'font-weight': '700',
          fill: c.label === 'ش' ? '#ef4444' : 'currentColor',
        },
        c.label
      )
    );
  }

  // Qibla needle inside dial so it stays locked to qiblaBearing relative to North
  const needleGroup = svgEl('g', {
    id: 'qibla-needle-group',
    transform: `rotate(${qiblaBearing} 110 110)`,
  });

  needleGroup.appendChild(
    svgEl('polygon', {
      points: '110,34 118,110 110,100 102,110',
      fill: '#10b981',
    })
  );
  needleGroup.appendChild(
    svgEl('polygon', {
      points: '110,186 116,110 110,118 104,110',
      fill: 'currentColor',
      opacity: 0.35,
    })
  );
  needleGroup.appendChild(
    svgEl('circle', {
      cx: 110,
      cy: 34,
      r: 5,
      fill: '#10b981',
    })
  );

  dialGroup.appendChild(needleGroup);
  svg.appendChild(dialGroup);

  // Center pivot
  svg.appendChild(
    svgEl('circle', {
      cx: 110,
      cy: 110,
      r: 6,
      fill: 'currentColor',
    })
  );

  if (mountEl) {
    mountEl.replaceChildren(svg);
  }

  function applyTransforms() {
    needleGroup.setAttribute('transform', `rotate(${qiblaBearing.toFixed(1)} 110 110)`);
    const dialRotation = deviceHeading === null ? 0 : -deviceHeading;
    dialGroup.setAttribute('transform', `rotate(${dialRotation.toFixed(1)} 110 110)`);
  }

  function setStatus(text) {
    if (typeof onStatusChange === 'function') {
      onStatusChange(text);
    }
  }

  function setBearing(bearingDeg) {
    qiblaBearing = bearingDeg;
    applyTransforms();
    if (deviceHeading === null) {
      setStatus(
        `الزاوية ${Math.round(qiblaBearing)}° (${describeCompassDirectionArabic(qiblaBearing)}) من الشمال الحقيقي.`
      );
    }
  }

  function handleOrientationEvent(event) {
    let heading = null;
    if (typeof event.webkitCompassHeading === 'number') {
      heading = event.webkitCompassHeading;
    } else if (event.absolute === true && typeof event.alpha === 'number') {
      heading = (360 - event.alpha) % 360;
    } else if (typeof event.alpha === 'number') {
      heading = (360 - event.alpha) % 360;
    }

    if (heading === null || Number.isNaN(heading)) return;

    if (sensorTimeoutId) {
      window.clearTimeout(sensorTimeoutId);
      sensorTimeoutId = null;
    }

    deviceHeading = (heading + 360) % 360;
    applyTransforms();
    setStatus(
      `البوصلة الحية نشطة — وجّه السهم الأخضر نحو الكعبة (${Math.round(qiblaBearing)}°).`
    );
  }

  async function enableLiveCompass() {
    if (!('DeviceOrientationEvent' in window)) {
      setStatus('متصفحك لا يدعم مستشعر البوصلة؛ استخدم الزاوية المحسوبة من الشمال.');
      return false;
    }

    if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const permission = await window.DeviceOrientationEvent.requestPermission();
        if (permission !== 'granted') {
          setStatus('لم يتم منح إذن البوصلة؛ تم الاكتفاء بالاتجاه المحسوب من الشمال.');
          return false;
        }
      } catch {
        setStatus('تعذر تفعيل مستشعر البوصلة على هذا الجهاز.');
        return false;
      }
    }

    if (!listenerActive) {
      const eventName = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
      window.addEventListener(eventName, handleOrientationEvent, true);
      listenerActive = true;
    }

    setStatus('جارٍ انتظار قراءة مستشعر الاتجاه...');
    sensorTimeoutId = window.setTimeout(() => {
      if (deviceHeading === null) {
        setStatus(
          `لا تتوفر قراءة بوصلة على هذا الجهاز. الاتجاه المحسوب: ${Math.round(qiblaBearing)}° (${describeCompassDirectionArabic(qiblaBearing)}).`
        );
      }
    }, 1500);

    return true;
  }

  return {
    setBearing,
    enableLiveCompass,
  };
}
