/* ==========================================================================
   Princess & Paladin — One-Shot Studio: suggestions
   /dannelore/creation-castle/one-shot-studio/suggest.js

   Reads the adventure form and suggests something for every section:

     OneShotSuggest.plan(a)   -> { theme, themes, words, items, builds, sections }
     OneShotSuggest.stats(u)  -> the stat block for one enemy in a build

   It matches words; it doesn't understand the story. The theme it settled on
   is always shown, and can be changed (a.theme). a.seed turns over the ideas.
   Nothing here writes to a draft; app.js does that when a button is pressed.

   COMBAT BUILDS
   Real SRD monsters (monsters.js), picked from the theme (plots.js), within
   the 2024 XP budget for the party (engine.js) and no more than one CR above
   the party's level. A monster named in the form comes first. A name that
   isn't in the SRD is kept, and given the stats of something suitable.
   ========================================================================== */
window.OneShotSuggest = (function(){
  "use strict";
  var E = window.OneShotEngine, P = window.OneShotPlots, M = window.OneShotMonsters;
  var BY = {}; M.forEach(function(m){ BY[m.n.toLowerCase()] = m; });

  var txt = function(s){ return String(s == null ? "" : s).trim(); };
  var up = function(s){ return s.charAt(0).toUpperCase() + s.slice(1); };
  var low = function(s){ return s.charAt(0).toLowerCase() + s.slice(1); };
  var title = function(s){ return s.replace(/(^|[\s-])([a-z])(?=[a-z’']*)/g, function(m, a, b){ return a + b.toUpperCase(); }).replace(/(\s)(Of|The|And|In|On|A|An|To|At|For|With)(?=\s)/g, function(m, a, b){ return a + b.toLowerCase(); }); };
  var NUM = ["no","one","two","three","four","five","six","seven","eight","nine","ten"];
  var num = function(n){ return NUM[n] || String(n); };
  var crNum = function(cr){ var p = String(cr).split("/"); return p[1] ? p[0] / p[1] : Number(p[0]); };
  var round5 = function(n){ return Math.max(5, Math.round(n / 5) * 5); };

  /* ---------------- names ---------------- */

  var SAME = /(?:folk|sahuagin|duergar|drow|sheep|deer|elk|fish|undead)$/i;
  function pluralWord(w){
    if(SAME.test(w)) return w;
    if(/(?:[^f]fe|[lr]f)$/i.test(w)) return w.replace(/fe?$/i, "ves");
    if(/(^|[^gs])man$/i.test(w) && !/human$/i.test(w)) return w.replace(/an$/, "en");
    if(/[^aeiou]y$/i.test(w)) return w.slice(0, -1) + "ies";
    if(/(?:s|x|z|ch|sh)$/i.test(w)) return w + "es";
    return w + "s";
  }
  function plural(name){
    var of = name.match(/^(\S+)( of .+)$/i);
    if(of) return pluralWord(of[1]) + of[2];
    var parts = name.split(" "); parts.push(pluralWord(parts.pop()));
    return parts.join(" ");
  }
  function singular(name){
    var parts = name.split(" "), w = parts.pop();
    if(/^(?:wolves|werewolves|elves|thieves|dwarves|knives|leaves)$/i.test(w)) w = w.replace(/ves$/i, /thie|lea/i.test(w) ? "f" : /kni/i.test(w) ? "fe" : "f");
    else if(/men$/i.test(w)) w = w.replace(/en$/i, "an");
    else if(/ies$/i.test(w) && w.length > 4) w = w.slice(0, -3) + (/^(?:zombies|pixies|brownies|genies|birdies|cookies)$/i.test(w) ? "ie" : "y");
    else if(/(?:x|ch|sh|ss)es$/i.test(w)) w = w.slice(0, -2);
    else if(/[^s]s$/i.test(w) && !/(?:us|is)$/i.test(w)) w = w.slice(0, -1);
    parts.push(w);
    return parts.join(" ");
  }
  var isPlural = function(name){ return singular(name).toLowerCase() !== name.toLowerCase(); };

  /* Everyday words for SRD monsters. Words for people who are as likely to be
     on the party's side (guard, priest, knight) are left out on purpose. */
  var ALIAS = { spider:"Giant Spider", rat:"Giant Rat", bat:"Giant Bat", crab:"Giant Crab", toad:"Giant Toad", frog:"Giant Frog", centipede:"Giant Centipede", scorpion:"Giant Scorpion", wasp:"Giant Wasp", snake:"Giant Poisonous Snake",
    shark:"Hunter Shark", bear:"Brown Bear", witch:"Green Hag", hag:"Green Hag", demon:"Dretch", devil:"Imp", vampire:"Vampire Spawn", "dark elf":"Drow", shapeshifter:"Doppelganger", ooze:"Ochre Jelly", slime:"Gray Ooze", hellhound:"Hell Hound", badger:"Giant Badger", boar:"Giant Boar", octopus:"Giant Octopus", crocodile:"Crocodile", goat:"Giant Goat" };
  var QUIET = /^(?:guard|noble|priest|knight|commoner|acolyte|mage|druid|scout|veteran|spy|shadow|cat|owl|raven|deer|goat|mule|pony|camel|elk|ape|frog|eagle|hawk|unicorn|pegasus|mastiff|crab|lizard|octopus|weasel|vulture|baboon|jackal|scorpion|spider|rat|bat|badger|quipper|sea horse|sprite|lion|tiger|elephant|.*horse|assassin|gladiator|roc|solar|planetar|deva|azer|snake)$/;
  function srd(name){
    var n = singular(txt(name).toLowerCase().replace(/^(?:an?|the|some|one|two|three|several|many|giant angry|evil)\s+/, ""));
    return BY[n] || (ALIAS[n] && BY[ALIAS[n].toLowerCase()]) || null;
  }

  /* ---------------- reading the form ---------------- */

  function fields(a){
    var s = a.specs || {};
    return [[s.monster, 6], [a.premise, 3], [a.gimmick, 3], [s.twist, 2], [a.hooks, 2], [s.location, 2], [a.title, 2], [a.subtitle, 1], [s.puzzle, 1], [a.setting, 1], [a.notes, 1], [s.combat, 1]]
      .filter(function(f){ return txt(f[0]) && !(f[0] === a.title && /^Untitled One-Shot$/.test(a.title)); });
  }
  function matches(words, text){
    var out = [], re = new RegExp("\\b(?:" + words + ")[\\p{L}’']*", "giu"), m;
    while((m = re.exec(text))){ out.push(m[0].toLowerCase()); if(!m[0]) re.lastIndex++; }
    return out;
  }
  /* Whoever is being helped, and deadlines, say nothing about the enemy. */
  function rank(a, goal, told){
    var avoid = txt(a.avoid), quiet = function(s){ s = txt(s); [goal.target, goal.dest].forEach(function(x){ if(goal.given) s = s.split(x.replace(/^(?:the|an?)\s+/i, "")).join(" "); }); return s.replace(/\b(?:before|by|until) (?:the )?(?:next )?(?:full )?(?:moon\w*|storm|winter|eclipse|tide)\b/gi, " "); };
    return P.THEMES.map(function(t){
      var score = 0, words = [];
      fields(a).forEach(function(f){
        var seen = {};
        matches(t.words, quiet(f[0])).forEach(function(w){ var k = singular(w); if(!seen[k]){ seen[k] = 1; score += f[1]; if(words.indexOf(w) < 0) words.push(w); } });
      });
      told.forEach(function(m){ if(t.min.concat(t.elite, t.boss).indexOf(m.n) >= 0) score += t.min.indexOf(m.n) >= 0 ? 4 : 3; });
      if(avoid && matches(t.words, avoid).length) score = -1;
      return { t:t, score:score, words:words };
    }).sort(function(x, y){ return y.score - x.score; });
  }
  var QUEST_THEME = { mystery:"impostor", fetch:"bandits", rescue:"bandits", escort:"bandits", hunt:"beasts", defense:"raiders", heist:"intrigue" };

  /* "a giant duck amalgamation" -> "giant duck amalgamation", at most five words */
  var bare = function(s){ return txt(s).replace(/^(?:an?|the|one|two|three|four|some|several|many|lots of|a (?:few|group|pack|swarm|horde) of|\d+)\s+/i, "").replace(/\s+(?:who|that|which|with|in|from|at|as|disguised|pretending)\s.*$/i, "").replace(/[.!?]+$/, "").split(/\s+/).slice(0, 5).join(" "); };

  /* The enemies named in the form: { min, boss }, either of them may be missing. */
  function named(a, theme){
    var out = { min:"", boss:"" }, s = txt((a.specs || {}).monster);
    if(s){
      var parts = s.split(/\s*(?:[,;/+&\n]|\bthen\b|\band\b|\bled by\b|\bfollowed by\b|\bplus\b|\bwith\b)\s*/i).filter(txt);
      parts.forEach(function(p){
        var name = bare(p); if(!name) return;
        var many = isPlural(name) || /^(?:\d+|some|several|many|two|three|four|a (?:few|group|pack|swarm|horde))\b/i.test(p);
        if(many && !out.min) out.min = singular(name);
        else if(!many && !out.boss) out.boss = name;
        else if(!out.boss) out.boss = singular(name);
      });
      return out;
    }
    /* People who aren't monsters in the SRD but are plainly the other side. */
    var who = [a.premise, a.gimmick, a.hooks].map(txt).join(" . ").match(/\b(poachers|smugglers|pirates|mercenaries|slavers|bounty hunters|witch hunters|kidnappers|robbers|deserters|loan sharks|grave robbers|treasure hunters|highwaymen|raiders|thieves|rival adventurers)\b/i);
    if(who) out.min = singular(who[1].toLowerCase());
    /* For things that come alive, use the thing itself: "Rubber ducks are appearing…" */
    if(!out.min && theme.id === "animated"){
      var m = (txt(a.premise) + ". " + txt(a.gimmick)).match(/(?:^|[.!?]\s+|\bthe\s+|\bof\s+|\bwhere\s+|\bwhen\s+)((?:[a-z’'-]+\s+){0,2}[a-z’'-]+s)\s+(?:are|were|have|keep|start|started|began|begin|come|came|appear|attack|move|that|turn)\b/i);
      if(m && !/\b(?:people|villagers|townsfolk|children|kids|parents|things|characters|players|folks?|residents|adventurers|objects|items|guests|strangers|workers|this|his|always)\b/i.test(m[1])){
        var thing = singular(bare(m[1]).toLowerCase());
        out.min = /animated|living|clockwork/.test(thing) ? thing : "animated " + thing;
      }
    }
    return out;
  }
  /* SRD monsters mentioned in the plot, other than the one being helped. */
  function mentioned(a, helped){
    var text = [a.premise, a.gimmick, a.hooks, (a.specs || {}).twist].map(txt).join(" . ").toLowerCase(), found = [];
    Object.keys(BY).concat(Object.keys(ALIAS)).sort(function(x, y){ return y.length - x.length; }).forEach(function(n){
      if(QUIET.test(n) && !/^(?:spider|rat|bat|snake|scorpion|badger|crab|octopus)$/.test(n)) return;
      var re = new RegExp("\\b(?:" + [n, plural(n)].map(function(x){ return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")\\b", "g");
      if(!re.test(text)) return;
      text = text.replace(re, " ");
      if(helped && helped.toLowerCase().indexOf(n) >= 0) return;
      var m = BY[n] || BY[ALIAS[n].toLowerCase()];
      if(found.indexOf(m) < 0) found.push(m);
    });
    return found;
  }

  var GRAB = {
    escort:"escort|guide|protect|guard|transport|deliver|take|bring|move|smuggle|carry", rescue:"rescue|save|find|free|kidnapped|abducted|took|taken", fetch:"retrieve|recover|find|fetch|get|bring back|return|steal|collect|locate",
    heist:"steal|rob|swipe|take|lift|nab", hunt:"hunt|track|kill|slay|stop|catch", defense:"defend|protect|hold|save|guard", mystery:"" };
  var TARGET = { escort:"the traveler", rescue:"the missing person", fetch:"the lost heirloom", heist:"the prize", hunt:"the quarry", defense:"the people who can’t leave", mystery:"the victim" };
  function target(a){
    var q = a.questType, out = { target:TARGET[q] || TARGET.mystery, dest:"the next safe town", given:false };
    if(!GRAB[q]) return out;
    var text = [a.premise, a.hooks, a.notes].map(txt).filter(Boolean).join(". ");
    var stop = "(?=\\s+(?:to|from|through|across|past|before|after|who|whose|that|which|while|and|safely|home|back|in|at|on|inside|during|without|under|by|for|is|are|was|were|has|have|but|so|out)\\b|[.,;:!?]|$)";
    var m = text.match(new RegExp("\\b(?:" + GRAB[q] + ")(?:ing|s|ed)?\\s+((?:the|an?|their|his|her|its|our|two|three|some)\\s+(?:[\\p{L}’'-]+\\s*){1,5}?)" + stop, "iu"))
         || text.match(new RegExp("\\b(?:" + GRAB[q] + ")(?:ing|s|ed)?\\s+(\\p{Lu}[\\p{L}’'-]+(?:\\s+\\p{Lu}[\\p{L}’'-]+)*)", "u"));
    if(m && !/\b(?:source|cause|truth|way|party|job|place|time|look)\b/i.test(m[1])){
      out.target = txt(m[1]).replace(/^(?:an?|some)\s+/i, "the ").replace(/^(The|Their|His|Her|Its|Our|Two|Three)\b/, low); out.given = true;
      var d = q === "escort" && text.slice(m.index + m[0].length).match(/^[^.;]*?\bto\s+((?:the\s+|an?\s+)?(?:[\p{L}’'-]+\s*){1,4}?)(?=\s+(?:before|after|while|and|without|through|that|where|in|by|but)\b|[.,;:!?]|$)/iu);
      if(d) out.dest = txt(d[1]).replace(/^an?\s+/i, "the ");
    }
    return out;
  }

  /* "Garrick Thornwell, the barkeep who hires the party" */
  function person(s){
    s = txt(s);
    if(!s || /\b(?:villain|culprit|antagonist|boss|traitor|evil)\b/i.test(s)) return null;
    var cut = s.match(/^([^,(–—:]+)[,(–—:]\s*(.*?)\)?$/), name = txt(cut ? cut[1] : s), role = txt(cut ? cut[2] : "");
    if(name.split(/\s+/).length > 4 && !cut){ name = name.split(/\s+/).slice(0, 4).join(" "); }
    if(/^(?:an?|some)\s/i.test(name)) name = name.replace(/^(?:an?|some)\s+/i, "the ");
    return { name:name, role:role.replace(/^(?:an?|the)\s+/i, "") };
  }
  function place(s, fallback){
    s = txt(s).split(/[,;.\n(–—]/)[0].trim();
    if(!s) return fallback;
    if(s.split(/\s+/).length > 7) s = s.split(/\s+/).slice(0, 7).join(" ");
    if(/^(?:an?|the)\s/i.test(s)) return s.replace(/^(?:an?|the)\s+/i, "the ");
    return /^\p{Lu}/u.test(s) ? s : "the " + s;
  }

  /* ---------------- choosing monsters ---------------- */

  var budget = function(level, party, diff){ return (E.BUDGETS[level] || E.BUDGETS[1])[{ low:0, moderate:1, high:2 }[diff] == null ? 1 : { low:0, moderate:1, high:2 }[diff]] * party; };

  /* Straightforward fighters: what a made-up enemy borrows, so a rubber duck
     never turns up with a petrifying bite. Weakest first. */
  var PLAIN = ["Giant Rat","Giant Weasel","Axe Beak","Giant Badger","Hobgoblin","Ape","Thug","Animated Armor","Bugbear","Dire Wolf","Ogre","Giant Boar","Veteran","Owlbear","Ettin","Gladiator","Hill Giant","Mammoth","Giant Ape","Stone Giant","Tyrannosaurus Rex","Frost Giant","Fire Giant","Cloud Giant","Stone Golem","Behir","Roc","Storm Giant","Adult Black Dragon","Iron Golem"].map(function(n){ return BY[n.toLowerCase()]; });

  /* One enemy for a role within an XP range: { m, name, borrowed }. `strict`
     means only monsters the theme lists or the form names. */
  function choose(c, role, min, max, wantName, not, strict){
    var fits = function(m){ return m && m.xp >= min && m.xp <= max && crNum(m.cr) <= c.cap && !(not && not.indexOf(m.n) >= 0) && !c.banned(m); };
    var unit = function(m, name){ return { m:m, name:name || m.n, borrowed:!!name && name.toLowerCase() !== m.n.toLowerCase(), role:role }; };
    var list = [], exact = wantName && srd(wantName);
    if(exact && fits(exact)) return unit(exact);
    if(!wantName){
      var told = c.mentioned.filter(fits);
      if(told.length) return unit(c.roll(told, role === "min" ? 3 : 5));
    }
    var order = role === "min" ? ["min"] : role === "elite" ? ["elite", "boss"] : ["boss", "elite"];
    order.forEach(function(k){ c.theme[k].forEach(function(n){ var m = BY[n.toLowerCase()]; if(fits(m) && list.indexOf(m) < 0 && !(wantName && (P.WATCH[n] && n !== "Rug of Smothering" || /Spellcasting/.test(m.s)))) list.push(m); }); });
    if(list.length) return unit(c.roll(list, role === "min" ? 1 : 2), wantName ? title(wantName) : "");
    if(strict) return null;
    /* Nothing listed is at this level: a creature of the right type, or borrowed stats. */
    if(c.theme.own && !wantName){
      var skip = /^(?:Commoner|Frog|Sea Horse|Ancient|Adult Gold|Adult Silver|Shrieker|Lemure|Tarrasque|Solar|Planetar|Deva|Guardian Naga|Androsphinx|Gynosphinx)/;
      var pool = M.filter(function(m){ return fits(m) && !skip.test(m.n) && c.theme.types.indexOf(m.t) >= 0; }).sort(function(x, y){ return y.xp - x.xp; });
      if(pool.length) return unit(c.roll(pool.slice(0, 5), 4));
    }
    var plain = PLAIN.filter(fits);
    if(!plain.length) return null;
    return unit(plain[plain.length - 1], title(wantName || c.theme.as[{ min:0, elite:1, boss:2 }[role]]));
  }
  /* The first range that gives something; only the last resort is made up. */
  function ranges(c, role, list, name, not){
    var i, x;
    for(i = 0; i < list.length; i++) if((x = choose(c, role, list[i][0], list[i][1], name, not, true))) return x;
    for(i = 0; i < list.length; i++) if((x = choose(c, role, list[i][0], list[i][1], name, not))) return x;
    return null;
  }

  /* ---------------- combat builds ---------------- */

  var KINDS = {
    pack:{ name:"A pack", first:true }, crew:{ name:"A leader and crew", first:true }, lone:{ name:"One tough enemy", first:true }, mixed:{ name:"Two kinds of trouble", first:true },
    boss:{ name:"A boss and followers" }, solo:{ name:"One big boss" }, pair:{ name:"Two leaders" }
  };
  var BEST = { mystery:["crew","boss"], fetch:["mixed","boss"], rescue:["crew","boss"], escort:["pack","pair"], hunt:["pack","solo"], defense:["pack","boss"], heist:["crew","pair"] };

  function build(c, kind, diff){
    var B = budget(c.level, c.party, diff), u = [], used = [], want = c.named;
    var add = function(x, n){ if(!x || n < 1) return false; x.n = n; u.push(x); used.push(x.m.n); return true; };
    var left = function(){ return B - u.reduce(function(s, x){ return s + x.n * x.m.xp; }, 0); };
    var few = Math.max(2, Math.ceil(c.party / 2)), many = Math.min(c.party * 2, 10);
    /* As many as fit, without crowding the table. A named follower keeps the
       same stats in every fight. */
    var crowd = function(name, top, least){
      var r = left(), x;
      if(name && c.follower){ x = { m:c.follower.m, name:c.follower.name, borrowed:c.follower.borrowed, role:"min" }; if(x.m.xp > r) return false; }
      else x = ranges(c, "min", [[r / (top * 1.35), r / least], [r / (top * 2.5), r / Math.max(1, least - 1)]], name, used);
      return x && add(x, Math.max(1, Math.min(top, Math.floor(r / x.m.xp))));
    };
    if(kind === "pack") crowd(want.min, many, Math.max(2, Math.min(3, c.party)));
    if(kind === "crew" || kind === "mixed"){
      var share = kind === "crew" ? [.28, .62] : [.2, .5];
      add(ranges(c, "elite", [[B * share[0], B * share[1]], [B * .15, B * .7]], "", used), 1);
      crowd(want.min, Math.min(many, c.party + 2), few);
    }
    if(kind === "lone") add(ranges(c, "elite", [[B * .7, B], [B * .5, B], [B * .4, B], [B * .3, B]], ""), 1);
    var notThem = c.follower ? [c.follower.m.n] : [];
    if(kind === "boss"){
      add(ranges(c, "boss", [[B * .4, B * .78], [B * .25, B * .85]], want.boss, notThem), 1);
      crowd(want.min, Math.min(many, c.party + 2), few);
    }
    if(kind === "solo") add(ranges(c, "boss", [[B * .7, B], [B * .55, B], [B * .4, B], [B * .3, B]], want.boss), 1);
    if(kind === "pair"){
      add(ranges(c, "boss", [[B * .3, B * .55], [B * .15, B * .6]], want.boss), 1);
      add(ranges(c, "elite", [[B * .2, left()], [B * .1, left()]], "", used), 1);
      if(left() > B * .2) crowd(want.min, c.party, 2);
    }
    if(!u.length) return null;
    /* Two enemies can't share a borrowed name. */
    u.forEach(function(x, i){ if(u.some(function(y, j){ return j < i && y.name === x.name; })) x.name = x.m.n === u[0].m.n ? x.name + " Guard" : x.m.n; });
    var xp = u.reduce(function(s, x){ return s + x.n * x.m.xp; }, 0);
    return { kind:kind, name:KINDS[kind].name, units:u, xp:xp, budget:B, pct:Math.round(xp / B * 100), diff:diff };
  }

  /* How the same fight changes for the other parties in Appendix C. */
  function scaling(b, parties, c){
    var big = b.units.filter(function(x){ return x.n === 1; }), group = b.units.filter(function(x){ return x.n > 1; });
    var fixed = big.reduce(function(s, x){ return s + x.m.xp; }, 0), rows = [];
    group.forEach(function(x){
      var cells = {};
      parties.forEach(function(p){
        var room = budget(p.level, p.size, b.diff) * (b.xp / b.budget) - fixed, share = x.n * x.m.xp / Math.max(1, b.xp - fixed);
        cells[p.key] = String(p.size === c.party && p.level === c.level ? x.n : Math.max(1, Math.min(p.size * 2, Math.round(room * share / x.m.xp))));
      });
      rows.push({ name:plural(x.name), cells:cells });
    });
    big.forEach(function(x){
      var cells = {};
      parties.forEach(function(p){
        var r = budget(p.level, p.size, b.diff) / b.budget;
        cells[p.key] = String(p.size === c.party && p.level === c.level ? x.m.hp : round5(x.m.hp * Math.max(.7, Math.min(1.5, group.length ? 1 + (r - 1) * .4 : r))));
      });
      rows.push({ name:x.name + " HP", cells:cells });
    });
    return rows;
  }

  function stats(u){
    if(!u.borrowed) return u.m.s;
    var old = u.m.n, last = old.split(" ").pop(), now = u.name.toLowerCase(), esc = function(s){ return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
    var s = u.m.s.replace(new RegExp("\\b([Tt])he (?:" + esc(old) + "|" + esc(last) + ")(?=[\\s’',.])", "gi"), "$1he " + now);
    return s + "\n\n*Based on the " + old + ". Change the damage types, senses and looks to suit the " + now + ".*";
  }

  /* ---------------- puzzles ---------------- */

  var rot = function(s){ return s.replace(/[a-z]/gi, function(l){ var b = l <= "Z" ? 65 : 97; return String.fromCharCode((l.charCodeAt(0) - b + 13) % 26 + b); }); };
  var PUZZLES = [
    { id:"code", name:"Coded note with a letter-swap key", words:"code|cipher|cypher|letter|note|secret message", text:function(c){ return "**What they find:** a note that reads “" + rot(c.theme.phrase) + "”.\n\n**The key:** the alphabet split in half, one half above the other, so A swaps with N, B with O and so on. Hide it somewhere else, in " + c.site + ".\n\n**Answer:** “" + c.theme.phrase + ".”\n\n**If they’re stuck:** a one-letter or repeated word gives it away, or someone recognizes the key as a children’s game."; } },
    { id:"order", name:"Put them in the right order", words:"order|lever|candle|button|sequence|bell|symbol|lock", text:function(c){ return "**What they find:** four handles in " + c.lair + ": gold, red, blue and green. A wrong order resets them, and something nearby wakes up.\n\n**The clues:** “Red follows right behind gold.” “Blue never goes first.” “Green waits for everyone.”\n\n**Answer:** gold, red, blue, green.\n\n**If they’re stuck:** the gold handle is the most worn."; } },
    { id:"door", name:"Door that needs a passphrase", words:"door|passphrase|password|speak|gate|riddle", text:function(c){ return "**What they find:** a door with no lock, handle or hinges, and a worn handprint at shoulder height.\n\n**The clue:** the words “" + c.theme.phrase + "” turn up twice before this, once in writing and once said aloud by someone who doesn’t know what they mean.\n\n**Answer:** put a hand on the print and say the phrase.\n\n**If they’re stuck:** the door repeats the last word of whatever they say when it’s close."; } },
    { id:"impostor", name:"Spot the impostor", words:"impostor|imposter|identical|twin|double|which one|real one", text:function(c){ return "**What they find:** two identical people, each sure that the other one is the fake.\n\n**The clue:** earlier, in " + c.site + ", the party can learn one small private thing that was never written down, such as a pet’s name or a broken promise.\n\n**Answer:** ask about it. Only the real one knows, and the other one guesses something flattering.\n\n**If they’re stuck:** a pet or a child reacts differently to each of them."; } },
    { id:"roles", name:"Match the people to the symbol", words:"pentacle|star|circle|role|portrait|match|family tree", text:function(c){ return "**What they find:** a five-pointed symbol in " + c.lair + " labeled Giver, Keeper, Witness, Child and Stranger, with one line of description for each.\n\n**The clue:** each description fits exactly one person the party has met. The party itself is the Stranger.\n\n**Answer:** match all five. It shows who has been involved all along, and who is in danger next.\n\n**If they’re stuck:** two of the five points already have an object from their owner on them."; } }
  ];

  /* ---------------- the plan ---------------- */

  var HP = [[4, 30, 8, 5], [8, 50, 15, 10], [12, 80, 25, 15], [20, 120, 40, 20]];   /* level, anchor HP, temp HP, regeneration */
  var HURT = [[4, "5 (1d10)", "4 (1d8)"], [10, "11 (2d10)", "7 (2d6)"], [16, "22 (4d10)", "14 (4d6)"], [20, "55 (10d10)", "21 (6d6)"]];
  var upTo = function(list, level){ return list.filter(function(r){ return level <= r[0]; })[0] || list[list.length - 1]; };

  /* `opts`: { parties (for Appendix C), using (that section's text), chosen: {encounterId: build kind} } */
  function plan(a, opts){
    opts = opts || {};
    var s = a.specs || {}, seed = Number(a.seed) || 0, goal = target(a), told = mentioned(a, goal.given ? goal.target : "").concat(srd(bare(s.monster)) || []), ranked = rank(a, goal, told), auto = ranked[0].score > 0;
    var fallback = P.THEMES.filter(function(t){ return t.id === (QUEST_THEME[a.questType] || "impostor"); })[0];
    var first = auto ? ranked[0].t : fallback, theme = P.THEMES.filter(function(t){ return t.id === a.theme; })[0] || first;
    var q = P.QUESTS[a.questType] || P.QUESTS.mystery, quest = P.QUESTS[a.questType] ? a.questType : "mystery";
    var level = Number(a.minLevel) || 1, party = Number(a.party) || 4, hp = upTo(HP, level), hurt = upTo(HURT, level);
    var dc = level < 5 ? 13 : level < 9 ? 15 : level < 13 ? 16 : level < 17 ? 17 : 18;
    var giver = person((a.scenes.call || {}).giver) || person(s.npc);
    var roll = function(list, salt){ return list[(seed + (salt && seed ? salt - 1 : 0)) % list.length]; };
    var avoid = txt(a.avoid).toLowerCase();
    var c = { a:a, level:level, party:party, theme:theme, cap:level < 2 ? 1 : level + 1, roll:roll, named:named(a, theme), n:num, dc:dc, dcE:dc - 3, hurt:hurt[1], extra:hurt[2], anchor:hp[1], temp:hp[2], regen:hp[3],
      banned:function(m){ return avoid && new RegExp("\\b" + singular(m.n.split(" ").pop().toLowerCase()).replace(/[^a-z]/g, "") + "s?\\b").test(avoid); } };
    c.mentioned = told;
    if(c.named.min){
      var share = budget(level, party, "moderate");
      var f = srd(c.named.min);
      c.follower = f && crNum(f.cr) <= c.cap && f.xp <= share ? { m:f, name:f.n, borrowed:false } : ranges(Object.assign({}, c, { roll:function(l){ return l[0]; } }), "min", [[share / (party * 2.9), share / party], [share / (party * 4), share / 2]], c.named.min);
    }

    /* builds for every fight */
    var encs = a.encounters.map(function(e, i){
      var last = i === 1, kinds = last ? ["boss","solo","pair"] : ["pack","crew","mixed","lone"], best = (BEST[quest] || BEST.mystery)[last ? 1 : 0], said = txt(s.combat).toLowerCase();
      if(last && /one (?:big|huge|large)|single|solo/.test(said)) best = "solo"; else if(last && /two (?:bosses|leaders|villains)|duo/.test(said)) best = "pair";
      if(!last && /swarm|pack|horde|lots of|many/.test(said)) best = "pack";
      if(last && !c.named.min && c.named.boss && /alone|itself/.test(said)) best = "solo";
      var diff = e.difficulty || (last ? "high" : "moderate");
      var list = kinds.map(function(k){ return build(c, k, diff); }).filter(Boolean), seen = {};
      if(list.some(function(b){ return b.pct >= 45; })) list = list.filter(function(b){ return b.pct >= 45; });
      list = list.filter(function(b){ var k = enemies(b); if(seen[k] && b.kind !== best) return false; seen[k] = 1; return true; });
      list.sort(function(x, y){ return (y.kind === best) - (x.kind === best); });
      /* If the best fit for this quest is thin at this level, lead with a fuller one. */
      if(list.length > 1 && list[0].pct < 65){ var full = list.slice().sort(function(x, y){ return y.pct - x.pct; })[0]; list.splice(list.indexOf(full), 1); list.unshift(full); }
      var on = list.filter(function(b){ return b.kind === (opts.chosen || {})[e.id]; })[0];
      return { list:list, use:on || list[0], chosen:!!on };
    });
    var b1 = encs[0].use, b2 = encs[1].use, lead = b2.units[0], foe = b1.units[b1.units.length - 1];

    /* names used in the text */
    var v = {};
    v.place = place(a.setting, "the village"); v.lair = place(s.location, ""); if(!v.lair) v.lair = theme.lair.replace("{place}", v.place);
    v.site = (quest === "escort" ? "the road out of {place}" : theme.site).replace("{place}", v.place); v.giver = giver ? giver.name : "the quest giver";
    var proper = txt(s.monster) && /^[A-Z]/.test(c.named.boss) && !srd(c.named.boss) && !/^(?:An?|The|Giant|One)\s/i.test(txt(s.monster)) && /\s[A-Z]|^[A-Z]\S+$/.test(c.named.boss) && /[,]|^\S+(\s[A-Z]\S+)*$/.test(txt(s.monster));
    v.boss = proper ? c.named.boss : "the " + lead.name.toLowerCase();
    v.min1 = foe.name.toLowerCase(); v.min = plural(foe.name).toLowerCase();
    v.targetFull = goal.target;
    /* "the nervous unicorn foal" is said once, then it's "the unicorn foal" */
    var tw = goal.target.split(" "); v.target = tw.length > 3 && /^(?:the|their|his|her|its|our)$/.test(tw[0]) && !/^(?:of|for|from|and)$/i.test(tw[tw.length - 2]) && !/ of /.test(goal.target) ? [tw[0]].concat(tw.slice(-2)).join(" ") : goal.target; v.dest = goal.dest; v.dc = dc; v.dcE = dc - 3;
    v.one = b2.units.length > 1 ? "one" : "one"; c.site = v.site; c.lair = v.lair; c.hp = lead.m.hp;
    c.half = Math.round(lead.m.hp / 2); c.third = round5(lead.m.hp / 3);
    var fill = function(t){
      t = String(t); for(var k = 0; k < 2; k++) t = t.replace(/\{(\w+)\}/g, function(m, key){ var l = low(key), x = v[l]; if(x == null) return m; return key !== l ? up(String(x)) : String(x); });
      return t.replace(/(^|[.!?]\s+|\n)([a-z])/g, function(m, x, y){ return x + y.toUpperCase(); });
    };

    var causes = theme.causes.filter(function(x){ return !(/villain|blame|bad guy/.test(avoid) && x[1]); }); if(!causes.length) causes = theme.causes;
    var cause = fill(roll(causes, 1)[0]), twist = txt(s.twist) ? up(txt(s.twist)).replace(/([^.!?])$/, "$1.") : fill(roll(theme.twists, 2));
    (/^(?:escort|hunt)$/.test(quest) && theme.road || theme.signs).forEach(function(x, i){ v["sign" + (i + 1)] = fill(x); });

    /* The mechanic: what the plot mentions, then the theme's own. */
    var all = fields(a).filter(function(f){ return f[0] !== s.location; }).map(function(f){ return f[0]; }).join(" . "), ids = Object.keys(P.MECHANICS);
    var mech = ids.map(function(id){ return { id:id, n:matches(P.MECHANICS[id].words, [a.gimmick, s.combat, s.twist, s.monster].map(txt).join(" . ")).length * 3 + matches(P.MECHANICS[id].words, all).length + (theme.mech.indexOf(id) >= 0 ? 1.5 - theme.mech.indexOf(id) * .2 : 0) }; })
      .filter(function(x){ return x.n > 0 && !(x.id === "hostage" && !goal.given && quest !== "rescue") && !(x.id === "split" && party < 2); }).sort(function(x, y){ return y.n - x.n; });
    /* Turning over the ideas only moves between mechanics that suit this theme. */
    var suits = mech.filter(function(x, i){ return mech[0].n >= 3 ? i === 0 : i === 0 || theme.mech.indexOf(x.id) >= 0; }), mid = (suits.length ? roll(suits, 1) : { id:"phases" }).id, me = P.MECHANICS[mid];
    var mechanic = fill(me.text(c)), win = fill(me.win).replace(/\{dcE\}/g, dc - 3);

    /* must-haves go where they're most useful */
    var must = {};
    txt(a.hooks).replace(/(,[^,;\n]*?)\s+and\s+/i, "$1, ").split(/\n|;|,(?![^(]*\))|\.\s+/).map(function(x){ return txt(x).replace(/^and\s+/i, "").replace(/\.$/, ""); }).filter(Boolean).forEach(function(x){
      var at = /\b(?:end|ending|final|last|epilogue|afterward)/i.test(x) ? "conclusion" : /\b(?:reward|treasure|loot|item)/i.test(x) ? "rewards" : /\b(?:fight|boss|combat|battle|monster|attack)/i.test(x) ? "climax" : /\b(?:puzzle|riddle|code|cipher)/i.test(x) ? "extras"
        : /\b(?:journal|letter|note|diary|clue|book|map|evidence)/i.test(x) ? "escalation" : /\b(?:barkeep|innkeeper|friend|npc|mayor|child|merchant|grand(?:ma|mother|pa|father)|cat|dog|pet|tavern|inn)\b/i.test(x) ? "call" : "invest";
      (must[at] = must[at] || []).push(x);
    });

    var S = {}, put = function(id, label, text, path){ if(text) (S[id] = S[id] || []).push({ label:label, text:fill(text), path:path }); };
    var item = function(id, label, text, list, obj){ (S[id] = S[id] || []).push({ label:label, text:text, list:list, item:obj }); };
    Object.keys(must).forEach(function(k){ put(k, "You asked for", up(must[k].join("; ")) + ". This is a good place for it."); });

    /* ---- each section ---- */
    if(opts.using) put("using", "Starting version", opts.using, "scenes.using.body");
    put("history", "What really happened", cause, "scenes.history.body");
    put("history", "The twist", twist, "scenes.history.body");
    put("history", "Why now", "The first sign appeared a few days ago in {place}. " + (v.site !== v.lair ? "It started at {site} and leads back to {lair}." : ""), "scenes.history.body");

    put("call", "Read-aloud", "Open with something ordinary in {place} being wrong, and let the players notice it before {giver} speaks. End on what {giver} says first.");
    put("call", "The job", q.ask + " " + q.why, "scenes.call.body");
    put("call", "Who hires them", giver ? "" : "Someone with a personal stake: an innkeeper, a parent, or the person everyone in {place} brings their problems to. Give them a name and one habit.");
    if(giver) put("call", "Quest giver", giver.name, "scenes.call.giver");
    put("call", "Freely given", q.known.join("\n"), "scenes.call.free");
    put("call", "If asked the right question", q.asked.join("\n"), "scenes.call.asked");
    put("call", "Through a check", "DC {dc} Wisdom (Insight): " + q.hides, "scenes.call.check");
    put("call", "What they have wrong", q.wrong, "scenes.call.beliefs");

    put("invest", "Scene name", q.investName, "scenes.invest.name");
    put("invest", "Read-aloud", "Describe {site}: one thing that’s missing, one thing that shouldn’t be there and one sound.");
    q.invest.forEach(function(x, i){ put("invest", ["Look around","Talk to someone","Put it together"][i], x, "scenes.invest.body"); });

    var fights = function(i, id){
      var e = encs[i], b = e.use, base = "encounters." + i + ".", lastF = i === 1, leadU = b.units[0], ground = !lastF && quest === "escort" ? "a narrow stretch with a steep bank on one side, cover on the other and something blocking the way ahead" : theme.ground[lastF ? 1 : 0];
      var myBoss = lastF ? v.boss : "the " + leadU.name.toLowerCase(), group = b.units.filter(function(x){ return x.n > 1; })[0];
      e.list.forEach(function(x){ describe(x, lastF); });
      var w = function(t){ return fill(String(t)); };
      e.name = lastF ? (proper ? c.named.boss : title("the " + leadU.name.toLowerCase())) : i > 1 ? "Another Obstacle" : title(plural(foe.name).toLowerCase()) + (b.units[b.units.length - 1].n > 1 ? "" : " Attack");
      if(!lastF && b.units.length === 1 && b.units[0].n === 1) e.name = title("the " + leadU.name.toLowerCase());
      put(id, "Scene name", e.name, base + "name");
      var lower = function(x){ return x.replace(/^(\{?)(\w)/, function(m, a, b){ return a + b.toLowerCase(); }); };
      put(id, "Objective", "The party’s goal is to " + lower(lastF ? q.goal : q.objective), base + "objective");
      put(id, "Trigger", "The fight starts when " + lower(lastF ? q.start : q.trigger), base + "trigger");
      put(id, "Enemies", enemies(b), base + "monsters");
      put(id, lastF ? "Battlefield" : "Terrain", "The fight takes place " + (lastF ? "in {lair}: " : "near {site}: ") + ground + ".", base + "terrain");
      if(lastF) put(id, "Special mechanic: " + me.name, mechanic, base + "mechanic");
      put(id, "Tactics", tactics(b, lastF, theme, w, myBoss, group), base + "tactics");
      if(lastF) put(id, "Advantages earned earlier", win, base + "advantages");
      put(id, lastF ? "Alternate outcomes" : "Alternate approaches", lastF ? q.other : q.alt, base + "alternates");
      put(id, lastF ? "When it ends" : "Outcome", lastF ? (opts.reveal ? "The danger stops, and the party can look around {lair} safely. What they find is in the next scene." : "The danger stops, and the truth comes out. " + twist)
        : "If the party wins, the survivors run rather than fight to the death. If the party loses, they wake up nearby, missing something useful, and the trail is still there.", base + "outcome");
      if(!lastF) put(id, "Clue forward", i > 1 ? "The party gains something that makes the last fight easier, or learns what {boss} wants." : q.forward, base + "forward");
      e.list.forEach(function(x){ x.rows = scaling(x, opts.parties || [], c); });
    };
    fights(0, "combat1");
    put("escalation", "Scene name", q.escName, "scenes.escalation.name");
    put("escalation", "Read-aloud", "Describe the way into {lair}. It should be quieter than the players expect.");
    q.esc.forEach(function(x, i){ put("escalation", ["Complication","New information","What it adds up to"][i], x, "scenes.escalation.body"); });
    put("escalation", "Chance to prepare", q.prep + " In the last fight, it pays off like this: " + win, "scenes.escalation.body");
    for(var i = 2; i < a.encounters.length; i++) fights(i, "extra:" + a.encounters[i].id);
    fights(1, "climax");

    put("reveal", "What they learn", cause + " " + twist, "scenes.reveal.body");
    put("reveal", "How the clues connect", "It explains all three clues:\n\n- {sign1}\n- {sign2}\n- {sign3}", "scenes.reveal.body");

    put("conclusion", "Right away", mid === "ritual" || mid === "anchors" ? "With the magic broken, everything connected to it stops at once." : "With {boss} dealt with, {place} goes quiet for the first time in days.", "scenes.conclusion.body");
    put("conclusion", "Reactions", q.after.join(" "), "scenes.conclusion.body");
    put("conclusion", "One last sting", theme.sting, "scenes.conclusion.body");

    var gold = [[4, 30], [7, 75], [10, 200], [13, 500], [20, 1500]], gp = upTo(gold, level)[1] , xp = encs.reduce(function(n, e){ return n + e.use.xp; }, 0), each = Math.floor(xp / party);
    put("rewards", "Gold", txt(s.reward) && /\bgp\b|gold/i.test(s.reward) ? up(txt(s.reward)) + "." : gp + " gp each from {giver}.", "rewards.cash");
    put("rewards", "Item", txt(s.reward) && !/\bgp\b|gold/i.test(s.reward) ? up(txt(s.reward)) + "." : up(theme.prize) + ".", "rewards.items");
    put("rewards", "Favor", "One favor from {giver}, and a friendly welcome whenever the party is in {place}.", "rewards.social");
    put("rewards", "XP", xp.toLocaleString("en-US") + " XP for all the fights, or " + each.toLocaleString("en-US") + " each for a party of " + party + ". Give up to " + round5(each / 5) + " more each for clever play.", "rewards.xp");

    [["What happened at the start", v.sign1, "Found at {site}.", "The first witness describes it, if anyone asks."], ["Who or what is involved", v.sign2, "Found on the way to {lair}.", "One of the defeated {min} carries proof of it."], ["The truth", v.sign3, "Found in or near {lair}.", "{Giver} works it out when the party describes what they saw."]].forEach(function(x){
      item("quickref", "Clue: " + x[0], x[1] + " " + fill(x[2]) + " Or: " + fill(x[3]), "clues", { name:x[0], where:x[1] + " " + fill(x[2]), alt:fill(x[3]) });
    });
    q.detours.concat([["refuses the job", "The problem comes to them. The first {min1} turns up wherever the party is staying."]]).forEach(function(x){ item("quickref", "If the party " + x[0], fill(x[1]), "contingencies", { name:x[0], text:fill(x[1]) }); });

    var people = [giver ? { name:giver.name, role:giver.role ? up(giver.role) : "Quest giver", motivation:fill(q.why), relationship:"Hires the party.", secret:fill(q.hides), info:fill(q.known.join(" ")) } : { name:"", role:"Quest giver", motivation:fill(q.why), relationship:"Hires the party.", secret:fill(q.hides), info:fill(q.known.join(" ")) },
      { name:"", role:quest === "escort" || quest === "rescue" ? up(goal.target) : "A witness", motivation:quest === "escort" ? "Wants to get there on their own terms." : quest === "rescue" ? "Wants to get home, and to understand why this happened to them." : "Wants to be believed without getting into trouble.", relationship:fill(quest === "escort" ? "The party is responsible for getting them there." : quest === "rescue" ? "The one the party is looking for." : "Saw what happened at {site}."), secret:quest === "escort" || quest === "rescue" ? "Knows more about who’s after them than they’ve admitted." : "Left something out when they first told the story.", info:v.sign1 }];
    people.forEach(function(p){ item("npcs", p.name || p.role, [p.motivation, p.relationship, "Secret: " + p.secret].join(" "), "npcs", p); });

    encs.forEach(function(e, n){ e.use.units.forEach(function(u){ put("statblocks", u.name, (u.borrowed ? "Use the " + u.m.n + "’s stats (CR " + u.m.cr + ") under this name." : "Official stat block, CR " + u.m.cr + ".") + " " + (P.WATCH[u.m.n] ? up(P.WATCH[u.m.n]) + "." : "") + " “Use this fight” on the fight’s page adds it here."); }); });
    S.statblocks = (S.statblocks || []).filter(function(x, n, l){ return l.findIndex(function(y){ return y.label === x.label; }) === n; });
    put("scaling", "Filled in for you", "“Use this fight” on a fight’s page adds its enemy counts and HP here, for every party size and level.");
    put("scaling", "Advice for the DM", "For a party of three or fewer, leave out the reinforcements and let {boss} arrive alone. Allow a short rest after the first fight if anyone is below half their hit points.", "scalingNotes");

    var said = txt(s.puzzle), fit = PUZZLES.map(function(p){ return { p:p, n:said ? matches(p.words, said).length : 0 }; }).sort(function(x, y){ return y.n - x.n; });
    var puzzle = said && fit[0].n ? fit[0].p : PUZZLES[({ mystery:0, rescue:0, heist:1, fetch:2, hunt:1, defense:1, escort:2 }[quest] + seed) % PUZZLES.length];
    if(said) put("extras", "You asked for this puzzle", up(said) + (/[.!?]$/.test(said) ? "" : "."));
    item("extras", "Puzzle: " + puzzle.name, fill(puzzle.text(c)), "extras", { name:puzzle.name, text:fill(puzzle.text(c)) });
    item("extras", "Handout", fill("Write out something the players can hold, such as a page, a map or a letter, that hints at this: {sign3} One line should only make sense once they know the truth."), "extras", { name:"Handout", text:"Hints at this clue: " + v.sign3 });

    if(txt(a.avoid)) put("check", "Remember to avoid", up(txt(a.avoid)) + ".");
    return { theme:theme, auto:!a.theme || a.theme === first.id, sure:auto, words:(ranked.filter(function(r){ return r.t === theme; })[0] || { words:[] }).words.slice(0, 5), themes:P.THEMES.map(function(t){ return [t.id, t.name]; }), fights:encs, sections:S, cause:cause, twist:twist };
  }

  function enemies(b){ return b.units.map(function(u){ return u.n + " " + (u.n > 1 ? plural(u.name) : u.name); }).join("\n"); }

  /* One line on why this shape suits, and anything to watch out for. */
  function describe(b, last){
    var big = b.units[0], more = b.units.filter(function(u){ return u.n > 1; })[0];
    var WHY = { pack:"Several weak enemies make a quick first fight and let everyone do something.", crew:"One enemy worth talking to, with enough others to keep the whole party busy.", mixed:"Two kinds of enemy that need different answers.", lone:"Easy to run, and shows how dangerous this is early on.",
      boss:"The boss has help, so the party can’t simply surround it.", solo:"All the attention on one creature. It needs the special mechanic, or the party will take it down quickly.", pair:"Two threats at once, so the party has to split up or choose." };
    b.why = WHY[b.kind];
    b.watch = b.units.map(function(u){ return P.WATCH[u.m.n] ? u.name + ": " + P.WATCH[u.m.n] + "." : ""; }).filter(Boolean);
    if(b.pct < 60) b.watch.push("This is light for the party. Add another enemy, or start the fight with the party at a disadvantage.");
    b.enemies = enemies(b);
  }
  function tactics(b, last, theme, w, boss, group){
    var out = [];
    if(!last || group) out.push(theme.fight);
    if(last || b.units[0].n === 1) out.push(last ? theme.lead.replace(/^It\b/, up(boss)) : up(boss) + " holds back for a round, then goes for whoever seems to be in charge.");
    if(b.kind === "pair" && b.units[1]) out.push(up(boss) + " and the " + b.units[1].name.toLowerCase() + " cover each other. When one falls, the other gets reckless and attacks with advantage, and attacks against it have advantage too.");
    return w(out.join(" "));
  }

  return { plan:plan, stats:stats, kinds:KINDS };
})();
