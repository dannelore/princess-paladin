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

   Setting it up — the Discord app, the two secrets, registering the
   commands: see worker/README.md.
   ========================================================================== */

import { PEOPLE, MAX_TEXT, MAX_ITEMS, inboxCall } from './inbox.js';

export const COMMAND = 'inbox';
export const MESSAGE_COMMAND = 'Add to quest inbox';
const MODAL_PREFIX = 'inbox:';

const T = { PING: 1, COMMAND: 2, MODAL_SUBMIT: 5 };
const R = { PONG: 1, MESSAGE: 4, MODAL: 9 };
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

export async function handleDiscord(request, env){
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

  if(i.type === T.PING) return json({ type: R.PONG });

  const userId = (i.member && i.member.user && i.member.user.id) || (i.user && i.user.id);
  const sender = discordUsers(env)[userId];
  if(!sender) return say('This inbox only takes things from Danni’s and Brendon’s Discord accounts.');

  const data = i.data || {};

  if(i.type === T.COMMAND && data.name === COMMAND){
    const opt = name => ((data.options || []).find(o => o.name === name) || {}).value;
    const target = PEOPLE[opt('for')] ? opt('for') : sender;
    const task = opt('task');
    if(!task || !String(task).trim()) return modal(target);
    return file(env, sender, target, task);
  }

  if(i.type === T.COMMAND && data.name === MESSAGE_COMMAND){
    const msg = data.resolved && data.resolved.messages && data.resolved.messages[data.target_id];
    if(!msg) return say('Couldn’t read that message.');
    if(!String(msg.content || '').trim()) return say('That message has no text to add — only pictures or embeds.');
    const link = `https://discord.com/channels/${i.guild_id || '@me'}/${msg.channel_id}/${msg.id}`;
    return file(env, sender, sender, msg.content, link);
  }

  if(i.type === T.MODAL_SUBMIT && String(data.custom_id || '').startsWith(MODAL_PREFIX)){
    const target = data.custom_id.slice(MODAL_PREFIX.length);
    if(!PEOPLE[target]) return say('That box has gone stale. Run /inbox again.');
    return file(env, sender, target, modalValue(data.components));
  }

  return say('I don’t know that one.');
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
