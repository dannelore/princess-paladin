# Vendored libraries

Copies of outside libraries the site loads, kept here so a page never
depends on someone else's server.

| File | What | Version | Licence |
| ---- | ---- | ------- | ------- |
| `ical.min.js` | [ical.js](https://github.com/kewisch/ical.js), which reads calendar (.ics) files. Used by `/assets/pp-family-calendar.js` for the Family Calendar page. | 2.2.1, `dist/ical.min.js` from npm, unchanged | [MPL-2.0](https://mozilla.org/MPL/2.0/) (its header is at the top of the file) |

To update one, replace the file with the new release's and bump the
version here. For ical.js, run `node tools/test-family-calendar.mjs`
afterwards to check the calendar still reads the same.
