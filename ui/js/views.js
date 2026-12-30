import { addDays, startOfWeek, startOfDay, dkey, sameDay, parse, fmtTime, fmt, esc, onDay, firstDay, lastDay } from './util.js';

export const colorOf = (state, e) => state.members.find(m => m.id === e.member_id)?.color
  || state.google?.calendars.find(c => c.id === e.calendar_id)?.color || 'var(--accent)';
const sortEv = (a, b) => (b.all_day - a.all_day) || a.start.localeCompare(b.start);
// All-day events, and timed ones that last a day or more (a hotel stay), are drawn as one bar across days.
const spans = e => e.all_day || parse(e.end) - parse(e.start) >= 864e5;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Lay events out over a row of consecutive days: each gets columns c0..c1 and the lowest free lane.
// Bars come first (earliest, then longest), then single-day timed events by start time.
function rowItems(events, days) {
  const keys = days.map(dkey), n = keys.length, items = [];
  for (const e of events) {
    const f = firstDay(e), l = lastDay(e);
    if (l < keys[0] || f > keys[n - 1]) continue;
    const bar = spans(e);
    if (!bar && f < keys[0]) continue;  // overnight event that started the day before this row
    const c0 = Math.max(0, keys.findIndex(k => k >= f));
    let c1 = n - 1; while (keys[c1] > l) c1--;
    if (!bar) c1 = c0;  // a timed event shows on the day it starts
    items.push({ e, c0, c1, bar, contL: f < keys[0], contR: l > keys[n - 1] });
  }
  items.sort((a, b) => (b.bar - a.bar) || a.c0 - b.c0 || (b.c1 - b.c0) - (a.c1 - a.c0) || sortEv(a.e, b.e));
  const used = [];
  for (const it of items) {
    let lane = 0;
    while (range(it.c0, it.c1).some(c => used[lane]?.[c])) lane++;
    used[lane] ||= []; range(it.c0, it.c1).forEach(c => { used[lane][c] = true; }); it.lane = lane;
  }
  return items;
}

// Keep what fits in `lanes` lines. A day with more than that shows "+N more" on its last line instead.
function fitLanes(items, n, lanes) {
  const over = Array(n).fill(false), hidden = Array(n).fill(0), shown = [];
  for (const it of items) if (it.lane >= lanes) range(it.c0, it.c1).forEach(c => { over[c] = true; });
  for (const it of items) {
    if (it.lane < lanes - 1 || (it.lane === lanes - 1 && !range(it.c0, it.c1).some(c => over[c]))) shown.push(it);
    else range(it.c0, it.c1).forEach(c => hidden[c]++);
  }
  return { shown, hidden };
}

// "8a", "5:30p": short enough to sit in front of a title in a month cell.
const shortTime = d => `${d.getHours() % 12 || 12}${d.getMinutes() ? ':' + String(d.getMinutes()).padStart(2, '0') : ''}${d.getHours() < 12 ? 'a' : 'p'}`;

export function rangeFor(view, cursor) {
  if (view === 'day') { const s = startOfDay(cursor); return [s, addDays(s, 1)]; }
  if (view === 'week') { const s = startOfWeek(cursor); return [s, addDays(s, 7)]; }
  const s = startOfWeek(new Date(cursor.getFullYear(), cursor.getMonth(), 1));
  return [s, addDays(s, 42)];
}

