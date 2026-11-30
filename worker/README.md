# The worker: paste helper, Discord inbox, Skylight calendar

A small Cloudflare Worker with three jobs:

- **Paste helper.** The quest board sends it a pasted list; it asks Claude to
  turn that into quest-log shorthand and sends the lines back. The board drops
  them into the quick-add box, where you read them and press Enter — the same
  path as anything typed by hand.
- **Discord inbox.** `/inbox Ring the florist back` in Discord drops a to-do
  into your quest inbox. It waits there until you open quick add on the board,
  tap it into the box and press Enter. [Setting that up](#the-discord-inbox)
  is further down.
- **Calendar feeds.** Links a Skylight can subscribe to, with due quests and
  the meal plan on them. [Turning those on](#the-calendar-feed-skylight) is
  further down too.

It exists because the board is a static site. Anything the board ships is
public, so it can't hold an API key. This is the one piece that can.

**What it can and can't do.** For pastes, it holds the key and talks to
Claude, and that's all: the board sends only what Claude needs to tag and rate
sensibly — your tag names, the titles and difficulties already on the board,
and what's currently open. The inbox is a pile of plain text the worker keeps
until the board collects it. Neither touches Firestore, so the worst a stolen
`PP_TOKEN` can do is spend API credit, or read, add to or clear the inbox.

The [calendar feeds](#the-calendar-feed-skylight) are the one part that
looks at the quest log and meal plan. They only ever *read*, and never write.

## Setting it up

You need a Cloudflare account (the free tier is plenty) and an Anthropic API
key from [console.anthropic.com](https://console.anthropic.com/).

```bash
cd worker
npm install
npx wrangler login          # opens a browser, once per machine
```

Then put in the two secrets. They go in through `wrangler`, never into a file
in this repo:

```bash
npx wrangler secret put ANTHROPIC_API_KEY     # paste your key when prompted
npx wrangler secret put PP_TOKEN              # any long random string — see below
```

For `PP_TOKEN`, make something nobody would guess:

```bash
openssl rand -hex 24
```

Keep that string — you type it into the board in a moment. Then deploy:

```bash
npx wrangler deploy
```

Wrangler prints a URL like `https://pp-paste-helper.<your-subdomain>.workers.dev`.

## Pointing the board at it

On the quest board: **Settings → Paste helper**. Paste the worker URL and the
same `PP_TOKEN` string, and press Save. They're stored in that browser only —
not in the quest log — so do it once per device you want it on.

Then open quick add (press `N`), paste a messy list, and press
**✨ tidy with Claude**.

## What it costs

Each paste is one Claude Opus 5 call. A typical list — a dozen items, with
your tags and a calibration sample as context — runs around 1,500 input and
400 output tokens, so roughly **2c a paste** at Opus 5 rates ($5/$25 per
million tokens). Cloudflare's free tier covers the Worker itself.

If that adds up faster than you'd like, change the `model` in `src/index.js`
to `claude-sonnet-5` and redeploy — about 2.5x cheaper, and this is a
well-specified task rather than a hard one.

## Keeping it locked down

- `ALLOWED_ORIGINS` in `src/index.js` lists who may call it. Anything else
  gets a 403. Add a host there if you serve the board from somewhere new.
- `PP_TOKEN` is checked on every request. Without it: 401.
- Pastes over 8,000 characters are refused, so nobody can post a novel at
  your API key.

To change the token later, run `wrangler secret put PP_TOKEN` again, redeploy,
and update Settings on each device.

## The calendar feed (Skylight)

The worker also serves calendar links that a Skylight (or Google Calendar, or
anything else that subscribes to a calendar URL) can show:

| Link ends in   | What's on it |
| -------------- | ------------ |
| `danni.ics`    | Danni's open to-dos and projects that have a due date |
| `brendon.ics`  | Brendon's, the same |
| `meals.ics`    | Lunch and dinner from the meal plan, two weeks back to eight ahead |

Everything is an all-day event on its date. A quest drops off the calendar
once it's ticked off. An overdue one stays on its due date rather than
following you to today. Dailies are left out, or the calendar would be nothing
but habits. Lunches are worked out exactly as the home page does it, leftovers
and all, because the worker uses the site's own `/assets/pp-meals.js`.

### Turning it on

Make a second secret just for the calendar. Skylight will hold this link, so
it's kept apart from `PP_TOKEN`, and changing it only breaks the calendar:

```bash
openssl rand -hex 24
npx wrangler secret put CAL_TOKEN     # paste that string when prompted
npx wrangler deploy
```

Until `CAL_TOKEN` is set, every calendar link is a 404.

### Putting it on the Skylight

1. On the quest board, **Settings → Calendar for Skylight**. Paste the
   `CAL_TOKEN` string and press Save. (It uses the worker URL from the paste
   helper settings just above, so set that up first.) Copy the link you want.
   To get Brendon's, open his board (`?who=brendon`) and do the same there.
2. In the Skylight app: **Calendar → Sync a New Calendar → Calendar URL**.
   Paste the link and tap **Sync Calendar URL**. Do this once per link: quests
   and meals as separate calendars means each gets its own colour on the
   frame.

If you'd rather build the link by hand, it's
`https://pp-paste-helper.<your-subdomain>.workers.dev/cal/<CAL_TOKEN>/danni.ics`.

Skylight checks the link on its own schedule, so a change on the board can take
a while to appear on the frame. The feed asks to be checked hourly, but it's
the calendar app that decides.

### Who can see it

Anyone holding a calendar link can read what's on it: quest titles, subtasks,
tags, and meals. Treat the link like a password. To cut off an old link, put in
a new `CAL_TOKEN`, redeploy, and re-add the new link on the Skylight.

The worker reads Firestore through its public REST API with the same client
key the board ships in `/assets/pp-firebase.js`, and asks only for the fields
it shows (`todos`, `projects`, `tags`; `mealplan`, `recipes`). That works
because the security rules let that public key read the data, which is also
how the board itself loads with no sign-in. So the feed opens up nothing new.
It does mean anyone who finds the public key can read the quest log directly.
That was already true before the calendar existed.

## The Discord inbox

Send a to-do from anywhere in Discord — your DM with each other, a server, a
DM with the app itself — and it lands in the quest inbox:

| In Discord | Where it goes |
| --- | --- |
| `/inbox Ring the florist back !high @fri` | your inbox |
| `/inbox task:Book the vet for:Brendon` | Brendon's inbox, and it says so in the chat |
| `/inbox` with nothing after it | opens a box to paste a whole list, one per line |
| Right-click a message (long-press on a phone) → **Apps** → **Add to quest inbox** | that message's text, into your inbox |

Shorthand works in Discord exactly as in quick add. Only the replies to
`/inbox` in your own inbox are private ("Only you can see this").

On the board, the ✚ button shows how many are waiting. Open quick add and
they're listed at the top: tap one (or **put them all in the box**) and it
drops into the box, where you can change it or ✨ tidy it, then press Enter.
Only once it's filed does it leave the inbox, and undo puts it back. ✕
dismisses one without filing it. Bulleted and numbered lists from Discord come
in as separate to-dos; an indented line stays a subtask.

It shows on any device where **Settings → Paste helper** is filled in — the
inbox uses the same worker and token.

### Setting it up

About ten minutes, once. You need the worker deployed already (above).

**1. Make the Discord app.** Go to the
[Discord Developer Portal](https://discord.com/developers/applications) →
**New Application**. Call it something like *Quest Inbox* — that's the name
you'll see next to its replies. On **General Information**, keep the tab
open: you need the **Application ID** and the **Public Key** from it.

**2. Give the worker the public key and your two Discord accounts.** To find
a Discord user ID: Discord **Settings → Advanced → Developer Mode** on, then
right-click a name → **Copy User ID**. Get both of yours.

```bash
cd worker
npx wrangler secret put DISCORD_PUBLIC_KEY    # paste the Public Key
npx wrangler secret put DISCORD_USERS         # e.g. 123456789012345678=danni,234567890123456789=brendon
npx wrangler deploy
```

`DISCORD_USERS` is who's allowed to use it and whose inbox each person's
`/inbox` lands in. Anyone else who somehow gets the command gets a polite no.
This deploy also creates the inbox's storage (a Durable Object — see
`wrangler.toml`); there's nothing to create by hand.

**3. Point Discord at the worker.** Back on **General Information**, set
**Interactions Endpoint URL** to your worker's URL with `/discord` on the end:

```
https://pp-paste-helper.<your-subdomain>.workers.dev/discord
```

Save. Discord checks it straight away; if it refuses, the public key is wrong
or the deploy hasn't finished.

**4. Register the commands.** On the **Bot** page, **Reset Token** and copy
it. Then:

```bash
npm run register
```

It asks for the Application ID and the bot token. The token is used for that
one call and not saved anywhere — the worker never has it. Run this again only
if the commands in `src/discord.js` change.

**5. Install it to your accounts.** On the **Installation** page, under
**Installation Contexts**, tick **User Install**. Set **Install Link** to
*Discord Provided Link*, and under **Default Install Settings → User
Install**, make sure the scope is `applications.commands`. Copy the install
link, open it, and choose **Add to My Apps**. Send the link to the other one
of you to do the same.

That's it: type `/inbox` in any chat.

### What it costs

Nothing. No Claude call is made when something arrives — it's stored as you
typed it, and ✨ tidy on the board is the same paid call it always was.
Cloudflare's free plan covers the Durable Object, and the board checks the
inbox only when it opens, when you come back to it, and every two minutes
while it's on screen.

### Keeping it locked down

- Every request to `/discord` must carry Discord's signature, checked
  against `DISCORD_PUBLIC_KEY`. Anything else gets a 401 before it's read.
- Only the Discord accounts in `DISCORD_USERS` can add anything. To change
  them, `wrangler secret put DISCORD_USERS` again — no redeploy needed.
- The board's side (`/inbox`) sits behind the same origin list and
  `PP_TOKEN` as the paste helper.
- Replies never ping anyone, whatever the text says (`@everyone` included).
- Each inbox holds at most 100 things and each one at most 4,000 characters.

## Testing

```bash
cd worker
npm install
npm test
```

Three files, all against stand-ins: no real calls, no key needed, nothing
spent.

- `test.mjs`: 24 assertions on the paste helper against a fake Anthropic
  API. They cover the happy path, what does and doesn't get sent to Claude,
  every refusal (bad token, foreign origin, empty and oversized pastes), and
  the model misbehaving (wrong shape, refusal, rate limit, rejected key).
- `test-inbox.mjs`: 56 assertions on the Discord inbox, with requests signed
  by a real Ed25519 key made on the spot and the real inbox class over
  stand-in storage. They cover forged and tampered requests, strangers, each
  way in (`/inbox`, `for:`, the paste box, the message command), what's
  stored and echoed back, and the board's list, remove and undo.
- `test-calendar.mjs`: 42 assertions on the calendar feeds against a fake
  Firestore. They cover who gets in (no token set, wrong token, the paste
  token, unknown feeds), what makes it onto each calendar and what doesn't,
  escaping and line folding, the meal plan's leftover lunches, and Firestore
  being down or a log missing.

`npx wrangler dev` runs the whole thing locally if you want to poke at it by
hand (put the secrets in `worker/.dev.vars`, which git ignores).
