/* ==========================================================================
   Princess & Paladin — the Discord inbox
   worker/src/inbox.js

   Things sent from Discord wait here until they're filed on the board. Each
   person has their own pile. The board collects it (GET /inbox), shows it in
   the quick-add box, and clears what was filed or dismissed.

   It lives in the Worker, in a Durable Object, rather than in Firestore, so
   the Worker still never touches the quest log: no service-account key, no
   way to read or change anything on the board. The worst a stolen Discord
   app or paste-helper token can do here is add to, read or clear this pile
   of plain text.

   One Durable Object holds both piles. It is strongly consistent and handles
   one request at a time, so an add from Discord and a clear from the board
   can never trip over each other.
   ========================================================================== */

export const PEOPLE = { danni: 'Danni', brendon: 'Brendon' };

/* A Discord message tops out at 4,000 characters (with Nitro); a modal box
   at 4,000. Anything longer has gone wrong. */
export const MAX_TEXT = 4000;
/* A pile this deep means nobody is filing it, or something is spamming it. */
export const MAX_ITEMS = 100;

const ID_RE = /^\d{13}-[a-z0-9]{4,12}$/;
/* Notes the worker keeps about itself (see discord.js). */
const NOTES = ['commands', 'last'];
const keyFor = (who, id) => `item:${who}:${id}`;

function newId(){
  return String(Date.now()).padStart(13, '0') + '-' + Math.random().toString(36).slice(2, 8).padEnd(4, '0');
}

/* Only these fields are ever stored or handed back. */
function clean(item){
  const out = {
    id: item.id,
    text: String(item.text || '').slice(0, MAX_TEXT),
    by: PEOPLE[item.by] ? item.by : null,
    at: typeof item.at === 'string' ? item.at.slice(0, 40) : new Date().toISOString()
  };
  if(typeof item.link === 'string' && /^https:\/\/discord\.com\/channels\/[\w@]+\/\d+\/\d+$/.test(item.link)) out.link = item.link;
  return out;
}

async function list(storage, who){
  const map = await storage.list({ prefix: `item:${who}:` });
  return [...map.values()];
}

async function add(storage, who, item){
  const text = String(item.text || '').trim();
  if(!text) return { error: 'empty' };
  if(text.length > MAX_TEXT) return { error: 'too-long' };
  const existing = await storage.list({ prefix: `item:${who}:` });
  if(existing.size >= MAX_ITEMS) return { error: 'full' };
  const stored = clean(Object.assign({}, item, { id: newId(), text, at: new Date().toISOString() }));
  await storage.put(keyFor(who, stored.id), stored);
  return { item: stored, waiting: existing.size + 1 };
}

async function remove(storage, who, ids){
  const keys = (Array.isArray(ids) ? ids : []).filter(id => ID_RE.test(id)).map(id => keyFor(who, id));
  if(!keys.length) return { removed: 0 };
  return { removed: await storage.delete(keys) };
}

/* Puts back items the board took out — the undo after a dismiss or a filing.
   They keep their ids, so they land back in the same place in the pile. */
async function restore(storage, who, items){
  const entries = {};
  (Array.isArray(items) ? items : []).slice(0, MAX_ITEMS).forEach(raw => {
    if(!raw || !ID_RE.test(raw.id)) return;
    const item = clean(raw);
    if(!item.text.trim()) return;
    entries[keyFor(who, item.id)] = item;
  });
  const n = Object.keys(entries).length;
  if(n) await storage.put(entries);
  return { restored: n };
}

/* The Durable Object. The rest of the Worker talks to it with
   inboxCall() below; nothing outside the Worker can reach it. */
export class Inbox {
  constructor(ctx){
    this.storage = ctx.storage;
  }

  async fetch(request){
    let body;
    try { body = await request.json(); }
    catch { return Response.json({ error: 'bad request' }, { status: 400 }); }
    if(!body || typeof body !== 'object') return Response.json({ error: 'bad request' }, { status: 400 });

    /* Besides the two piles, two notes about the worker itself, for the
       status page: how telling Discord about the commands last went, and
       how the last thing from Discord went (see discord.js). They live here
       because this is the worker's only storage. */
    const path = new URL(request.url).pathname;
    if(path === '/note-get' || path === '/note-set'){
      if(!NOTES.includes(body.key)) return Response.json({ error: 'no such note' }, { status: 404 });
      if(path === '/note-get') return Response.json({ value: (await this.storage.get('note:' + body.key)) || null });
      await this.storage.put('note:' + body.key, body.value);
      return Response.json({ ok: true });
    }

    const who = body.who;
    if(!PEOPLE[who]) return Response.json({ error: 'no such inbox' }, { status: 404 });

    switch(path){
      case '/list':    return Response.json({ items: await list(this.storage, who) });
      case '/add':     return Response.json(await add(this.storage, who, body.item || {}));
      case '/remove':  return Response.json(await remove(this.storage, who, body.ids));
      case '/restore': return Response.json(await restore(this.storage, who, body.items));
      default:         return Response.json({ error: 'no such call' }, { status: 404 });
    }
  }
}

export async function inboxCall(env, op, payload){
  const stub = env.INBOX.get(env.INBOX.idFromName('castle'));
  const res = await stub.fetch(`https://inbox/${op}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return { status: res.status, data: await res.json() };
}
