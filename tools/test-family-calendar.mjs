#!/usr/bin/env node
/* Tests for /assets/pp-family-calendar.js, which reads the family's Google
   calendar for the Family Calendar page. No dependencies beyond the copy
   of ical.js in /assets/vendor/: `node tools/test-family-calendar.mjs`.

   The calendar here is written the way Google exports one: a time zone
   block for America/Chicago, times in that zone, recurring events with
   skipped and changed occurrences. Answers are checked as UTC instants
   and plain dates, so the machine's own time zone doesn't matter. */

import ICAL from '../assets/vendor/ical.min.js';
import { readCalendar, eventsBetween, startNear, plain } from '../assets/pp-family-calendar.js';

let failed = 0, ran = 0;
function eq(label, got, want){
  ran++;
  if(JSON.stringify(got) === JSON.stringify(want)) return;
  failed++;
  console.log(`FAIL ${label}\n  got  ${JSON.stringify(got)}\n  want ${JSON.stringify(want)}`);
}

/* ---------- the calendar ---------- */

const CHI = 'TZID=America/Chicago';
const ev = (uid, ...lines) => ['BEGIN:VEVENT', `UID:${uid}`, 'DTSTAMP:20261210T000000Z', ...lines, 'END:VEVENT'];

const LINES = [
  'BEGIN:VCALENDAR', 'PRODID:-//Google Inc//Google Calendar 70.9054//EN', 'VERSION:2.0',
  'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Family\\, the Skylight one', 'X-WR-TIMEZONE:America/Chicago',
  'BEGIN:VTIMEZONE', 'TZID:America/Chicago', 'X-LIC-LOCATION:America/Chicago',
  'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0600', 'TZOFFSETTO:-0500', 'TZNAME:CDT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0600', 'TZNAME:CST', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD',
  'END:VTIMEZONE',

  /* one-offs, every way a time can be written */
  ...ev('dentist', `DTSTART;${CHI}:20261210T153000`, `DTEND;${CHI}:20261210T163000`, 'SUMMARY:Dentist', 'LOCATION:Smile Dental\\, 12 Elm St'),
  ...ev('call', 'DTSTART:20261211T150000Z', 'DTEND:20261211T153000Z', 'SUMMARY:Call with Grandma'),
  ...ev('floating', 'DTSTART:20261212T090000', 'DTEND:20261212T100000', 'SUMMARY:No zone at all'),
  ...ev('london', 'DTSTART;TZID=Europe/London:20261213T090000', 'DTEND;TZID=Europe/London:20261213T100000', 'SUMMARY:A zone with no block'),
  ...ev('late', `DTSTART;${CHI}:20261219T220000`, `DTEND;${CHI}:20261220T010000`, 'SUMMARY:Late show'),
  ...ev('xmas', 'DTSTART;VALUE=DATE:20261225', 'DTEND;VALUE=DATE:20261226', 'SUMMARY:Christmas'),
  ...ev('trip', 'DTSTART;VALUE=DATE:20261222', 'DTEND;VALUE=DATE:20261224', 'SUMMARY:Trip to the lake'),
  ...ev('noend', 'DTSTART;VALUE=DATE:20261230', 'SUMMARY:No end given'),
  ...ev('untitled', `DTSTART;${CHI}:20261216T120000`, `DTEND;${CHI}:20261216T130000`),
  ...ev('called-off', `DTSTART;${CHI}:20261218T120000`, `DTEND;${CHI}:20261218T130000`, 'STATUS:CANCELLED', 'SUMMARY:Called off'),
  ...ev('march', `DTSTART;${CHI}:20260310T120000`, `DTEND;${CHI}:20260310T130000`, 'SUMMARY:Long ago'),
  ...ev('words', `DTSTART;${CHI}:20261214T180000`, `DTEND;${CHI}:20261214T190000`,
    'SUMMARY:Lunch\\, then the park\\; bring the ball',
    'DESCRIPTION:<b>Bring</b> snacks<br>and drinks &amp\\; cups<ul><li>plates</li><li>napkins</li></ul>Thanks!\\n\\n-::~:~::~:~:~:~::~:~::-\\nJoin with Google Meet: https://meet.google.com/abc\\n-::~:~::~:~:~:~::~:~::-',
    /* a long line, folded the way Google folds them */
    'LOCATION:The very long name of the community centre on the far side of t',
    ' own\\, by the river'),

  /* soccer: every Tuesday and Thursday at 5, through the autumn clock change */
  ...ev('soccer', `DTSTART;${CHI}:20260901T170000`, `DTEND;${CHI}:20260901T180000`,
    'RRULE:FREQ=WEEKLY;WKST=SU;BYDAY=TU,TH', `EXDATE;${CHI}:20261208T170000`, 'SUMMARY:Soccer'),
  /* the 10th moved to Friday evening */
  ...ev('soccer', `RECURRENCE-ID;${CHI}:20261210T170000`, `DTSTART;${CHI}:20261211T190000`, `DTEND;${CHI}:20261211T200000`, 'SUMMARY:Soccer (Friday this week)'),
  /* the 15th moved out to March */
  ...ev('soccer', `RECURRENCE-ID;${CHI}:20261215T170000`, `DTSTART;${CHI}:20270301T170000`, `DTEND;${CHI}:20270301T180000`, 'SUMMARY:Soccer (makeup)'),
  /* the 17th deleted on its own */
  ...ev('soccer', `RECURRENCE-ID;${CHI}:20261217T170000`, `DTSTART;${CHI}:20261217T170000`, `DTEND;${CHI}:20261217T180000`, 'STATUS:CANCELLED', 'SUMMARY:Soccer'),
  /* the 22nd's RECURRENCE-ID written in UTC: still the same occurrence */
  ...ev('soccer', 'RECURRENCE-ID:20261222T230000Z', `DTSTART;${CHI}:20261222T160000`, `DTEND;${CHI}:20261222T170000`, 'SUMMARY:Soccer (early)'),

  /* book club: first Tuesday, with March's moved into December */
  ...ev('book', `DTSTART;${CHI}:20260106T190000`, `DTEND;${CHI}:20260106T203000`, 'RRULE:FREQ=MONTHLY;BYDAY=1TU', 'SUMMARY:Book club'),
  ...ev('book', `RECURRENCE-ID;${CHI}:20260303T190000`, `DTSTART;${CHI}:20261216T190000`, `DTEND;${CHI}:20261216T203000`, 'SUMMARY:Book club (March\\, at last)'),

  /* a changed occurrence whose series isn't in the file any more */
  ...ev('orphan', `RECURRENCE-ID;${CHI}:20261201T090000`, `DTSTART;${CHI}:20261202T090000`, `DTEND;${CHI}:20261202T100000`, 'SUMMARY:Left behind'),

  /* long-running ones */
  ...ev('vitamins', `DTSTART;${CHI}:20190105T080000`, `DTEND;${CHI}:20190105T081500`, 'RRULE:FREQ=DAILY', `EXDATE;${CHI}:20261225T080000`, 'SUMMARY:Vitamins'),
  ...ev('dinner', `DTSTART;${CHI}:20200112T170000`, `DTEND;${CHI}:20200112T190000`, 'RRULE:FREQ=MONTHLY;BYDAY=2SU', 'SUMMARY:Family dinner'),
  ...ev('bday', 'DTSTART;VALUE=DATE:19851220', 'DTEND;VALUE=DATE:19851221', 'RRULE:FREQ=YEARLY', 'SUMMARY:Lilli’s birthday'),
  ...ev('leap', 'DTSTART;VALUE=DATE:20000229', 'DTEND;VALUE=DATE:20000301', 'RRULE:FREQ=YEARLY', 'SUMMARY:Leap day'),
  ...ev('rent', 'DTSTART;VALUE=DATE:20200131', 'DTEND;VALUE=DATE:20200201', 'RRULE:FREQ=MONTHLY', 'SUMMARY:Last-day bills'),
  ...ev('fortnight', `DTSTART;${CHI}:20210104T070000`, `DTEND;${CHI}:20210104T073000`, 'RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=MO', 'SUMMARY:Bins'),
  ...ev('weekend', 'DTSTART;VALUE=DATE:20260102', 'DTEND;VALUE=DATE:20260105', 'RRULE:FREQ=WEEKLY', 'SUMMARY:Weekend at Grandma’s'),

  /* short ones */
  ...ev('lessons', `DTSTART;${CHI}:20261201T160000`, `DTEND;${CHI}:20261201T170000`, 'RRULE:FREQ=WEEKLY;COUNT=3', 'SUMMARY:Swim lessons'),
  ...ev('advent', `DTSTART;${CHI}:20261130T070000`, `DTEND;${CHI}:20261130T071000`, 'RRULE:FREQ=DAILY;UNTIL=20261203T055959Z', 'SUMMARY:Advent'),
  ...ev('extra', `DTSTART;${CHI}:20261202T100000`, `DTEND;${CHI}:20261202T110000`, `RDATE;${CHI}:20261209T100000,20261216T100000`, 'SUMMARY:Extra practice'),
  ...ev('gone', `DTSTART;${CHI}:20260105T090000`, `DTEND;${CHI}:20260105T100000`, 'RRULE:FREQ=WEEKLY', 'STATUS:CANCELLED', 'SUMMARY:Cancelled series'),

  /* clock changes */
  ...ev('spring', `DTSTART;${CHI}:20270314T023000`, `DTEND;${CHI}:20270314T033000`, 'SUMMARY:Skipped by the spring change'),
  ...ev('autumn', `DTSTART;${CHI}:20261101T013000`, `DTEND;${CHI}:20261101T020000`, 'SUMMARY:Twice by the autumn change'),

  'END:VCALENDAR'
];
const TEXT = LINES.join('\r\n') + '\r\n';
const cal = readCalendar(TEXT);

