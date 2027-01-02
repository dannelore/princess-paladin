/* ==========================================================================
   Princess & Paladin — One-Shot Studio
   /dannelore/creation-castle/one-shot-studio/app.js

   Draws the studio and keeps the drafts. What the sections are, how long
   they should be and what the rules say all live in engine.js. The suggested
   outline and the combat builds come from suggest.js.

   Drafts are saved in this browser first (localStorage, danniOneShotStudio.v1)
   and studio-sync.js copies them to Firestore.

   A DRAFT (v: 2)
     title, subtitle, premise, minLevel, maxLevel, party, questType, tone,
     setting, gimmick, hooks (must include), avoid, notes, specs{}, runtime
     scenes{ sectionId: { name, readAloud, body, mins, on, … } }
     encounters[]   [0] is Combat One, [1] is the climax, the rest are extra
     npcs[] clues[] contingencies[] statblocks[] extras[]   rewards{} checks{}
     theme, seed    the kind of plot chosen for suggestions, and which ideas
     filled{}       a mark for each field a suggestion filled in. Text that still
                    matches its mark hasn't been edited, so it can be swapped;
                    anything Danni has changed is never touched. List items
                    carry their own mark (auto) and their fight (from).

   Drafts from the first studio (no v) are converted by upgrade() when they
   are read. Nothing written in them is dropped.
   ========================================================================== */

