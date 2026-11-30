/* The Discord inbox: Discord's signed requests in, the board's calls out.
   Requests are signed with a real Ed25519 key made here, and the Durable
   Object is the real Inbox class over an in-memory stand-in for its
   storage, so nothing leaves this process. */
import worker, { Inbox } from './src/index.js';
import { COMMANDS, discordUsers } from './src/discord.js';

let failed = 0, ran = 0;
const eq = (label, got, want) => {
  ran++;
  if(JSON.stringify(got) === JSON.stringify(want)) return;
  failed++;
  console.log(`FAIL ${label}\n  got  ${JSON.stringify(got)}\n  want ${JSON.stringify(want)}`);
};

/* ---- a stand-in for Durable Object storage (the async KV calls Inbox uses) ---- */
function memoryStorage(){
  const m = new Map();
  return {
    m,
    async get(k){ return m.get(k); },
    async put(k, v){
      if(typeof k === 'object'){ for(const [kk, vv] of Object.entries(k)) m.set(kk, structuredClone(vv)); }
      else m.set(k, structuredClone(v));
    },
    async delete(k){
      if(Array.isArray(k)){ let n = 0; k.forEach(x => { if(m.delete(x)) n++; }); return n; }
      return m.delete(k);
    },
    async list({ prefix = '' } = {}){
      return new Map([...m.entries()].filter(([k]) => k.startsWith(prefix)).sort(([a], [b]) => a < b ? -1 : 1));
    }
  };
}
const storage = memoryStorage();
const inbox = new Inbox({ storage });
const INBOX = {
  idFromName: name => name,
  get: () => ({ fetch: (url, init) => inbox.fetch(new Request(url, init)) })
};

/* ---- a Discord app key ---- */
const keys = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
const pub = Buffer.from(await crypto.subtle.exportKey('raw', keys.publicKey)).toString('hex');
const otherKeys = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);

const DANNI = '111111111111111111', BRENDON = '222222222222222222', STRANGER = '333333333333333333';
const ENV = {
  PP_TOKEN: 'sekrit',
  DISCORD_PUBLIC_KEY: pub,
  DISCORD_USERS: `${DANNI}=danni, ${BRENDON}=Brendon`,
  INBOX
};

async function discord(payload, { signWith = keys.privateKey, tamper = false, env = ENV } = {}){
  const body = JSON.stringify(payload);
  const ts = String(Math.floor(Date.now() / 1000));
  const sig = Buffer.from(await crypto.subtle.sign('Ed25519', signWith, new TextEncoder().encode(ts + body))).toString('hex');
  const res = await worker.fetch(new Request('https://helper.example/discord', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Signature-Ed25519': sig, 'X-Signature-Timestamp': ts },
    body: tamper ? body.replace('Ring', 'Rang') : body
  }), env);
  return { status: res.status, body: res.status === 200 ? await res.json() : await res.text() };
}

const slash = (user, options = [], where = 'guild') => Object.assign(
  { type: 2, data: { type: 1, name: 'inbox', options } },
  where === 'guild' ? { guild_id: '9', member: { user: { id: user } } } : { user: { id: user } }
);

function board(path, { method = 'GET', body, token = 'sekrit', origin = 'https://princessandpaladin.com' } = {}){
  return worker.fetch(new Request('https://helper.example' + path, {
    method,
    headers: Object.assign({ 'X-PP-Token': token, 'Content-Type': 'application/json' }, origin ? { Origin: origin } : {}),
    body: body ? JSON.stringify(body) : undefined
  }), ENV);
}
const waiting = async who => (await (await board('/inbox?who=' + who)).json()).items;

/* ---- signatures ---- */
let r = await discord({ type: 1 });
eq('answers the PING Discord sends to check the URL', r.body, { type: 1 });
eq('a bad signature is refused', (await discord({ type: 1 }, { signWith: otherKeys.privateKey })).status, 401);
eq('a tampered body is refused', (await discord(slash(DANNI, [{ name: 'task', value: 'Ring florist' }]), { tamper: true })).status, 401);
eq('no public key set means nothing gets in', (await discord({ type: 1 }, { env: Object.assign({}, ENV, { DISCORD_PUBLIC_KEY: '' }) })).status, 401);
const unsigned = await worker.fetch(new Request('https://helper.example/discord', { method: 'POST', body: '{"type":1}' }), ENV);
eq('an unsigned request is refused', unsigned.status, 401);
eq('a tampered request added nothing', (await waiting('danni')).length, 0);