/* What's in a window, for one UID: [start, title] pairs. */
const DEC = eventsBetween(cal, '2026-11-29', '2027-01-09');
const of = (list, uid) => list.filter(e => e.id.split('/')[0] === uid).map(e => [e.start, e.title]);
const one = (list, uid) => list.find(e => e.id.split('/')[0] === uid);

/* ---------- the calendar itself ---------- */

eq('the calendar\'s name, unescaped', cal.name, 'Family, the Skylight one');
eq('the calendar\'s zone', cal.zone, 'America/Chicago');
eq('one block per event', cal.blocks.length, LINES.filter(l => l === 'BEGIN:VEVENT').length);
eq('the zone block is kept', cal.zones.length, 1);
eq('LF-only files read the same', eventsBetween(readCalendar(TEXT.replace(/\r\n/g, '\n')), '2026-11-29', '2027-01-09'), DEC);
eq('an empty calendar has nothing in it', eventsBetween(readCalendar('BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n'), '2026-11-29', '2027-01-09'), []);

/* ---------- one-offs ---------- */

eq('a time in Chicago, as an instant', [one(DEC, 'dentist').start, one(DEC, 'dentist').end], ['2026-12-10T21:30:00.000Z', '2026-12-10T22:30:00.000Z']);
eq('timed events say so', one(DEC, 'dentist').allDay, false);
eq('a UTC time stays put', one(DEC, 'call').start, '2026-12-11T15:00:00.000Z');
eq('no zone: the calendar\'s own', one(DEC, 'floating').start, '2026-12-12T15:00:00.000Z');
eq('a zone with no block in the file: still right', one(DEC, 'london').start, '2026-12-13T09:00:00.000Z');
eq('past midnight', [one(DEC, 'late').start, one(DEC, 'late').end], ['2026-12-20T04:00:00.000Z', '2026-12-20T07:00:00.000Z']);
eq('all-day: plain dates', [one(DEC, 'xmas').allDay, one(DEC, 'xmas').start, one(DEC, 'xmas').end], [true, '2026-12-25', '2026-12-26']);
eq('several days: the end is the day after the last', [one(DEC, 'trip').start, one(DEC, 'trip').end], ['2026-12-22', '2026-12-24']);
eq('all-day with no end: one day', one(DEC, 'noend').end, '2026-12-31');
eq('no title', one(DEC, 'untitled').title, 'Untitled event');
eq('a cancelled event isn\'t shown', one(DEC, 'called-off'), undefined);
eq('out of the window: not shown', one(DEC, 'march'), undefined);
eq('ids are unique', new Set(DEC.map(e => e.id)).size, DEC.length);
eq('in order', DEC.map(e => e.allDay ? e.start + 'T00:00:00.000Z' : e.start), DEC.map(e => e.allDay ? e.start + 'T00:00:00.000Z' : e.start).sort());