(() => {
  'use strict';
  const E = window.OneShotEngine, S = window.OneShotSuggest;
  const STORE = 'danniOneShotStudio.v1';
  const RULES_PDF = new URL('rules/SRD-OGL_V5.1.pdf', document.baseURI).href;

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const fmt = n => Number(n || 0).toLocaleString('en-US');
  const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
  const has = s => !!String(s || '').trim();
  const duration = n => {
    n = Math.round(Number(n) || 0);
    const h = Math.floor(n / 60), m = n % 60;
    return [h ? `${h} hr${h > 1 ? 's' : ''}` : '', m ? `${m} min` : ''].filter(Boolean).join(' ') || '0 min';
  };
  const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'];
  const section = id => E.SECTIONS.find(s => s.id === id);
  const quest = a => E.QUESTS.find(q => q.id === a.questType);

  let state = { adventures: [], current: null, compare: [] };
  try { state = { ...state, ...JSON.parse(localStorage.getItem(STORE) || '{}') }; } catch {}
  if (!Array.isArray(state.adventures)) state.adventures = [];
  if (!Array.isArray(state.compare)) state.compare = [];
  let step = 'setup';          /* the part of the draft that is open */
  let ideasOpen = true;        /* whether the suggestions above a section are unfolded */

  /* ---------------- drafts ---------------- */

  const newEncounter = (name = '', difficulty = 'moderate') => ({ id: uid(), name, difficulty, xp: 0 });

  function blankDraft() {
    return {
      v: 2, id: uid(), title: 'Untitled One-Shot', subtitle: '', premise: '', minLevel: 3, maxLevel: 3, party: 4,
      questType: '', tone: '', setting: '', gimmick: '', hooks: '', avoid: '', notes: '', specs: {}, runtime: 210,
      created: Date.now(), updated: Date.now(), scenes: {},
      encounters: [newEncounter('', 'moderate'), newEncounter('', 'high')],
      npcs: [], clues: [], contingencies: [], statblocks: [], scaling: [], scalingNotes: '', extras: [], rewards: {}, checks: {},
      theme: '', seed: 0, filled: {}
    };
  }

  /* Fill in anything missing, and convert drafts from the first studio.
     Leaves `updated` alone so opening a draft never looks like an edit. */
  function upgrade(a) {
    if (!a) return a;
    const blank = blankDraft();
    for (const k of Object.keys(blank)) if (a[k] === undefined && k !== 'v') a[k] = blank[k];
    while (a.encounters.length < 2) a.encounters.push(newEncounter('', a.encounters.length ? 'high' : 'moderate'));
    if (a.v === 2) return a;

    const old = ['using','history','call','invest','combat1','escalation','climax','reveal','conclusion'];
    (a.sections || []).forEach((s, i) => {
      if (!has(s.body)) return;
      if (old[i]) a.scenes[old[i]] = { ...a.scenes[old[i]], body: s.body, ...(old[i] === 'reveal' ? { on: true } : {}) };
      else a.extras.push({ id: uid(), name: 'Appendix notes', text: s.body });
    });
    a.encounters.forEach(e => { if (/^(III\. First Combat|V\. Climactic Combat|Optional Combat)$/.test(e.name || '')) e.name = ''; });
    a.npcs = a.npcs.map(n => ({ id: n.id || uid(), name: n.name || '', role: n.role || '', info: n.notes || '' }));
    a.clues = a.clues.map(c => ({ id: c.id || uid(), name: c.name || '', where: c.role || '', alt: c.notes || '' }));
    (a.locations || []).forEach(l => a.extras.push({
      id: l.id || uid(), name: l.name || 'Location', text: [l.role, l.notes].filter(has).join('\n\n') }));
    delete a.sections; delete a.locations; delete a.template; delete a.balanceLevel;
    a.v = 2;
    return a;
  }

  const current = () => upgrade(state.adventures.find(a => a.id === state.current));

  function persist() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (err) { toast('This browser is out of space to save drafts'); }
    counts();
    if (window.StudioSync) StudioSync.changed(state.adventures);
  }
  function touch(a) { a.updated = Date.now(); persist(); }
  function counts() { $('#library-count').textContent = state.adventures.length || ''; }

  /* "encounters.0.trigger" and friends. */
  function getPath(a, path) { return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), a); }
  function setPath(a, path, value) {
    const keys = path.split('.'), last = keys.pop();
    let o = a;
    for (const k of keys) { if (o[k] == null) o[k] = {}; o = o[k]; }
    o[last] = value;
  }

  /* ---------------- spellcasting ---------------- */

  const SPELL_LEVELS = ['1st','2nd','3rd','4th','5th','6th','7th','8th','9th'];
  const hasSpells = s => !!s && Object.values(s).some(has);
  const ordinal = n => SPELL_LEVELS[n - 1] || `${n}th`;

  function spellMarkdown(b) {
    const s = b.spells;
    if (!hasSpells(s)) return '';
    const name = has(b.name) ? b.name.trim() : 'This creature';
    const level = parseInt(s.level, 10), attack = String(s.attack || '').trim().replace(/^(?=\d)/, '+');
    const numbers = [has(s.dc) ? `spell save DC ${String(s.dc).replace(/^\s*DC\s*/i, '').trim()}` : '', attack ? `${attack} to hit with spell attacks` : ''].filter(Boolean).join(', ');
    const caster = level ? `${name} is ${[8, 11, 18].includes(level) ? 'an' : 'a'} ${level === 21 ? '21st' : ordinal(level)}-level spellcaster.` : `${name} can cast spells.`;
    const ability = s.ability ? ` The spellcasting ability is ${s.ability}${numbers ? ` (${numbers})` : ''}.` : numbers ? ` (${numbers[0].toUpperCase() + numbers.slice(1)}.)` : '';
    const italic = t => `*${t.trim().replace(/\*/g, '')}*`;
    return join([`***Spellcasting.*** ${caster}${ability}`,
      has(s.cantrips) ? `**Cantrips (at will):** ${italic(s.cantrips)}` : '',
      ...SPELL_LEVELS.map((l, i) => {
        const spells = s[`level${i + 1}`], slots = String(s[`slots${i + 1}`] || '').trim();
        if (!has(spells) && !slots) return '';
        return `**${l} level${slots ? ` (${slots} slot${slots === '1' ? '' : 's'})` : ''}:** ${has(spells) ? italic(spells) : '—'}`;
      }),
      ...lines(s.innate).map(l => { const m = l.match(/^([^:]+):\s*(.+)$/); return m ? `**${m[1]}:** ${italic(m[2])}` : italic(l); })]);
  }
  /* Spellcasting is a trait, so it goes above the Actions heading if there is one. */
  function statText(b) {
    const text = String(b.text || '').trim(), spells = spellMarkdown(b);
    const at = text.search(/^(?:#{1,6}\s*|\*\*)Actions\b/mi);
    return spells && at >= 0 ? join([text.slice(0, at).trim(), spells, text.slice(at)]) : join([text, spells]);
  }

  /* ---------------- encounter scaling ---------------- */

  /* The parties the table covers: one size either side of the draft's own, or
     3 to 5 when that includes it. A wide level range shows only its two ends. */
  const scaleSizes = a => { const p = Number(a.party) || 4; return p >= 3 && p <= 5 ? [3, 4, 5] : [p - 1, p, p + 1].filter(n => n > 0); };
  function scaleLevels(a) {
    const lo = Number(a.minLevel), hi = Number(a.maxLevel);
    return hi - lo > 3 ? [lo, hi] : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  }
  const scaleParties = a => scaleSizes(a).flatMap(size => scaleLevels(a).map(level => ({ size, level, key: `p${size}l${level}` })));
  const scaleRows = a => a.scaling.filter(r => has(r.name) || Object.values(r.cells || {}).some(has));
  const scaleDone = a => scaleRows(a).length > 0 && scaleRows(a).every(r => has(r.name) && scaleParties(a).every(p => has(r.cells?.[p.key])));

  function scalingMarkdown(a) {
    const rows = scaleRows(a), levels = scaleLevels(a), many = levels.length > 1, sizes = scaleSizes(a);
    if (!rows.length) return has(a.scalingNotes) ? join([`# ${section('scaling').name}`, a.scalingNotes]) : '';
    const cell = s => String(s ?? '').trim().replace(/\s*\n\s*/g, ' ').replace(/\|/g, '\\|') || '—';
    const line = cells => `| ${cells.join(' | ')} |`;
    const head = ['Party Size', ...(many ? ['Average Level'] : []), ...rows.map(r => cell(r.name))];
    return join([`# ${section('scaling').name}`,
      `${a.title} is designed for a party of ${sizes[0]} to ${sizes[sizes.length - 1]} ${levelText(a)} characters. Use the following table to adjust each combat encounter based on the party’s size${many ? ' and average character level' : ''}.`,
      [line(head), line(head.map(() => ':---:')), ...scaleParties(a).map(p => line([p.size, ...(many ? [p.level] : []), ...rows.map(r => cell(r.cells?.[p.key]))]))].join('\n'),
      a.scalingNotes,
      'These adjustments are intended as guidelines. The DM may further adjust the encounters based on party composition, available resources, and player experience.']);
  }

  /* ---------------- what the draft adds up to ---------------- */

  const scene = (a, id) => a.scenes[id] || {};
  const revealOn = a => scene(a, 'reveal').on ?? a.questType === 'mystery';
  const encounterFields = i => i === 1 ? E.CLIMAX : E.COMBAT_ONE;
  const encounterStarted = (e, i) => encounterFields(i).some(f => has(e[f.k]));
  const encounterReady = (e, i) => has(e.objective) && has(e.trigger) && has(e.monsters);

  /* The playable scenes in running order, numbered. */
  function playable(a) {
    const list = [{ id: 'call' }, { id: 'invest' }, { id: 'combat1', enc: 0 }, { id: 'escalation' }];
    a.encounters.slice(2).forEach((e, i) => list.push({ id: `extra:${e.id}`, enc: i + 2 }));
    list.push({ id: 'climax', enc: 1 });
    if (revealOn(a)) list.push({ id: 'reveal' });
    return list.map((s, i) => {
      const base = section(s.id) || { name: 'Extra combat', combat: true, words: [300, 600], tip: 'Only when the premise calls for it. It adds to the runtime.' };
      const given = s.enc !== undefined ? a.encounters[s.enc].name : scene(a, s.id).name;
      const name = base.fixed ? base.name : (has(given) ? given.trim() : base.name);
      const mins = s.enc > 1 ? (a.encounters[s.enc].mins ?? E.MINUTES.extra) : (scene(a, s.id).mins ?? E.MINUTES[s.id]);
      return { ...s, base, name, number: ROMAN[i], title: `${ROMAN[i]}. ${name}`, mins: Number(mins) || 0 };
    });
  }

  /* Which fight each stat block is printed beside. Unless one was chosen, it's
     the first fight that names the creature. Longer names are matched first, so
     "Alpha Wolf" isn't taken for "Wolf". Returns Map(stat block -> encounter ids);
     the first id prints the block, later ones point back to it. */
  function nameRegex(name) {
    const parts = String(name || '').replace(/\([^)]*\)/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return null;
    const forms = w => {
      const x = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (/(f|fe)$/i.test(w)) return `(?:${x}s?|${x.replace(/fe?$/i, '')}ves)`;
      if (/[^aeiou]y$/i.test(w)) return `(?:${x}|${x.slice(0, -1)}ies)`;
      if (/man$/i.test(w)) return `(?:${x}|${x.slice(0, -2)}en)`;
      return `${x}(?:s|es)?`;
    };
    return new RegExp(`(?<![\\p{L}\\p{N}])${parts.map(forms).join('\\s+')}(?![\\p{L}\\p{N}])`, 'giu');
  }
  function statPlaces(a) {
    const places = new Map(a.statblocks.map(b => [b, []]));
    const byLength = a.statblocks.filter(b => has(b.name)).sort((x, y) => y.name.length - x.name.length);
    playable(a).filter(s => s.enc !== undefined).forEach(s => {
      const e = a.encounters[s.enc];
      let text = [e.monsters, e.mechanic].filter(has).join('\n');
      byLength.forEach(b => {
        const re = nameRegex(b.name), left = re ? text.replace(re, ' | ') : text;
        if (left !== text) places.get(b).push(e.id);
        text = left;
      });
    });
    a.statblocks.forEach(b => {
      if (b.beside === 'none') places.set(b, []);
      else if (a.encounters.some(e => e.id === b.beside)) places.set(b, [b.beside, ...places.get(b).filter(id => id !== b.beside)]);
    });
    return places;
  }
  /* The stat blocks one fight prints, and the ones it only points to. */
  function statsFor(a, i) {
    const id = a.encounters[i].id, out = { here: [], elsewhere: [] };
    statPlaces(a).forEach((ids, b) => {
      if (!has(statText(b)) || !ids.includes(id)) return;
      if (ids[0] === id) out.here.push(b);
      else out.elsewhere.push({ b, scene: playable(a).find(s => s.enc !== undefined && a.encounters[s.enc].id === ids[0]) });
    });
    return out;
  }

  function runtime(a) {
    return playable(a).reduce((n, s) => n + s.mins, 0)
      + (Number(scene(a, 'conclusion').mins ?? E.MINUTES.conclusion) || 0) + E.BUFFER;
  }

  function target(a, id) {
    const s = section(id);
    if (!s) return [300, 600];
    if (id === 'invest' && a.questType === 'mystery') return [600, 1000];
    if (id === 'history' && a.questType === 'mystery') return [250, 600];
    return s.words;
  }

  /* Words in one section, counting what the finished module would print. */
  function sectionWords(a, id) { return words(sectionMarkdown(a, id).replace(/^#+ .*$/gm, '').replace(/[*>_]/g, ' ')); }
  function mainWords(a) {
    return ['using','history', ...playable(a).map(s => s.id), 'conclusion','rewards','quickref'].reduce((n, id) => n + sectionWords(a, id), 0);
  }

  /* Every DC mentioned in a scene, for the quick reference. */
  function findDCs(a) {
    const out = [];
    playable(a).forEach(s => {
      const text = sceneText(a, s).replace(/\*/g, '');
      const seen = new Set();
      for (const m of text.matchAll(/\bDC\s?(\d+)((?:\s+[A-Z][a-z]+){0,3}(?:\s*\([A-Z][A-Za-z ’']+\))?)/g)) {
        const label = `DC ${m[1]}${m[2].replace(/\s+/g, ' ')}`.trim();
        if (!seen.has(label)) { seen.add(label); out.push({ label, where: s.title }); }
      }
    });
    a.statblocks.forEach(b => { if (has(b.spells?.dc)) out.push({ label: `DC ${String(b.spells.dc).replace(/^\s*DC\s*/i, '').trim()} spell save`, where: b.name || 'Unnamed creature' }); });
    return out;
  }
  function sceneText(a, s) {
    const parts = Object.values(scene(a, s.id)).filter(v => typeof v === 'string');
    if (s.enc !== undefined) parts.push(...encounterFields(s.enc).map(f => a.encounters[s.enc][f.k] || ''));
    return parts.join('\n');
  }

  function budget(level, party, diff) {
    return (E.BUDGETS[Number(level)] || E.BUDGETS[1])[{ low: 0, moderate: 1, high: 2 }[diff] ?? 1] * Number(party || 4);
  }

  /* The document's final quality control. `test` means the studio can tell;
     everything else is Danni's to tick. */
  const CHECKS = [
    { id: 'quest', text: 'Quest type chosen', test: a => !!quest(a), go: 'setup' },
    { id: 'history', text: 'History included', test: a => has(scene(a, 'history').body), go: 'history' },
    { id: 'call', text: 'Call to Adventure included', test: a => has(scene(a, 'call').body), go: 'call' },
    { id: 'knows', text: 'Quest giver information included', test: a => has(scene(a, 'call').giver) && has(scene(a, 'call').free), go: 'call' },
    { id: 'combats', text: 'At least two actual combats, each with an objective, trigger and enemies', test: a => a.encounters.filter(encounterReady).length >= 2, go: 'combat1' },
    { id: 'notmany', text: 'No more than three combats without a strong reason', test: a => a.encounters.length <= 3, go: 'climax' },
    { id: 'forward', text: 'Combat One advances the adventure', test: a => has(a.encounters[0].forward), go: 'combat1' },
    { id: 'escalation', text: 'Escalation between the combats', test: a => has(scene(a, 'escalation').body), go: 'escalation' },
    { id: 'mechanic', text: 'Finale has a distinctive mechanic', test: a => has(a.encounters[1].mechanic), go: 'climax' },
    { id: 'clues', text: 'Every essential clue has a second way to find it', test: a => a.clues.length > 0 && a.clues.every(c => has(c.where) && has(c.alt)), go: 'quickref' },
    { id: 'detours', text: 'Player-choice contingencies included', test: a => a.contingencies.some(c => has(c.name) && has(c.text)), go: 'quickref' },
    { id: 'npcs', text: 'Major NPCs written up', test: a => a.npcs.some(n => has(n.name) && has(n.motivation)), go: 'npcs' },
    { id: 'scaling', text: 'Encounter Scaling table filled in for every party', test: scaleDone, go: 'scaling' },
    { id: 'max', text: 'Runtime is six hours or less', test: a => runtime(a) <= 360, go: 'setup' },
    { id: 'why', text: 'Anything over four hours is explained', test: a => runtime(a) <= 240 || has(a.runtimeWhy), go: 'check' },
    { id: 'original', text: 'NPCs and locations are original' },
    { id: 'investigation', text: 'Real investigation' },
    { id: 'exploration', text: 'Real exploration' },
    { id: 'social', text: 'Meaningful NPC interaction' },
    { id: 'finale', text: 'The finale matters more than the earlier fights' },
    { id: 'reveal', text: 'There’s a reveal or twist, or playing it straight is better' },
    { id: 'scaled', text: 'Level and party size show in the mechanics' },
    { id: 'loot', text: 'Rewards suit the level' },
    { id: 'stats', text: 'Every custom or modified creature has a stat block' },
    { id: 'runnable', text: 'A DM could run it without inventing anything critical' }
  ];
  const passed = (a, c) => c.test ? c.test(a) : !!a.checks[c.id];

  /* ---------------- suggestions ---------------- */

  function usingText(a) {
    return `This adventure is written for a party of ${a.party} ${levelText(a)} characters and takes about ${duration(runtime(a))} to run. It works as a one-shot or as a side quest in an existing campaign. Read the whole adventure before running it.\n\nThe main text is divided into numbered scenes, each covering a location, encounter or important plot point. Text meant to be read aloud is set apart from the rest. The DM Quick Reference after the rewards gathers the flow, clues, DCs and contingencies in one place.\n\nStat blocks are printed beside their encounters and gathered in Appendix A. More about the important NPCs is in Appendix B, and guidelines for scaling the fights are in Appendix C.`;
  }
  const planFor = a => S.plan(a, { parties: scaleParties(a), using: usingText(a), reveal: revealOn(a), chosen: Object.fromEntries(a.encounters.map(e => [e.id, e.build])) });

  /* A short mark for a piece of text, to tell later whether it was edited. */
  const mark = s => { let h = 5381; for (const ch of String(s)) h = (h * 33 ^ ch.codePointAt(0)) >>> 0; return h.toString(36); };
  const itemMark = x => mark(JSON.stringify(Object.keys(x).filter(k => !['id','auto','from'].includes(k) && (typeof x[k] === 'object' ? Object.values(x[k] || {}).some(has) : has(x[k]))).sort().map(k => [k, x[k]])));
  const untouched = x => !!x.auto && x.auto === itemMark(x);
  const markKey = path => path.replace(/\./g, '_');
  const ours = (a, path) => has(getPath(a, path)) && a.filled[markKey(path)] === mark(getPath(a, path));
  const oneLine = path => /\.(name|giver)$/.test(path);
  const perLine = path => /\.(free|asked|check|beliefs)$/.test(path);

  function put(a, path, text) { setPath(a, path, text); a.filled[markKey(path)] = mark(text); }
  function putItem(a, list, obj, from) {
    const x = { id: uid(), ...obj, ...(from ? { from } : {}) };
    x.auto = itemMark(x);
    a[list].push(x);
  }
  /* Everything in one section that's blank, or still holds an earlier suggestion. */
  function fillSection(a, ideas) {
    const texts = {}, lists = {};
    (ideas || []).forEach(x => { if (x.path) (texts[x.path] = texts[x.path] || []).push(x.text); else if (x.list) (lists[x.list] = lists[x.list] || []).push(x.item); });
    let n = 0;
    Object.entries(texts).forEach(([path, parts]) => {
      const text = parts.join(perLine(path) ? '\n' : '\n\n');
      if (has(getPath(a, path)) && !ours(a, path) || getPath(a, path) === text) return;
      put(a, path, text); n++;
    });
    Object.entries(lists).forEach(([list, items]) => {
      if (a[list].some(x => !x.from && !untouched(x))) return;
      a[list] = a[list].filter(x => x.from);
      items.forEach(x => putItem(a, list, x)); n += items.length;
    });
    return n;
  }
  /* One suggestion on its own: added after whatever is already there. */
  function useIdea(a, x) {
    if (x.list) { putItem(a, x.list, x.item); return; }
    const now = String(getPath(a, x.path) || '').trim();
    if (!now || oneLine(x.path)) put(a, x.path, x.text);
    else { const mine = ours(a, x.path); setPath(a, x.path, now + (perLine(x.path) ? '\n' : '\n\n') + x.text); if (mine) a.filled[markKey(x.path)] = mark(getPath(a, x.path)); }
  }
  const ideaUsed = (a, x) => x.path ? String(getPath(a, x.path) || '').includes(x.text) : x.list ? a[x.list].some(y => Object.entries(x.item).every(([k, v]) => !has(v) || y[k] === v)) : false;

  /* Put a build into a fight: its enemies, XP, stat blocks and scaling rows,
     and the rest of the fight's fields where they're blank. */
  function useBuild(a, i, b) {
    const e = a.encounters[i];
    e.build = b.kind; e.xp = b.xp;
    put(a, `encounters.${i}.monsters`, b.enemies);
    const elsewhere = name => a.encounters.some(x => x !== e && nameRegex(name)?.test(x.monsters || ''));
    a.statblocks = a.statblocks.filter(x => x.from !== e.id || !untouched(x) || elsewhere(x.name));
    b.units.forEach(u => {
      if (!a.statblocks.some(x => sameName(x.name, u.name))) putItem(a, 'statblocks', { name: u.name, kind: u.borrowed ? 'reskinned' : 'official', text: S.stats(u) }, e.id);
    });
    a.scaling = a.scaling.filter(x => x.from !== e.id || !untouched(x));
    b.rows.forEach(r => { const name = i === 1 ? r.name : `${r.name} (${i ? 'extra' : 'first'} fight)`; if (!a.scaling.some(x => sameName(x.name, name))) putItem(a, 'scaling', { name, cells: r.cells }, e.id); });
    const s = playable(a).find(x => x.enc === i);
    fillSection(a, planFor(a).sections[s.id]);
  }
  /* Take back whatever was suggested and never edited. */
  function clearSuggestions(a) {
    Object.keys(a.filled).forEach(k => { const path = k.replace(/_/g, '.'); if (ours(a, path)) setPath(a, path, ''); });
    ['npcs','clues','contingencies','statblocks','scaling','extras'].forEach(k => { a[k] = a[k].filter(x => !untouched(x)); });
    a.encounters.forEach(e => { if (!has(e.monsters)) { e.xp = 0; delete e.build; } });
    a.filled = {};
  }

  const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n+- /g, '<br>• ').replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>');

  function buildCards(a, f, i) {
    return `<div class="os-builds">${f.list.map((b, n) => {
      const on = a.encounters[i].build === b.kind && a.encounters[i].monsters === b.enemies;
      return `<article class="os-build${on ? ' on' : ''}"><h4>${b.name}${on ? ' <small>in use</small>' : n === 0 ? ' <small>best fit</small>' : ''}</h4>
        <ul>${b.units.map(u => `<li><b>${u.n}</b> × ${esc(u.name)} <small>CR ${u.m.cr}, AC ${u.m.ac}, ${u.m.hp} HP${u.borrowed ? `, ${esc(u.m.n)} stats` : ''}</small></li>`).join('')}</ul>
        <p>${esc(b.why)}</p>${b.watch.length ? `<p class="os-watch"><b>Watch out:</b> ${esc(b.watch.join(' '))}</p>` : ''}
        <p class="os-tip">${fmt(b.xp)} of ${fmt(b.budget)} XP (${b.pct}%), ${b.diff}</p>
        ${btn(on ? 'Use it again' : 'Use this fight', `data-build="${b.kind}" data-enc="${i}"`)}</article>`;
    }).join('')}</div>`;
  }

  /* The suggestions shown above a section's own fields. */
  function ideasHTML(a) {
    const plan = planFor(a), ideas = plan.sections[step] || [], s = playable(a).find(x => x.id === step), fight = s && s.enc !== undefined ? plan.fights[s.enc] : null;
    if (!ideas.length && !fight) return '';
    const left = ideas.some(x => (x.path || x.list) && !ideaUsed(a, x));
    return `<details class="os-ideas" id="ideas" ${ideasOpen ? 'open' : ''}><summary>Suggestions for this section</summary>
      ${fight ? `<h3>Recommended fights</h3><p class="os-tip">Picked for ${esc(plan.theme.name.toLowerCase())} and a party of ${a.party} at level ${a.minLevel}. Using one adds the enemies, their stat blocks and their scaling table, and fills in any blanks below.</p>${buildCards(a, fight, s.enc)}<h3>For this fight</h3>` : ''}
      <div class="os-idea-list">${ideas.map((x, i) => `<div class="os-idea"><p><b>${esc(x.label)}</b><br>${rich(x.text)}</p>${!x.path && !x.list ? '' : ideaUsed(a, x) ? '<span class="os-used">Added</span>' : fight && /\.monsters$/.test(x.path) ? '' : btn('Use', `data-idea="${i}" aria-label="Use: ${esc(x.label)}"`)}</div>`).join('')}</div>
      ${left ? btn('Fill the blanks here', 'data-action="fill-section"', 'pp-btn-sm') : ''}</details>`;
  }

  function outlineSheet(a) {
    const plan = planFor(a), auto = [['', 'Choose for me'], ...plan.themes];
    const why = a.theme ? 'You chose the kind of enemy.' : plan.sure ? `Read as <b>${esc(plan.theme.name)}</b>, because you mentioned ${esc(listed(plan.words.slice(0, 4).map(w => `“${w}”`))) || 'it'}.` : `Nothing in your concept points to a kind of enemy, so <b>${esc(plan.theme.name)}</b> is a guess. Pick a better fit, or add more to the concept.`;
    return `<h2 class="os-h">Suggested outline</h2>
      <p>Ideas for every section, built from your adventure details. Use all of it, or open a section and take only the parts you like.</p>
      <div class="os-note"><p>${why}</p><div class="os-fields os-two">${select(a, 'theme', 'Kind of enemy', auto)}</div></div>
      <div class="os-row os-outline-actions">${btn('Fill in the blanks', 'data-action="fill-all"', 'pp-btn-sm')}${btn('Different ideas', 'data-action="reroll"')}${btn('Copy the outline', 'data-action="copy-outline"')}${Object.keys(a.filled).length || a.statblocks.some(untouched) ? '<button type="button" class="os-textlink" data-action="clear-ideas">Take out suggestions I haven’t edited</button>' : ''}</div>
      ${planned(a).map(o => {
        const s = playable(a).find(x => x.id === o.id), ideas = plan.sections[o.id] || [], fight = s && s.enc !== undefined ? plan.fights[s.enc] : null;
        if (!ideas.length) return '';
        return `<section class="os-plan"><div class="os-row"><h3>${esc(o.title)}</h3><span class="os-sp"></span><button type="button" class="os-textlink" data-step="${o.id}" aria-label="Open ${esc(o.title)}">Open</button></div>
          ${fight ? buildCards(a, fight, s.enc) : ''}
          <dl class="os-dl">${ideas.filter(x => !(fight && /\.monsters$/.test(x.path || ''))).map(x => `<dt>${esc(x.label)}</dt><dd>${rich(x.text)}</dd>`).join('')}</dl></section>`;
      }).join('')}`;
  }
  const planned = a => outline(a).filter(o => !['setup','outline','check'].includes(o.id));

  function outlineText(a) {
    const plan = planFor(a), plain = s => String(s).replace(/\n+/g, '\n  ');
    return join([`# ${a.title}: suggested outline`, a.premise, ...planned(a).map(o => {
      const s = playable(a).find(x => x.id === o.id), fight = s && s.enc !== undefined ? plan.fights[s.enc] : null;
      const rows = (plan.sections[o.id] || []).filter(x => !(fight && /\.monsters$/.test(x.path || ''))).map(x => `- **${x.label}:** ${plain(x.text)}`);
      return rows.length ? join([`## ${o.title}`, fight ? fight.list.map(b => `- **${b.name}${b === fight.use ? ' (suggested)' : ''}:** ${buildLine(b)}`).join('\n') : '', rows.join('\n')]) : '';
    })]);
  }
  const buildLine = b => `${listed(b.units.map(u => `${u.n} ${u.name} (${u.borrowed ? u.m.n + ' stats, ' : ''}CR ${u.m.cr})`))}, ${fmt(b.xp)} of ${fmt(b.budget)} XP`;

  /* ---------------- form pieces ---------------- */

  const input = (a, path, label, hint = '', cls = '') =>
    `<label class="pp-field ${cls}"><span class="pp-field-label">${label}</span><input data-p="${path}" value="${esc(getPath(a, path))}" placeholder="${esc(hint)}"></label>`;
  const area = (a, path, label, hint = '', rows = 3, cls = '') =>
    `<label class="pp-field ${cls}"><span class="pp-field-label">${label}</span><textarea data-p="${path}" rows="${rows}" placeholder="${esc(hint)}">${esc(getPath(a, path))}</textarea></label>`;
  const select = (a, path, label, options, cls = '') =>
    `<label class="pp-field ${cls}"><span class="pp-field-label">${label}</span><select data-p="${path}" data-type="${typeof options[0][0]}">${options.map(([v, t]) => `<option value="${v}" ${getPath(a, path) == v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const btn = (text, attrs, cls = 'pp-btn-quiet pp-btn-sm') => `<button type="button" class="pp-btn ${cls}" ${attrs}>${text}</button>`;

  const LEVELS = Array.from({ length: 20 }, (_, i) => [i + 1, `Level ${i + 1}`]);
  const PARTY = [1,2,3,4,5,6,7,8].map(n => [n, `${n} character${n > 1 ? 's' : ''}`]);
  const SPECS = [['monster','Monster or enemy'],['npc','NPC'],['location','Location'],['puzzle','Puzzle'],['twist','Twist or reveal'],['reward','Item or reward'],['combat','Combat preference']];

  function questPicker(a) {
    const q = quest(a);
    return `<div class="os-quest"><span class="pp-field-label" id="quest-label">Quest type</span>
      <div class="pp-chip-group" role="group" aria-labelledby="quest-label">${E.QUESTS.map(x =>
        `<button type="button" class="pp-chip" data-quest="${x.id}" aria-pressed="${a.questType === x.id}">${x.name}</button>`).join('')}</div>
      ${q ? `<p class="os-note"><b>${q.name}</b> leans on ${q.emphasize.join(', ')}. ${q.rule}</p>` : ''}</div>`;
  }

  /* The input form, used for a new adventure and for changing an old one. */
  function setupFields(a) {
    const times = [120,150,180,210,240,270,300,330,360];
    if (!times.includes(Number(a.runtime))) times.push(Number(a.runtime));
    return `<div class="os-fields">
      ${area(a, 'premise', 'Concept', 'What is this one-shot about?', 3, 'wide')}
      ${select(a, 'minLevel', 'Party level, from', LEVELS)}
      ${select(a, 'maxLevel', 'Party level, to', LEVELS)}
      ${select(a, 'party', 'Party size', PARTY)}
      <div class="wide" data-questbox>${questPicker(a)}</div>
      <p class="os-optional wide">Optional. Anything left blank is open to invention.</p>
      ${input(a, 'tone', 'Tone', 'Eerie, hopeful, darkly funny…')}
      ${input(a, 'setting', 'Setting')}
      ${input(a, 'gimmick', 'Gimmick')}
      ${area(a, 'hooks', 'Must include', '', 2)}
      ${area(a, 'avoid', 'Avoid', '', 2)}
      ${area(a, 'notes', 'Other notes', '', 2)}
      ${select(a, 'runtime', 'Desired runtime', times.map(n => [n, duration(n)]))}
      <details class="wide os-more" ${Object.values(a.specs).some(has) ? 'open' : ''}><summary>Specific monster, NPC, location, puzzle, twist or reward</summary>
        <div class="os-fields">${SPECS.map(([k, l]) => input(a, `specs.${k}`, l)).join('')}</div></details>
    </div>`;
  }

  /* Lists: NPCs, clues, contingencies, stat blocks, extras. */
  const LISTS = {
    npcs: { one: 'NPC', fields: a => p => `<div class="os-fields">${input(a, p + 'name', 'Name')}${input(a, p + 'role', 'Role')}${input(a, p + 'impression', 'First impression')}
      ${area(a, p + 'personality', 'Personality', '', 2)}${area(a, p + 'motivation', 'Motivation', '', 2)}${area(a, p + 'relationship', 'Relationship to the quest', '', 2)}
      ${area(a, p + 'secret', 'Secret, if any', '', 2)}${area(a, p + 'info', 'Essential information', 'What they know that the party needs', 2, 'span2')}</div>${statLink(a, getPath(a, p + 'id'))}` },
    clues: { one: 'clue', fields: a => p => `<div class="os-fields">${input(a, p + 'name', 'Clue')}${area(a, p + 'where', 'Where or how it’s found', '', 2)}${area(a, p + 'alt', 'Another way to find it', '', 2)}</div>` },
    contingencies: { one: 'contingency', fields: a => p => `<div class="os-fields">${input(a, p + 'name', 'If the party…', 'refuses the job')}${area(a, p + 'text', 'How to handle it', '', 2, 'span2')}</div>` },
    statblocks: { one: 'stat block', fields: a => p => `<div class="os-fields">${input(a, p + 'name', 'Creature')}${select(a, p + 'kind', 'Kind', [['original','Original'],['modified','Modified'],['reskinned','Reskinned'],['official','Official']])}
      ${select(a, p + 'beside', 'Printed beside', [['', 'The first fight that names it'], ...playable(a).filter(s => s.enc !== undefined).map(s => [a.encounters[s.enc].id, esc(s.title)]), ['none', 'Appendix A only']])}
      ${area(a, p + 'text', 'Stat block', 'AC, HP, speed, abilities, traits, actions, behavior. Markdown works.', 9, 'wide')}</div>${spellFields(a, p + 'spells.')}` },
    scaling: { one: 'change', fields: a => p => `<div class="os-fields">${input(a, p + 'name', 'What changes', 'Goblins in the ambush, or the boss’s HP', 'wide')}</div>
      <div class="os-cells">${scaleParties(a).map(x => input(a, `${p}cells.${x.key}`, `${x.size} at level ${x.level}`)).join('')}</div>` },
    extras: { one: 'entry', fields: a => p => `<div class="os-fields">${input(a, p + 'name', 'Name', 'Item, puzzle, handout, table…', 'wide')}${area(a, p + 'text', 'Details', '', 5, 'wide')}</div>` }
  };
  /* Spellcasting, folded away until a creature needs it. */
  function spellFields(a, p) {
    const s = getPath(a, p.slice(0, -1));
    return `<details class="os-more" ${hasSpells(s) ? 'open' : ''}><summary>Spellcasting</summary>
      <div class="os-fields">${select(a, p + 'ability', 'Spellcasting ability', [['', 'Not chosen'], ['Intelligence', 'Intelligence'], ['Wisdom', 'Wisdom'], ['Charisma', 'Charisma']])}
        ${input(a, p + 'dc', 'Spell save DC', '13')}${input(a, p + 'attack', 'Spell attack bonus', '+5')}
        ${input(a, p + 'level', 'Caster level, if it has one', '5')}${input(a, p + 'cantrips', 'Cantrips', 'light, sacred flame', 'span2')}</div>
      <div class="os-spells">${SPELL_LEVELS.map((name, i) => `${input(a, `${p}slots${i + 1}`, `${name} slots`)}${input(a, `${p}level${i + 1}`, `${name}-level spells`)}`).join('')}</div>
      <div class="os-fields">${area(a, p + 'innate', 'Without slots', 'One per line, like: 1/day each: fly, invisibility', 2, 'wide')}</div>
      <p class="os-tip">Spells of your own go in Appendix D with their full text. <a href="${RULES_PDF}#page=100" target="_blank" rel="noopener">SRD spellcasting rules</a></p></details>`;
  }
  const sameName = (x, y) => has(x) && String(x).trim().toLowerCase() === String(y || '').trim().toLowerCase();
  const statLink = (a, id) => {
    const n = a.npcs.find(x => x.id === id), found = a.statblocks.some(b => sameName(b.name, n.name));
    return `<button type="button" class="os-textlink" data-action="npc-stats" data-id="${id}">${found ? 'Open their stat block' : 'Add a stat block, for combat or spells'}</button> `;
  };

  function listEditor(a, kind, heading = '') {
    const L = LISTS[kind];
    return `<div class="os-list"><div class="os-row">${heading ? `<h3>${heading}</h3>` : ''}<span class="os-sp"></span>${btn(`Add ${L.one}`, `data-add="${kind}"`)}</div>
      ${a[kind].map((x, i) => `<div class="os-item">${L.fields(a)(`${kind}.${i}.`)}<button type="button" class="os-textlink danger" data-del="${kind}" data-id="${x.id}">Remove ${L.one}</button></div>`).join('')}</div>`;
  }

  /* ---------------- the editor ---------------- */

  /* Everything in the left-hand outline. */
  function outline(a) {
    return [{ id: 'setup', title: 'Adventure details' }, { id: 'outline', title: 'Suggested outline' }, { id: 'using', title: 'Using This Adventure' }, { id: 'history', title: 'History' },
      ...playable(a).map(s => ({ id: s.id, title: s.title })),
      ...['conclusion','rewards','quickref','statblocks','npcs','scaling','extras'].map(id => ({ id, title: section(id).name })),
      { id: 'check', title: 'Final check' }];
  }
  function outlineNote(a, id) {
    if (id === 'setup' || id === 'outline') return '';
    if (id === 'check') return `${CHECKS.filter(c => passed(a, c)).length}/${CHECKS.length}`;
    if (['statblocks','npcs','scaling','extras'].includes(id)) return a[id].length || '';
    const n = sectionWords(a, id);
    return n ? fmt(n) : '';
  }
  function outlineHTML(a) {
    return outline(a).map(s => `<button type="button" data-step="${s.id}" ${s.id === step ? 'aria-current="step"' : ''}><span>${esc(s.title)}</span><small>${outlineNote(a, s.id)}</small></button>`).join('')
      + (revealOn(a) ? '' : btn('Add a separate reveal', 'data-action="reveal-on"'))
      + btn('Add a combat scene', 'data-action="add-combat"');
  }

  function metaLine(a) {
    const level = a.minLevel === a.maxLevel ? `Level ${a.minLevel}` : `Levels ${a.minLevel}–${a.maxLevel}`;
    return [level, `${a.party} character${a.party > 1 ? 's' : ''}`, quest(a)?.name, `about ${duration(runtime(a))}`, `${fmt(mainWords(a))} words`].filter(Boolean).join(' · ');
  }

  function renderEditor() {
    const a = current();
    if (!a) return;
    if (!outline(a).some(s => s.id === step)) step = 'setup';
    $('#editor-mount').innerHTML = `
      <div class="pp-panel os-draft-head">
        <input class="os-title-input" data-p="title" value="${esc(a.title)}" aria-label="Adventure title">
        <p class="os-meta" id="draft-meta">${esc(metaLine(a))}</p>
        <div class="os-row">
          ${btn('Copy the brief', 'data-action="brief"', 'pp-btn-sm')}
          ${btn('Homebrewery', 'data-action="homebrewery"')}
          ${btn('Markdown', 'data-action="export-md"')}
          ${btn('Backup file', 'data-action="export-json"')}
          ${btn('Duplicate', 'data-action="duplicate"')}
        </div>
      </div>
      <div class="os-desk">
        <nav class="pp-panel os-outline" id="outline" aria-label="Adventure sections">${outlineHTML(a)}</nav>
        <div class="pp-panel os-sheet" id="sheet">${sheetHTML(a)}</div>
      </div>`;
  }
  /* Redraw the numbers around the sheet without touching what's being typed. */
  function refreshAround(a) {
    $('#outline').innerHTML = outlineHTML(a);
    $('#draft-meta').textContent = metaLine(a);
    const w = $('#sheet-words');
    if (w) w.innerHTML = wordLine(a, step);
    const b = $('#beside-line');
    if (b) b.textContent = besideLine(a, Number(b.dataset.enc));
  }
  function openStep(id) {
    step = id;
    renderEditor();
    const here = $('#outline [aria-current]');
    here.focus({ preventScroll: true });
    $('#outline').scrollLeft = here.offsetLeft - 40;
    const sheet = $('#sheet'), top = sheet.getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * .6) sheet.scrollIntoView({ block: 'start' });
  }

  function wordLine(a, id) {
    const t = target(a, id);
    if (!t) return '';
    return `${fmt(sectionWords(a, id))} words <span>aim for ${fmt(t[0])}–${fmt(t[1])}</span>`;
  }

  /* Which stat blocks will print with this fight. */
  function besideLine(a, i) {
    const { here, elsewhere } = statsFor(a, i), names = list => list.map(b => b.name.trim() || 'Unnamed creature').join(', ');
    if (!here.length && !elsewhere.length) return 'No stat blocks print here yet. Name a creature under Enemies the same way it’s named in Appendix A.';
    return [here.length ? `Stat blocks printed here: ${names(here)}.` : '', elsewhere.length ? `Already printed in an earlier or chosen fight: ${names(elsewhere.map(x => x.b))}.` : ''].filter(Boolean).join(' ');
  }

  function sheetHTML(a) {
    if (step === 'setup') return `<h2 class="os-h">Adventure details</h2><div class="os-fields">${input(a, 'subtitle', 'Subtitle', 'One line for the cover', 'wide')}</div>${setupFields(a)}`;
    if (step === 'check') return checkHTML(a);
    if (step === 'outline') return outlineSheet(a);

    const s = playable(a).find(x => x.id === step);
    const base = s ? s.base : section(step);
    const t = target(a, step);
    const head = `<h2 class="os-h">${esc(s ? s.title : base.name)}</h2><p class="os-tip">${base.tip}</p>
      ${t ? `<p class="os-words" id="sheet-words">${wordLine(a, step)}</p>` : ''}
      ${base.needs ? `<ul class="os-needs">${base.needs.map(n => `<li>${n}</li>`).join('')}</ul>` : ''}
      ${step === 'invest' || step === 'escalation' ? (q => q ? `<p class="os-note"><b>${q.name}</b> leans on ${q.emphasize.join(', ')}. ${q.rule}</p>` : '')(quest(a)) : ''}`;
    return head + ideasHTML(a) + sheetBody(a, s);
  }

  function sheetBody(a, s) {
    const p = `scenes.${step}.`;
    const readAloud = area(a, p + 'readAloud', 'Read-aloud text', 'What the characters see, hear and smell. 50–150 words, nothing they shouldn’t know yet.', 3, 'wide');
    const extraEnc = s && s.enc > 1;
    const minsPath = extraEnc ? `encounters.${s.enc}.mins` : p + 'mins';
    const minsNow = s ? s.mins : (scene(a, step).mins ?? E.MINUTES[step]);
    const mins = `<label class="pp-field"><span class="pp-field-label">Minutes at the table</span><input type="number" min="0" step="5" data-p="${minsPath}" data-type="number" value="${minsNow}"></label>`;

    if (s && s.enc !== undefined) {
      const e = a.encounters[s.enc], q = `encounters.${s.enc}.`;
      return `<div class="os-fields">${input(a, q + 'name', 'Scene name', 'Name it for what happens here', 'span2')}${mins}
        ${readAloud}${area(a, p + 'body', 'Setup', 'What leads into the fight', 4, 'wide')}</div>
        <div class="os-fields os-two">${encounterFields(s.enc).map(f => area(a, q + f.k, f.label, f.hint, 3)).join('')}</div>
        <p class="os-tip" id="beside-line" data-enc="${s.enc}">${esc(besideLine(a, s.enc))}</p>
        ${balanceHTML(a, s.enc)}
        ${extraEnc ? `<button type="button" class="os-textlink danger" data-del="encounters" data-id="${e.id}">Remove this combat</button>` : ''}`;
    }
    switch (step) {
      case 'call': return `<div class="os-fields">${readAloud}${area(a, p + 'body', 'The scene', '', 8, 'wide')}${mins}</div>
        <h3>What ${esc(scene(a, 'call').giver || 'the quest giver')} knows</h3>
        <div class="os-fields os-two">${input(a, p + 'giver', 'Quest giver', '', 'wide')}
          ${area(a, p + 'free', 'Freely given', 'One fact per line')}${area(a, p + 'asked', 'If asked the right question', 'One fact per line')}
          ${area(a, p + 'check', 'Through a check', 'One per line, with the DC')}${area(a, p + 'beliefs', 'What they have wrong', 'One per line')}</div>`;
      case 'invest': case 'escalation': case 'reveal':
        return `<div class="os-fields">${input(a, p + 'name', 'Scene name', 'Name it for what happens here', 'span2')}${mins}${readAloud}${area(a, p + 'body', 'The scene', '', 14, 'wide')}</div>
          ${step === 'reveal' ? '<button type="button" class="os-textlink" data-action="reveal-off">The reveal happens in the climax; leave this section out</button>' : ''}`;
      case 'conclusion': return `<div class="os-fields">${area(a, p + 'body', 'Conclusion', '', 12, 'wide')}${mins}</div>`;
      case 'rewards': return `<div class="os-fields os-two">${area(a, 'rewards.cash', 'Gold and treasure')}${area(a, 'rewards.items', 'Items and consumables')}
        ${area(a, 'rewards.social', 'Favors, titles and connections')}${area(a, 'rewards.xp', 'XP, if you’re using it')}</div>`;
      case 'quickref': return quickrefHTML(a);
      case 'scaling': return `${listEditor(a, step)}<div class="os-fields">${area(a, 'scalingNotes', 'Advice for the DM', 'When to allow a short rest, what to leave out for a small party', 3, 'wide')}</div>`;
      case 'statblocks': case 'npcs': case 'extras': return listEditor(a, step);
      default: return `<div class="os-fields">${area(a, p + 'body', section(step).name, '', 14, 'wide')}</div>`;
    }
  }

  function quickrefHTML(a) {
    const dcs = findDCs(a);
    return `${listEditor(a, 'clues', 'Essential clues')}${listEditor(a, 'contingencies', 'Contingencies')}
      <h3>Filled in from the rest of the draft</h3>
      <dl class="os-dl">
        <dt>Adventure flow</dt><dd>${playable(a).map(s => esc(s.title)).join('<br>')}<br>Conclusion</dd>
        <dt>Major NPCs</dt><dd>${a.npcs.filter(n => has(n.name)).map(n => esc([n.name, n.role].filter(has).join(', '))).join('<br>') || 'Add them in Appendix B.'}</dd>
        <dt>Combat</dt><dd>${playable(a).filter(s => s.enc !== undefined).map(s => `${esc(s.name)}: ${esc(a.encounters[s.enc].monsters || 'no enemies yet')}`).join('<br>')}</dd>
        <dt>Important DCs</dt><dd>${dcs.map(d => `${esc(d.label)} <small>${esc(d.where)}</small>`).join('<br>') || 'Any “DC 13 Wisdom (Insight)” written in a scene shows up here.'}</dd>
      </dl>`;
  }

  function balanceHTML(a, i) {
    return `<div class="os-balance"><h3>XP budget</h3><div class="os-fields">
      ${select(a, `encounters.${i}.difficulty`, 'Difficulty', [['low','Low'],['moderate','Moderate'],['high','High']])}
      <label class="pp-field"><span class="pp-field-label">XP of all enemies</span><input type="number" min="0" step="25" data-p="encounters.${i}.xp" data-type="number" value="${Number(a.encounters[i].xp) || 0}"></label>
      </div><div id="budget-line">${budgetLine(a, i)}</div>
      <p class="os-tip">2024 budget for the lowest party level. It’s a guide, not a safety guarantee. <a href="${RULES_PDF}#page=261" target="_blank" rel="noopener">SRD monsters</a></p></div>`;
  }
  function budgetLine(a, i) {
    const e = a.encounters[i], b = budget(a.minLevel, a.party, e.difficulty), pct = Math.round((Number(e.xp) || 0) / b * 100);
    const say = !e.xp ? `The budget is ${fmt(b)} XP.` : `${fmt(e.xp)} of ${fmt(b)} XP (${pct}%). ` +
      (pct > 100 ? 'Over budget: change the mix of enemies.' : pct < 80 ? 'On the light side.' : 'Right in range.');
    return `<div class="os-meter ${pct > 100 ? 'over' : ''}"><i style="width:${Math.min(100, pct)}%"></i></div><p>${say}</p>`;
  }

  function checkHTML(a) {
    const total = runtime(a), n = mainWords(a), diff = total - a.runtime;
    const row = c => c.test
      ? `<li class="${passed(a, c) ? 'ok' : ''}"><span aria-hidden="true">${passed(a, c) ? '✓' : '○'}</span><span>${c.text}${passed(a, c) ? '<span class="os-sr"> (done)</span>' : ` <button type="button" class="os-textlink" data-step="${c.go}">Go there</button>`}</span></li>`
      : `<li class="${passed(a, c) ? 'ok' : ''}"><label class="pp-check"><input type="checkbox" data-check="${c.id}" ${passed(a, c) ? 'checked' : ''}> ${c.text}</label></li>`;
    return `<h2 class="os-h">Final check</h2>
      <h3>Runtime</h3>
      <p>About <b>${duration(total)}</b>, against a target of ${duration(a.runtime)}. ${total > 360 ? 'That’s over the six-hour maximum: cut or combine something.' : Math.abs(diff) <= 30 ? 'That fits.' : diff > 0 ? 'Cut something or raise the target.' : 'There’s room for more.'}</p>
      <dl class="os-dl os-times">${playable(a).map(s => `<dt>${esc(s.title)}</dt><dd>${s.mins} min</dd>`).join('')}<dt>Conclusion</dt><dd>${Number(scene(a, 'conclusion').mins ?? E.MINUTES.conclusion)} min</dd><dt>Transitions and overrun</dt><dd>${E.BUFFER} min</dd></dl>
      ${total > 240 || has(a.runtimeWhy) ? area(a, 'runtimeWhy', 'What makes it longer than four hours') : ''}
      <h3>Length</h3><p><b>${fmt(n)}</b> words without the appendices. A 3–4 hour adventure usually runs 3,500–6,000.</p>
      <h3>The studio can tell</h3><ul class="os-checks">${CHECKS.filter(c => c.test).map(row).join('')}</ul>
      <h3>Yours to judge</h3><ul class="os-checks">${CHECKS.filter(c => !c.test).map(row).join('')}</ul>`;
  }

  /* ---------------- the finished module ---------------- */

  const lines = s => String(s || '').split('\n').map(x => x.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim()).filter(Boolean);
  const quote = s => String(s).trim().split('\n').map(l => `> ${l}`.trimEnd()).join('\n');
  const join = parts => parts.filter(has).join('\n\n');

  /* `f` swaps in Homebrewery's boxes; plain Markdown uses the document's own style. */
  const PLAIN = {
    readAloud: s => quote(s),
    knows: (name, items) => `### What ${name} Knows\n\n${items.map((x, i) => `${i + 1}. ${x}`).join('\n')}`,
    note: s => `**DM Note:** ${s}`,
    statblock: (b, level = '##') => join([`${level} ${b.name || 'Unnamed creature'}`, b.kind ? `*${b.kind[0].toUpperCase() + b.kind.slice(1)}*` : '', statText(b)])
  };
  /* The whole module prints stat blocks beside the fights as well. Word counts
     and the brief use PLAIN, so nothing there is counted or sent twice. */
  const MODULE = { ...PLAIN, inline: true };
  const BREW = {
    inline: true,
    note: s => `{{descriptive\n##### DM Note\n${s}\n}}`,
    readAloud: s => `{{purple,#book,text-align:center,background:#aa88aa55,padding:5px,\n{{font-family:ScalySansRemake ${s.trim()} }}\n}}`,
    knows: (name, items) => `{{descriptive\n##### What ${name} Knows\n${items.map(x => `* ${x}`).join('\n')}\n}}`,
    statblock: b => `{{monster,frame\n## ${b.name || 'Unnamed creature'}\n${statText(b)}\n}}`
  };

  /* "3 goblins" on one line and "1 hobgoblin" on the next -> "The party faces
     three goblins and one hobgoblin." A sentence already written is left alone. */
  const NUMBERS = ['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
  const sentence = s => { s = String(s || '').trim(); return !s || /(?:[.!?…][)"”’*]*|[:|}])$/.test(s) ? s : s + '.'; };
  const listed = items => items.length > 2 ? `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}` : items.join(' and ');
  function facesLine(text) {
    if (!has(text)) return '';
    if (/roll initiative|party faces/i.test(text)) return sentence(text);
    let items = lines(text).map(x => x.replace(/[,;]$/, ''));
    /* "12 cultists, 1 priestess" on one line is a list too */
    if (items.length === 1 && /^\d/.test(items[0]) && items[0].split(/,\s+/).every(x => /^\d/.test(x))) items = items[0].split(/,\s+/);
    const say = (items.some(x => /[.!?]$/.test(x)) ? items.map(sentence).join(' ') : listed(items))
      .replace(/(?<!\b(?:CR|DC|AC|HP|levels?|Challenge)\s)(?<![\d/.,+–-])\b(\d+)(?:\s?[x×])?(?= +(?!(?:HP|XP|AC|hit|ft|feet|gp|to|of|or)\b)[A-Za-z])/gi, (m, n) => NUMBERS[n] || m)
      .replace(/^(?:An?|The|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten)\b/, w => w.toLowerCase());
    return `**Roll initiative.** The party faces ${sentence(say)}`;
  }

  /* A fight, told the way the published one-shots tell it. */
  function fightMarkdown(a, s, f) {
    const e = a.encounters[s.enc], text = (...keys) => keys.map(k => sentence(e[k]));
    if (!encounterStarted(e, s.enc)) return '';
    const stats = f.inline ? statsFor(a, s.enc) : { here: [], elsewhere: [] };
    return join([`### Combat Encounter: ${s.name}`, ...text('objective', 'trigger', 'terrain', 'advantages', 'tactics'), facesLine(e.monsters),
      scaleRows(a).length ? f.note('Refer to Appendix C for recommended adjustments to this encounter.') : '',
      [...new Set(stats.elsewhere.map(x => x.scene.number))].map(n => {
        const names = stats.elsewhere.filter(x => x.scene.number === n).map(x => x.b.name.trim());
        return `The stat block${names.length > 1 ? 's' : ''} for ${listed(names)} can be found in Section ${n} and in Appendix A.`;
      }).join(' '),
      ...stats.here.map(b => f.statblock(b, '####')),
      ...text('mechanic', 'alternates', 'outcome', 'forward')]);
  }

  function sectionMarkdown(a, id, f = PLAIN) {
    const s = playable(a).find(x => x.id === id), d = scene(a, id);
    if (s && s.enc !== undefined) {
      return join([`# ${s.title}`, has(d.readAloud) ? f.readAloud(d.readAloud) : '', d.body, fightMarkdown(a, s, f)]);
    }
    if (id === 'call') {
      const items = [...lines(d.free), ...lines(d.asked).map(x => `If asked: ${x}`), ...lines(d.check), ...lines(d.beliefs).map(x => `Believes, wrongly: ${x}`)];
      return join([`# ${s.title}`, has(d.readAloud) ? f.readAloud(d.readAloud) : '', d.body, items.length ? f.knows(d.giver || 'the Quest Giver', items) : '']);
    }
    if (s) return join([`# ${s.title}`, has(d.readAloud) ? f.readAloud(d.readAloud) : '', d.body]);
    if (id === 'rewards') {
      const r = a.rewards;
      return join(['## Experience & Rewards', ...[['Treasure', r.cash], ['Items', r.items], ['Favors and connections', r.social], ['XP', r.xp]].filter(x => has(x[1])).map(([l, t]) => `**${l}:** ${t.trim()}`)]);
    }
    if (id === 'quickref') return quickrefMarkdown(a);
    if (id === 'statblocks') return a.statblocks.length ? join(['# Appendix A: Stat Blocks', ...a.statblocks.map(b => f.statblock(b))]) : '';
    if (id === 'npcs') return a.npcs.length ? join(['# Appendix B: Important NPCs', ...a.npcs.map(n => join([`### ${n.name || 'Unnamed NPC'}`,
      ...[['Role', n.role], ['First impression', n.impression], ['Personality', n.personality], ['Motivation', n.motivation], ['Relationship to the quest', n.relationship], ['Secret', n.secret], ['Essential information', n.info]]
        .filter(x => has(x[1])).map(([l, t]) => `**${l}:** ${t.trim()}`)]))]) : '';
    if (id === 'scaling') return scalingMarkdown(a);
    if (id === 'extras') return a.extras.length ? join([`# ${section('extras').name}`, ...a.extras.map(x => join([`### ${x.name || 'Untitled'}`, x.text]))]) : '';
    if (id === 'using' || id === 'history') return join([`## ${section(id).name}`, d.body]);
    return join([`# ${section(id).name}`, d.body]);
  }

  function quickrefMarkdown(a) {
    const block = (title, rows) => rows.length ? `### ${title}\n\n${rows.map(r => `- ${r}`).join('\n')}` : '';
    const one = s => String(s || '').trim().replace(/\s*\n+\s*/g, '; ');
    return join(['# DM Quick Reference',
      block('Adventure Flow', [...playable(a).map(s => s.title), 'Conclusion']),
      block('Major NPCs', a.npcs.filter(n => has(n.name)).map(n => `**${n.name}:** ${[n.role, n.motivation, n.info].filter(has).map(x => sentence(one(x))).join(' ')}`)),
      block('Essential Clues', a.clues.filter(c => has(c.name)).map(c => `**${c.name}:** ${one(c.where)}${has(c.alt) ? ` *Or:* ${one(c.alt)}` : ''}`)),
      block('Combat', playable(a).filter(s => s.enc !== undefined && encounterStarted(a.encounters[s.enc], s.enc)).map(s => {
        const e = a.encounters[s.enc];
        return `**${s.name}:** ${[['Enemies', e.monsters], ['Objective', e.objective], ['Mechanic', e.mechanic], ['Tactics', e.tactics]].filter(x => has(x[1])).map(([l, t]) => `${l}: ${one(t)}`).join(' / ')}`;
      })),
      block('Important DCs', findDCs(a).map(d => `**${d.label}** (${d.where})`)),
      block('Contingencies', a.contingencies.filter(c => has(c.name)).map(c => `**If the party ${c.name.trim().replace(/[:.]$/, '')}:** ${one(c.text)}`))]);
  }

  const levelText = a => a.minLevel === a.maxLevel ? `level ${a.minLevel}` : `level ${a.minLevel}–${a.maxLevel}`;
  const order = a => ['using','history', ...playable(a).map(s => s.id), 'conclusion','rewards','quickref','statblocks','npcs','scaling','extras'];
  /* With a scaling table, the adventure suits every party the table covers. */
  const partyText = a => { const s = scaleSizes(a); return scaleRows(a).length ? `${s[0]}–${s[s.length - 1]}` : a.party; };

  function moduleMarkdown(a) {
    return join([`# ${a.title}`, has(a.subtitle) ? `*${a.subtitle.trim()}*` : '',
      [`**Recommended Party:** ${partyText(a)} ${levelText(a)} characters`, `**Quest Type:** ${quest(a)?.name || '—'}`,
       `**Estimated Runtime:** ${duration(runtime(a))}${has(a.runtimeWhy) ? ` (${a.runtimeWhy.trim()})` : ''}`, `**Tone:** ${a.tone || '—'}`].join('  \n'),
      ...order(a).map(id => sectionMarkdown(a, id, MODULE))]) + '\n';
  }

  /* Laid out like The Quackening: cover, then ## headings in two columns. */
  function brewMarkdown(a) {
    const part = id => sectionMarkdown(a, id, BREW).replace(/^# /gm, '## ');
    const cover = `{{frontCover}}\n\n{{logo ![](/assets/naturalCritLogoWhite.svg)}}\n\n# ${a.title.toUpperCase()}\n___\n\n{{banner HOMEBREW}}\n\n{{footnote\n${a.subtitle || a.premise}\n:\n*Perfect for a party of ${partyText(a)} ${levelText(a)} characters.*\n}}`;
    const page = '\n\n{{pageNumber,auto}}\n\n\\page\n\n';
    const main = ['using','history', ...playable(a).map(s => s.id), 'conclusion','rewards'].map(part);
    return [cover + '\n\n\\page\n\n' + join([`# ${a.title}`, ...main]), ...['quickref','statblocks','npcs','scaling','extras'].map(part).filter(has)].join(page) + '\n\n{{pageNumber,auto}}\n';
  }

  /* The document's input form, filled in, then its rules, then the draft so far. */
  function briefText(a) {
    const row = (l, v) => `${l}: ${String(v || '').trim()}`;
    const started = order(a).filter(id => id === 'quickref' ? a.clues.length || a.contingencies.length : sectionWords(a, id) > 0);
    return join(['Create a new one-shot using the Danni One-Shot Engine.',
      [row('CONCEPT', a.premise), row('PARTY LEVEL', levelText(a).replace('level ', '')), row('PARTY SIZE', a.party), row('QUEST TYPE', quest(a)?.name || 'your choice of Mystery / Fetch / Rescue / Escort / Hunt / Defense / Heist')].join('\n'),
      ['OPTIONAL:', row('TONE', a.tone), row('SETTING', a.setting), row('GIMMICK', a.gimmick), row('MUST INCLUDE', a.hooks), row('AVOID', a.avoid), row('DESIRED RUNTIME', duration(a.runtime)),
       ...SPECS.filter(([k]) => has(a.specs[k])).map(([k, l]) => row(l.toUpperCase(), a.specs[k])), row('OTHER NOTES', a.notes)].join('\n'),
      'Anything left blank is yours to decide.',
      quest(a) ? `For a ${quest(a).name} adventure, emphasize ${quest(a).emphasize.join(', ')}. ${quest(a).rule}` : '',
      'HOUSE FORMAT (how my finished one-shots are laid out; follow this even where the Engine document says otherwise):\n\n' + E.HOUSE_RULES.map(r => `- ${r}`).join('\n'),
      'RULES (skip if you already have the Danni One-Shot Engine document):\n\n' + E.BRIEF_RULES.map((r, i) => `${i + 1}. ${r}`).join('\n'),
      a.encounters.some(e => !has(e.monsters)) ? 'COMBAT IDEAS (SRD monsters that fit the budget; use them or do better):\n\n' + planFor(a).fights.map((f, i) => has(a.encounters[i].monsters) ? '' : `- ${playable(a).find(s => s.enc === i).title}: ${f.list.slice(0, 2).map(buildLine).join('; or ')}`).filter(Boolean).join('\n') : '',
      started.length ? 'WRITTEN SO FAR (keep this, build around it, and fill in what is missing):\n\n' + join(started.map(id => sectionMarkdown(a, id))) : '']);
  }

  /* ---------------- copy + download ---------------- */

  function copyModal(title, intro, text, extra = '') {
    modal(`<h2 class="os-h" id="modal-title">${title}</h2><p>${intro}</p><textarea class="pp-input" id="copy-text" readonly rows="12" aria-label="${title}"></textarea>
      <div class="os-row">${btn('Copy', 'id="copy-go"', 'pp-btn-sm')}${extra}</div>`);
    const field = $('#copy-text');
    field.value = text;
    $('#copy-go').onclick = async () => {
      try { await navigator.clipboard.writeText(text); toast('Copied'); }
      catch { field.focus(); field.select(); toast('Selected. Use your copy shortcut.'); }
    };
  }
  const slug = s => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'one-shot';
  function download(name, text, mime) {
    const url = URL.createObjectURL(new Blob([text], { type: mime })), link = document.createElement('a');
    link.href = url; link.download = name;
    document.body.append(link); link.click(); link.remove();
    URL.revokeObjectURL(url);
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }
  let modalFrom = null;
  function modal(html) { modalFrom = document.activeElement; $('#modal-content').innerHTML = html; $('#modal').classList.add('open'); $('#modal-close').focus(); }
  function closeModal() { $('#modal').classList.remove('open'); if (modalFrom && modalFrom.isConnected) modalFrom.focus(); }

  /* ---------------- library + compare ---------------- */

  function renderLibrary() {
    const q = $('#library-search').value.toLowerCase().trim(), sort = $('#library-sort').value;
    const all = state.adventures.map(upgrade);
    const list = all.filter(a => !q || [a.title, a.subtitle, a.premise, a.setting, a.tone, a.hooks, quest(a)?.name].join(' ').toLowerCase().includes(q));
    list.sort(sort === 'title' ? (x, y) => x.title.localeCompare(y.title) : sort === 'runtime' ? (x, y) => runtime(x) - runtime(y) : (x, y) => y.updated - x.updated);
    counts();
    state.compare = state.compare.filter(id => all.some(a => a.id === id));
    $('#library-tools').hidden = !all.length;
    $('#library-grid').innerHTML = list.map(a => `<article class="pp-panel os-card">
      <h3>${esc(a.title)}</h3><p class="os-meta">${esc(metaLine(a))}</p><p class="os-card-text">${esc(a.premise || 'No concept yet.')}</p>
      <div class="os-row">${btn('Open', `data-open="${a.id}"`, 'pp-btn-sm')}
        <label class="pp-check"><input type="checkbox" data-compare="${a.id}" ${state.compare.includes(a.id) ? 'checked' : ''} aria-label="Compare ${esc(a.title)}"> Compare</label><span class="os-sp"></span>
        <button type="button" class="os-textlink danger" data-delete="${a.id}" aria-label="Delete ${esc(a.title)}">Delete</button></div></article>`).join('')
      || `<div class="pp-panel os-empty"><h2 class="os-h">${all.length ? 'No drafts match' : 'No adventures yet'}</h2><p>${all.length ? 'Try another search.' : 'Start with a concept and a quest type.'}</p>${all.length ? '' : btn('New adventure', 'data-view="new"', '')}</div>`;
    $('#compare-button').disabled = state.compare.length !== 2;
  }

  function renderCompare() {
    $('#compare-mount').innerHTML = state.compare.map(id => upgrade(state.adventures.find(a => a.id === id))).filter(Boolean).map(a => `<article class="pp-panel os-card">
      <h3>${esc(a.title)}</h3><p class="os-meta">${esc(metaLine(a))}</p>
      <dl class="os-dl"><dt>Concept</dt><dd>${esc(a.premise || '—')}</dd><dt>Setting</dt><dd>${esc(a.setting || '—')}</dd><dt>Tone</dt><dd>${esc(a.tone || '—')}</dd>
      <dt>Scenes</dt><dd>${playable(a).map(s => `${esc(s.title)} <small>${s.mins} min</small>`).join('<br>')}</dd>
      <dt>Combat</dt><dd>${playable(a).filter(s => s.enc !== undefined).map(s => { const e = a.encounters[s.enc]; return `${esc(s.name)} <small>${esc(e.difficulty)}, ${fmt(e.xp)} of ${fmt(budget(a.minLevel, a.party, e.difficulty))} XP</small>`; }).join('<br>')}</dd>
      <dt>Final check</dt><dd>${CHECKS.filter(c => passed(a, c)).length} of ${CHECKS.length}</dd></dl>${btn('Open', `data-open="${a.id}"`, 'pp-btn-sm')}</article>`).join('');
  }

  /* ---------------- the formula page ---------------- */

  function renderFormula() {
    const list = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
    let n = 0;
    $('#formula-mount').innerHTML = `
      <section class="pp-panel"><h2 class="os-h">Every adventure, in this order</h2><ol class="os-spine">${E.SECTIONS.map(s =>
        `<li><b>${s.scene ? (s.optional ? '' : ROMAN[n++] + '. ') : ''}${s.name}</b><small>${s.words ? `${s.words[0]}–${s.words[1]} words${s.optional ? ', when it’s separate' : ''}` : 'as long as it needs'}</small></li>`).join('')}</ol></section>
      <section class="pp-panel"><h2 class="os-h">Quest types</h2><dl class="os-dl">${E.QUESTS.map(q => `<dt>${q.name}</dt><dd>${q.emphasize.join(', ')}. <b>${q.rule}</b></dd>`).join('')}</dl></section>
      <section class="pp-panel"><h2 class="os-h">Combat</h2>${list(E.COMBAT_RULES)}<h3>Budget calculator</h3>
        <div class="os-fields"><label class="pp-field"><span class="pp-field-label">Party level</span><select id="calc-level">${LEVELS.map(([v, t]) => `<option value="${v}" ${v === 3 ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="pp-field"><span class="pp-field-label">Party size</span><select id="calc-party">${PARTY.map(([v, t]) => `<option value="${v}" ${v === 4 ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div><p id="calc-out" aria-live="polite"></p></section>
      <section class="pp-panel"><h2 class="os-h">Play</h2>${list(E.PLAY_RULES)}</section>`;
    const draw = () => { $('#calc-out').innerHTML = ['low','moderate','high'].map(d => `${d[0].toUpperCase() + d.slice(1)} <b>${fmt(budget($('#calc-level').value, $('#calc-party').value, d))} XP</b>`).join(' · '); };
    $('#calc-level').onchange = $('#calc-party').onchange = draw;
    draw();
  }

  /* ---------------- views ---------------- */

  /* The new-adventure form fills a draft that isn't in the library yet. */
  let fresh = blankDraft();
  function renderNew() { $('#new-fields').innerHTML = setupFields(fresh); }

  function activeView() { return $('.os-view:not([hidden])')?.id.replace('view-', '') || ''; }
  function showView(name) {
    if (name === 'library') renderLibrary();
    if (name === 'compare') renderCompare();
    if (name === 'new') renderNew();
    $$('.os-view').forEach(v => { v.hidden = v.id !== `view-${name}`; });
    const tab = name === 'editor' || name === 'compare' ? 'library' : name;
    $$('#tabs [data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === tab));
  }
  function openDraft(id, at = 'setup') { state.current = id; step = at; renderEditor(); showView('editor'); window.scrollTo(0, 0); }

  /* ---------------- events ---------------- */

  function readValue(t) {
    if (t.dataset.type === 'number') return Math.max(0, Number(t.value) || 0);
    return t.value;
  }
  function tidyLevels(a, changed) {
    if (a.minLevel <= a.maxLevel) return false;
    if (changed === 'minLevel') a.maxLevel = a.minLevel; else a.minLevel = a.maxLevel;
    return true;
  }

  function onInput(e) {
    const t = e.target, inNew = !!t.closest('#view-new'), a = inNew ? fresh : current();
    if (t.dataset.check && a) { a.checks[t.dataset.check] = t.checked; touch(a); refreshAround(a); t.closest('li').classList.toggle('ok', t.checked); return; }
    if (!t.dataset.p || !a) return;
    const value = readValue(t);
    if (getPath(a, t.dataset.p) === value) return;     /* selects fire input and change */
    setPath(a, t.dataset.p, value);
    if (/Level$/.test(t.dataset.p) && tidyLevels(a, t.dataset.p)) ['minLevel','maxLevel'].forEach(k => { t.closest('.os-fields').querySelector(`[data-p="${k}"]`).value = a[k]; });
    if (inNew) return;
    touch(a);
    if (t.dataset.p === 'theme') { renderEditor(); $('#sheet [data-p="theme"]').focus({ preventScroll: true }); return; }
    refreshAround(a);
    const m = t.dataset.p.match(/^encounters\.(\d+)\.(xp|difficulty)$/);
    if (m) $('#budget-line').innerHTML = budgetLine(a, Number(m[1]));
  }

  const ACTIONS = {
    'brief': a => copyModal('Copy the brief', 'Paste this into Claude. It has your form, the Engine’s rules and everything written so far.', briefText(a)),
    'homebrewery': a => {
      copyModal('Homebrewery', 'Paste this into a new V3 brew, then adjust the page breaks and add your art, credits and legal page.', brewMarkdown(a),
        `<a class="pp-btn pp-btn-quiet pp-btn-sm" href="https://homebrewery.naturalcrit.com/new" target="_blank" rel="noopener">Open Homebrewery</a>`);
    },
    'export-md': a => { download(`${slug(a.title)}.md`, moduleMarkdown(a), 'text/markdown'); toast('Markdown downloaded'); },
    'export-json': a => { download(`${slug(a.title)}.json`, JSON.stringify(a, null, 2), 'application/json'); toast('Backup downloaded'); },
    'duplicate': a => {
      const copy = { ...JSON.parse(JSON.stringify(a)), id: uid(), title: `${a.title} (copy)`, created: Date.now(), updated: Date.now() };
      state.adventures.unshift(copy); state.current = copy.id; persist(); renderEditor(); toast('Duplicated. You’re in the copy now.');
    },
    'npc-stats': (a, d) => {
      const n = a.npcs.find(x => x.id === d.id);
      let i = a.statblocks.findIndex(b => sameName(b.name, n.name));
      if (i < 0) { i = a.statblocks.push({ id: uid(), name: n.name || '', kind: 'original' }) - 1; touch(a); }
      openStep('statblocks');
      const name = $(`#sheet [data-p="statblocks.${i}.name"]`);
      name.closest('.os-item').scrollIntoView({ block: 'center' });
      name.focus({ preventScroll: true });
    },
    'reveal-on': a => { setPath(a, 'scenes.reveal.on', true); touch(a); openStep('reveal'); },
    'reveal-off': a => { setPath(a, 'scenes.reveal.on', false); touch(a); openStep('climax'); },
    'add-combat': a => { const e = newEncounter(); a.encounters.push(e); touch(a); openStep(`extra:${e.id}`); },
    'fill-section': a => { const n = fillSection(a, planFor(a).sections[step]); touch(a); stay(); toast(n ? 'Filled in. Edit anything you like.' : 'Nothing was blank'); },
    'fill-all': a => {
      const plan = planFor(a);
      plan.fights.forEach((f, i) => { if (!has(a.encounters[i].monsters) || ours(a, `encounters.${i}.monsters`)) useBuild(a, i, f.use); });
      const fresh = planFor(a);
      planned(a).forEach(o => fillSection(a, fresh.sections[o.id]));
      touch(a); stay(); toast('Outline added. Anything you wrote was left alone.');
    },
    'reroll': a => { a.seed = (Number(a.seed) || 0) + 1; touch(a); stay(); toast('New ideas. Press “Fill in the blanks” to use them.'); },
    'clear-ideas': a => { clearSuggestions(a); touch(a); stay(); toast('Taken out. Anything you edited is still there.'); },
    'copy-outline': a => copyModal('Copy the outline', 'Every suggestion, as Markdown.', outlineText(a))
  };

  /* Redraw without losing your place on the page. */
  function stay() {
    const y = scrollY, from = document.activeElement?.dataset?.action;
    renderEditor();
    window.scrollTo(0, y);
    (from && $(`#sheet [data-action="${from}"]`) || $('#ideas summary') || $('#outline [aria-current]'))?.focus({ preventScroll: true });
  }

  function onClick(e) {
    const t = e.target.closest('button, [data-view]');
    if (!t) return;
    const d = t.dataset;
    if (d.view) { showView(d.view); return; }
    if (d.quest) {
      const inNew = !!t.closest('#view-new'), a = inNew ? fresh : current();
      a.questType = a.questType === d.quest ? '' : d.quest;
      const box = t.closest('[data-questbox]');
      box.innerHTML = questPicker(a);
      box.querySelector(`[data-quest="${d.quest}"]`).focus();
      if (!inNew) { touch(a); refreshAround(a); }
      return;
    }
    if (d.open) { openDraft(d.open); return; }
    if (d.delete) {
      const a = state.adventures.find(x => x.id === d.delete);
      if (a && confirm(`Delete “${a.title}”? It will be removed from every device.`)) {
        state.adventures = state.adventures.filter(x => x !== a);
        if (state.current === a.id) state.current = null;
        persist(); renderLibrary();
      }
      return;
    }
    const a = current();
    if (!a) return;
    if (d.step) { openStep(d.step); return; }
    if (d.build) {
      const i = Number(d.enc), b = planFor(a).fights[i].list.find(x => x.kind === d.build);
      if (has(a.encounters[i].monsters) && !ours(a, `encounters.${i}.monsters`) && !confirm('Replace the enemies you wrote for this fight?')) return;
      useBuild(a, i, b); touch(a); stay(); toast(`${b.name} added, with stat blocks and scaling`);
      return;
    }
    if (d.idea) { useIdea(a, planFor(a).sections[step][Number(d.idea)]); touch(a); stay(); return; }
    if (d.add) {
      a[d.add].push({ id: uid(), name: '', ...(d.add === 'statblocks' ? { kind: 'original' } : {}) });
      touch(a); renderEditor();
      $(`#sheet [data-p="${d.add}.${a[d.add].length - 1}.name"]`)?.focus();
      return;
    }
    if (d.del) {
      const item = a[d.del].find(x => x.id === d.id);
      const filled = item && Object.entries(item).some(([k, v]) => !['id','kind','beside','difficulty','auto','from','build'].includes(k) && typeof v === 'string' && has(v)) || hasSpells(item?.spells) || Object.values(item?.cells || {}).some(has) || d.del === 'encounters' && Object.values(scene(a, `extra:${d.id}`)).some(has);
      if (filled && !confirm(`Remove ${item.name ? `“${item.name}”` : 'this'} and everything written in it?`)) return;
      a[d.del] = a[d.del].filter(x => x.id !== d.id);
      if (d.del === 'encounters') delete a.scenes[`extra:${d.id}`];
      touch(a); renderEditor();
      return;
    }
    if (ACTIONS[d.action]) ACTIONS[d.action](a, d);
  }

  function init() {
    const room = $('#studio');
    room.addEventListener('click', onClick);
    room.addEventListener('input', onInput);
    room.addEventListener('change', onInput);
    room.addEventListener('toggle', e => { if (e.target.id === 'ideas') ideasOpen = e.target.open; }, true);
    $('#starter-form').addEventListener('submit', e => {
      e.preventDefault();
      if (!has(fresh.premise)) { toast('Add a concept first'); $('#new-fields [data-p="premise"]').focus(); return; }
      if (!fresh.questType) { toast('Pick a quest type first'); $('#new-fields [data-quest]').focus(); return; }
      fresh.created = fresh.updated = Date.now();
      state.adventures.unshift(fresh);
      const id = fresh.id;
      fresh = blankDraft();
      persist(); openDraft(id, 'outline');
    });
    $('#library-search').addEventListener('input', renderLibrary);
    $('#library-sort').addEventListener('change', renderLibrary);
    $('#library-grid').addEventListener('change', e => {
      const id = e.target.dataset.compare;
      if (!id) return;
      if (!e.target.checked) state.compare = state.compare.filter(x => x !== id);
      else if (state.compare.length < 2) state.compare.push(id);
      else { e.target.checked = false; toast('Two at a time'); }
      $('#compare-button').disabled = state.compare.length !== 2;
    });
    $('#modal-close').addEventListener('click', closeModal);
    $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal').classList.contains('open')) closeModal(); });
    renderFormula();
    counts();
    if (current()) { renderEditor(); showView('editor'); } else showView(state.adventures.length ? 'library' : 'new');
  }
  init();

  /* ---- Firestore sync (studio-sync.js) ----
     Drafts open from this browser's copy straight away; once Firestore
     answers, the merged library replaces it and the open view redraws. */
  function redraw(prevUpdated) {
    const view = activeView(), a = current();
    counts();
    if (view === 'editor') {
      if (!a) { state.current = null; showView('library'); }
      else if (a.updated !== prevUpdated) renderEditor();
    } else if (view === 'library') renderLibrary();
  }
  if (window.StudioSync) StudioSync.start({
    newId: uid,
    getLocal: () => state.adventures,
    apply: (list, copies) => {
      const prev = current()?.updated;
      state.adventures = list;
      state.compare = state.compare.filter(id => list.some(a => a.id === id));
      if (state.current && !list.some(a => a.id === state.current)) state.current = null;
      try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {}
      redraw(prev);
      if (copies) toast(`${copies} draft${copies > 1 ? 's' : ''} changed on two devices. Both versions were kept.`);
    },
    addCopy: copy => {
      const prev = current()?.updated;
      state.adventures.unshift(copy);
      try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {}
      redraw(prev);
      toast(`“${copy.title}” was kept. It was changed on another device.`);
    }
  });
})();
