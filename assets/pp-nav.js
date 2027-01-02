/* ==========================================================================
   Princess & Paladin — site navigation
   /assets/pp-nav.js

   One file that owns the whole site map. Every page gets the same sticky
   ribbon the quest log uses, with a dropdown under each folder listing its
   subpages.

   Add it to a page with one line, just before </body>:

     <script src="/assets/pp-nav.js" defer></script>

   The script does the rest:

     - If the page already has <header class="pp-ribbon">, it leaves the
       ribbon alone and only rewrites the six links inside its .pp-nav.
     - If it doesn't, it builds one, drops it in at the top of <body>, and
       moves the page's existing .pp-nav into it. Folder index pages keep
       their hero underneath.

   Optional attributes on <body> set what the ribbon says:

     data-nav-eyebrow="Castle Keep"     small gold line
     data-nav-title="Meal Planner"      the page name

   Left off, it works them out from DIRECTORY and the page's own title.

   TWO LEVELS, TWO NAVS
   The site map is folders -> sections -> pages, and each level drives one
   piece of chrome:

     ribbon dropdown  lists a folder's SECTION INDEXES only. It's there to get
                      you across the site, so it stays short — a folder with
                      one section (Templates, Paladin) gets a plain link and
                      no menu at all. Princess, Castle Keep and Side Quests
                      have enough sections to be worth a dropdown.

     mini navbar      the row under the ribbon. Lists the section you're
                      standing in: its index first, then its pages. This is
                      how you move WITHIN a section, and it's the pattern the
                      meal planner already used by hand.

   ADDING A PAGE
   Add it to the right section's `pages` below. It appears in that section's
   mini navbar and on /templates/links/. Nothing else to edit — and it does
   NOT clutter the dropdown, which is the point of the split.
   ========================================================================== */