/* ---- who may use it ---- */
eq('reads DISCORD_USERS, any case, commas or spaces', discordUsers(ENV), { [DANNI]: 'danni', [BRENDON]: 'brendon' });
r = await discord(slash(STRANGER, [{ name: 'task', value: 'Steal the crown' }]));
eq('a stranger gets a polite no', r.body.data.content.includes('only takes things from'), true);
eq('and only they see it', r.body.data.flags, 64);
eq('and nothing is added', (await waiting('danni')).length + (await waiting('brendon')).length, 0);

/* ---- /inbox task:… ---- */
r = await discord(slash(DANNI, [{ name: 'task', value: '  Ring the florist back !high @fri  ' }]));
eq('adding answers with a message', r.body.type, 4);
eq('the reply is just for the sender', r.body.data.flags, 64);
eq('the reply echoes what went in', r.body.data.content, '📥 In your quest inbox: “Ring the florist back !high @fri” · 1 waiting');
eq('the reply never pings anyone', r.body.data.allowed_mentions, { parse: [] });
let items = await waiting('danni');
eq('it is in Danni’s inbox, trimmed, shorthand intact', items.map(i => i.text), ['Ring the florist back !high @fri']);
eq('it records who sent it', items[0].by, 'danni');
eq('only the expected fields are stored', Object.keys(items[0]).sort(), ['at', 'by', 'id', 'text']);
eq('Brendon’s inbox is untouched', (await waiting('brendon')).length, 0);

r = await discord(slash(BRENDON, [{ name: 'task', value: 'Book *the* vet @everyone' }, { name: 'for', value: 'danni' }], 'dm'));
eq('from a DM, into someone else’s inbox', (await waiting('danni')).map(i => i.text).at(-1), 'Book *the* vet @everyone');
eq('putting it in someone else’s inbox is said out loud', r.body.data.flags, undefined);
eq('and names both people', r.body.data.content, '📥 Brendon put “Book \\*the\\* vet @everyone” in Danni’s quest inbox.');
eq('and still pings nobody', r.body.data.allowed_mentions, { parse: [] });
eq('it records who sent it', (await waiting('danni')).at(-1).by, 'brendon');

r = await discord(slash(DANNI, [{ name: 'task', value: 'x'.repeat(4001) }]));
eq('too long is refused', r.body.data.content.includes('longer than the inbox takes'), true);
r = await discord(slash(DANNI, [{ name: 'task', value: 'x' }, { name: 'for', value: 'the-king' }]));
eq('an unknown "for" falls back to your own inbox', (await waiting('danni')).at(-1).text, 'x');

/* ---- /inbox with nothing: the paste box ---- */
r = await discord(slash(BRENDON, [{ name: 'for', value: 'brendon' }]));
eq('opens a modal', r.body.type, 9);
eq('the modal remembers whose inbox', r.body.data.custom_id, 'inbox:brendon');
eq('the modal box is multi-line', r.body.data.components[0].components[0].style, 2);
eq('and Discord’s 45-character title limit is kept', r.body.data.title.length <= 45, true);

r = await discord({
  type: 5, user: { id: BRENDON },
  data: { custom_id: 'inbox:brendon', components: [{ type: 1, components: [{ type: 4, custom_id: 'task', value: 'Mow the lawn\nFix the gate #home\n  find the hinge' }] }] }
});
eq('a pasted list goes in as one item, lines kept', (await waiting('brendon')).map(i => i.text), ['Mow the lawn\nFix the gate #home\n  find the hinge']);
eq('the reply counts the extra lines', r.body.data.content, '📥 In your quest inbox: “Mow the lawn” (+2 more lines) · 1 waiting');

r = await discord({
  type: 5, user: { id: BRENDON },
  data: { custom_id: 'inbox:brendon', components: [{ type: 18, component: { type: 4, custom_id: 'task', value: 'Newer modal layout' } }] }
});
eq('reads the newer label-wrapped modal layout too', (await waiting('brendon')).at(-1).text, 'Newer modal layout');
r = await discord({ type: 5, user: { id: BRENDON }, data: { custom_id: 'inbox:king', components: [] } });
eq('a modal for nobody is refused', r.body.data.content.includes('gone stale'), true);

