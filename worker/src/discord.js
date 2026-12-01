/* ==========================================================================
   Princess & Paladin — Discord → quest inbox
   worker/src/discord.js

   Discord posts here (POST /discord) whenever someone uses the app:

     /inbox Ring the florist back !high @fri
         → into your own inbox
     /inbox task:Book the vet for:Brendon
         → into Brendon's
     /inbox            (nothing after it)
         → a box opens to paste a whole list, one to-do per line
     Right-click (long-press on a phone) a message → Apps → Add to quest inbox
         → that message's text, into your own inbox

   Every request is signed by Discord, and anything that doesn't check out
   gets a 401 before it's even read. Then the sender has to be one of the
   two Discord accounts in DISCORD_USERS — anyone else gets a polite no.

   Nothing is filed onto the board from here. It waits in the inbox (see
   inbox.js) until it's filed through the quick-add box, which is the same
   read-it-then-press-Enter path as everything else. Shorthand typed in
   Discord (!high, #home, @fri…) comes through untouched and is understood
   there.

   GET /discord in a browser shows how the setup is going, in plain words.

   Setting it up — the Discord app, its secrets, telling Discord about the
   commands: see worker/README.md.
   ========================================================================== */

import { PEOPLE, MAX_TEXT, MAX_ITEMS, inboxCall } from './inbox.js';

export const COMMAND = 'inbox';
export const MESSAGE_COMMAND = 'Add to quest inbox';
const MODAL_PREFIX = 'inbox:';

const T = { PING: 1, COMMAND: 2, MODAL_SUBMIT: 5 };
const R = { PONG: 1, MESSAGE: 4, THINKING: 5, MODAL: 9 };
const EPHEMERAL = 64;

