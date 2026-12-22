/* Exercises GET /family through the worker's fetch handler, with Google
   Calendar swapped for a stand-in so nothing real is fetched. The reading
   of the calendar itself is the page's job, and has its own tests:
   tools/test-family-calendar.mjs. */
const { default: worker } = await import('./src/index.js');
const { feedUrl } = await import('./src/family.js');

const SECRET = 'https://calendar.google.com/calendar/ical/family%40group.calendar.google.com/private-abc123/basic.ics';
const ICS = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nX-WR-CALNAME:Family\r\nBEGIN:VEVENT\r\nUID:a\r\nDTSTART;VALUE=DATE:20261225\r\nSUMMARY:Christmas\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n';

/* ---- a stand-in Google Calendar ---- */
let google = { status: 200, type: 'text/calendar; charset=UTF-8', body: ICS, length: null, down: false };
let fetched = [];

const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : input.url;
  if(!url.startsWith('https://calendar.google.com/')) return realFetch(input, init);
  fetched.push({ url, headers: init.headers || {} });
  if(google.down) throw new TypeError('fetch failed');
  const headers = { 'Content-Type': google.type };
  if(google.length) headers['Content-Length'] = String(google.length);
  return new Response(google.body, { status: google.status, headers });
};

/* ---- helpers ---- */

const ENV = { PP_TOKEN: 'paste-sekrit', FAMILY_ICS_URL: SECRET };
const SITE = 'https://princessandpaladin.com';

function call(opts = {}){
  const headers = {};
  if(opts.origin !== null) headers.Origin = opts.origin || SITE;
  if(opts.token !== null) headers['X-PP-Token'] = opts.token || 'paste-sekrit';
  return worker.fetch(new Request('https://helper.example' + (opts.path || '/family'), {
    method: opts.method || 'GET', headers
  }), opts.env || ENV);
}
async function said(res){ return (await res.json()).error; }

let failed = 0, ran = 0;
const eq = (label, got, want) => {
  ran++;
  if(JSON.stringify(got) === JSON.stringify(want)) return;
  failed++;
  console.log(`FAIL ${label}\n  got  ${JSON.stringify(got)}\n  want ${JSON.stringify(want)}`);
};
const has = (label, text, bit) => eq(label, String(text).includes(bit), true);

/* ---- the happy path ---- */
let res = await call();
eq('the calendar comes back', res.status, 200);
eq('as Google sent it, byte for byte', await res.text(), ICS);
eq('labelled as a calendar', res.headers.get('Content-Type'), 'text/calendar; charset=utf-8');
eq('never cached anywhere', res.headers.get('Cache-Control'), 'no-store');
eq('the site may read it', res.headers.get('Access-Control-Allow-Origin'), SITE);
eq('from the secret address', fetched.at(-1).url, SECRET);
eq('asking for a calendar', fetched.at(-1).headers.Accept, 'text/calendar');

fetched = [];
res = await call({ path: '/family/' });
eq('a trailing slash is the same call', [res.status, fetched.length], [200, 1]);

res = await call({ origin: 'http://localhost:8765' });
eq('the local test server may read it too', [res.status, res.headers.get('Access-Control-Allow-Origin')], [200, 'http://localhost:8765']);

res = await call({ origin: null });
eq('no Origin (a script, not a browser) still needs only the token', res.status, 200);

/* ---- who gets in ---- */
fetched = [];
res = await call({ token: null });
eq('no token: 401', res.status, 401);
res = await call({ token: 'cal-sekrit' });
eq('the calendar-feed token is not this token', res.status, 401);
res = await call({ env: { FAMILY_ICS_URL: SECRET } });
eq('no PP_TOKEN on the worker: nobody gets in', res.status, 401);
res = await call({ origin: 'https://evil.example' });
eq('another site: 403', res.status, 403);
eq('none of those asked Google for anything', fetched.length, 0);

