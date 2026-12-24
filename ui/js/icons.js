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
  // groceries (the Add picker in js/groceries.js and custom items use these)
  plus: line('<path d="M12 4.5v15M4.5 12h15"/>', 2.6),
  grid: line('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>'),
  onion: `<path fill="#c98bd0" d="M12 5.5c-1.2 2-6.5 4.3-6.5 9.3a6.5 6.5 0 0 0 13 0c0-5-5.3-7.3-6.5-9.3z"/>` + strokes('#e9c7ee', 'M12 9.5c-1.6 1.6-2.6 3.400-2.6 5.6M12 9.5c1.6 1.6 2.6 3.4 2.6 5.6', 1.3) + strokes('#7cc46a', 'M12 5.5V2.2M12 5l-1.8-2.200M12 5l1.8-2.2', 1.6),
  tomato: `<circle cx="12" cy="13.5" r="7.8" fill="#ef5b4c"/><path fill="#5bbf5b" d="M12 4.2l1.5 2.6 3-.4-2 2.2-2.5-.6-2.5.6-2-2.2 3 .4z"/>` + strokes('#f79a8f', 'M7.3 12.5a5 5 0 0 1 2.4-3', 1.4),
  potato: `<path fill="#c9a06a" d="M4 13.5c-.8-4.200 2.700-8 7-8.200 4.500-.3 9.200 2.600 9 7.400-.2 4.600-4.300 6.800-8.500 6.800S4.800 17.600 4 13.500z"/><g fill="#8f6a3d"><circle cx="9" cy="10" r=".9"/><circle cx="15" cy="9" r=".8"/><circle cx="13" cy="15" r=".9"/><circle cx="8" cy="15" r=".7"/></g>`,
  carrot: `<path fill="#f28c38" d="M18.2 6.8a3.3 3.3 0 0 0-4.7 0L3.6 20.4l13.600-9.900a3.300 3.300 0 0 0 1-3.700z"/>` + strokes('#c7651f', 'M9.8 13.2l1.4 1.4M12.6 10.400l1.200 1.200M7.400 16.400l1 1', 1.2) + strokes('#5bbf5b', 'M17.5 6.5l3.300-3.300M17.900 7.700l3.600-1M16.300 6.100l1-3.600', 1.8),
  greens: `<path fill="#4cc38a" d="M4.5 20.500C3 10.500 9.500 3.500 20.500 3.500c.5 10.500-6.500 17-16 17z"/>` + strokes('#2b8a5c', 'M4.5 20.500C8 15 12 10.500 16.500 7.500M10 14.500l-.5-3.500M13 11.500h3', 1.4),
  broccoli: `<path fill="#9bd07a" d="M10 13h4l.8 8.200h-5.600z"/><g fill="#3ea55a"><circle cx="8" cy="10" r="4"/><circle cx="16" cy="10" r="4"/><circle cx="12" cy="7" r="4.200"/><circle cx="12" cy="11.500" r="3.200"/></g>`,
  pepper: `<path fill="#ef5b4c" d="M6.500 8.500c1.500-1.300 3.500-.9 5.500-.9s4-.4 5.500.9c2 1.800 1.800 6.500.200 9.500-1.200 2.300-3 3.300-4.200 3.300-.6 0-1-.5-1.500-.5s-.9.5-1.500.5c-1.200 0-3-1-4.200-3.300-1.600-3-1.800-7.700.200-9.500z"/>` + strokes('#5bbf5b', 'M12 7.800c0-2.300.8-3.800 2.800-4.600', 2),
  chili: `<path fill="#46b04f" d="M17.600 6.600c1.600 1.300 1.300 4.300-.6 7.400C14 18.700 8.500 21.400 3.500 20.600c4.500-1.600 8-4.700 10.200-9.200.9-1.900 2.200-5.700 3.900-4.800z"/>` + strokes('#7a5a2a', 'M17.300 6.800c.4-1.600 1.300-2.800 2.900-3.400', 1.8),
  garlic: `<path fill="#f1ece0" d="M12 4.500c.8 2.600 7.500 4.800 7.500 9.500 0 3.900-3.300 6.500-7.500 6.500S4.500 17.900 4.500 14c0-4.700 6.700-6.900 7.500-9.500z"/>` + strokes('#c9bfa7', 'M12 8.500v11.500M8.600 11.200c-1.200 2-1.200 5 .5 7.700M15.400 11.200c1.200 2 1.200 5-.5 7.700', 1.2) + strokes('#c9bfa7', 'M12 4.600V2.500', 1.6),
  ginger: `<path fill="#d9b071" d="M3.500 15.500c0-2 1.500-3.200 3.300-3.200.4-2.200 2.200-3.300 4-2.800.6-2 2.600-3.200 4.600-2.600 2.200.6 3.200 2.900 2.400 4.800 1.900.4 3 2 2.600 3.800-.4 2-2.300 3-4.200 2.700-1 1.400-3 1.900-4.600 1-1.400 1.100-3.400 1-4.600-.2-2 .3-3.500-1.400-3.500-3.500z"/>` + strokes('#a8803f', 'M7.500 15.500l2.500-1M12 13.300l1.800-1.600M15.500 15.200l1.500.6', 1.2),
  cucumber: `<rect x="1.500" y="8.800" width="21" height="6.400" rx="3.200" transform="rotate(-35 12 12)" fill="#3e9a4f"/>` + `<g fill="#9fd88a" transform="rotate(-35 12 12)"><circle cx="6" cy="11" r=".6"/><circle cx="10" cy="13" r=".6"/><circle cx="14" cy="11" r=".6"/><circle cx="18" cy="13" r=".6"/></g>`,
  eggplant: `<path fill="#7b4bb7" d="M15.800 7.400c2.600 2.600 2 6.400-.8 9.400-3 3.200-7.600 4.900-10.100 2.400S4 12.100 7.200 9.100c3-2.800 6-4.300 8.600-1.700z"/><path fill="#5bbf5b" d="M13.500 6.600c1.700-.7 3.500-.4 4.600.7 1.100 1.100 1.400 2.900.7 4.600-1-1-1.400-2.600-2.100-3.300-.7-.7-2.200-1-3.200-2z"/>` + strokes('#5bbf5b', 'M17.300 6.600l2.800-2.800', 1.8),
  coconut: `<circle cx="12" cy="12.500" r="8.300" fill="#8a5a33"/><g fill="#4f3117"><circle cx="9.300" cy="9.500" r="1.300"/><circle cx="14.700" cy="9.500" r="1.300"/><circle cx="12" cy="13.300" r="1.300"/></g>`,
  banana: `<path fill="#f7d23e" d="M4 9.500c1.500 5.500 6.500 9 12.500 8 2.500-.4 4.200-1.700 5-3.300-1.500.6-3.200.9-5 .8-5-.3-9-3-11-6.800z"/>` + strokes('#8a6a1e', 'M4.300 9.700L3.200 7.800M21.300 14.400l.8-.8', 1.8),
  apple: `<path fill="#e5484d" d="M12 7.300c-1.300-1-3-1.500-4.700-1C4.700 7 3.500 10 4.200 13.400c.8 4 3.600 7.600 6.100 7.300.6-.1 1.100-.4 1.700-.4s1.100.3 1.700.4c2.500.3 5.300-3.300 6.100-7.300.7-3.400-.5-6.400-3.100-7.100-1.700-.5-3.400 0-4.700 1z"/><path fill="#5bbf5b" d="M12.300 6.500c.2-2.300 1.700-3.800 4-4-.2 2.300-1.700 3.800-4 4z"/>`,
  lemon: `<path fill="#f7dc3e" d="M3 12c1.800-4.300 5.200-6.500 9-6.500s7.200 2.200 9 6.500c-1.800 4.300-5.200 6.500-9 6.500S4.800 16.300 3 12z"/>` + strokes('#fff0a0', 'M7.500 10.300c1-1.200 2.400-1.900 4-2.100', 1.3),
  grapes: `<g fill="#8e5cc4"><circle cx="9" cy="9" r="2.600"/><circle cx="14.300" cy="9" r="2.600"/><circle cx="6.500" cy="13.300" r="2.600"/><circle cx="11.700" cy="13.300" r="2.600"/><circle cx="16.900" cy="13.300" r="2.600"/><circle cx="9" cy="17.600" r="2.600"/><circle cx="14.300" cy="17.600" r="2.600"/></g>` + strokes('#5bbf5b', 'M11.700 6.400c0-2 .8-3.300 2.600-4', 1.8),
  rice: `<path fill="#f3f1e8" d="M4.500 12.500a7.500 5.500 0 0 1 15 0z"/><path fill="#5aa9f8" d="M2.500 12h19a9.500 8.300 0 0 1-19 0z"/>` + `<g fill="#c9c4b0"><circle cx="9" cy="10" r=".6"/><circle cx="12" cy="8.600" r=".6"/><circle cx="15" cy="10" r=".6"/></g>`,
  bread: `<path fill="#d79b55" d="M4 20V11.500C2.600 10.900 2 9.700 2 8.500 2 6 5.500 4 12 4s10 2 10 4.500c0 1.200-.6 2.400-2 3V20z"/>` + strokes('#a86d2f', 'M8 9v7.500M12 8.500v8M16 9v7.500', 1.4),
  sack: `<path fill="#e6d7b5" d="M7 6.500h10l1 2.500c2 2 3 4.500 3 7.500 0 3-2 4-4.500 4h-9C5 20.500 3 19.500 3 16.500c0-3 1-5.500 3-7.500z"/><path fill="#b8a27a" d="M6.500 4h11l-1 3h-9z"/>` + strokes('#b8a27a', 'M8.500 14h7', 1.6),
  noodles: `<path fill="#f0c75e" d="M4.500 12.500c1.500-1 3-1 4.500 0s3 1 4.500 0 3-1 4.500 0 1.500.5 1.500.5v-2s-.5-.5-1.500-.5c-1.500-1-3-1-4.500 0s-3 1-4.500 0-3-1-4.500 0-1.500.5-1.500.5v2s0-.5 1.500-.5z"/><path fill="#ef6b6b" d="M2.500 12h19a9.500 8.300 0 0 1-19 0z"/>` + strokes('#c9d3e0', 'M14 10L20.500 2.500M16.500 10.500l5-6', 1.4),
  lentils: `<path fill="#f2a93b" d="M4 12.500a8 5.500 0 0 1 16 0z"/><g fill="#d9862a"><circle cx="8.500" cy="10.500" r=".8"/><circle cx="11.500" cy="9" r=".8"/><circle cx="14.500" cy="10.400" r=".8"/><circle cx="12" cy="11.300" r=".8"/></g><path fill="#a26b3f" d="M2.500 12h19a9.500 8.300 0 0 1-19 0z"/>`,
  chicken: `<path fill="#c9773c" d="M14.400 3.500c3.300 0 6.100 2.700 6.100 6 0 3.700-3.100 6.200-6.700 5.600l-2.300 2.300-2.400-2.400 2.300-2.300c-.8-3.900 1.300-9.200 3-9.200z"/>` + `<path fill="#f1ece0" d="M9.500 14.500l1.500 1.500-3.700 3.700a1.800 1.800 0 1 1-2.400.6 1.800 1.800 0 1 1 .6-2.400z"/>`,
  meat: `<path fill="#d9534f" d="M3.500 11c0-4 4-7 9-7 4.500 0 8 2.700 8 6.700 0 3.100-1.700 4.800-4 5.700-2.100.8-2.800 3.600-6 3.600-4.200 0-7-4.500-7-9z"/>` + strokes('#f5d0c5', 'M7 9.500c2-2 6.500-2.500 9-.5', 1.6) + `<circle cx="14.500" cy="12.500" r="1.700" fill="#f1ece0"/>`,
  fish: `<path fill="#5aa9f8" d="M2.500 12c2.500-3.800 6-5.800 9.500-5.800 3.700 0 6.300 2.300 7.800 5.800-1.500 3.500-4.100 5.800-7.800 5.800-3.500 0-7-2-9.500-5.800z"/><path fill="#3d86d1" d="M18.800 12l3.200-4v8z"/><circle cx="7" cy="11" r="1.100" fill="#14171c"/>`,
  shrimp: `<path fill="#f28c6e" d="M18.500 6.500c-3-3-9-2.200-11.600 1.800C4.500 12 5.500 17 9.500 19.200l1.600-2.200c-2.700-1.400-3.500-4.800-1.900-7.400C11 6.800 15 6.500 17 8.500z"/>` + `<path fill="#f28c6e" d="M9.500 19.200l-3.500 2.300.8-3.800z"/>` + strokes('#d8664a', 'M10.300 9.600l2.200 1.400M9.200 12.700l2.500.6M9.500 15.500l2.300-.4', 1.2) + strokes('#d8664a', 'M18.500 6.500l3-2.500M18 7.200l3.500-.5', 1.2),
  egg: `<path fill="#f3ead8" d="M12 2.800c3.600 0 7 6 7 10.600a7 7 0 0 1-14 0C5 8.800 8.400 2.800 12 2.800z"/>` + strokes('#ffffff', 'M8.500 11c.4-2 1.300-3.700 2.500-4.700', 1.4),
  milk: `<path fill="#eef1f5" d="M7 7.500L9.500 3h5L17 7.500V21H7z"/><path fill="#5aa9f8" d="M7 11.500h10V17H7z"/>` + strokes('#c9d3e0', 'M7 7.500h10', 1.4),
  curd: `<path fill="#eef1f5" d="M4 8h16l-1.800 11.200A2 2 0 0 1 16.200 21H7.800a2 2 0 0 1-2-1.800z"/><path fill="#5aa9f8" d="M3 5.500h18V8.500H3z"/>` + strokes('#c9d3e0', 'M5.500 12.500h13', 1.3),
  cheese: `<path fill="#f7c948" d="M2.500 17V11.500L15 4.500l6.500 6V17z"/><path fill="#e0a92a" d="M2.500 11.500h19v1.600h-19z"/><g fill="#e0a92a"><circle cx="7.500" cy="15.500" r="1.200"/><circle cx="15" cy="15" r="1.500"/><circle cx="12.500" cy="8.800" r="1"/></g>`,
  butter: `<path fill="#c9d3e0" d="M2 16.500h20l-2 3H4z"/><path fill="#f7dc6f" d="M5 9.500l3-3h11v10H5z"/><path fill="#e8c64a" d="M5 9.500h11v7H5z"/>`,
  oil: `<path fill="#f2b63d" d="M9.500 6.500h5v2.300c2 1.200 3 3 3 5.200V21h-11v-7c0-2.200 1-4 3-5.200z"/><path fill="#5bbf5b" d="M9.500 3h5v3.500h-5z"/>` + strokes('#fbe1a0', 'M9 13v5', 1.4),
  salt: `<path fill="#eef1f5" d="M7.500 10h9l1 11h-11z"/><path fill="#93a1b5" d="M8 10a4 4 0 0 1 8 0z"/>` + `<g fill="#5b6576"><circle cx="10.500" cy="7.600" r=".6"/><circle cx="12" cy="6.700" r=".6"/><circle cx="13.500" cy="7.600" r=".6"/></g>`,
  jar: `<path fill="#e5894a" d="M6 9.500c0-1 .8-1.500 1.500-1.500h9c.7 0 1.500.5 1.500 1.500V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path fill="#c9d3e0" d="M6.500 4h11v4h-11z"/><path fill="#f6e3c8" d="M8 12h8v5H8z"/>`,
  can: `<path fill="#c9d3e0" d="M5.500 5.500h13v14a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2z"/><path fill="#ef5b4c" d="M5.500 9h13v7h-13z"/><ellipse cx="12" cy="5.500" rx="6.500" ry="2" fill="#93a1b5"/>`,
  coffee: `<path fill="#a26b3f" d="M4 9h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/>` + strokes('#a26b3f', 'M16 11h1.500a2.500 2.500 0 0 1 0 5H16', 2) + strokes('#c9d3e0', 'M8 2.500c-1 1.200 1 2 0 3.400M12 2.500c-1 1.200 1 2 0 3.400', 1.5),
  // spices
  turmeric: `<path fill="#f2b01e" d="M4.5 12.5C7 10.5 9.5 5 12 5s5 5.5 7.5 7.5z"/><g fill="#c98608"><circle cx="11" cy="8.8" r=".7"/><circle cx="13.8" cy="10.3" r=".7"/><circle cx="9" cy="11" r=".7"/></g><path fill="#93a1b5" d="M2.5 12h19a9.5 8.3 0 0 1-19 0z"/>`,
  chilipowder: `<path fill="#e0452f" d="M4.5 12.5C7 10.5 9.5 5 12 5s5 5.5 7.5 7.5z"/><g fill="#a82a1a"><circle cx="11" cy="8.8" r=".7"/><circle cx="13.8" cy="10.3" r=".7"/><circle cx="9" cy="11" r=".7"/></g><path fill="#93a1b5" d="M2.5 12h19a9.5 8.3 0 0 1-19 0z"/>`,
  masala: `<path fill="#b5733a" d="M4.5 12.5C7 10.5 9.5 5 12 5s5 5.5 7.5 7.5z"/><g fill="#7f4c20"><circle cx="11" cy="8.8" r=".7"/><circle cx="13.8" cy="10.3" r=".7"/><circle cx="9" cy="11" r=".7"/></g><path fill="#93a1b5" d="M2.5 12h19a9.5 8.3 0 0 1-19 0z"/>`,
  redchili: `<path fill="#d93a2b" d="M17.6 6.6c1.6 1.3 1.3 4.3-.6 7.4C14 18.7 8.5 21.4 3.5 20.6c4.5-1.6 8-4.7 10.2-9.2.9-1.9 2.2-5.7 3.9-4.800z"/>` + strokes('#a8803f', 'M17.3 6.8c.4-1.6 1.3-2.8 2.9-3.4', 1.8),
  seeds: `<g fill="#c49a62"><ellipse cx="7" cy="7" rx="2.4" ry="1.2" transform="rotate(-30 7 7)"/><ellipse cx="13" cy="5.5" rx="2.4" ry="1.2" transform="rotate(20 13 5.5)"/><ellipse cx="18" cy="9" rx="2.4" ry="1.2" transform="rotate(-40 18 9)"/><ellipse cx="10" cy="11.5" rx="2.4" ry="1.2" transform="rotate(40 10 11.5)"/><ellipse cx="15.5" cy="13.5" rx="2.4" ry="1.2" transform="rotate(-15 15.5 13.5)"/><ellipse cx="6" cy="15" rx="2.4" ry="1.2" transform="rotate(15 6 15)"/><ellipse cx="11.5" cy="17.5" rx="2.4" ry="1.2" transform="rotate(-35 11.5 17.5)"/><ellipse cx="18" cy="18" rx="2.4" ry="1.2" transform="rotate(30 18 18)"/></g>`,
  mustard: `<g fill="#c98a2e"><circle cx="7" cy="6.5" r="1.7"/><circle cx="12.5" cy="5" r="1.7"/><circle cx="17.5" cy="8" r="1.7"/><circle cx="9.5" cy="10.5" r="1.7"/><circle cx="14.5" cy="11.5" r="1.7"/><circle cx="5" cy="13" r="1.7"/><circle cx="19" cy="14.5" r="1.7"/><circle cx="10" cy="15.5" r="1.7"/><circle cx="15" cy="17" r="1.7"/><circle cx="7" cy="19" r="1.7"/></g>`,
  peppercorn: `<circle cx="8" cy="7" r="2.3" fill="#6b5a4c"/><circle cx="7.3" cy="6.3" r=".6" fill="#a8968a"/><circle cx="14.5" cy="6" r="2.3" fill="#6b5a4c"/><circle cx="13.8" cy="5.3" r=".6" fill="#a8968a"/><circle cx="18.5" cy="11.5" r="2.3" fill="#6b5a4c"/><circle cx="17.8" cy="10.8" r=".6" fill="#a8968a"/><circle cx="12" cy="12" r="2.3" fill="#6b5a4c"/><circle cx="11.3" cy="11.3" r=".6" fill="#a8968a"/><circle cx="5.5" cy="13.5" r="2.3" fill="#6b5a4c"/><circle cx="4.8" cy="12.8" r=".6" fill="#a8968a"/><circle cx="9.5" cy="18" r="2.3" fill="#6b5a4c"/><circle cx="8.8" cy="17.3" r=".6" fill="#a8968a"/><circle cx="16" cy="17.5" r="2.3" fill="#6b5a4c"/><circle cx="15.3" cy="16.8" r=".6" fill="#a8968a"/>`,
  cinnamon: strokes('#a8622f', 'M5 17.500L16 4.500M8.500 20L19.500 7', 4) + strokes('#d99a62', 'M5.500 16.200L15.500 4.500M9 18.700L19 7', 1),
  clove: strokes('#8a5a33', 'M12 11v9.500', 2.6) + `<path fill="#8a5a33" d="M7 7.500l3 1 2-1 2 1 3-1-2 4.500H9z"/><circle cx="12" cy="6" r="2.700" fill="#b5804f"/>`,
  cardamom: `<path fill="#8fbf6a" d="M12 2.500c4 3 5.500 6.300 5.500 9.800s-1.500 6.500-5.500 9.200c-4-2.700-5.500-5.700-5.500-9.200S8 5.500 12 2.500z"/>` + strokes('#5d8a3f', 'M12 4.500v15M9.500 7.500c-1 3-1 6.500 0 9.500M14.500 7.500c1 3 1 6.500 0 9.500', 1.2),
  staranise: `<g fill="#a8622f"><ellipse cx="12" cy="6.4" rx="2" ry="4.3" transform="rotate(0 12 12)"/><ellipse cx="12" cy="6.4" rx="2" ry="4.3" transform="rotate(45 12 12)"/><ellipse cx="12" cy="6.4" rx="2" ry="4.3" transform="rotate(90 12 12)"/><ellipse cx="12" cy="6.4" rx="2" ry="4.3" transform="rotate(135 12 12)"/><ellipse cx="12" cy="6.4" rx="2" ry="4.3" transform="rotate(180 12 12)"/><ellipse cx="12" cy="6.4" rx="2" ry="4.3" transform="rotate(225 12 12)"/><ellipse cx="12" cy="6.4" rx="2" ry="4.3" transform="rotate(270 12 12)"/><ellipse cx="12" cy="6.4" rx="2" ry="4.3" transform="rotate(315 12 12)"/></g><circle cx="12" cy="12" r="1.800" fill="#e0b27a"/>`,
  bayleaf: `<path fill="#7f9a55" d="M12 2c4 3.500 5.500 7 5.500 10.500S15.500 18.500 12 20c-3.500-1.500-5.500-4-5.500-7.500S8 5.500 12 2z"/>` + strokes('#51682f', 'M12 5.500V22M12 10l-2.500-2M12 10l2.500-2M12 14.500l-3-2.300M12 14.500l3-2.300', 1.2),
  star: `<path fill="#ffc83d" d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400 6.100 20.500l1.200-6.500L2.500 9.400l6.600-.9z"/>`,
  heart: `<path fill="#ef6b6b" d="M12 20.500S3 15 3 9a4.500 4.500 0 0 1 9-1.300A4.500 4.500 0 0 1 21 9c0 6-9 11.500-9 11.500z"/>`,
  tag: line('<path d="M3.500 12.500V4.500a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8" cy="8" r="1.500"/>'),
  // on-screen keyboard
  shift: line('<path d="M12 4l7.5 8H15.500v7h-7v-7H4.500z"/>'),
  caps: line('<path d="M12 2.500l7.5 8H15.500v5h-7v-5H4.500zM8.5 20.500h7"/>'),
  backspace: line('<path d="M8.5 5H21v14H8.500L2.5 12zM11.5 9.500l5 5M16.5 9.500l-5 5"/>'),
  enter: line('<path d="M20 5v6a3 3 0 0 1-3 3H4.500M9 9.500L4.5 14 9 18.5"/>'),
};

export const svg = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] ?? ''}</svg>`;
export const hasIcon = name => Object.hasOwn(ICONS, name);

// Icons in the static page: <span data-ic="gear"></span>
document.querySelectorAll('[data-ic]').forEach(el => { el.innerHTML = svg(el.dataset.ic); });
