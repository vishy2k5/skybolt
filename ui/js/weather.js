import { svg } from './icons.js';
import { esc, fmt, fmtTime, parse } from './util.js';
import { openSheet } from './modal.js';

const W = {
  0: ['sun', 'Clear'], 1: ['partly', 'Mostly clear'], 2: ['partly', 'Partly cloudy'], 3: ['cloud', 'Overcast'],
  45: ['fog', 'Fog'], 48: ['fog', 'Freezing fog'], 51: ['showers', 'Light drizzle'], 53: ['showers', 'Drizzle'], 55: ['rain', 'Heavy drizzle'],
  56: ['rain', 'Freezing drizzle'], 57: ['rain', 'Freezing drizzle'], 61: ['rain', 'Light rain'], 63: ['rain', 'Rain'], 65: ['rain', 'Heavy rain'],
  66: ['rain', 'Freezing rain'], 67: ['rain', 'Freezing rain'], 71: ['snow', 'Light snow'], 73: ['snow', 'Snow'], 75: ['snow', 'Heavy snow'],
  77: ['snow', 'Snow grains'], 80: ['showers', 'Light showers'], 81: ['rain', 'Showers'], 82: ['storm', 'Heavy showers'],
  85: ['snow', 'Snow showers'], 86: ['snow', 'Heavy snow showers'], 95: ['storm', 'Thunderstorm'], 96: ['storm', 'Thunderstorm, hail'], 99: ['storm', 'Thunderstorm, hail'],
};
const NIGHT = { sun: 'moon', partly: 'partlyNight', showers: 'showersNight' };
export const icon = (code, day = true) => {
  const name = (W[code] || ['thermometer'])[0];
  return svg(day ? name : code === 1 ? 'moon' : NIGHT[name] || name);
};
export const label = code => (W[code] || ['', 'Unknown'])[1];

// Is it daytime at this hour? Compares "YYYY-MM-DDTHH:MM" strings, all in the forecast's own time zone.
const daylight = (w, t) => {
  const d = w.daily.find(x => x.date === t.slice(0, 10));
  return !d || (t >= d.sunrise && t < d.sunset);
};

export function renderChip(el, w) {
  if (!w) { el.innerHTML = `<span class="ico">${svg('thermometer')}</span><small>Weather</small>`; return; }
  const d = w.daily[0];
  el.innerHTML = `<span class="ico">${icon(w.current.code, w.current.is_day)}</span>${w.current.temp}°
    <small>H ${d.high}°<br>L ${d.low}°</small>`;
}

export function openWeather(w, units, onUnits) {
  const s = openSheet({ title: w ? `Weather · ${w.location}` : 'Weather' });
  s.setFoot(`<span class="spacer"></span><div id="units" class="pills">
    <button class="pill ${units === 'imperial' ? 'on' : ''}" data-u="imperial">°F</button>
    <button class="pill ${units === 'metric' ? 'on' : ''}" data-u="metric">°C</button></div>`);
  s.foot.onclick = e => { const b = e.target.closest('[data-u]'); if (b && b.dataset.u !== units) onUnits(b.dataset.u); };
  if (!w) { s.body.innerHTML = '<div class="empty" style="padding:2rem;text-align:center">Weather isn’t available right now.</div>'; return; }
  const c = w.current, u = w.units, t0 = w.daily[0];
  s.body.innerHTML = `
    <div class="wx-now"><div class="big">${icon(c.code, c.is_day)}</div><div class="temp">${c.temp}${u.temp}</div>
      <div class="meta"><b>${label(c.code)}</b><br>Feels like ${c.feels_like}°  ·  Humidity ${c.humidity}%<br>
      Wind ${c.wind} ${u.wind}  ·  ${svg('sunrise')} ${fmtTime(parse(t0.sunrise))} – ${svg('sunset')} ${fmtTime(parse(t0.sunset))}
      ${w.stale ? '<br><span class="stale">Offline — showing last known forecast</span>' : ''}</div></div>
    <div class="hours">${w.hourly.map(h => `<div class="hr">${fmtTime(parse(h.time)).replace(/:00/, '')}
      <div class="e">${icon(h.code, daylight(w, h.time))}</div>${h.temp}°<div class="p">${h.precip > 0 ? svg('drop') + h.precip + '%' : ''}</div></div>`).join('')}</div>
    <div>${w.daily.map((d, i) => `<div class="dyr"><span class="dd">${i === 0 ? 'Today' : fmt(parse(d.date), { weekday: 'short', day: 'numeric' })}</span>
      <span class="e">${icon(d.code)}</span><span class="pp">${d.precip > 0 ? svg('drop') + d.precip + '%' : ''}</span>
      <span style="color:var(--dim)">${esc(label(d.code))}</span><span class="lh"><b>${d.high}°</b> <span class="lo">${d.low}°</span></span></div>`).join('')}</div>`;
}