/* ---- right-click → Apps → Add to quest inbox ---- */
const msgCmd = (user, msg) => ({
  type: 2, guild_id: '9', member: { user: { id: user } },
  data: { type: 3, name: 'Add to quest inbox', target_id: msg.id, resolved: { messages: { [msg.id]: msg } } }
});
r = await discord(msgCmd(DANNI, { id: '55', channel_id: '44', content: 'can you pick up stamps tomorrow?', author: { id: BRENDON } }));
items = await waiting('danni');
eq('a message’s text goes into the sender’s own inbox', items.at(-1).text, 'can you pick up stamps tomorrow?');
eq('with a link back to the message', items.at(-1).link, 'https://discord.com/channels/9/44/55');
eq('and a quiet reply', r.body.data.flags, 64);
r = await discord(msgCmd(DANNI, { id: '56', channel_id: '44', content: '', attachments: [{}] }));
eq('a picture-only message is turned away', r.body.data.content.includes('no text to add'), true);

/* ---- the board's side ---- */
eq('the board needs the token', (await board('/inbox?who=danni', { token: 'nope' })).status, 401);
eq('the board needs an allowed origin', (await board('/inbox?who=danni', { origin: 'https://evil.example' })).status, 403);
eq('the board must say whose inbox', (await board('/inbox?who=king')).status, 400);
eq('an unknown inbox call is a 404', (await board('/inbox/explode', { method: 'POST', body: { who: 'danni' } })).status, 404);
const pre = await worker.fetch(new Request('https://helper.example/inbox', { method: 'OPTIONS', headers: { Origin: 'https://princessandpaladin.com' } }), ENV);
eq('preflight allows GET for the inbox', pre.headers.get('access-control-allow-methods').includes('GET'), true);

items = await waiting('danni');
eq('items come back oldest first', items[0].text, 'Ring the florist back !high @fri');
const [first, second] = items;
r = await board('/inbox/remove', { method: 'POST', body: { who: 'danni', ids: [first.id, second.id, 'not-an-id', '../../etc'] } });
eq('remove clears filed items and ignores junk ids', (await r.json()).removed, 2);
eq('they are gone', (await waiting('danni')).some(i => i.id === first.id || i.id === second.id), false);
eq('removing from one inbox never touches the other', (await waiting('brendon')).length, 2);
r = await board('/inbox/remove', { method: 'POST', body: { who: 'brendon', ids: [first.id] } });
eq('someone else’s id in your inbox removes nothing', (await r.json()).removed, 0);

r = await board('/inbox/restore', { method: 'POST', body: { who: 'danni', items: [first, second, { id: 'bad', text: 'nope' }, Object.assign({}, first, { id: '0000000000001-zzzz', text: '   ' })] } });
eq('restore puts valid items back', (await r.json()).restored, 2);
items = await waiting('danni');
eq('in their old place, oldest first', items[0].id, first.id);
eq('with their text intact', items[1].text, second.text);

/* ---- a full inbox ---- */
for(let n = (await waiting('brendon')).length; n < 100; n++){
  await storage.put(`item:brendon:${String(n).padStart(13, '0')}-fill`, { id: `${String(n).padStart(13, '0')}-fill`, text: 'filler', by: 'brendon', at: '' });
}
r = await discord(slash(DANNI, [{ name: 'task', value: 'one more' }, { name: 'for', value: 'brendon' }]));
eq('a full inbox says so', r.body.data.content.includes('100 things waiting'), true);
eq('and takes nothing more', (await waiting('brendon')).length, 100);

/* ---- without the Durable Object bound ---- */
const noInbox = await worker.fetch(new Request('https://helper.example/inbox?who=danni', { headers: { 'X-PP-Token': 'sekrit' } }), Object.assign({}, ENV, { INBOX: undefined }));
eq('an unconfigured inbox says so instead of crashing', noInbox.status, 501);

/* ---- the commands as registered ---- */
eq('two commands: /inbox and the message one', COMMANDS.map(c => [c.type, c.name]), [[1, 'inbox'], [3, 'Add to quest inbox']]);
eq('installable to your own account, usable in DMs', COMMANDS.every(c => c.integration_types.includes(1) && c.contexts.includes(2)), true);
eq('the message command has no description (Discord refuses one)', 'description' in COMMANDS[1], false);

console.log(failed ? `\n${failed} of ${ran} failed` : `all ${ran} passed`);
process.exit(failed ? 1 : 0);
