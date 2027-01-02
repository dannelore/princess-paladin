/* ==========================================================================
   Princess & Paladin — One-Shot Studio sync
   /dannelore/creation-castle/one-shot-studio/studio-sync.js

   The studio keeps every draft in this browser (localStorage, key
   danniOneShotStudio.v1) so it opens instantly and still works offline.
   This file copies those drafts to Firestore so the same library shows up
   on every device. It follows the Writing Room's pattern (/assets/pp-rp.js).

   STORAGE
   Firestore collection `oneshotstudio`, one document per adventure:

     adv-{id}   the whole adventure object, exactly as app.js keeps it

   One document each, so saving one draft never rewrites another, and no
   single document creeps toward Firestore's 1 MB ceiling.

   OUTBOX
   Every save and delete is listed in localStorage (oneshotstudio-v1-outbox)
   first, and crossed off only when Firestore confirms it. Anything still
   listed when the page next reaches Firestore is sent then, so work done
   offline is uploaded rather than overwritten by the older copy in the cloud.

   WHEN BOTH SIDES CHANGED
   Nothing is thrown away. If the same draft was changed on two devices, the
   newer save keeps the draft's place and the other version is kept beside
   it as a second draft, titled "… (copy from this device)" or
   "… (copy from another device)".

   Each upload checks the cloud copy first (a Firestore transaction), so a
   tab left open for days can't quietly overwrite newer work from the phone.

   Typing saves constantly, so each draft's upload waits until the typing
   pauses for a moment; the outbox entry is written straight away.
   Coming back to the tab re-reads the library, so changes made on another
   device show up without a reload.
   ========================================================================== */