/* ---------- words ---------- */

const words = one(DEC, 'words');
eq('escaped commas and semicolons', words.title, 'Lunch, then the park; bring the ball');
eq('HTML, entities and Google Meet\'s block come out', words.description, 'Bring snacks\nand drinks & cups\n• plates\n• napkins\nThanks!');
eq('a folded line is joined', words.location, 'The very long name of the community centre on the far side of town, by the river');
eq('location', one(DEC, 'dentist').location, 'Smile Dental, 12 Elm St');
eq('no description is empty, not missing', one(DEC, 'dentist').description, '');
eq('plain: cut to length', plain('abcdef', 3), 'abc');
eq('plain: &amp;lt; stays &lt;', plain('&amp;lt;', 10), '&lt;');

/* ---------- soccer: skips, moves, a cancellation ---------- */

eq('every Tuesday and Thursday, with the changes', of(DEC, 'soccer'), [
  ['2026-12-01T23:00:00.000Z', 'Soccer'],
  ['2026-12-03T23:00:00.000Z', 'Soccer'],
  /* 8th skipped; 10th moved to the 11th */
  ['2026-12-12T01:00:00.000Z', 'Soccer (Friday this week)'],
  /* 15th moved to March; 17th cancelled; 22nd an hour early */
  ['2026-12-22T22:00:00.000Z', 'Soccer (early)'],
  ['2026-12-24T23:00:00.000Z', 'Soccer'],
  ['2026-12-29T23:00:00.000Z', 'Soccer'],
  ['2026-12-31T23:00:00.000Z', 'Soccer'],
  ['2027-01-05T23:00:00.000Z', 'Soccer'],
  ['2027-01-07T23:00:00.000Z', 'Soccer']
]);
const OCT = eventsBetween(cal, '2026-10-25', '2026-11-07');
eq('the same 5 o\'clock either side of the clock change', of(OCT, 'soccer').map(x => x[0]), [
  '2026-10-27T22:00:00.000Z', '2026-10-29T22:00:00.000Z',
  '2026-11-03T23:00:00.000Z', '2026-11-05T23:00:00.000Z'
]);
const MAR = eventsBetween(cal, '2027-02-28', '2027-03-06');
eq('the makeup shows where it went', of(MAR, 'soccer').filter(x => x[1] !== 'Soccer'), [['2027-03-01T23:00:00.000Z', 'Soccer (makeup)']]);
eq('a moved one keeps the id of the slot it came from', one(DEC, 'soccer') && DEC.filter(e => e.title === 'Soccer (Friday this week)')[0].id, 'soccer/2026-12-10T23:00:00.000Z');