export function rangeTitle(view, cursor) {
  if (view === 'day') return fmt(cursor, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  if (view === 'month') return fmt(cursor, { month: 'long', year: 'numeric' });
  const s = startOfWeek(cursor), e = addDays(s, 6);
  const sameM = s.getMonth() === e.getMonth();
  return `${fmt(s, { month: 'short', day: 'numeric' })} – ${fmt(e, sameM ? { day: 'numeric' } : { month: 'short', day: 'numeric' })}, ${e.getFullYear()}`;
}

// Greedy lane assignment so overlapping events sit side by side.
function layout(items) {
  items.sort((x, y) => x.s - y.s || y.en - x.en);
  const out = []; let cluster = [], clusterEnd = -1;
  const flush = () => {
    const lanes = [];
    for (const it of cluster) {
      let l = lanes.findIndex(end => end <= it.s);
      if (l < 0) { l = lanes.length; lanes.push(0); }
      lanes[l] = it.en; it.lane = l;
    }
    cluster.forEach(it => { it.lanes = lanes.length; out.push(it); }); cluster = [];
  };
  for (const it of items) {
    if (cluster.length && it.s >= clusterEnd) { flush(); clusterEnd = -1; }
    cluster.push(it); clusterEnd = Math.max(clusterEnd, it.en);
  }
  flush(); return out;
}

const hourLabel = h => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;

function timedItems(state, d) {
  const ds = startOfDay(d), de = addDays(ds, 1), items = [];
  for (const e of state.events) {
    if (spans(e) || !onDay(e, d)) continue;  // multi-day ones sit in the all-day row
    const st = parse(e.start), en = parse(e.end);
    const s = (Math.max(st, ds) - ds) / 6e4, t = (Math.min(en, de) - ds) / 6e4;
    if (t <= s && st < ds) continue; // ends exactly at midnight: belongs to the previous day
    items.push({ e, s, en: Math.max(t, s + 30) });
  }
  return layout(items);
}

// One bar per event across the days it covers (top row of the day and week views).
function allDayRow(state, days) {
  const n = days.length, lanes = n > 1 ? 2 : 3;
  const { shown, hidden } = fitLanes(rowItems(state.events.filter(spans), days), n, lanes);
  if (!shown.length && !hidden.some(Boolean)) return '';
  const used = Math.min(lanes, Math.max(0, ...shown.map(it => it.lane + 1), hidden.some(Boolean) ? lanes : 0));
  const bars = shown.map(({ e, c0, c1, lane, contL, contR }) => `<div class="adb ${contL ? 'from-prev' : ''} ${contR ? 'to-next' : ''}" data-event="${e.id}"
    style="--c:${colorOf(state, e)};grid-column:${c0 + 2}/${c1 + 3};grid-row:${lane + 1}">${esc(e.title)}</div>`).join('');
  const more = hidden.map((k, c) => k ? `<div class="adb more" data-day="${dkey(days[c])}" style="grid-column:${c + 2};grid-row:${lanes}">+${k} more</div>` : '').join('');
  return `<div class="tg-allday" style="--rows:${used}"><div class="gl">all-day</div>${days.map((_, c) => `<div class="cx" style="grid-column:${c + 2}"></div>`).join('')}${bars}${more}</div>`;
}

function grid(state, days) {
  const n = days.length, today = new Date(), nowMin = today.getHours() * 60 + today.getMinutes();
  const head = n > 1 ? `<div class="tg-row"><div></div>${days.map(d => `<div class="tg-hd ${sameDay(d, today) ? 'today' : ''}" data-day="${dkey(d)}">
      <span class="dn">${fmt(d, { weekday: 'short' })}</span> <span class="num">${d.getDate()}</span></div>`).join('')}</div>` : '';
  const cols = days.map(d => {
    const isToday = sameDay(d, today);
    const evs = timedItems(state, d).map(({ e, s, en, lane, lanes }) => {
      const tall = en - s >= 45, st = parse(e.start);
      const when = `${fmtTime(st)}${e.location ? ' · ' + esc(e.location) : ''}`;
      return `<div class="tg-ev ${tall ? '' : 'short'}" data-event="${e.id}" style="--c:${colorOf(state, e)};top:calc(var(--hh)*${(s / 60).toFixed(3)});
        height:calc(var(--hh)*${((en - s) / 60).toFixed(3)});left:${(lane / lanes * 100).toFixed(2)}%;width:${(100 / lanes).toFixed(2)}%">
        ${tall ? `<div class="ti">${esc(e.title)}</div><div class="t">${when}</div>` : `<div class="ti">${esc(e.title)} <span class="t">${fmtTime(st)}</span></div>`}</div>`;
    }).join('');
    return `<div class="tg-col ${isToday ? 'today' : ''}" data-slot="${dkey(d)}">${evs}${isToday ? `<div class="now" style="top:calc(var(--hh)*${(nowMin / 60).toFixed(3)})"></div>` : ''}</div>`;
  }).join('');
  const gut = Array.from({ length: 23 }, (_, i) => `<span style="top:calc(var(--hh)*${i + 1})">${hourLabel(i + 1)}</span>`).join('');
  return `<div class="tg ${n === 1 ? 'one' : ''}" style="--n:${n}">${head}${allDayRow(state, days)}
    <div class="tg-scroll"><div class="tg-body"><div class="tg-gut">${gut}</div>${cols}</div></div></div>`;
}

const week = state => grid(state, Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(state.cursor), i)));
const day = state => grid(state, [startOfDay(state.cursor)]);

