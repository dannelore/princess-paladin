/* ==========================================================================
   Princess & Paladin — reading the family calendar
   /assets/pp-family-calendar.js

   Turns the family's Google calendar (the one the Skylight two-way syncs
   with) into the events for a stretch of days, for the Family Calendar
   page (/castle/calendar.html). The page gets the calendar as Google
   exports it, an .ics file, from the worker (worker/src/family.js), which
   holds the calendar's secret address. This file does the reading.

     import { readCalendar, eventsBetween } from '/assets/pp-family-calendar.js';
     const cal = readCalendar(icsText);                     // once per download
     const events = eventsBetween(cal, '2026-11-29', '2027-01-09');

   Each event is { id, title, allDay, start, end, location, description }.
   All-day events have dates (YYYY-MM-DD; the end is the day after the
   last), so a birthday never slides onto the day before. Timed events have
   UTC instants (ISO strings) for the page to show in its own time zone.

   Recurring events are expanded here. ical.js (/assets/vendor/) reads the
   rules: every Tuesday and Thursday, the second Sunday, a skipped week.
   This file turns each occurrence into an exact time and swaps in any
   occurrence that was changed on its own.

   It's done in the browser rather than the worker because it's real work:
   a calendar with years of history is thousands of events, and a Worker
   on the free plan gets about 10 ms of CPU a request. It's still kept
   quick, for phones:
   - readCalendar cuts the file into one block of text per event. That's
     plain string work, done once per download.
   - eventsBetween reads properly only the blocks that could touch its
     days: recurring events, and one-off or changed ones dated nearby.
   - A long-running recurring event starts its walk just before the window
     rather than from its first day years ago (startNear).
   - Time-zone offsets are looked up once a day and reused (offsetAt).

   Tests: node tools/test-family-calendar.mjs
   ========================================================================== */

import ICAL from './vendor/ical.min.js';

/* Safety stops: nothing real comes near these. */
const MAX_STEPS = 5000;
const MAX_EVENTS = 3000;

const DAY = 864e5;

/* ---------- cutting the calendar up ---------- */

/* YYYYMMDD at the start of a value, as midnight UTC that day. */
function dayOf(v){
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(v || '');
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN;
}
function valueOf(block, name){
  const m = new RegExp('^' + name + '(?:;[^:\\n]*)?:([^\\n]*)$', 'm').exec(block);
  return m ? m[1] : '';
}

/* One block of text per event, each with a rough span: the days it could
   touch, a day wider either side so that no time zone can push it out.
   A recurring event's span runs on forever unless an UNTIL ends it; a
   changed occurrence's covers both where it was and where it went. This
   only decides what's worth reading properly for a window. */
export function readCalendar(text){
  /* Long lines are folded onto the next with a leading space: unfold
     first, so a property is always one line. */
  const flat = text.replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '');

  const zones = flat.match(/^BEGIN:VTIMEZONE$[\s\S]*?^END:VTIMEZONE$/gm) || [];
  const blocks = [];
  for(const block of flat.match(/^BEGIN:VEVENT$[\s\S]*?^END:VEVENT$/gm) || []){
    const start = dayOf(valueOf(block, 'DTSTART'));
    if(isNaN(start)) continue;
    const end = dayOf(valueOf(block, 'DTEND'));
    /* No DTEND means a DURATION, which Google doesn't use: allow a month. */
    const length = isNaN(end) ? (/^DURATION[;:]/m.test(block) ? 31 * DAY : DAY) : Math.max(DAY, end - start);

    let from = start - DAY, to = start + length + DAY;
    if(/^(RRULE|RDATE)[;:]/m.test(block)){
      const until = /UNTIL=(\d{8})/.exec(valueOf(block, 'RRULE'));
      to = until && !/^RDATE[;:]/m.test(block) ? dayOf(until[1]) + length + 2 * DAY : Infinity;
    }
    const was = dayOf(valueOf(block, 'RECURRENCE-ID'));
    if(!isNaN(was)){
      from = Math.min(from, was - DAY);
      to = Math.max(to, was + length + DAY);
    }
    blocks.push({ text: block, from, to });
  }

  return {
    name: plain(unescapeText(valueOf(flat, 'X-WR-CALNAME')), 120),
    zone: valueOf(flat, 'X-WR-TIMEZONE').trim(),
    zones,
    blocks
  };
}
/* Text values escape commas, semicolons and newlines. */
function unescapeText(s){ return String(s || '').replace(/\\([nN])/g, '\n').replace(/\\([,;\\])/g, '$1'); }