/* ---------- book club: moved into the window from far away ---------- */

eq('first Tuesdays, and March\'s, nine months late', of(DEC, 'book'), [
  ['2026-12-02T01:00:00.000Z', 'Book club'],
  ['2026-12-17T01:00:00.000Z', 'Book club (March, at last)'],
  ['2027-01-06T01:00:00.000Z', 'Book club']
]);
eq('and March itself is empty', of(eventsBetween(cal, '2026-03-01', '2026-03-07'), 'book'), []);
eq('a changed occurrence with no series: shown as it is', of(DEC, 'orphan'), [['2026-12-02T15:00:00.000Z', 'Left behind']]);

/* ---------- long-running ones ---------- */

const vit = of(DEC, 'vitamins').map(x => x[0].slice(0, 10));
eq('daily since 2019: Christmas Eve', vit.includes('2026-12-24'), true);
eq('daily since 2019: skipped on Christmas', vit.includes('2026-12-25'), false);
eq('daily since 2019: Boxing Day', vit.includes('2026-12-26'), true);
eq('daily since 2019: at 8 Chicago time', of(DEC, 'vitamins')[0][0].slice(11), '14:00:00.000Z');
eq('second Sundays since 2020', of(DEC, 'dinner').map(x => x[0]), ['2026-12-13T23:00:00.000Z', '2027-01-10T23:00:00.000Z']);
eq('a birthday from 1985', of(DEC, 'bday'), [['2026-12-20', 'Lilli’s birthday']]);
eq('every other Monday since 2021', of(DEC, 'fortnight').map(x => x[0].slice(0, 10)), ['2026-11-30', '2026-12-14', '2026-12-28']);
eq('the 31st, where there is one', of(DEC, 'rent'), [['2026-12-31', 'Last-day bills']]);
eq('no 31st in November', of(eventsBetween(cal, '2026-11-02', '2026-11-28'), 'rent'), []);
eq('29 February, in a leap year', of(eventsBetween(cal, '2028-02-20', '2028-03-05'), 'leap'), [['2028-02-29', 'Leap day']]);
eq('29 February, not in other years', of(eventsBetween(cal, '2027-02-20', '2027-03-05'), 'leap'), []);
eq('29 February, every leap year', of(eventsBetween(cal, '2032-02-20', '2032-03-05'), 'leap'), [['2032-02-29', 'Leap day']]);
const wkd = DEC.filter(e => e.id.startsWith('weekend/'));
eq('a three-day weekly event that began before the window is still shown', [wkd[0].start, wkd[0].end], ['2026-11-27', '2026-11-30']);

