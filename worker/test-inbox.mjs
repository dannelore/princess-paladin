/* The Discord inbox: Discord's signed requests in, the board's calls out.
   Requests are signed with a real Ed25519 key made here, and the Durable
   Object is the real Inbox class over an in-memory stand-in for its
   storage, so nothing leaves this process. */
import worker, { Inbox } from './src/index.js';
import { COMMANDS, commandsVersion, discordUsers } from './src/discord.js';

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

async function discord(payload, { signWith = keys.privateKey, tamper = false, env = ENV, ctx } = {}){
  const body = JSON.stringify(payload);
  const ts = String(Math.floor(Date.now() / 1000));
  const sig = Buffer.from(await crypto.subtle.sign('Ed25519', signWith, new TextEncoder().encode(ts + body))).toString('hex');
  const res = await worker.fetch(new Request('https://helper.example/discord', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Signature-Ed25519': sig, 'X-Signature-Timestamp': ts },
    body: tamper ? body.replace('Ring', 'Rang') : body
  }), env, ctx);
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

eq('the list tells the board ✨ tidy is off without an API key', (await (await board('/inbox?who=danni')).json()).tidy, false);
const withKey = await worker.fetch(new Request('https://helper.example/inbox?who=danni', { headers: { 'X-PP-Token': 'sekrit' } }), Object.assign({}, ENV, { ANTHROPIC_API_KEY: 'k' }));
eq('and on with one, never saying what the key is', [(await withKey.clone().json()).tidy, (await withKey.text()).includes('"k"')], [true, false]);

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

/* ---- telling Discord about the commands, and the status page ---- */
const APP = '444444444444444444';
const BOT = Object.assign({}, ENV, { DISCORD_BOT_TOKEN: 'bot-tok' });
const status = async (env = ENV) => {
  const res = await worker.fetch(new Request('https://helper.example/discord/'), env);
  return { status: res.status, type: res.headers.get('content-type'), text: await res.text() };
};
const realFetch = globalThis.fetch;
let calls = [], discordSays = () => new Response('[]', { status: 200 });
globalThis.fetch = async (url, init = {}) => {
  calls.push({ url: String(url), method: init.method, headers: init.headers, body: init.body });
  return discordSays();
};

let page = await status();
eq('a browser visit to /discord gets the status page', [page.status, page.type], [200, 'text/plain; charset=utf-8']);
eq('it says the public key is in', page.text.includes('✓ Public key is in.'), true);
eq('and whose accounts are allowed, by name', page.text.includes('✓ Discord accounts: Danni and Brendon.'), true);
eq('without a bot token, it says where to get one', page.text.includes('✗ No bot token yet'), true);
eq('and that it isn’t ready', page.text.includes('Fix the ✗ lines'), true);
eq('it never shows the key or the account ids', [pub, DANNI, BRENDON].some(s => page.text.includes(s)), false);

page = await status(Object.assign({}, ENV, { DISCORD_PUBLIC_KEY: '', DISCORD_USERS: 'danni,brendon', INBOX: undefined }));
eq('an empty key is called out', page.text.includes('✗ No public key yet'), true);
eq('account names without ids are called out', page.text.includes('none of it reads as an account'), true);
eq('missing storage is called out, not a crash', page.text.includes('storage isn’t switched on'), true);
page = await status(Object.assign({}, ENV, { DISCORD_PUBLIC_KEY: 'abc123' }));
eq('a mangled key is called out', page.text.includes('doesn’t look right'), true);

r = await discord({ type: 1, application_id: APP });
eq('without a bot token, a PING still answers', r.body, { type: 1 });
eq('and doesn’t call Discord', calls.length, 0);

page = await status(BOT);
eq('with a token but before the PING, it says to save the endpoint URL', page.text.includes('Discord hasn’t been told about /inbox yet'), true);
eq('and never shows the token', page.text.includes('bot-tok'), false);