/* Blocks of text, read properly by ical.js. */
function parse(cal, texts){
  const root = new ICAL.Component(ICAL.parse(
    ['BEGIN:VCALENDAR', 'VERSION:2.0', ...cal.zones, ...texts, 'END:VCALENDAR'].join('\r\n')
  ));
  for(const tz of root.getAllSubcomponents('vtimezone')){
    try { ICAL.TimezoneService.register(tz); } catch { /* an odd one: Intl covers it */ }
  }
  return root.getAllSubcomponents('vevent');
}

/* The events that could touch lo..hi. One badly written event mustn't
   take the rest with it, so if the batch won't read, each is read on its
   own and any that still won't are left out. */
function eventsFor(cal, lo, hi){
  const kept = cal.blocks.filter(b => b.to > lo && b.from < hi).map(b => b.text);
  if(!kept.length) return [];
  let vevents;
  try { vevents = parse(cal, kept); }
  catch { vevents = kept.flatMap(t => { try { return parse(cal, [t]); } catch { return []; } }); }
  /* exceptions: [] stops ical.js handing every recurring event every
     changed occurrence in the file, whatever its UID. They're matched up
     here instead, by UID. */
  return vevents.flatMap(v => {
    try {
      const ev = new ICAL.Event(v, { exceptions: [] });
      return ev.startDate ? [ev] : [];
    } catch { return []; }
  });
}

/* ---------- times ---------- */

const zoneFormats = new Map();
function zoneFormat(tz){
  let f = zoneFormats.get(tz);
  if(!f){
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric'
    });
    zoneFormats.set(tz, f);
  }
  return f;
}
/* How far ahead of UTC the zone's clocks are at this instant, asked of
   Intl, which has every zone's real rules. */
function offsetExactly(ms, tz){
  const p = {};
  for(const part of zoneFormat(tz).formatToParts(new Date(ms))) p[part.type] = Number(part.value);
  const wall = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
  return wall - Math.floor(ms / 1000) * 1000;
}
/* The same, asked once per zone per UTC day: if the offset is the same at
   both ends of a day, the clocks didn't change that day, and every time in
   it shares that offset. Only on a clock-change day is each time asked
   about on its own. */
const dayOffsets = new Map();
function offsetAt(ms, tz){
  const d = Math.floor(ms / DAY);
  const edge = n => {
    const k = tz + '|' + n;
    let o = dayOffsets.get(k);
    if(o === undefined){
      if(dayOffsets.size > 20000) dayOffsets.clear();
      o = offsetExactly(n * DAY, tz);
      dayOffsets.set(k, o);
    }
    return o;
  };
  const a = edge(d);
  return a === edge(d + 1) ? a : offsetExactly(ms, tz);
}

/* The clock time as if it were UTC. Within a day of the real instant,
   which is near enough to tell whether something is close to a window. */
function roughly(t){
  return Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute, t.second);
}
/* A clock time in a named zone, as an instant. Checked against the zone
   once more, because the offset can differ either side of a clock change.
   A time the spring change skips (2:30 that morning) lands an hour later,
   as calendar apps do. */
function wallToUtc(t, tz){
  const wall = roughly(t);
  const o1 = offsetAt(wall, tz);
  const guess = wall - o1;
  const o2 = offsetAt(guess, tz);
  if(o2 === o1) return guess;
  const other = wall - o2;
  return offsetAt(other, tz) === o2 ? other : Math.max(guess, other);
}

/* An ical.js time as milliseconds since 1970. Named zones go through Intl.
   A zone Intl doesn't know (an Outlook name, say) falls back to the
   VTIMEZONE in the file; a time with no zone at all is taken as the
   calendar's own. */
export function instantOf(t, calZone){
  const zone = t.zone;
  if(zone && zone.tzid === 'UTC') return roughly(t);
  const named = zone && zone.tzid && zone.tzid !== 'floating' ? zone.tzid : (t.timezone || calZone);
  if(named){
    try { return wallToUtc(t, named); } catch { /* not a zone Intl knows */ }
  }
  if(zone && zone.component) return t.toUnixTime() * 1000;
  return roughly(t);
}

