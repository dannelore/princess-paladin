/* ==========================================================================
   Princess & Paladin — Skylight sender (Google Apps Script)
   /tools/skylight-sender.gs

   This doesn't run on the website. It lives in the p&p Gmail account, and
   the Skylight Events page (/castle/skylight.html) sends it the events.
   It emails them to the Skylight, with the profile names as the subject —
   that's how the Skylight knows whose they are. The Skylight's
   confirmation emails come back to the p&p Gmail.

   The Meal Planner (/castle/meal-planner.html) uses it too, to send a
   week's lunches and dinners as a menu (kind: 'menu'). A menu isn't
   anyone's in particular, so it goes with an empty subject.

   SETTING IT UP (once)
   1. Signed in to the p&p Gmail, go to script.google.com → New project.
   2. Delete what's in Code.gs and paste in this whole file.
   3. Put the Skylight's email address in SKYLIGHT_ADDRESS below, and save.
   4. Deploy → New deployment → the gear → Web app.
        Execute as:      Me
        Who has access:  Anyone
      Press Deploy, and allow what it asks for (it only needs to send email).
   5. Copy the Web app URL. On the Skylight Events page, open Settings and
      paste it into Sender link. Do that once on each device.

   The URL is the key: anyone who has it could send events to the Skylight,
   so don't post it anywhere.

   CHANGING IT LATER
   Edit, save, then Deploy → Manage deployments → the pencil → Version:
   New version → Deploy. Without a new version the old code keeps running.
   The URL stays the same.
   ========================================================================== */

var SKYLIGHT_ADDRESS = 'yourdevice@ourskylight.com';

/* The Skylight profiles the page is allowed to name. Must match the
   profile names on the Skylight, and WHO in /castle/skylight.html. */
var PROFILES = ['Danni', 'Brendon', 'Lilli', 'Lucas'];

var MAX_BYTES = 15 * 1024 * 1024;
var MAX_FILES = 5;

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);
    var isMenu = req.kind === 'menu';

    var names = (req.profiles || []).filter(function (n) { return PROFILES.indexOf(n) >= 0; });
    if (!isMenu && !names.length) return reply({ ok: false, error: 'Pick whose events they are.' });

    var text = String(req.text || '').trim().slice(0, 20000);

    var files = (req.files || []).slice(0, MAX_FILES);
    var total = 0;
    var attachments = files.map(function (f) {
      var bytes = Utilities.base64Decode(String(f.data || ''));
      total += bytes.length;
      return Utilities.newBlob(bytes, String(f.type || 'application/octet-stream'), String(f.name || 'events').slice(0, 120));
    });
    if (total > MAX_BYTES) return reply({ ok: false, error: 'The files are too big. Keep them under 10 MB together.' });

    if (!text && !attachments.length) {
      return reply({ ok: false, error: isMenu ? 'There are no meals to send.' : 'Type some events or attach a file.' });
    }

    MailApp.sendEmail({
      to: SKYLIGHT_ADDRESS,
      subject: isMenu ? '' : names.join(', '),
      body: text || 'The events are in the attached file.',
      attachments: attachments,
      name: 'Princess & Paladin'
    });
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String((err && err.message) || err) });
  }
}

/* Opening the URL in a browser shows this, so you can tell it's live. */
function doGet() {
  return reply({ ok: true, note: 'The Skylight sender is running.' });
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