window.StudioSync = (function(){
  "use strict";

  var COLLECTION = "oneshotstudio";
  var OUTBOX_KEY = "oneshotstudio-v1-outbox";
  var SYNCED_KEY = "oneshotstudio-v1-synced";   /* set once this device has reached Firestore */
  var DELAY      = 1200;                         /* ms of quiet before a draft uploads */

  var db = null, online = false, lastError = null, pending = 0, started = false, syncing = false;
  var loaded = false;  /* true once the library has been read from Firestore this visit */
  var known  = {};   /* id -> `updated` of the local copy last seen (to spot changes) */
  var base   = {};   /* id -> `updated` of the cloud copy last seen (to spot conflicts) */
  var timers = {};   /* id -> upload timer */
  var latest = {};   /* id -> newest adventure object waiting to upload */
  var hooks  = { getLocal: function(){ return []; }, apply: function(){}, addCopy: function(){}, newId: null };
  var statusEl = null;

  function key(id){ return "adv-" + id; }
  function idOf(k){ return k.slice(4); }
  function clean(a){ return JSON.parse(JSON.stringify(a)); }
  function sameContent(x, y){
    var a = clean(x), b = clean(y);
    delete a.updated; delete b.updated;
    return JSON.stringify(a) === JSON.stringify(b);
  }
  /* Never lower a base: a slow read can arrive after this device's own newer save. */
  function setBase(id, updated){
    var n = Number(updated || 0);
    if(!(Number(base[id] || 0) >= n)) base[id] = n;
  }
  function newId(){
    return hooks.newId ? hooks.newId() : Math.random().toString(36).slice(2, 9);
  }
  function copyOf(a, where){
    var c = clean(a);
    c.id = newId();
    c.title = (a.title || "Untitled One-Shot") + " (copy from " + where + ")";
    c.updated = Date.now();
    return c;
  }

  /* ---------------- outbox ---------------- */

  function readOutbox(){
    try{ return JSON.parse(localStorage.getItem(OUTBOX_KEY) || "{}") || {}; }
    catch(e){ return {}; }
  }
  function writeOutbox(box){
    try{ localStorage.setItem(OUTBOX_KEY, JSON.stringify(box)); }catch(e){}
  }
  function stamp(){ return new Date().toISOString() + "#" + Math.random().toString(36).slice(2, 6); }
  function outboxAdd(k, op){
    var box = readOutbox(), at = stamp();
    box[k] = { op: op, at: at };
    writeOutbox(box);
    return at;
  }
  /* Only cross it off if nothing newer has been queued for the same draft. */
  function outboxDone(k, at){
    var box = readOutbox();
    if(box[k] && box[k].at === at){ delete box[k]; writeOutbox(box); }
  }

  /* ---------------- status line ---------------- */

  function say(text, state){
    if(!statusEl) statusEl = document.getElementById("autosave");
    if(!statusEl) return;
    statusEl.textContent = text;
    if(state) statusEl.setAttribute("data-sync", state); else statusEl.removeAttribute("data-sync");
  }

  function refresh(){
    if(!db){
      return say(lastError === "permission-denied"
        ? "Not signed in — sign in to sync"
        : "Offline — saved on this device", "error");
    }
    if(lastError === "permission-denied"){
      return say(loaded ? "Firestore refused that save — check the rules"
                        : "Not signed in — sign in to sync", "error");
    }
    if(pending > 0 || Object.keys(timers).length) return say("Saving…", "saving");
    if(Object.keys(readOutbox()).length || !online) return say("Saved on this device — will sync", "error");
    say("Saved to the castle");
  }

  /* ---------------- writes ---------------- */

  function track(promise, k, at){
    pending++;
    refresh();
    var slow = setTimeout(function(){ if(pending > 0){ online = false; refresh(); } }, 4000);
    return promise.then(function(){
      online = true; lastError = null;
      outboxDone(k, at);
    }).catch(function(err){
      console.error("One-Shot Studio: sync to Firestore failed:", err);
      online = false; lastError = (err && err.code) || null;
    }).then(function(){
      clearTimeout(slow);
      pending = Math.max(0, pending - 1);
      refresh();
    });
  }

  /* Upload one draft. If the cloud copy changed since this device last saw
     it, that newer version is kept too, as a separate draft. */
  function upload(id){
    clearTimeout(timers[id]); delete timers[id];
    var a = latest[id]; delete latest[id];
    if(!a || !db){ refresh(); return Promise.resolve(); }
    /* Until the library has been read this visit there is nothing to check
       the cloud copy against; the outbox keeps it, and the read sends it. */
    if(!loaded){ refresh(); sync(); return Promise.resolve(); }
    var k = key(id), box = readOutbox();
    var at = box[k] ? box[k].at : outboxAdd(k, "set");
    var ref = db.collection(COLLECTION).doc(k);
    var saved = null;
    var work = db.runTransaction(function(t){
      saved = null;
      return t.get(ref).then(function(snap){
        var theirs = snap.exists ? snap.data() : null;
        if(theirs && Number(theirs.updated || 0) > Number(base[id] || 0) && !sameContent(theirs, a)){
          saved = copyOf(theirs, "another device");
          t.set(db.collection(COLLECTION).doc(key(saved.id)), clean(saved));
        }
        t.set(ref, clean(a));
      });
    }).then(function(){
      setBase(id, a.updated);
      if(saved){
        setBase(saved.id, saved.updated);
        known[saved.id] = saved.updated;
        hooks.addCopy(saved);
      }
    });
    return track(work, k, at);
  }

  function remove(id){
    clearTimeout(timers[id]); delete timers[id]; delete latest[id];
    var k = key(id), at = outboxAdd(k, "delete");
    delete base[id];
    if(!db){ refresh(); return Promise.resolve(); }
    return track(db.collection(COLLECTION).doc(k).delete(), k, at);
  }

  /* Called by app.js every time it saves. Works out what changed since the
     last call by comparing each draft's `updated` stamp. */
  function changed(adventures){
    var seen = {};
    (adventures || []).forEach(function(a){
      if(!a || !a.id) return;
      seen[a.id] = true;
      if(known[a.id] === a.updated) return;
      known[a.id] = a.updated;
      latest[a.id] = a;
      outboxAdd(key(a.id), "set");
      clearTimeout(timers[a.id]);
      timers[a.id] = setTimeout(function(){ upload(a.id); }, DELAY);
    });
    Object.keys(known).forEach(function(id){
      if(seen[id]) return;
      delete known[id];
      remove(id);
    });
    refresh();
  }

  /* Leaving the page or the tab: send whatever is still waiting on its
     timer. With offline persistence on, Firestore queues it at once; if not,
     the outbox still has it for next time. */
  function flush(){ Object.keys(timers).forEach(upload); }

  /* ---------------- load + merge ---------------- */

  /* Merge this device's drafts into what Firestore sent.
     Returns { list, uploads, copies }: the merged library, the writes to
     start, and how many of this device's versions were kept as copies. */
  function reconcile(docs, local, box, everSynced){
    var mine = {};
    (local || []).forEach(function(a){ if(a && a.id) mine[key(a.id)] = a; });

    /* A device that has never reached Firestore treats its whole library
       as waiting to upload. */
    if(!everSynced){
      Object.keys(mine).forEach(function(k){ if(!box[k]) box[k] = { op: "set", at: "" }; });
    }

    var uploads = [], copies = 0;
    Object.keys(box).forEach(function(k){
      var job = box[k];
      if(job.op === "delete"){
        delete docs[k];
        uploads.push({ op: "delete", k: k, at: job.at });
        return;
      }
      var a = mine[k];
      if(!a){ uploads.push({ op: "done", k: k, at: job.at }); return; }
      var theirs = docs[k];
      if(theirs && Number(theirs.updated || 0) > Number(a.updated || 0)){
        if(!sameContent(theirs, a)){
          var c = copyOf(a, "this device");
          docs[key(c.id)] = c;
          copies++;
          uploads.push({ op: "set", k: key(c.id), at: "", doc: c });
        }
        uploads.push({ op: "done", k: k, at: job.at });
        return;
      }
      docs[k] = a;
      uploads.push({ op: "set", k: k, at: job.at, doc: a });
    });

    var list = Object.keys(docs).map(function(k){ return docs[k]; })
      .filter(function(a){ return a && a.id; })
      .sort(function(x, y){ return (Number(y.updated) || 0) - (Number(x.updated) || 0); });
    return { list: list, uploads: uploads, copies: copies };
  }

  /* Read the whole library from Firestore and merge it with this device's. */
  async function sync(){
    if(!db || syncing) return;
    syncing = true;
    try{
      flush();
      var snap = await db.collection(COLLECTION).get();
      var docs = {};
      snap.forEach(function(d){ docs[d.id] = d.data(); });
      online = !(snap.metadata && snap.metadata.fromCache);
      lastError = null;

      var remote = {};
      Object.keys(docs).forEach(function(k){ remote[idOf(k)] = docs[k].updated; });

      var ever = false;
      try{ ever = !!localStorage.getItem(SYNCED_KEY); }catch(e){}
      var box = readOutbox();
      var waiting = {};
      Object.keys(box).forEach(function(k){ waiting[k] = true; });
      var r = reconcile(docs, hooks.getLocal() || [], box, ever);

      /* The cloud copies this device now agrees with. A draft this device is
         about to upload keeps the cloud version it is replacing as its base,
         so the upload's own check still sees any newer one. */
      r.list.forEach(function(a){
        known[a.id] = a.updated;
        if(remote[a.id] !== undefined) setBase(a.id, remote[a.id]);
      });
      Object.keys(known).forEach(function(id){
        if(!r.list.some(function(a){ return a.id === id; })) delete known[id];
      });

      hooks.apply(r.list, r.copies);

      r.uploads.forEach(function(u){
        var ref = db.collection(COLLECTION).doc(u.k);
        if(u.op === "delete") track(ref.delete(), u.k, u.at);
        else if(u.op === "set"){
          var at = u.at || outboxAdd(u.k, "set");
          var d = u.doc;
          track(ref.set(clean(d)).then(function(){ setBase(d.id, d.updated); }), u.k, at);
        }
        else outboxDone(u.k, u.at);
      });
      loaded = true;
      if(online){ try{ localStorage.setItem(SYNCED_KEY, new Date().toISOString()); }catch(e){} }
    }catch(err){
      console.error("One-Shot Studio: couldn't read the library from Firestore:", err);
      lastError = (err && err.code) || null;
      online = false;
    }finally{
      syncing = false;
      refresh();
    }
  }

  /* Start syncing.
       getLocal()           -> the library app.js has right now
       apply(list, copies)  -> replace app.js's library with the merged one
       addCopy(adventure)   -> add a draft kept from another device
       newId()              -> app.js's id maker */
  async function start(opts){
    if(started) return;
    started = true;
    Object.keys(opts || {}).forEach(function(n){ if(opts[n]) hooks[n] = opts[n]; });
    (hooks.getLocal() || []).forEach(function(a){ if(a && a.id) known[a.id] = a.updated; });
    say("Loading…", "saving");
    try{
      var fb = window.firebase;
      if(!fb || !fb.firestore) throw new Error("Firebase didn't load");
      if(!fb.apps.length) fb.initializeApp(window.PPFirebaseConfig);
      db = fb.firestore();
      if(db.enablePersistence){
        try{ await db.enablePersistence({ synchronizeTabs: true }); }catch(e){ /* already on, or not supported */ }
      }
    }catch(err){
      console.error("One-Shot Studio: Firestore unavailable, working from this device's copy:", err);
      lastError = (err && err.code) || null;
      db = null;
      refresh();
      return;
    }
    await sync();
  }

  window.addEventListener("pagehide", flush);
  window.addEventListener("online", function(){ sync(); });
  document.addEventListener("visibilitychange", function(){
    if(document.visibilityState === "hidden") flush();
    else sync();
  });

  return { start: start, changed: changed, flush: flush, sync: sync, _reconcile: reconcile };
})();
