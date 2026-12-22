// Every icon in the UI, drawn as inline SVG. Do not use emoji or symbol characters (☀ ✓ ⚙ ⌫) as icons: they depend on
// the fonts installed on the device, and Raspberry Pi OS may have none for them. Icons are 1em wide: size with font-size.
const line = (d, w = 2) => `<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
const SUN = '#ffc83d', MOON = '#ffd766', CLOUD = '#c9d3e0', DARK = '#93a1b5', RAIN = '#5aa9f8', SNOW = '#bfe3ff';
const strokes = (color, d, w = 2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
const cloud = (dy = 0, c = CLOUD) => `<path transform="translate(0 ${dy})" fill="${c}" d="M7 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.9 9.6 4.75 4.75 0 0 1 17.5 19z"/>`;
const moon = t => `<path ${t ? `transform="${t}"` : ''} fill="${MOON}" d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a.7.7 0 0 0-.9-.9A10 10 0 1 0 21.4 15.5a.7.7 0 0 0-.9-.9z"/>`;
const smallSun = `<circle cx="8.5" cy="7.5" r="3.6" fill="${SUN}"/>` + strokes(SUN, 'M8.5 1.2v1M2.2 7.5h1M4 3l.8.8M13 3l-.8.8M4 12l.8-.8', 1.6);
const smallMoon = moon('translate(1 0) scale(.52)');
const drops = strokes(RAIN, 'M8 18l-1.2 3.5M12.5 18l-1.2 3.5M17 18l-1.2 3.5');
const flakes = `<g fill="${SNOW}"><circle cx="7.5" cy="18.5" r="1.3"/><circle cx="12" cy="21.5" r="1.3"/><circle cx="16.5" cy="18.5" r="1.3"/></g>`;