res = await call({ method: 'POST' });
eq('read-only: POST is refused', [res.status, await said(res)], [405, 'The family calendar is read-only: GET it.']);
res = await call({ method: 'OPTIONS', token: null });
eq('the browser\'s preflight is answered', [res.status, res.headers.get('Access-Control-Allow-Origin')], [204, SITE]);
has('and allows GET', res.headers.get('Access-Control-Allow-Methods'), 'GET');
has('with the token header', res.headers.get('Access-Control-Allow-Headers'), 'X-PP-Token');

/* ---- setup that isn't finished ---- */
res = await call({ env: { PP_TOKEN: 'paste-sekrit' } });
eq('no FAMILY_ICS_URL: says so', res.status, 501);
has('and names the secret', await said(res), 'FAMILY_ICS_URL');
res = await call({ env: { PP_TOKEN: 'paste-sekrit', FAMILY_ICS_URL: 'my calendar' } });
eq('not a web address: says so', [res.status, (await said(res)).includes('isn’t a web address')], [501, true]);
res = await call({ env: { PP_TOKEN: 'paste-sekrit', FAMILY_ICS_URL: 'http://calendar.google.com/x.ics' } });
eq('plain http is refused', res.status, 501);

fetched = [];
res = await call({ env: { PP_TOKEN: 'paste-sekrit', FAMILY_ICS_URL: '  webcal://calendar.google.com/calendar/ical/x/private-y/basic.ics ' } });
eq('webcal:// is fetched as https://', [res.status, fetched.at(-1).url], [200, 'https://calendar.google.com/calendar/ical/x/private-y/basic.ics']);

eq('feedUrl: https kept', feedUrl(SECRET), SECRET);
eq('feedUrl: webcals:// too', feedUrl('webcals://calendar.google.com/a.ics'), 'https://calendar.google.com/a.ics');
eq('feedUrl: nothing', feedUrl(''), null);

/* ---- Google saying no ---- */
for(const status of [401, 403, 404]){
  google = { status, type: 'text/html', body: '<html>Not Found</html>' };
  res = await call();
  eq(`Google ${status}: the address was turned away`, res.status, 502);
  has(`Google ${status}: says to check the secret address`, await said(res), 'secret address was reset');
}
google = { status: 503, type: 'text/html', body: 'busy' };
res = await call();
eq('Google down for a moment: says so', [res.status, await said(res)], [502, 'Google Calendar answered 503. Try again shortly.']);

google = { down: true };
res = await call();
eq('no answer at all: says so', [res.status, await said(res)], [502, 'Couldn’t reach Google Calendar. Try again shortly.']);

google = { status: 200, type: 'text/html; charset=utf-8', body: '<html>Sign in</html>' };
res = await call();
eq('a web page instead of a calendar: 502', res.status, 502);
has('and says which address to use', await said(res), 'Secret address in iCal format');

google = { status: 200, type: 'text/calendar', body: ICS, length: 9 * 1024 * 1024 };
res = await call();
eq('far too big: refused', [res.status, await said(res)], [502, 'The calendar is too big to pass on.']);

google = { status: 200, type: 'text/calendar; charset=UTF-8', body: ICS };
res = await call();
eq('and back to normal', res.status, 200);
await res.text();

/* ---- the rest of the worker is untouched ---- */
res = await worker.fetch(new Request('https://helper.example/', { method: 'GET', headers: { Origin: SITE } }), ENV);
eq('a GET on the root is still the paste helper\'s 405', res.status, 405);
res = await worker.fetch(new Request('https://helper.example/familyx', { method: 'GET', headers: { Origin: SITE, 'X-PP-Token': 'paste-sekrit' } }), ENV);
eq('a near-miss path is not the family calendar', res.status, 405);

console.log(failed ? `\n${failed} of ${ran} failed` : `all ${ran} passed`);
process.exit(failed ? 1 : 0);