r = await discord({ type: 1, application_id: APP }, { env: BOT });
eq('with a bot token, a PING still answers', r.body, { type: 1 });
eq('and tells Discord about the commands', calls.map(c => [c.method, c.url]), [['PUT', `https://discord.com/api/v10/applications/${APP}/commands`]]);
eq('as the bot', calls[0].headers.Authorization, 'Bot bot-tok');
eq('with exactly the commands in discord.js', JSON.parse(calls[0].body), COMMANDS);
page = await status(BOT);
eq('then the status page says Discord knows', page.text.includes('✓ Discord knows about /inbox (told '), true);
eq('and that it’s all set', page.text.includes('All set.'), true);
eq('and it stays set once the token is taken out', (await status()).text.includes('All set.'), true);

calls = [];
const waited = [];
r = await discord({ type: 1, application_id: APP }, { env: BOT, ctx: { waitUntil: p => waited.push(p) } });
eq('on Cloudflare it answers first and finishes the call after', [r.body, waited.length], [{ type: 1 }, 1]);
await Promise.all(waited);
eq('and the call still happens', calls.length, 1);

calls = [];
r = await discord({ type: 1 }, { env: BOT });
eq('a PING with no app id calls nobody', [r.body, calls.length], [{ type: 1 }, 0]);
r = await discord({ type: 1, application_id: APP }, { env: BOT, signWith: otherKeys.privateKey });
eq('a forged PING calls nobody', [r.status, calls.length], [401, 0]);

discordSays = () => new Response('{"message":"401: Unauthorized"}', { status: 401 });
await discord({ type: 1, application_id: APP }, { env: BOT });
page = await status(BOT);
eq('a refused token is explained', page.text.includes('✗ Discord turned the bot token down'), true);
eq('and it isn’t called ready', page.text.includes('All set.'), false);

discordSays = () => { throw new TypeError('network down'); };
await discord({ type: 1, application_id: APP }, { env: BOT });
eq('Discord being unreachable is explained', (await status(BOT)).text.includes('Couldn’t reach Discord'), true);

discordSays = () => new Response('{}', { status: 403 });
await discord({ type: 1, application_id: APP }, { env: BOT });
eq('any other refusal gives the error number', (await status(BOT)).text.includes('error 403'), true);

discordSays = () => new Response('[]', { status: 200 });
await discord({ type: 1, application_id: APP }, { env: BOT });
await storage.put('note:commands', Object.assign(await storage.get('note:commands'), { version: 'older' }));
page = await status(BOT);
eq('when the commands change, it says to tell Discord again', page.text.includes('The commands have changed since then.'), true);
eq('the fingerprint is steady', commandsVersion(), commandsVersion());
eq('the note is kept apart from both inboxes', (await waiting('danni')).concat(await waiting('brendon')).some(i => !i.id || !String(i.id).match(/^\d{13}-/)), false);
globalThis.fetch = realFetch;

/* ---- every use is answered, and noted for the status page ---- */
r = await discord(slash(DANNI, [{ name: 'task', value: 'Water the ferns' }]));
page = await status();
eq('the status page notes the last use and how fast it was answered', /✓ Last use: \/inbox, .* — answered in \d+ ms\./.test(page.text), true);
eq('a good last use still reads all set', page.text.includes('All set.'), true);
eq('it never shows what was sent', page.text.includes('Water the ferns'), false);

r = await discord(slash(STRANGER, [{ name: 'task', value: 'Steal the crown' }]));
page = await status();
eq('a stranger turned away is flagged, in case it’s a wrong id', page.text.includes('isn’t in DISCORD_USERS'), true);
eq('and the footer says the last use didn’t go through', page.text.includes('the last use didn’t go through'), true);

const logged = [], realError = console.error;
console.error = (...a) => logged.push(a);
r = await discord({ type: 5, user: { id: DANNI }, data: { custom_id: 'inbox:danni', components: { broken: true } } });
console.error = realError;
eq('and it is logged for Cloudflare’s logs', logged.length, 1);
eq('a crash still gets an answer, not silence', [r.status, r.body.type, r.body.data.flags], [200, 4, 64]);
eq('and the answer says what went wrong', r.body.data.content.startsWith('Something went wrong at the quest board’s end: '), true);
page = await status();
eq('the status page shows the error too', /✗ Last use: the \/inbox paste box, .* — went wrong: /.test(page.text), true);

