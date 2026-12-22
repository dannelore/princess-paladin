# The worker: paste helper, Discord inbox, Skylight calendars

A small Cloudflare Worker with four jobs:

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
- **Family calendar.** Passes the Google calendar the Skylight syncs with to
  the Family Calendar page (`/castle/calendar.html`), so the site can show
  what's on the frame. [Setting that up](#the-family-calendar-whats-on-the-skylight)
  is a couple of minutes, near the end.

It exists because the board is a static site. Anything the board ships is
public, so it can't hold an API key. This is the one piece that can.

**What it can and can't do.** For pastes, it holds the key and talks to
Claude, and that's all: the board sends only what Claude needs to tag and rate
sensibly — your tag names, the titles and difficulties already on the board,
and what's currently open. The inbox is a pile of plain text the worker keeps
until the board collects it. Neither touches Firestore. A stolen `PP_TOKEN`
can spend API credit, read, add to or clear the inbox, and read the family
calendar if that's switched on (see [Who can see
it](#who-can-see-the-family-calendar)). It can't write to anything else.

The [calendar feeds](#the-calendar-feed-skylight) are the one part that
looks at the quest log and meal plan. They sign in as their own account,
which the database rules let read three named documents and never write.

## Setting it up

You need a Cloudflare account (the free tier is plenty). An Anthropic API key
from [console.anthropic.com](https://console.anthropic.com/) is optional: it's
only for ✨ tidy, which is paid per use (see [What it costs](#what-it-costs)).
Without one, everything else works and the board simply doesn't show the
button.

**Without a terminal.** In the Cloudflare dashboard: **Workers & Pages →
Create → Import a repository → GitHub**, pick this repo, and set **Project
name** to `pp-paste-helper`, **Root directory** to `worker`, and leave the
build command empty and the deploy command as `npx wrangler deploy`. Deploy.
From then on Cloudflare redeploys by itself whenever `main` changes.

Secrets then go in on the worker's **Settings → Variables and Secrets →
Add**. Always pick type **Secret**, even for things that aren't really
secret: each redeploy from GitHub clears plain-text variables that aren't in
`wrangler.toml`, but leaves secrets alone. The two below are `PP_TOKEN` (a
long password you make up — keep it, you type it into the board in a moment)
and, only if you want ✨ tidy, `ANTHROPIC_API_KEY`.

**With a terminal:**

```bash
cd worker
npm install
npx wrangler login          # opens a browser, once per machine
```

Then put in the secrets. They go in through `wrangler`, never into a file
in this repo:

```bash
npx wrangler secret put PP_TOKEN              # any long random string — see below
npx wrangler secret put ANTHROPIC_API_KEY     # only for ✨ tidy: paste your key when prompted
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

If the worker has an `ANTHROPIC_API_KEY`, quick add (press `N`) now shows
**✨ tidy with Claude**: paste a messy list and press it. Without a key the
button stays hidden — the board asks the worker each time it checks the
Discord inbox — and adding a key later brings it back by itself.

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

The database only answers signed-in accounts, so the calendar gets one of
its own: a Firebase account that can read the two quest logs and the meal
plan, and nothing else. About ten minutes, once, mostly in the
[Firebase console](https://console.firebase.google.com/) (project
*princess-paladin*).

**1. Switch on email/password sign-in.** **Authentication → Sign-in method →
Add new provider → Email/Password**. Turn on the first switch only (not
"Email link") and Save. The site keeps signing you in with Google; this is
only for the calendar's account.

**2. Make the calendar's account.** Make it a long random password first:

```bash
openssl rand -base64 30
```

Then **Authentication → Users → Add user**. The email can be made up — say
`skylight-calendar@princessandpaladin.com`; nothing is ever sent to it — and
paste that password. Once it's added, copy its **User UID** from the list.

**3. Let it read, and only read.** **Firestore Database → Rules**. Paste in
the calendar's lines from [`/firestore.rules`](../firestore.rules) — the
`isCalendar()` function and the two `match` blocks under it — inside the
`match /databases/{database}/documents { … }` block, next to the rule that's
already there. Put the real UID where it says `CALENDAR-ACCOUNT-UID`, then
**Publish**. Those lines name the three documents it may open; it can't
write, can't list, and can't open anything else.

**4. Stop strangers making accounts (recommended).** If your console has
**Authentication → Settings → User actions**, untick **Enable create
(sign-up)** and Save. Not strictly needed — an account someone else made
would get nothing from the rules — but it keeps the account list to the
three of you.

**5. Give the worker the account and a calendar token.** The calendar token
goes in the links you give Skylight, so it's kept apart from `PP_TOKEN`, and
changing it only breaks the calendar:

```bash
openssl rand -hex 24                         # for CAL_TOKEN
npx wrangler secret put CAL_TOKEN            # paste that string
npx wrangler secret put CAL_BOT_EMAIL        # the made-up email from step 2
npx wrangler secret put CAL_BOT_PASSWORD     # the password from step 2
npx wrangler deploy
```

Until `CAL_TOKEN` is set, every calendar link is a 404. If a link with the
right token shows an error instead of a calendar, open it in a browser: it
says which step isn't finished (the account isn't on the worker, the password
was refused, sign-in is switched off, or the rules don't name the account).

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

The worker signs in as the calendar's account and reads Firestore through
its REST API, asking only for the fields it shows (`todos`, `projects`,
`tags`; `mealplan`, `recipes`). The rules let that account open those three
documents and nothing else, so if `CAL_BOT_PASSWORD` ever leaked, it would
show no more than a calendar link does: it can't change anything, and it
can't see anything outside those documents. To shut it off, disable the
account (**Authentication → Users**) or change its password and put the new
one in with `wrangler secret put CAL_BOT_PASSWORD`.

## The family calendar (what's on the Skylight)

The Family Calendar page (`/castle/calendar.html`) shows a month of what's on
the Skylight: on a computer as a calendar, on a phone as a list of the days
with something on. Tap an event for its time, place and notes.

It reads the Google calendar the Skylight two-way syncs with, so it shows
what's on that calendar: events added in Google Calendar, and ones added on
the Skylight or in its app that went to that calendar. Anything only on the
Skylight's own calendar, not that Google one, won't be there.

Google gives every calendar a **secret address**: a link that shows the whole
calendar to whoever has it. The site is public, so the page can't hold that
link. The worker keeps it as a secret and passes the calendar on to the page,
behind the same origin list and `PP_TOKEN` as the inbox. The page does the
reading itself (`/assets/pp-family-calendar.js`), because expanding repeating
events over years of history is more work than a free-plan worker gets per
request.

### Turning it on

**1. Copy the calendar's secret address.** On a computer, open
[Google Calendar](https://calendar.google.com/), signed in as the calendar's
owner. Under **My calendars** on the left, point at the calendar, click the
three dots → **Settings and sharing**. Scroll down to **Integrate calendar**
and copy **Secret address in iCal format** (it ends in `basic.ics`). Not the
**Public address**, which only works if the calendar is public; and not the
embed code.

If there's no secret address, you're not the calendar's owner, or (on a
work or school account) it has been switched off.

**2. Give it to the worker.** In the Cloudflare dashboard, on the worker's
**Settings → Variables and Secrets → Add**: name `FAMILY_ICS_URL`, type
**Secret**, and paste the address. Or from a terminal:

```bash
npx wrangler secret put FAMILY_ICS_URL      # paste the secret address
```

**3. Open the page.** On any device where the quest board's **Settings →
Paste helper** is filled in, the page already works. Anywhere else, open its
**Settings** and put in the same worker link and token (saving there sets up
the quest board's paste helper on that device too).

### Using it

The page fetches the calendar once when it opens, then moves between months
without asking again. It refreshes every ten minutes while it's on screen and
when you come back to it. Google's copy can trail the calendar by a few
minutes, so something just added may take a moment to show.

`?month=2026-12` on the address opens that month. The arrow keys move a month
either way, and `T` comes back to today.

If something's wrong, the line at the top right says what: the worker
couldn't be reached, didn't accept the token, or doesn't have
`FAMILY_ICS_URL` yet; or Google turned the address away, which usually means
it was reset (copy the new one into `FAMILY_ICS_URL`).

### Who can see the family calendar

Anyone with the secret address can read the whole calendar, titles, places,
notes and all, so it lives only in the worker. Anyone with `PP_TOKEN` can ask
the worker for it from the site (or a script), so treat that token like a
password too.

If either one leaks:

- **The secret address:** in Google Calendar's **Integrate calendar**, press
  **Reset** next to it, then put the new one in `FAMILY_ICS_URL`. The old one
  stops working at once.
- **`PP_TOKEN`:** put in a new one (see [Keeping it locked
  down](#keeping-it-locked-down)) and update Settings on each device.

To turn the page off, delete `FAMILY_ICS_URL` from the worker: the page then
says it isn't set up.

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

About ten minutes, once. You need the worker deployed already (above), and
nothing here needs a terminal.

**1. Make the Discord app.** Go to the
[Discord Developer Portal](https://discord.com/developers/applications) →
**New Application**. Call it something like *Quest Inbox* — that's the name
you'll see next to its replies.

**2. Give the worker four secrets.** In the Cloudflare dashboard, on the
worker's **Settings → Variables and Secrets → Add**, type **Secret** each
time (see above for why):

| Name | What goes in it |
| --- | --- |
| `DISCORD_PUBLIC_KEY` | Developer Portal → your app → **General Information → Public Key** |
| `DISCORD_USERS` | Your two Discord accounts, like `123456789012345678=danni,234567890123456789=brendon` |
| `DISCORD_BOT_TOKEN` | Developer Portal → your app → **Bot → Reset Token** |
| `PP_TOKEN` | If it isn't in already: a long password you make up |

To find a Discord user ID: Discord **Settings → Advanced → Developer Mode**
on, then right-click a name → **Copy User ID**. `DISCORD_USERS` is who's
allowed to use it and whose inbox each person's `/inbox` lands in. Anyone
else who somehow gets the command gets a polite no.

The bot token is only used to tell Discord what the commands are (step 3).
Once `/inbox` shows up you can delete it; you'd need it back only if the
commands in `src/discord.js` ever change.

From a terminal it's `npx wrangler secret put DISCORD_PUBLIC_KEY` and so on
for each; leave out `DISCORD_BOT_TOKEN` and use `npm run register` in step 3
instead if you'd rather the worker never had it.

**3. Point Discord at the worker.** Back on **General Information**, set
**Interactions Endpoint URL** to your worker's URL with `/discord` on the end:

```
https://pp-paste-helper.<your-subdomain>.workers.dev/discord
```

Save. Discord checks it straight away; if it refuses, the public key is wrong
or the deploy hasn't finished. That check is also when the worker tells
Discord about `/inbox` and **Add to quest inbox**.

**Check it:** open that same address in a browser. It lists what's in and
what isn't, in plain words, with what to do about each ✗ — and never shows
the secrets themselves. When it says **All set**, carry on.

If it ever needs telling again (it'll say so), add a `/` to the end of the
Interactions Endpoint URL, or take it off, and save — the worker treats both
the same, and saving makes Discord check again.

**4. Install it to your accounts.** On the **Installation** page, under
**Installation Contexts**, tick **User Install**. Set **Install Link** to
*Discord Provided Link*, and under **Default Install Settings → User
Install**, make sure the scope is `applications.commands`. Copy the install
link, open it, and choose **Add to My Apps**. Send the link to the other one
of you to do the same.

That's it: type `/inbox` in any chat. The commands can take a minute to show
up; restart Discord if they don't.

**If something goes wrong,** reload the status page after trying. Its
**Last use** line says what happened to the last thing from Discord: how fast
it was answered, or the error, or that it came from an account not in
`DISCORD_USERS`. Errors are also shown in Discord itself, to whoever sent
it. If `/inbox` says *The application did not respond* and the **Last use**
line doesn't change, Discord isn't reaching the worker at all: check the
Interactions Endpoint URL.

Discord gives up on an answer after three seconds. Filing normally takes a
few dozen milliseconds, but if the inbox is ever slow, the reply shows as
*thinking…* first and fills in once it's done.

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
  them, edit the secret (or `wrangler secret put DISCORD_USERS` again).
- The bot token is only ever sent to Discord, to set the commands, and only
  after Discord's own signed check. The app has no bot in any server. Delete
  `DISCORD_BOT_TOKEN` once `/inbox` works if you'd rather it weren't there.
- The status page at `/discord` says which settings are in, never what they
  are.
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

Four files, all against stand-ins: no real calls, no key needed, nothing
spent.

- `test.mjs`: 26 assertions on the paste helper against a fake Anthropic
  API. They cover the happy path, what does and doesn't get sent to Claude,
  every refusal (bad token, foreign origin, empty and oversized pastes, no API key), and
  the model misbehaving (wrong shape, refusal, rate limit, rejected key).
- `test-inbox.mjs`: 110 assertions on the Discord inbox, with requests signed
  by a real Ed25519 key made on the spot and the real inbox class over
  stand-in storage. They cover forged and tampered requests, strangers, each
  way in (`/inbox`, `for:`, the paste box, the message command), what's
  stored and echoed back, the board's list, remove and undo, telling a
  stand-in Discord about the commands (and each way that can go wrong), the
  status page and its Last use line, answering when something crashes, and a
  slow inbox answering *thinking…* in time and the real reply after.
- `test-calendar.mjs`: 57 assertions on the calendar feeds against a fake
  Firestore that, like the real rules, turns away reads without a signed-in
  token, and a fake Firebase sign-in. They cover who gets in (no token set,
  wrong token, the paste token, unknown feeds), what makes it onto each
  calendar and what doesn't, escaping and line folding, the meal plan's
  leftover lunches, Firestore being down or a log missing, and the
  calendar's account: signing in once and reusing it, each way sign-in or
  the rules can go wrong, and a token cut off early or about to run out.

- `test-family.mjs`: 41 assertions on `/family` against a stand-in Google
  Calendar. They cover who gets in (no token, the wrong one, another site),
  the browser's preflight, setup that isn't finished (no address, not a web
  address, `webcal://`), each way Google can say no, and the calendar being
  passed on untouched and never cached.

The page's side, which reads the calendar, has its own tests: 75 checks in
`node tools/test-family-calendar.mjs`, against a calendar written the way
Google exports one. They cover time zones (including the clock changes),
all-day and multi-day events, repeating events with skipped, moved and
cancelled dates, birthdays from decades back, 29 February, and a calendar
with years of history staying quick.

`npx wrangler dev` runs the whole thing locally if you want to poke at it by
hand (put the secrets in `worker/.dev.vars`, which git ignores).