window.PPNav = (function(){
  "use strict";

  /* ------------------------------------------------------------------
     THE SITE MAP
     `nav:false` keeps a folder out of the ribbon but still lists it on
     the links page. The Archive is the only one of those — finished
     quests live there, reached from the home page, not the site nav.
     ------------------------------------------------------------------ */
  var DIRECTORY = [
    {
      key: 'home', label: 'Home', href: '/', nav: true,
      sections: [
        { name:'Home', href:'/', indexLabel:'Home',
          note:'Welcome, wedding countdown, folder cards', pages:[] }
      ]
    },

    {
      key: 'quest-log', label: 'Quest Log', href: '/quest-log/', nav: true,
      sections: [
        { name:'Quest Log', href:'/quest-log/', indexLabel:'Quest Board',
          note:'Dailies, to-dos and projects', pages:[
          { label:'Pets',         href:'/quest-log/pets.html',     note:'Companions, closet and shop' },
          { label:'Monsters',     href:'/quest-log/monsters.html', note:'Shared HP bar and drop tables' },
          { label:'Fitting Room', href:'/quest-log/fit.html',      note:'Tune garment fit per stage' }
        ]}
      ]
    },

    {
      key: 'dannelore', label: 'Princess', href: '/dannelore/', nav: true,
      sections: [
        { name:'Dannelore', href:'/dannelore/', indexLabel:'Dannelore',
          note:"Danni's landing page", pages:[] },

        { name:'Self-Care', href:'/dannelore/self-care/', indexLabel:'Self-Care',
          note:'The three routines', pages:[
          { label:'Morning Office', href:'/dannelore/self-care/morning-office.html', note:'Wake-up flowchart' },
          { label:'Evening Office', href:'/dannelore/self-care/evening-office.html', note:'Wind-down flowchart' },
          { label:'Skincare',       href:'/dannelore/self-care/skincare.html',       note:'Products and order' }
        ]},

        { name:'The Writing Room', href:'/dannelore/rp/', indexLabel:'Scenes',
          note:'Solo roleplay — scenes, threads and posts', pages:[
          { label:'Cast',     href:'/dannelore/rp/cast.html',     note:'Character sheets and face claims' },
          { label:'Wiki',     href:'/dannelore/rp/wiki.html',     note:'Places, things and lore, with backlinks' },
          { label:'Timeline', href:'/dannelore/rp/timeline.html', note:'Every thread, in story order' }
        ]},

        /* Creation Castle holds Danni's making tools. It has no hub page yet,
           so the section opens straight onto its one tool. */
        { name:'Creation Castle', href:'/dannelore/creation-castle/one-shot-studio/', indexLabel:'One-Shot Studio',
          note:'Draft, balance and export D&D one-shots', pages:[] }
      ]
    },

    {
      key: 'vmprman', label: 'Paladin', href: '/vmprman/', nav: true,
      sections: [
        { name:'Paladin', href:'/vmprman/', indexLabel:'Paladin',
          note:"Brendon's landing page", pages:[
          { label:'Quest Log', href:'/vmprman/quest-log/', note:"Brendon's board — same files, ?who=brendon" }
        ]}
      ]
    },

    /* Meal Planner is a section of its own so it's in the Castle Keep
       dropdown, one tap from anywhere. The two recipe pages go with it:
       all three work off the same recipes. */
    {
      key: 'castle', label: 'Castle Keep', href: '/castle/', nav: true,
      sections: [
        { name:'Castle Keep', href:'/castle/', indexLabel:'Castle Keep',
          note:'Household tools', pages:[] },

        { name:'Meal Planner', href:'/castle/meal-planner.html', indexLabel:'Meal Planner',
          note:'Week plan and shopping list', pages:[
          { label:'Recipe Book',         href:'/castle/recipe-book.html',         note:'Everything we cook' },
          { label:'Recipe Construction', href:'/castle/recipe-construction.html', note:'Build a new recipe entry' }
        ]},

        { name:'Cleaning Schedule', href:'/castle/cleaning-schedule.html', indexLabel:'Cleaning Schedule',
          note:'Who does what, and when', pages:[] },

        { name:'Skylight Events', href:'/castle/skylight.html', indexLabel:'Skylight Events',
          note:'Send a list of events to the Skylight calendar', pages:[] }
      ]
    },

    /* Each quest family is its own section, with the parent quest as the
       section index. The URLs stay flat in /side-quests/ — the families only
       exist here, so a child like Classics sits under Reading in the nav
       without moving. The hub shows the same families as cards.
       Game Quest's children are the exception: they live in their own
       folders under /side-quests/game-quest/, because Danni asked for
       Dreamlight Valley there. */
    {
      key: 'side-quests', label: 'Side Quests', href: '/side-quests/', nav: true,
      sections: [
        { name:'Side Quests', href:'/side-quests/', indexLabel:'Side Quests',
          note:'The tile grid', pages:[] },

        { name:'Honeymoon Adventure', href:'/side-quests/honeymoon-adventure.html', indexLabel:'Honeymoon Adventure',
          note:'Twelve days around the British Isles', pages:[] },

        { name:'Bucket Quest', href:'/side-quests/bucket-quest.html', indexLabel:'Bucket Quest',
          note:'Couples bucket list and its timeline', pages:[] },

        { name:'Game Quest', href:'/side-quests/game-quest.html', indexLabel:'Game Quest',
          note:'The backlog', pages:[
          { label:'Dreamlight Valley', href:'/side-quests/game-quest/ddv/', note:'Every DDV quest, the to-do list, the Quest Flow and what is still locked' },
          { label:'LEGO Harry Potter', href:'/side-quests/game-quest/lego-hp/', note:'Years 1–4 and 5–7 to 100%: every level, collectible, character and trophy' },
          /* Hidden for now (Danni, Dec 2026). The page is still there; uncomment
             this and drop `hidden` on its hub card to bring it back.
          { label:'The Dark Urge Run', href:'/side-quests/game-quest/bg3/', note:"A Baldur's Gate 3 route as the Dark Urge, in under 60 hours" }, */
        ]},

        /* Flight Rising is a Game Quest child, but gets a section of its own
           so it's in the dropdown and the Nest Calendar sits under it. */
        { name:'Flight Rising', href:'/side-quests/game-quest/flight-rising/', indexLabel:'Flight Rising',
          note:"Danni's and Brendon's dragons and their family trees", pages:[
          { label:'Nest Calendar', href:'/side-quests/game-quest/flight-rising/calendar.html', note:'Who is in each nest, and who is free to breed, day by day' }
        ]},

        { name:'Reading Quest', href:'/side-quests/reading-quest.html', indexLabel:'Reading Quest',
          note:'The to-be-read pile, and everything read', pages:[
          { label:'Classics Quest', href:'/side-quests/classics-quest.html', note:'A hundred classics, A to Z' },
          { label:'Library Quest',  href:'/side-quests/library-quest.html',  note:'Every book we own, on the way to a thousand' }
        ]},

        { name:'Couch Quest', href:'/side-quests/couch-quest.html', indexLabel:'Couch Quest',
          note:'Watch list', pages:[
          /* `season` keeps it out of the mini navbar outside those dates
             (MM-DD/MM-DD) — see inSeason(). It's still on the links page. */
          { label:'Spooky Quest',  href:'/side-quests/spooky-quest.html',  note:'1 September – 31 October',
            season:'09-01/10-31' },
          { label:'Watch History', href:'/side-quests/watch-history.html', note:'Every watch list, in the order you finished them' }
        ]},

        /* Holiday Quest sits with Couch Quest on the hub, but gets a section
           of its own here so Plans and Gifts are one tap from the dropdown.
           All three are tabs on one page, picked by the #hash. */
        { name:'Holiday Quest', href:'/side-quests/holiday-quest.html', indexLabel:'Watch list',
          note:'1 November – 31 December', pages:[
          { label:'Plans', href:'/side-quests/holiday-quest.html#plans', note:'Holiday plans — password' },
          { label:'Gifts', href:'/side-quests/holiday-quest.html#gifts', note:'Gift lists, with a secret one each — password' }
        ]}
      ]
    },

    {
      key: 'templates', label: 'Templates', href: '/templates/', nav: true,
      sections: [
        { name:'Templates', href:'/templates/', indexLabel:'Components',
          note:'Emblem markup and shared pieces', pages:[
          { label:'Link Directory', href:'/templates/links/', note:'Every page on the site, with copy buttons' }
        ]}
      ]
    },

    /* Out of the ribbon on purpose — see the note at the top of DIRECTORY.
       Archived quests keep their original URLs, so links people saved
       still work; they're only listed here. */
    {
      key: 'archive', label: 'Archive', href: '/archive/', nav: false,
      sections: [
        { name:'Archive', href:'/archive/', indexLabel:'The Archive',
          note:'Finished quests, kept as they were', pages:[] },

        /* A finished season, not a retired page: Spooky Quest stays under
           Couch Quest for next year. ?year= opens it on that season. */
        { name:'Spooky Season 2026', href:'/side-quests/spooky-quest.html?year=2026', indexLabel:'Spooky Season 2026',
          note:'Sep 1 – Oct 31 2026, nineteen films', pages:[] },

        { name:'The Bach', href:'/bach/', indexLabel:'The Bach',
          note:'Party plan, Oct 9–11 2026', pages:[
          { label:'Drag Show',    href:'/bach/dragshow.html',    note:'' },
          { label:'Smarty Pants', href:'/bach/smartypants.html', note:'' }
        ]}
      ]
    }
  ];

  /* The canonical emblem. Copied verbatim from /templates/ — never redraw it. */
  var EMBLEM =
    '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M8 44 L4 20 L20 32 L32 12 L44 32 L60 20 L56 44 Z" fill="#E87CA6" stroke="#9C7440" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M8 44 H56" stroke="#9C7440" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="32" cy="10" r="3.5" fill="#9C7440"/>' +
      '<circle cx="4" cy="18" r="3" fill="#9C7440"/>' +
      '<circle cx="60" cy="18" r="3" fill="#9C7440"/>' +
    '</svg>' +
    '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<g transform="translate(16,0)">' +
        '<path d="M16 2 L20 6 L20 40 L16 46 L12 40 L12 6 Z" fill="#B23A3A" stroke="#7C1F2A" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<rect x="6" y="40" width="20" height="5" rx="1.5" fill="#9C7440" stroke="#7C5B30" stroke-width="1.2"/>' +
        '<rect x="14" y="45" width="4" height="15" rx="1.5" fill="#7C1F2A"/>' +
        '<circle cx="16" cy="60" r="3.4" fill="#9C7440" stroke="#7C5B30" stroke-width="1.2"/>' +
      '</g>' +
    '</svg>';

  /* ---------------- helpers ---------------- */

  function esc(s){
    return String(s == null ? '' : s)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  /* "/castle/index.html" and "/castle/" are the same place. So are
     "/side-quests/couch-quest" and "/side-quests/couch-quest.html" — the
     side-quests index links to the extensionless form. */
  function normalize(path){
    var p = String(path || '/').split('#')[0].split('?')[0];
    p = p.replace(/index\.html$/, '');
    p = p.replace(/\.html$/, '');
    if(p.length > 1 && p.charAt(p.length-1) === '/') p = p.slice(0, -1);
    return p === '' ? '/' : p;
  }

  function here(){ return normalize(location.pathname); }

  /* Holiday Quest's Plans and Gifts are tabs on one page, so their links
     differ only by #hash. A link with a hash is current when the hash
     matches; the plain link is current when no hash link is. */
  function hashOf(href){
    var i = String(href || '').indexOf('#');
    return i < 0 ? '' : String(href).slice(i);
  }
  function isHere(href, siblings){
    if(normalize(href) !== here()) return false;
    var h = hashOf(href);
    if(h) return location.hash === h;
    return !(siblings || []).some(function(p){
      return normalize(p.href) === here() && hashOf(p.href) && location.hash === hashOf(p.href);
    });
  }

  /* A page with season:'MM-DD/MM-DD' is only in season between those dates,
     both ends included. Anything without one always is. */
  function inSeason(p){
    if(!p.season) return true;
    var r = p.season.split('/'), d = new Date();
    var mmdd = ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    return mmdd >= r[0] && mmdd <= r[1];
  }

  /* Every destination in a folder, section indexes included, in menu order. */
  function pagesOf(folder){
    var out = [];
    (folder.sections || []).forEach(function(sec){
      out.push(indexPage(sec));
      (sec.pages || []).forEach(function(p){ out.push(p); });
    });
    return out;
  }

  /* A section's own index, shaped like a page so both navs and the links
     page can treat it as one. */
  function indexPage(sec){
    return { label: sec.indexLabel || sec.name, href: sec.href, note: sec.note || '' };
  }

  /* The section you're standing in. Longest matching href wins, so
     /dannelore/rp/cast.html resolves to The Writing Room, not Dannelore. */
  function currentSection(folder){
    var path = here(), best = null;
    (folder.sections || []).forEach(function(sec){
      var base = normalize(sec.href);
      var owns = path === base ||
                 path.indexOf(base === '/' ? '/' : base + '/') === 0 ||
                 (sec.pages || []).some(function(p){ return normalize(p.href) === path; });
      if(!owns) return;
      if(!best || normalize(sec.href).length > normalize(best.href).length) best = sec;
    });
    return best;
  }

  /* Which folder are we standing in? Longest matching prefix wins, so
     /dannelore/rp/cast.html lands on Princess, not Home. */
  function currentFolder(){
    var path = here(), best = null;
    DIRECTORY.forEach(function(f){
      var base = normalize(f.href);
      if(base === '/') return;
      if(path === base || path.indexOf(base + '/') === 0){
        if(!best || base.length > normalize(best.href).length) best = f;
      }
    });
    return best || DIRECTORY[0];
  }

  function currentPage(){
    var path = here(), found = null;
    DIRECTORY.forEach(function(f){
      pagesOf(f).forEach(function(p){
        /* the first match wins, and a #tab link never names the page */
        if(!found && !hashOf(p.href) && normalize(p.href) === path) found = p;
      });
    });
    return found;
  }

  /* Brendon's log is the same set of files with ?who=brendon on the end.
     Losing that on a nav click would drop him into Danni's board, so it
     rides along on anything under /quest-log/. */
  function withWho(href){
    var who = '';
    try{ who = new URLSearchParams(location.search).get('who') || ''; }catch(e){}
    if(!who || who.toLowerCase() !== 'brendon') return href;
    if(normalize(href).indexOf('/quest-log') !== 0) return href;
    return href + (href.indexOf('?') > -1 ? '&' : '?') + 'who=brendon';
  }

  /* ---------------- the nav itself ---------------- */

  function navHTML(){
    var path = here();
    var folder = currentFolder();
    var html = '';

    DIRECTORY.filter(function(f){ return f.nav !== false; }).forEach(function(f){
      var sections = f.sections || [];
      var isCurrent = f.key === folder.key;

      /* One section means the menu would hold a single item that repeats the
         folder link. Those folders are a plain pill; their pages live in the
         mini navbar instead. */
      var hasMenu = sections.length > 1;

      html += '<div class="pp-navitem' + (hasMenu ? ' has-menu' : '') + '">';
      html += '<a href="' + esc(withWho(f.href)) + '"' +
              (isCurrent ? ' aria-current="page"' : '') + '>' + esc(f.label) + '</a>';

      if(hasMenu){
        html += '<button class="pp-navcaret" type="button" aria-expanded="false" ' +
                'aria-label="' + esc(f.label) + ' sections"><span></span></button>';
        html += '<div class="pp-dropdown" role="group" aria-label="' + esc(f.label) + ' sections">';

        sections.forEach(function(sec){
          /* Marked current for the whole section, not just its index page —
             standing on Pets should light up Quest Log. */
          var inHere = normalize(sec.href) === path ||
                       (sec.pages || []).some(function(p){ return normalize(p.href) === path; });
          html += '<a href="' + esc(withWho(sec.href)) + '"' +
                  (inHere ? ' aria-current="page"' : '') + '>' + esc(sec.name) + '</a>';
        });

        html += '</div>';
      }
      html += '</div>';
    });

    return html;
  }

  /* ---------------- the mini navbar ----------------
     The section you're in: its index, then its pages, then an exit back up to
     the folder when the section isn't the folder root. Returns '' when the
     section has no pages, because a one-item nav is just noise. */
  function subnavHTML(){
    var folder = currentFolder();
    var sec = currentSection(folder);
    if(!sec || !(sec.pages || []).length) return '';

    /* A seasonal page drops out when its season is over, unless you're
       standing on it — then it stays so the bar still shows where you are. */
    var rows = [indexPage(sec)].concat(sec.pages).filter(function(p){
      return inSeason(p) || normalize(p.href) === here();
    });
    var html = '';

    rows.forEach(function(p){
      var on = isHere(p.href, rows);
      html += '<a href="' + esc(withWho(p.href)) + '"' +
              (on ? ' aria-current="page"' : '') + '>' + esc(p.label) + '</a>';
    });

    if(normalize(sec.href) !== normalize(folder.href)){
      html += '<span class="spacer"></span>' +
              '<a class="exit" href="' + esc(withWho(folder.href)) + '">&larr; ' +
              esc(folder.label) + '</a>';
    }

    return html;
  }

  function ribbonHTML(eyebrow, title){
    return '' +
      '<div class="pp-ribbon-inner">' +
        '<a class="pp-ribbon-mark" href="/" aria-label="Princess &amp; Paladin home">' +
          '<span class="pp-emblem pp-emblem-sm" style="margin:0;">' + EMBLEM + '</span>' +
        '</a>' +
        '<div class="pp-ribbon-titles">' +
          '<span class="pp-ribbon-eyebrow">' + esc(eyebrow) + '</span>' +
          '<span class="pp-ribbon-title">' + esc(title) + '</span>' +
        '</div>' +
        '<nav class="pp-nav" aria-label="Main navigation"></nav>' +
      '</div>';
  }

  /* ---------------- dropdown behaviour ----------------
     Hover opens it on a mouse. A tap on the caret opens it on a phone,
     where hover doesn't exist. Clicking the folder name itself always
     just goes to the folder. */
  function wireDropdowns(root){
    function closeAll(except){
      root.querySelectorAll('.pp-navitem.is-open').forEach(function(el){
        if(el === except) return;
        el.classList.remove('is-open');
        var c = el.querySelector('.pp-navcaret');
        if(c) c.setAttribute('aria-expanded','false');
      });
    }

    root.addEventListener('click', function(e){
      var caret = e.target.closest('.pp-navcaret');
      if(!caret) return;
      e.preventDefault();
      var item = caret.closest('.pp-navitem');
      var open = item.classList.toggle('is-open');
      caret.setAttribute('aria-expanded', open ? 'true' : 'false');
      closeAll(item);
    });

    document.addEventListener('click', function(e){
      if(!e.target.closest || !e.target.closest('.pp-navitem')) closeAll(null);
    });

    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape') closeAll(null);
    });
  }

  /* ---------------- mount ---------------- */

  function titleFor(){
    var body = document.body;
    var eyebrow = body.getAttribute('data-nav-eyebrow');
    var title   = body.getAttribute('data-nav-title');
    if(eyebrow && title) return { eyebrow: eyebrow, title: title };

    var folder = currentFolder();
    var page   = currentPage();
    var heroTitle = document.querySelector('.pp-title, h1.site-title, .title');

    return {
      eyebrow: eyebrow || (folder.key === 'home' ? 'Princess & Paladin' : folder.label),
      title:   title   || (page ? page.label
                                : (heroTitle ? heroTitle.textContent.trim()
                                             : document.title.split('·')[0].trim()))
    };
  }

  function mount(){
    if(!document.body) return;

    var ribbon = document.querySelector('header.pp-ribbon');

    if(!ribbon){
      /* No ribbon on this page yet — build one and move the hero's nav in. */
      var t = titleFor();
      ribbon = document.createElement('header');
      ribbon.className = 'pp-ribbon';
      ribbon.innerHTML = ribbonHTML(t.eyebrow, t.title);
      document.body.insertBefore(ribbon, document.body.firstChild);

      /* The hero keeps its emblem, title and tagline; the old pill row
         goes, because the ribbon is carrying it now. */
      document.querySelectorAll('nav.pp-nav').forEach(function(n){
        if(!ribbon.contains(n)) n.parentNode.removeChild(n);
      });
    }

    var inner = ribbon.querySelector('.pp-ribbon-inner');

    var nav = ribbon.querySelector('nav.pp-nav');
    if(!nav){
      nav = document.createElement('nav');
      nav.className = 'pp-nav';
      nav.setAttribute('aria-label','Main navigation');
      inner.appendChild(nav);
    }

    nav.innerHTML = navHTML();
    wireDropdowns(nav);

    /* ---- mini navbar ----
       Several pages carried a hand-written .pp-subnav in their body. Those
       are now generated, so any copy sitting outside the ribbon is a leftover
       and would render twice. Drop it. */
    document.querySelectorAll('nav.pp-subnav').forEach(function(n){
      if(!ribbon.contains(n)) n.parentNode.removeChild(n);
    });

    var rows = subnavHTML();
    var sub = ribbon.querySelector('nav.pp-subnav');

    if(!rows){
      if(sub) sub.parentNode.removeChild(sub);
      return;
    }

    if(!sub){
      sub = document.createElement('nav');
      sub.className = 'pp-subnav pp-ribbon-sections';
      inner.appendChild(sub);
    } else {
      sub.classList.add('pp-ribbon-sections');
    }
    sub.setAttribute('aria-label', 'Section navigation');
    sub.innerHTML = rows;

    /* A tab switch on the same page only changes the #hash, so the
       highlighted link has to follow it. */
    window.addEventListener('hashchange', function(){ sub.innerHTML = subnavHTML(); });
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }

  return {
    DIRECTORY: DIRECTORY,
    EMBLEM: EMBLEM,
    normalize: normalize,
    pagesOf: pagesOf,
    indexPage: indexPage,
    currentFolder: currentFolder,
    currentSection: currentSection,
    mount: mount
  };
})();