// How many event lines fit in a month cell, from the space the calendar has on this screen.
function monthLanes(weeks) {
  const cal = document.getElementById('cal'), rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const h = (cal?.clientHeight || 30 * rem) - 0.6 * rem /* #cal padding */ - 1.3 * rem /* weekday names (.mhd) */;
  const row = (h - (weeks - 1) * 0.3 * rem) / weeks;
  return Math.max(1, Math.floor((row - 1.55 * rem /* day number */ - 0.15 * rem) / (1.2 * rem /* one line (.mw rows) */)));
}

function month(state) {
  const c = state.cursor, today = new Date(), first = new Date(c.getFullYear(), c.getMonth(), 1);
  const s = startOfWeek(first), last = new Date(c.getFullYear(), c.getMonth() + 1, 0);
  const weeks = Math.ceil((Math.round((last - s) / 864e5) + 1) / 7), lanes = monthLanes(weeks);
  let h = `<div class="month"><div class="mhd">${Array.from({ length: 7 }, (_, i) => `<div>${fmt(addDays(s, i), { weekday: 'short' })}</div>`).join('')}</div>
    <div class="mweeks" style="--weeks:${weeks}">`;
  for (let w = 0; w < weeks; w++) {
    const days = Array.from({ length: 7 }, (_, i) => addDays(s, w * 7 + i)), other = days.map(d => d.getMonth() !== c.getMonth());
    const { shown, hidden } = fitLanes(rowItems(state.events, days), 7, lanes);
    h += `<div class="mw" style="--lanes:${lanes}">`;
    h += days.map((d, i) => `<div class="cell ${other[i] ? 'other' : ''} ${sameDay(d, today) ? 'today' : ''}" data-day="${dkey(d)}" style="grid-column:${i + 1}">
      <div class="n"><span>${d.getDate()}</span></div></div>`).join('');
    h += shown.map(({ e, c0, c1, lane, bar, contL, contR }) => {
      const pos = `--c:${colorOf(state, e)};grid-column:${c0 + 1}/${c1 + 2};grid-row:${lane + 2}`, dim = other[c0] && other[c1] ? 'dim' : '';
      return bar ? `<div class="mi bar ${dim} ${contL ? 'from-prev' : ''} ${contR ? 'to-next' : ''}" style="${pos}">${esc(e.title)}</div>`
        : `<div class="mi tm ${dim}" style="${pos}"><i></i><b>${shortTime(parse(e.start))}</b><span>${esc(e.title)}</span></div>`;
    }).join('');
    h += hidden.map((k, i) => k ? `<div class="mi more" style="grid-column:${i + 1};grid-row:${lanes + 1}">+${k} more</div>` : '').join('');
    h += '</div>';
  }
  return h + '</div></div>';
}

export const renderView = state => ({ day, week, month })[state.view](state);