/* A slow inbox: "thinking…" inside Discord's 3 seconds, the real reply after. */
const slowEnv = (delay, base = ENV) => Object.assign({}, base, {
  INBOX: {
    idFromName: name => name,
    get: () => ({ fetch: async (url, init) => {
      if(String(url).endsWith('/add')) await new Promise(res => setTimeout(res, delay));
      return inbox.fetch(new Request(url, init));
    } })
  }
});
const patches = [];
let patchSays = () => new Response('{}', { status: 200 });
globalThis.fetch = async (url, init = {}) => { patches.push({ url: String(url), method: init.method, body: init.body }); return patchSays(); };
const inter = (user, options) => Object.assign(slash(user, options), { application_id: APP, token: 'tok-abc' });

let pending = [];
const ctx = { waitUntil: p => pending.push(p) };
r = await discord(inter(DANNI, [{ name: 'task', value: 'Quick one' }]), { ctx });
await Promise.all(pending);
eq('a quick inbox answers straight away on Cloudflare too', [r.body.type, r.body.data.flags], [4, 64]);
eq('and sends no late reply', patches.length, 0);

pending = [];
let t0 = Date.now();
r = await discord(inter(DANNI, [{ name: 'task', value: 'Slow one *2' }]), { ctx, env: slowEnv(2600) });
eq('a slow inbox says “thinking…” in time', [r.body.type, r.body.data.flags, Date.now() - t0 < 2900], [5, 64, true]);
await Promise.all(pending);
eq('then fills in the real reply', patches.map(p => [p.method, p.url]), [['PATCH', `https://discord.com/api/v10/webhooks/${APP}/tok-abc/messages/@original`]]);
const late = JSON.parse(patches[0].body);
eq('saying what went in, escaped, pinging nobody', [late.content.startsWith('📥 In your quest inbox: “Slow one \\*2”'), late.allowed_mentions], [true, { parse: [] }]);
eq('and it really went in', (await waiting('danni')).at(-1).text, 'Slow one *2');
page = await status();
eq('the status page says it was slow but got there', /✓ Last use: \/inbox, .* — the inbox was slow \(\d+ ms\)/.test(page.text), true);

pending = []; patches.length = 0;
r = await discord(inter(BRENDON, [{ name: 'task', value: 'For you' }, { name: 'for', value: 'danni' }]), { ctx, env: slowEnv(2600) });
eq('a slow one for someone else thinks out loud', [r.body.type, r.body.data.flags], [5, undefined]);
await Promise.all(pending);
eq('and the late reply names both people', JSON.parse(patches[0].body).content, '📥 Brendon put “For you” in Danni’s quest inbox.');

pending = []; patches.length = 0;
patchSays = () => new Response('{}', { status: 404 });
r = await discord(inter(DANNI, [{ name: 'task', value: 'Too slow' }]), { ctx, env: slowEnv(2600) });
await Promise.all(pending);
eq('a late reply Discord won’t take is noted', (await status()).text.includes('Discord wouldn’t take the late reply (error 404)'), true);
globalThis.fetch = realFetch;

const junk = await inbox.fetch(new Request('https://inbox/list', { method: 'POST', body: 'null' }));
eq('the inbox turns away a null body instead of crashing', junk.status, 400);

/* ---- the commands as registered ---- */
eq('two commands: /inbox and the message one', COMMANDS.map(c => [c.type, c.name]), [[1, 'inbox'], [3, 'Add to quest inbox']]);
eq('installable to your own account, usable in DMs', COMMANDS.every(c => c.integration_types.includes(1) && c.contexts.includes(2)), true);
eq('the message command has no description (Discord refuses one)', 'description' in COMMANDS[1], false);

console.log(failed ? `\n${failed} of ${ran} failed` : `all ${ran} passed`);
process.exit(failed ? 1 : 0);