function dateKey(t){
  return `${String(t.year).padStart(4, '0')}-${String(t.month).padStart(2, '0')}-${String(t.day).padStart(2, '0')}`;
}
function addDays(key, n){
  return new Date(Date.parse(key + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
}
function daysBetween(a, b){
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / DAY);
}

/* Which occurrence a time names: the date for an all-day event, the
   instant for a timed one. A changed occurrence's RECURRENCE-ID and the
   occurrence it replaces give the same key, whatever zone each is
   written in. */
function occurrenceKey(t, calZone){
  return t.isDate ? dateKey(t) : new Date(instantOf(t, calZone)).toISOString();
}

/* ---------- text ---------- */

/* Google keeps some descriptions as HTML. The page shows text, so the
   tags go and the common entities are turned back. */
export function plain(s, max){
  return String(s || '')
    .replace(/-::~[:~]*::-[\s\S]*?-::~[:~]*::-/g, '')       // Google Meet's joining block
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h\d)>|<(ul|ol)[^>]*>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, '\'').replace(/&amp;/g, '&')
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n')
    .trim().slice(0, max);
}

function cancelled(ev){
  return String(ev.component.getFirstPropertyValue('status') || '').toUpperCase() === 'CANCELLED';
}

/* ---------- recurring events ---------- */

/* A recurring event with no COUNT repeats exactly every INTERVAL days,
   weeks, months or years: which days of the month a "second Sunday" lands
   on depends only on the month, and so on. So walking it from a whole
   number of those before `from` lands on the same occurrences as walking
   it from its first day, years back, and ical.js is slow enough per step
   (a monthly "second Sunday" is about 0.1 ms each) that this matters. The
   new starting point is what the walk gives first, and it's before
   `from`, so it's never shown.

   Two kinds can't move: a monthly event that relies on the start's day of
   the month being the 29th to 31st, and a yearly one on 29 February,
   because that day isn't in every month or year. Those walk from their
   first day, which is a dozen steps a year. */
export function startNear(ev, from){
  const rules = ev.component.getAllProperties('rrule');
  if(rules.length !== 1 || ev.component.hasProperty('rdate')) return null;
  const rule = rules[0].getFirstValue();
  if(rule.count) return null;
  const every = Math.max(1, rule.interval || 1);
  const first = ev.startDate;
  const ahead = from - roughly(first);

  if(rule.freq === 'DAILY' || rule.freq === 'WEEKLY'){
    const period = every * (rule.freq === 'WEEKLY' ? 7 : 1);
    const days = Math.floor(ahead / DAY) - 2;
    if(days < period * 8) return null;
    /* adjust() moves the clock date, keeping the time of day and zone. */
    return first.clone().adjust(Math.floor(days / period) * period, 0, 0, 0);
  }

  if(rule.freq === 'MONTHLY' || rule.freq === 'YEARLY'){
    const months = every * (rule.freq === 'YEARLY' ? 12 : 1);
    /* Whole periods that end at least two months before `from`. */
    const gap = Math.floor(ahead / (31 * DAY)) - 2;
    const shift = Math.floor(gap / months) * months;
    if(shift < months * 2) return null;
    const byDay = rule.parts && (rule.parts.BYDAY || rule.parts.BYMONTHDAY || rule.parts.BYYEARDAY || rule.parts.BYWEEKNO);
    if(rule.freq === 'MONTHLY' && first.day > 28 && !byDay) return null;
    if(rule.freq === 'YEARLY' && first.month === 2 && first.day === 29 && !byDay) return null;
    const start = first.clone();
    const total = start.year * 12 + (start.month - 1) + shift;
    start.year = Math.floor(total / 12);
    start.month = total % 12 + 1;
    /* With its days set by the rule, the start's own day only has to
       exist; it's before the window either way. */
    if(start.day > 28) start.day = 28;
    return start;
  }
  return null;
}

/* ---------- the events for a window ---------- */

/* Everything that touches from..to (both dates, both included). The window
   is padded by a day each side, so the page's own days are covered
   whatever its time zone; the page places each event itself. */