/* ---------- short ones ---------- */

eq('COUNT=3: three times', of(DEC, 'lessons').map(x => x[0].slice(0, 10)), ['2026-12-01', '2026-12-08', '2026-12-15']);
eq('UNTIL: up to and including the last', of(DEC, 'advent').map(x => x[0].slice(0, 10)), ['2026-11-30', '2026-12-01', '2026-12-02']);
eq('RDATE: the first date and the extra ones', of(DEC, 'extra').map(x => x[0]), ['2026-12-02T16:00:00.000Z', '2026-12-09T16:00:00.000Z', '2026-12-16T16:00:00.000Z']);
eq('RDATE: an EXDATE can still take the first date out', of(eventsBetween(readCalendar(
  ['BEGIN:VCALENDAR', ...ev('x', 'DTSTART:20261202T100000Z', 'RDATE:20261209T100000Z', 'EXDATE:20261202T100000Z', 'SUMMARY:x'), 'END:VCALENDAR'].join('\r\n')
), '2026-11-29', '2027-01-09'), 'x').map(x => x[0]), ['2026-12-09T10:00:00.000Z']);
eq('a cancelled series isn\'t shown', of(DEC, 'gone'), []);

/* ---------- clock changes ---------- */

eq('2:30 on the spring-forward morning lands at 3:30', one(eventsBetween(cal, '2027-03-13', '2027-03-15'), 'spring').start, '2027-03-14T08:30:00.000Z');
eq('1:30 on the fall-back morning is the first one', one(eventsBetween(cal, '2026-10-31', '2026-11-02'), 'autumn').start, '2026-11-01T06:30:00.000Z');

/* ---------- badly written events ---------- */

const MESSY = readCalendar(['BEGIN:VCALENDAR',
  ...ev('fine1', 'DTSTART;VALUE=DATE:20261210', 'SUMMARY:Fine one'),
  ...ev('bad-rule', `DTSTART;${CHI}:20261211T090000`, 'RRULE:FREQ=SOMETIMES;BYDAY=XX', 'SUMMARY:Bad rule'),
  ...ev('bad-end', 'DTSTART:20261212T090000Z', 'DTEND:not-a-time', 'SUMMARY:Bad end'),
  ...ev('fine2', 'DTSTART;VALUE=DATE:20261213', 'SUMMARY:Fine two'),
  'END:VCALENDAR'].join('\r\n'));
let messy;
try { messy = eventsBetween(MESSY, '2026-11-29', '2027-01-09').map(e => e.title); }
catch(e){ messy = 'threw: ' + e.message; }
eq('a badly written event is left out, not the month', Array.isArray(messy) && messy.includes('Fine one') && messy.includes('Fine two'), true);

/* ---------- the window ---------- */

const WEEK = eventsBetween(cal, '2026-12-13', '2026-12-19');
eq('a day either side, for any time zone', [WEEK[0].start.slice(0, 10) >= '2026-12-11', WEEK.at(-1).start.slice(0, 10) <= '2026-12-21'], [true, true]);
eq('a short window is the long one cut down', WEEK.every(e => DEC.some(d => d.id === e.id)), true);