/* ---------- signatures ---------- */
function hexBytes(hex){
  if(typeof hex !== 'string' || !/^(?:[0-9a-f]{2})+$/i.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for(let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

export async function verifyDiscord(publicKeyHex, signatureHex, timestamp, body){
  const key = hexBytes(publicKeyHex), sig = hexBytes(signatureHex);
  if(!key || key.length !== 32 || !sig || sig.length !== 64 || !timestamp) return false;
  try {
    const k = await crypto.subtle.importKey('raw', key, { name: 'Ed25519' }, false, ['verify']);
    return await crypto.subtle.verify('Ed25519', k, sig, new TextEncoder().encode(timestamp + body));
  } catch {
    return false;
  }
}

/* ---------- who's who ----------
   DISCORD_USERS maps Discord user IDs to the two logs:
     "123456789012345678=danni,234567890123456789=brendon" */
export function discordUsers(env){
  const map = {};
  String(env.DISCORD_USERS || '').split(/[,\s]+/).forEach(pair => {
    const [id, who] = pair.split('=').map(s => (s || '').trim());
    if(/^\d{5,25}$/.test(id) && PEOPLE[(who || '').toLowerCase()]) map[id] = who.toLowerCase();
  });
  return map;
}

/* ---------- replies ---------- */
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/* allowed_mentions: none — echoing the text back must never ping anyone. */
const say = (content, { quiet = true } = {}) => json({
  type: R.MESSAGE,
  data: Object.assign({ content, allowed_mentions: { parse: [] } }, quiet ? { flags: EPHEMERAL } : {})
});

/* A short, safe echo of what was added: the first line, trimmed, with
   Discord's markdown characters escaped so "*4" doesn't turn into italics. */
function preview(text){
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  let first = (lines[0] || '').replace(/^(?:[-•*]|\d{1,2}[.)])\s+/, '');
  if(first.length > 90) first = first.slice(0, 89) + '…';
  first = first.replace(/([\\*_~`|])/g, '\\$1');
  const more = lines.length > 1 ? ` (+${lines.length - 1} more line${lines.length > 2 ? 's' : ''})` : '';
  return `“${first}”${more}`;
}

function modal(target){
  return json({
    type: R.MODAL,
    data: {
      custom_id: MODAL_PREFIX + target,
      title: `Add to ${PEOPLE[target]}'s quest inbox`,
      components: [{
        type: 1,
        components: [{
          type: 4, custom_id: 'task', style: 2,
          label: 'What needs doing?',
          placeholder: 'One to-do per line. Shorthand works: !high #home @fri',
          min_length: 1, max_length: MAX_TEXT, required: true
        }]
      }]
    }
  });
}

/* Modal answers come back as nested components; find the box by its id
   wherever Discord has put it. */
function modalValue(components){
  for(const c of components || []){
    if(c.custom_id === 'task' && typeof c.value === 'string') return c.value;
    const inner = modalValue(c.components || (c.component ? [c.component] : []));
    if(inner !== null) return inner;
  }
  return null;
}

async function file(env, sender, target, text, link){
  text = String(text || '').trim();
  if(!text) return say('There’s nothing there to add.');
  if(text.length > MAX_TEXT) return say(`That’s longer than the inbox takes (${MAX_TEXT} characters). Send it in two goes.`);

  let result;
  try {
    result = await inboxCall(env, 'add', { who: target, item: { text, by: sender, link } });
  } catch {
    return say('Couldn’t reach the inbox just now. Try again in a moment.');
  }
  const { error, waiting } = result.data || {};
  if(error === 'full') return say(`${PEOPLE[target]}’s inbox already has ${MAX_ITEMS} things waiting. File some on the board first.`);
  if(error || result.status !== 200) return say('Couldn’t add that one. Try again in a moment.');

  if(target === sender){
    return say(`📥 In your quest inbox: ${preview(text)} · ${waiting} waiting`);
  }
  /* Put in someone else's inbox: say so where they can see it. */
  return say(`📥 ${PEOPLE[sender]} put ${preview(text)} in ${PEOPLE[target]}’s quest inbox.`, { quiet: false });
}

/* ---------- telling Discord about the commands ----------
   Discord only offers /inbox once it's been told the command exists. With
   DISCORD_BOT_TOKEN set as a secret, the worker does that itself each time
   Discord checks the endpoint — the PING it sends when the Interactions
   Endpoint URL is saved in the Developer Portal — so setting up needs no
   terminal. (npm run register does the same from a terminal, for anyone
   who'd rather not keep the token on the worker.)

   How it went is kept in the inbox's storage so GET /discord can say. */
const API = 'https://discord.com/api/v10';

/* A short fingerprint of the commands, so the status page can tell when the
   ones in this file have changed since Discord was last told. */
export function commandsVersion(){
  let h = 5381;
  for(const ch of JSON.stringify(COMMANDS)) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

const UA = 'DiscordBot (https://princessandpaladin.com, 1)';

async function note(env, op, key, value){
  if(!env.INBOX) return null;
  try { return (await inboxCall(env, op, { key, value })).data.value || null; }
  catch { return null; }
}

export async function registerCommands(env, appId){
  let result;
  try {
    const res = await fetch(`${API}/applications/${appId}/commands`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bot ${env.DISCORD_BOT_TOKEN}`,
        'Content-Type': 'application/json',
        'User-Agent': UA
      },
      body: JSON.stringify(COMMANDS)
    });
    result = { ok: res.ok, status: res.status };
  } catch {
    result = { ok: false, status: 0 };
  }
  result.at = new Date().toISOString();
  result.version = commandsVersion();
  await note(env, 'note-set', 'commands', result);
  return result;
}

/* ---------- GET /discord: how the setup's going, in plain words ----------
   Says which settings are in, never what they are. */
const when = iso => String(iso || '').slice(0, 16).replace('T', ' ') + ' UTC';

async function statusPage(env){
  const lines = [];
  const good = s => lines.push('✓ ' + s), bad = s => lines.push('✗ ' + s), aside = s => lines.push('· ' + s);
  let ready = true;

  const key = String(env.DISCORD_PUBLIC_KEY || '').trim();
  if(!key){ ready = false; bad('No public key yet. Add DISCORD_PUBLIC_KEY: Discord Developer Portal → your app → General Information → Public Key.'); }
  else if(!/^[0-9a-f]{64}$/i.test(key)){ ready = false; bad('DISCORD_PUBLIC_KEY doesn’t look right — it should be 64 letters and numbers. Copy it again from General Information → Public Key.'); }
  else good('Public key is in.');

  const people = Object.values(discordUsers(env));
  if(!String(env.DISCORD_USERS || '').trim()){ ready = false; bad('No Discord accounts yet. Add DISCORD_USERS, like 123456789012345678=danni,234567890123456789=brendon'); }
  else if(!people.length){ ready = false; bad('DISCORD_USERS is in, but none of it reads as an account. It should look like 123456789012345678=danni,234567890123456789=brendon'); }
  else good(`Discord accounts: ${[...new Set(people)].map(p => PEOPLE[p]).join(' and ')}.`);

  if(!env.INBOX){ ready = false; bad('The inbox’s storage isn’t switched on. It comes with a normal deploy — see worker/README.md.'); }

  const last = await note(env, 'note-get', 'commands');
  const hasToken = !!String(env.DISCORD_BOT_TOKEN || '').trim();
  if(last && last.ok){
    good(`Discord knows about /inbox (told ${when(last.at)}).`);
    if(last.version !== commandsVersion()){
      aside('The commands have changed since then. To tell Discord again, add a / to the end of the Interactions Endpoint URL in the Developer Portal (or take it off) and save.');
    }
  } else {
    ready = false;
    if(!hasToken) bad('No bot token yet, so the worker can’t add /inbox to Discord. Add DISCORD_BOT_TOKEN: Developer Portal → your app → Bot → Reset Token.');
    else good('Bot token is in.');
    if(!last){
      if(hasToken) bad('Discord hasn’t been told about /inbox yet. In the Developer Portal, General Information → Interactions Endpoint URL: put in this page’s address and save. The worker tells Discord then.');
    } else if(last.status === 401){
      bad(`Discord turned the bot token down (${when(last.at)}). Reset it on the Bot page, put the new one in DISCORD_BOT_TOKEN, then save the Interactions Endpoint URL again (add or take off a / at the end).`);
    } else if(last.status === 0){
      bad(`Couldn’t reach Discord to add /inbox (${when(last.at)}). Save the Interactions Endpoint URL again (add or take off a / at the end) to retry.`);
    } else {
      bad(`Discord said no when the worker tried to add /inbox (${when(last.at)}, error ${last.status}). Check the bot token is from this same app, then save the Interactions Endpoint URL again (add or take off a / at the end).`);
    }
  }

  const use = await note(env, 'note-get', 'last');
  if(use){
    const head = `Last use: ${use.what}, ${when(use.at)}`;
    if(use.problem) bad(`${head} — went wrong: ${use.problem}`);
    else if(use.stranger) bad(`${head} — from a Discord account that isn’t in DISCORD_USERS, so it was turned away. Check the user IDs in it.`);
    else if(use.deferred) good(`${head} — the inbox was slow (${use.ms} ms), so it said “thinking…” first and finished the reply after.`);
    else good(`${head} — answered in ${use.ms} ms.`);
  } else if(last && last.ok){
    aside('Nothing from Discord yet besides its checks. If /inbox says “The application did not respond” and this line doesn’t change, Discord isn’t reaching this address: check the Interactions Endpoint URL.');
  }

  const trouble = use && (use.problem || use.stranger);
  const text = ['Quest inbox — the Discord side', '', ...lines, '',
    !ready ? 'Fix the ✗ lines, then reload this page.'
    : trouble ? 'Everything’s set up, but the last use didn’t go through — see the ✗ line above.'
    : 'All set. Install the app to your accounts (Developer Portal → Installation) and type /inbox in any chat.'
  ].join('\n');
  return new Response(text + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export async function handleDiscord(request, env, ctx){
  if(request.method === 'GET') return statusPage(env);
  if(request.method !== 'POST') return new Response('Discord posts here.', { status: 405 });

  const body = await request.text();
  const ok = await verifyDiscord(
    env.DISCORD_PUBLIC_KEY,
    request.headers.get('X-Signature-Ed25519'),
    request.headers.get('X-Signature-Timestamp'),
    body
  );
  if(!ok) return new Response('Bad request signature.', { status: 401 });

  let i;
  try { i = JSON.parse(body); }
  catch { return new Response('Bad JSON.', { status: 400 }); }

  if(i.type === T.PING){
    /* Discord checks the endpoint when its URL is saved: the moment to tell
       it about the commands. Done after answering, so the check never waits
       on it. */
    if(String(env.DISCORD_BOT_TOKEN || '').trim() && /^\d{5,25}$/.test(String(i.application_id || ''))){
      const job = registerCommands(env, i.application_id);
      if(ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
    }
    return json({ type: R.PONG });
  }

  /* Everything else gets an answer, whatever happens: an error is shown in
     Discord rather than left as "The application did not respond". How it
     went is noted for the status page. */
  const track = { started: Date.now(), what: describeUse(i) };
  let reply;
  try {
    reply = await answer(i, env, ctx, track);
  } catch (err) {
    track.problem = problemText(err);
    console.error('Answering Discord went wrong:', err);
    reply = say(`Something went wrong at the quest board’s end: ${track.problem}`);
  }
  if(!track.deferred) await later(ctx, remember(env, track));
  return reply;
}

async function answer(i, env, ctx, track){
  const userId = (i.member && i.member.user && i.member.user.id) || (i.user && i.user.id);
  const sender = discordUsers(env)[userId];
  if(!sender){
    track.stranger = true;
    return say('This inbox only takes things from Danni’s and Brendon’s Discord accounts.');
  }

  const data = i.data || {};
  const filing = (target, text, link) => inTime(i, env, ctx, track, file(env, sender, target, text, link), target === sender);

  if(i.type === T.COMMAND && data.name === COMMAND){
    const opt = name => ((data.options || []).find(o => o.name === name) || {}).value;
    const target = PEOPLE[opt('for')] ? opt('for') : sender;
    const task = opt('task');
    if(!task || !String(task).trim()) return modal(target);
    return filing(target, task);
  }

  if(i.type === T.COMMAND && data.name === MESSAGE_COMMAND){
    const msg = data.resolved && data.resolved.messages && data.resolved.messages[data.target_id];
    if(!msg) return say('Couldn’t read that message.');
    if(!String(msg.content || '').trim()) return say('That message has no text to add — only pictures or embeds.');
    const link = `https://discord.com/channels/${i.guild_id || '@me'}/${msg.channel_id}/${msg.id}`;
    return filing(sender, msg.content, link);
  }

  if(i.type === T.MODAL_SUBMIT && String(data.custom_id || '').startsWith(MODAL_PREFIX)){
    const target = data.custom_id.slice(MODAL_PREFIX.length);
    if(!PEOPLE[target]) return say('That box has gone stale. Run /inbox again.');
    return filing(target, modalValue(data.components));
  }

  return say('I don’t know that one.');
}

/* ---------- answering in time ----------
   Discord gives up on an answer after 3 seconds. Filing normally takes a
   few dozen milliseconds, but if the inbox is slow — waking up after a
   quiet spell, say — this answers "thinking…" in time and fills in the real
   reply once it's ready. Without ctx (the tests' plain calls) it just waits. */
const PATIENCE = 2000;

async function inTime(i, env, ctx, track, work, quiet){
  if(!ctx || !ctx.waitUntil) return work;
  let timer;
  const late = new Promise(resolve => { timer = setTimeout(() => resolve(null), PATIENCE); });
  const first = await Promise.race([work, late]);
  clearTimeout(timer);
  if(first) return first;

  track.deferred = true;
  ctx.waitUntil((async () => {
    let content;
    try {
      content = (await (await work).json()).data.content;
    } catch (err) {
      track.problem = problemText(err);
      console.error('Answering Discord went wrong:', err);
      content = `Something went wrong at the quest board’s end: ${track.problem}`;
    }
    try {
      const res = await fetch(`${API}/webhooks/${i.application_id}/${i.token}/messages/@original`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'User-Agent': UA },
        body: JSON.stringify({ content, allowed_mentions: { parse: [] } })
      });
      if(!res.ok) track.problem = track.problem || `Discord wouldn’t take the late reply (error ${res.status}).`;
    } catch {
      track.problem = track.problem || 'Couldn’t reach Discord with the late reply.';
    }
    await remember(env, track);
  })());
  return json({ type: R.THINKING, data: quiet ? { flags: EPHEMERAL } : {} });
}

const later = (ctx, job) => (ctx && ctx.waitUntil) ? ctx.waitUntil(job) : job;

function describeUse(i){
  const data = i.data || {};
  if(i.type === T.MODAL_SUBMIT) return 'the /inbox paste box';
  if(i.type === T.COMMAND && data.name === MESSAGE_COMMAND) return '“Add to quest inbox” on a message';
  if(i.type === T.COMMAND) return '/' + String(data.name || 'a command').slice(0, 40);
  return 'something unexpected (type ' + Number(i.type) + ')';
}

/* The error's own message, short. It's shown only to whoever sent the
   command, and on the status page, never the text they sent. */
function problemText(err){
  return String((err && err.message) || err || 'unknown error').replace(/\s+/g, ' ').slice(0, 200);
}

function remember(env, track){
  const record = { at: new Date().toISOString(), what: track.what, ms: Date.now() - track.started };
  if(track.deferred) record.deferred = true;
  if(track.stranger) record.stranger = true;
  if(track.problem) record.problem = track.problem;
  return note(env, 'note-set', 'last', record);
}

/* What gets registered with Discord (see register-commands.mjs).
   integration_types 0/1: installable to a server and to your own account.
   contexts 0/1/2: usable in servers, in a DM with the app, and in DMs and
   group DMs with other people — so it works in your DM with each other. */
export const COMMANDS = [
  {
    name: COMMAND,
    type: 1,
    description: 'Drop a to-do into the quest log inbox',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
    options: [
      {
        type: 3, name: 'task', required: false, max_length: MAX_TEXT,
        description: 'What needs doing. Shorthand works. Leave empty to paste a whole list.'
      },
      {
        type: 3, name: 'for', required: false,
        description: 'Whose inbox — yours if you leave it',
        choices: Object.entries(PEOPLE).map(([value, name]) => ({ name, value }))
      }
    ]
  },
  {
    name: MESSAGE_COMMAND,
    type: 3,
    integration_types: [0, 1],
    contexts: [0, 1, 2]
  }
];