export function eventsBetween(cal, from, to, opts = {}){
  const lo = Date.parse(from + 'T00:00:00Z') - DAY;
  const hi = Date.parse(to + 'T00:00:00Z') + 2 * DAY;
  const zone = cal.zone;
  const out = [];

  /* One occurrence. `when` is { allDay, start, end }: dates for all-day
     (the end is the day after the last), instants for timed. */
  function add(ev, when, key){
    if(out.length >= MAX_EVENTS || cancelled(ev)) return;
    const s = when.allDay ? Date.parse(when.start + 'T00:00:00Z') : when.start;
    const e = when.allDay ? Date.parse(when.end + 'T00:00:00Z') : when.end;
    if(s >= hi || e < lo || (e === lo && s < e)) return;
    out.push({
      id: (ev.uid || 'event') + '/' + key,
      title: String(ev.summary || '').trim() || 'Untitled event',
      allDay: when.allDay,
      start: when.allDay ? when.start : new Date(when.start).toISOString(),
      end: when.allDay ? when.end : new Date(when.end).toISOString(),
      location: plain(ev.location, 300),
      description: plain(ev.description, 2000)
    });
  }
  /* A single event's own start and end. */
  function whenOf(ev){
    const start = ev.startDate, end = ev.endDate;
    if(start.isDate){
      const s = dateKey(start);
      const e = end && end.isDate && dateKey(end) > s ? dateKey(end) : addDays(s, 1);
      return { allDay: true, start: s, end: e };
    }
    const s = instantOf(start, zone);
    return { allDay: false, start: s, end: Math.max(s, end ? instantOf(end, zone) : s) };
  }

  const all = eventsFor(cal, lo, hi);
  const recurring = new Set(all.filter(ev => !ev.isRecurrenceException() && ev.isRecurring()).map(ev => ev.uid));
  /* As above: an event ical.js chokes on is left out, not the month. */
  const each = fn => ev => { try { fn(ev); } catch { /* skip it */ } };

  /* Changed occurrences (Google files those as extra events with the same
     UID and a RECURRENCE-ID) are shown where they are now, and the slot
     they came from is left out of their series. One whose series is gone
     is shown as it is. */
  const replaced = new Map();
  all.filter(ev => ev.isRecurrenceException()).forEach(each(ev => {
    const key = occurrenceKey(ev.recurrenceId, zone);
    if(recurring.has(ev.uid)){
      if(!replaced.has(ev.uid)) replaced.set(ev.uid, new Set());
      replaced.get(ev.uid).add(key);
    }
    add(ev, whenOf(ev), key);
  }));

  all.filter(ev => !ev.isRecurrenceException()).forEach(each(ev => {
    const when = whenOf(ev);
    if(!ev.isRecurring()){
      add(ev, when, when.allDay ? when.start : new Date(when.start).toISOString());
      return;
    }
    if(cancelled(ev)) return;

    /* Every occurrence lasts as long as the first. An occurrence starting
       before `from` ends before the window does. */
    const length = when.allDay ? daysBetween(when.start, when.end) : when.end - when.start;
    const from = lo - (when.allDay ? length * DAY : length) - DAY;
    const skip = replaced.get(ev.uid);
    const seen = new Set();
    const occur = t => {
      const at = roughly(t);
      if(at < from || at >= hi + DAY) return;
      const key = occurrenceKey(t, zone);
      if(seen.has(key) || (skip && skip.has(key))) return;
      seen.add(key);
      if(t.isDate) add(ev, { allDay: true, start: key, end: addDays(key, length) }, key);
      else {
        const s = Date.parse(key);
        add(ev, { allDay: false, start: s, end: s + length }, key);
      }
    };

    /* Two places ical.js parts from the standard (RFC 5545), put right:
       - An event with extra dates (RDATE) and no rule loses its first
         date, which always counts. Unless an EXDATE takes it out.
       - A yearly event on 29 February comes back on 1 March in other
         years. A date that doesn't exist is skipped, as Google does. */
    const c = ev.component;
    if(c.hasProperty('rdate') && !c.hasProperty('rrule')){
      const out = new Set(c.getAllProperties('exdate').flatMap(p => p.getValues()).map(t => occurrenceKey(t, zone)));
      if(!out.has(occurrenceKey(ev.startDate, zone))) occur(ev.startDate);
    }
    const first = ev.startDate;
    const rule = c.hasProperty('rrule') ? c.getFirstPropertyValue('rrule') : null;
    const leapDay = first.month === 2 && first.day === 29 && rule && rule.freq === 'YEARLY' &&
      !['BYMONTH', 'BYMONTHDAY', 'BYDAY', 'BYYEARDAY', 'BYWEEKNO'].some(k => rule.parts && rule.parts[k]);

    const it = ev.iterator(opts.fromTheStart ? null : startNear(ev, from));
    try {
      for(let steps = 0, t; steps < MAX_STEPS && (t = it.next()); steps++){
        if(roughly(t) >= hi + DAY) break;
        if(leapDay && !(t.month === 2 && t.day === 29)) continue;
        occur(t);
      }
    } catch { /* a rule ical.js gives up on: keep what it found */ }
  }));

  /* Roughly in order; the page sorts each of its own days. */
  const order = e => e.allDay ? e.start + 'T00:00:00.000Z' : e.start;
  return out.sort((a, b) => order(a).localeCompare(order(b)) || a.title.localeCompare(b.title));
}
