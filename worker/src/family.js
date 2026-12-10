/* ==========================================================================
   Princess & Paladin — the family calendar
   worker/src/family.js

   What's on the Skylight, for the Family Calendar page
   (/castle/calendar.html).

   The Skylight two-way syncs with a Google calendar, so that calendar holds
   what's on the frame. Google gives every calendar a secret iCal address: a
   link that shows the whole calendar to whoever has it. The site is
   public, so the page can't hold that link (anyone reading its code would
   have it). The worker holds it instead, as the secret FAMILY_ICS_URL, and
   passes the calendar on:

     GET /family      the calendar, as the .ics file Google exports

   behind the same origin list and PP_TOKEN as the inbox.

   The page does the reading (/assets/pp-family-calendar.js). Expanding
   recurring events across years of history is more CPU than a free-plan
   Worker gets per request, so the worker only streams Google's file
   through, which costs next to nothing.
   ========================================================================== */

/* A family calendar is a few hundred KB even with years of history. */
const MAX_BYTES = 8 * 1024 * 1024;

/* Google shows the address as https://; some apps hand out webcal://. */
export function feedUrl(raw){
  const s = String(raw || '').trim().replace(/^webcals?:\/\//i, 'https://');
  let u;
  try { u = new URL(s); } catch { return null; }
  return u.protocol === 'https:' ? u.href : null;
}

/* Answers { status, error } when something's wrong, which index.js sends
   as JSON, or { body } with Google's calendar to stream on. The caller has
   already checked the origin and PP_TOKEN. */
export async function familyFeed(env){
  if(!env.FAMILY_ICS_URL){
    return { status: 501, error: 'The family calendar isn’t set up on this worker yet (FAMILY_ICS_URL). See worker/README.md.' };
  }
  const url = feedUrl(env.FAMILY_ICS_URL);
  if(!url) return { status: 501, error: 'FAMILY_ICS_URL isn’t a web address. Paste the calendar’s “Secret address in iCal format” from Google Calendar.' };

  let res;
  try { res = await fetch(url, { headers: { Accept: 'text/calendar' } }); }
  catch { return { status: 502, error: 'Couldn’t reach Google Calendar. Try again shortly.' }; }

  const turnedAway = res.status === 401 || res.status === 403 || res.status === 404;
  if(!res.ok){
    if(res.body) res.body.cancel().catch(() => {});
    return turnedAway
      ? { status: 502, error: 'Google turned the calendar’s address away. If the secret address was reset, put the new one in FAMILY_ICS_URL. See worker/README.md.' }
      : { status: 502, error: `Google Calendar answered ${res.status}. Try again shortly.` };
  }
  /* Google answers a wrong address with a web page rather than a calendar
     often enough that it's worth saying which address to use. */
  if(!/calendar/i.test(res.headers.get('Content-Type') || '')){
    if(res.body) res.body.cancel().catch(() => {});
    return { status: 502, error: 'FAMILY_ICS_URL didn’t give back a calendar. Use the “Secret address in iCal format”, not the calendar’s public or embed link.' };
  }
  if(Number(res.headers.get('Content-Length')) > MAX_BYTES){
    if(res.body) res.body.cancel().catch(() => {});
    return { status: 502, error: 'The calendar is too big to pass on.' };
  }
  return { body: res.body };
}