const ICONS = {
  // weather
  sun: `<circle cx="12" cy="12" r="5" fill="${SUN}"/>` + strokes(SUN, 'M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7'),
  moon: moon(),
  partly: smallSun + cloud(1.5), partlyNight: smallMoon + cloud(1.5),
  cloud: cloud(-1),
  fog: cloud(-4.5) + strokes(DARK, 'M4 18h16M7 21.5h10'),
  showers: smallSun + cloud(-2.5) + drops, showersNight: smallMoon + cloud(-2.5) + drops,
  rain: cloud(-3.5, DARK) + drops,
  snow: cloud(-3.5) + flakes,
  storm: cloud(-3.5, DARK) + `<path fill="${SUN}" d="M13 13l-4.5 5.6h3L10.5 23l5-6.2h-3.2L14 13z"/>`,
  thermometer: line('<path d="M14 14.5V5a2 2 0 0 0-4 0v9.5a4 4 0 1 0 4 0z"/><path d="M12 10v7.5"/>'),
  drop: '<path fill="currentColor" d="M12 2.5S5 10.3 5 15a7 7 0 0 0 14 0c0-4.7-7-12.5-7-12.5z"/>',
  sunrise: strokes(SUN, 'M7.5 17a4.5 4.5 0 0 1 9 0M2.5 17h1.6M19.9 17h1.6M5.2 10.2l1.1 1.1M18.8 10.2l-1.1 1.1M3 21h18M12 9V3M9.3 5.6L12 3l2.7 2.6'),
  sunset: strokes('#ff9d5c', 'M7.5 17a4.5 4.5 0 0 1 9 0M2.5 17h1.6M19.9 17h1.6M5.2 10.2l1.1 1.1M18.8 10.2l-1.1 1.1M3 21h18M12 3v6M9.3 6.4L12 9l2.7-2.6'),
  // buttons and labels
  check: line('<path d="M4.5 12.5l5 5 10-11"/>', 2.8),
  close: line('<path d="M6 6l12 12M18 6L6 18"/>', 2.4),
  gear: '<path fill="currentColor" fill-rule="evenodd" d="M19.4 13a7.7 7.7 0 0 0 0-2l2.1-1.6a.5.5 0 0 0 .1-.7l-2-3.4a.5.5 0 0 0-.6-.2l-2.5 1a7.3 7.3 0 0 0-1.7-1l-.4-2.600a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 0-.5.4l-.4 2.700a7.3 7.3 0 0 0-1.7 1l-2.5-1a.5.5 0 0 0-.6.2l-2 3.400a.5.5 0 0 0 .1.700L4.6 11a7.7 7.7 0 0 0 0 2l-2.1 1.600a.5.5 0 0 0-.1.700l2 3.400c.1.200.4.3.6.200l2.5-1c.5.4 1.100.7 1.7 1l.4 2.600c0 .300.2.5.5.5h4c.3 0 .5-.2.5-.5l.4-2.600a7.3 7.3 0 0 0 1.7-1l2.5 1c.2.1.5 0 .6-.2l2-3.400a.5.5 0 0 0-.1-.700zM12 15.500a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/>',
  repeat: line('<path d="M17 2.500l3.5 3.500L17 9.500M3.5 11.500V10a4 4 0 0 1 4-4h13M7 21.500L3.5 18 7 14.500M20.5 12.500V14a4 4 0 0 1-4 4h-13"/>', 2.2),
  family: '<g fill="currentColor"><circle cx="7" cy="6.5" r="3.2"/><circle cx="17" cy="6.5" r="3.2"/><circle cx="12" cy="14" r="2.4"/><path d="M1.5 18.500v-3A4.5 4.5 0 0 1 6 11h2c.6 0 1.1.1 1.6.3A4 4 0 0 0 9 16.300a5 5 0 0 0-2 2.200zM22.5 18.500v-3A4.5 4.5 0 0 0 18 11h-2c-.6 0-1.1.1-1.6.3a4 4 0 0 1 .6 5 5 5 0 0 1 2 2.200zM8 21.500a4 4 0 0 1 8 0z"/></g>',
  cart: '<path fill="currentColor" d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM1 2v2h2l3.6 7.6-1.350 2.450c-.16.280-.25.610-.25.950a2 2 0 0 0 2 2h12v-2H7.420a.25.25 0 0 1-.25-.25l.03-.12.9-1.630h7.450c.75 0 1.410-.41 1.750-1.030l3.580-6.490A1 1 0 0 0 20 4H5.210l-.94-2H1zm16 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>',
  box: line('<path d="M12 2.500l8.5 4.700v9.600L12 21.500l-8.5-4.700V7.200zM3.5 7.200L12 12l8.5-4.800M12 12v9.500M7.7 4.900l8.6 4.8"/>', 1.9),
  cake: line('<path d="M4 21v-7.500a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2V21M2.5 21h19M4 16.500c1.3 1.3 2.7 1.3 4 0 1.3 1.3 2.7 1.3 4 0 1.3 1.3 2.7 1.3 4 0 1.3 1.3 2.7 1.3 4 0M12 11.500V7.500M12 4.500V3"/>'),
  party: line('<path d="M3 21l5-13 8 8zM13 7c0-2 1-3.5 3-4M17 11c2-1 3.5-1 4.5 0M16.5 7.500L20 4M9.5 3.500v.01M20.5 15.500v.01"/>'),
  leaf: line('<path d="M5 19C3 9 10 4 20.5 4 21 14 15 21 6.5 18M3.5 21.500C6 16 10 12 15 9.5"/>'),
  pin: line('<path d="M12 21.500s7-6.3 7-11.500a7 7 0 0 0-14 0c0 5.2 7 11.5 7 11.500z"/><circle cx="12" cy="10" r="2.5"/>'),
  trend: line('<path d="M3 17.500l6-6 4 4 8-9M15.5 6.500H21V12"/>'),
  calendar: line('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 2.500V6M16 2.500V6"/>'),
  // on-screen keyboard
  shift: line('<path d="M12 4l7.5 8H15.500v7h-7v-7H4.500z"/>'),
  caps: line('<path d="M12 2.500l7.5 8H15.500v5h-7v-5H4.500zM8.5 20.500h7"/>'),
  backspace: line('<path d="M8.5 5H21v14H8.500L2.5 12zM11.5 9.500l5 5M16.5 9.500l-5 5"/>'),
  enter: line('<path d="M20 5v6a3 3 0 0 1-3 3H4.500M9 9.500L4.5 14 9 18.5"/>'),
};

export const svg = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

// Icons in the static page: <span data-ic="gear"></span>
document.querySelectorAll('[data-ic]').forEach(el => { el.innerHTML = svg(el.dataset.ic); });