/* ---------- the shortcut ---------- */

/* Starting a long series near the window has to land on exactly the
   occurrences a walk from its first day does. */
for(const [from, to] of [['2026-11-29', '2027-01-09'], ['2026-10-25', '2026-11-07'], ['2028-01-30', '2028-03-11'], ['2031-06-01', '2031-07-12'], ['2019-01-01', '2019-02-10']]){
  eq(`shortcut matches the full walk, ${from}`, eventsBetween(cal, from, to), eventsBetween(cal, from, to, { fromTheStart: true }));
}

/* ...and is taken where it's safe, and not where it isn't. */
const comp = new ICAL.Component(ICAL.parse(TEXT));
const master = uid => new ICAL.Event(comp.getAllSubcomponents('vevent').find(v => v.getFirstPropertyValue('uid') === uid && !v.hasProperty('recurrence-id')), { exceptions: [] });
const DEC1 = Date.parse('2026-12-01T00:00:00Z');
eq('daily since 2019: starts near the window', !!startNear(master('vitamins'), DEC1), true);
eq('second Sundays since 2020: likewise', !!startNear(master('dinner'), DEC1), true);
eq('a 1985 birthday: likewise', !!startNear(master('bday'), DEC1), true);
eq('the 31st with no rule for days: walks from the start', startNear(master('rent'), DEC1), null);
eq('29 February: walks from the start', startNear(master('leap'), DEC1), null);
eq('COUNT: walks from the start', startNear(master('lessons'), DEC1), null);
eq('RDATE: walks from the start', startNear(master('extra'), DEC1), null);
eq('only just begun: nothing to skip', startNear(master('advent'), DEC1), null);
eq('three months in: worth skipping', !!startNear(master('soccer'), DEC1), true);
const near = startNear(master('vitamins'), DEC1);
eq('the new start keeps its time and zone', [near.hour, near.minute, near.zone.tzid], [8, 0, 'America/Chicago']);

/* ---------- a big calendar stays quick ---------- */

/* Years of history: 3,000 one-offs and a few dozen long-running series.
   Generous limits, so a slow machine doesn't fail it; the point is that a
   month doesn't walk every daily series from 2019. */
const big = [...LINES.slice(0, LINES.indexOf('END:VTIMEZONE') + 1)];
const pad = n => String(n).padStart(2, '0');
for(let i = 0; i < 3000; i++){
  const d = new Date(Date.UTC(2021, 0, 1) + i * 17.5 * 3600e3);
  const k = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  big.push(...ev('one' + i, `DTSTART;${CHI}:${k}T${pad(8 + i % 10)}0000`, `DTEND;${CHI}:${k}T${pad(9 + i % 10)}0000`, `SUMMARY:Event ${i}`));
}
['FREQ=DAILY', 'FREQ=WEEKLY;BYDAY=TU,TH', 'FREQ=MONTHLY;BYDAY=2SU', 'FREQ=YEARLY'].forEach((rule, r) => {
  for(let i = 0; i < 10; i++) big.push(...ev(`rec${r}-${i}`, `DTSTART;${CHI}:${2015 + i}0105T070000`, `DTEND;${CHI}:${2015 + i}0105T073000`, 'RRULE:' + rule, 'SUMMARY:Series'));
});
big.push('END:VCALENDAR');
let t0 = performance.now();
const bigCal = readCalendar(big.join('\r\n'));
eventsBetween(bigCal, '2026-11-29', '2027-01-09');
const firstMs = performance.now() - t0;
t0 = performance.now();
const bigDec = eventsBetween(bigCal, '2026-12-27', '2027-02-06');
const nextMs = performance.now() - t0;
eq(`a big calendar reads in under a second (took ${Math.round(firstMs)} ms)`, firstMs < 1000, true);
eq(`and the next month in under half a second (took ${Math.round(nextMs)} ms)`, nextMs < 500, true);
eq('with the right number of daily events in it', bigDec.filter(e => e.id.startsWith('rec0-') && e.start >= '2027-01-01' && e.start < '2027-02-01').length, 10 * 31);

console.log(failed ? `\n${failed} of ${ran} failed` : `all ${ran} passed`);
process.exit(failed ? 1 : 0);
