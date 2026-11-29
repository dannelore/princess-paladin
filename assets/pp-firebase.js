/* ==========================================================================
   Princess & Paladin — shared Firebase config, and the sign-in
   /assets/pp-firebase.js

   One copy of the project config, used by every page that talks to
   Firestore. Load it right after the firebase-app-compat.js /
   firebase-firestore-compat.js / firebase-auth-compat.js CDN tags (all the
   same version) and before any script that does `firebase.initializeApp(...)`.

   This key is the public client config Firebase expects to ship to the
   browser. Access control lives in Firestore's security rules
   (/firestore.rules; the live copy, with the two Google accounts filled in,
   is in the Firebase console), not in keeping this value secret.

   THE SIGN-IN
   Only Danni and Brendon can read or write the database: the rules allow
   two Google accounts and nobody else. This file makes every page that uses
   the database ask for a Google sign-in the first time on a device; after
   that Firebase remembers it, so it never asks again unless you sign out.

   - It starts the app itself, so it can sign in before the page's own code
     runs, and makes the pages' own initializeApp calls hand back that same
     app instead of failing with "already exists".
   - Firestore waits for the remembered sign-in before its first request, so
     the pages' reads and listeners need no changes: they go out signed in.
   - Signed out, a full-page "Sign in with Google" card covers the page.
     Signing in checks the account is one of the two (a read the rules
     refuse otherwise), then reloads the page so everything starts signed in.
   - Signed in, the page's footer says who, with a Sign out button.
   - If the Firebase scripts didn't load (offline), it does nothing and the
     page carries on from its saved copy, as before.
   ========================================================================== */
window.PPFirebaseConfig = {
  apiKey: "AIzaSyAdNZBoh1pH80-ZFBbOlcrlsLdMi3D62Wg",
  authDomain: "princess-paladin.firebaseapp.com",
  projectId: "princess-paladin",
  storageBucket: "princess-paladin.firebasestorage.app",
  messagingSenderId: "282931655557",
  appId: "1:282931655557:web:cae6ccd23f32cb9be54aec",
  measurementId: "G-E5K2NMCR3Y"
};

(function(){
  var fb = window.firebase;
  if(!fb || !fb.initializeApp || !fb.auth) return;

  // Pages call firebase.initializeApp(config) themselves; the default app
  // already exists by then, so hand it back rather than throwing.
  var initializeApp = fb.initializeApp.bind(fb);
  fb.initializeApp = function(config, name){
    if(name === undefined && fb.apps.length) return fb.app();
    return initializeApp(config, name);
  };
  if(!fb.apps.length) initializeApp(window.PPFirebaseConfig);

  var auth = fb.auth();
  window.PPAuth = auth;

  var ERRORS = {
    'auth/popup-closed-by-user':      'The sign-in window was closed before it finished. Try again.',
    'auth/cancelled-popup-request':   'The sign-in window was closed before it finished. Try again.',
    'auth/popup-blocked':             'Your browser blocked the sign-in window. Allow pop-ups for this site, then try again.',
    'auth/network-request-failed':    'Couldn’t reach Google. Check the connection and try again.',
    'auth/unauthorized-domain':       'Sign-in isn’t set up for this address yet: add it under Authentication → Settings → Authorized domains in the Firebase console.',
    'auth/operation-not-allowed':     'Google sign-in isn’t switched on yet: turn it on under Authentication → Sign-in method in the Firebase console.'
  };

  function onReady(fn){
    if(document.body) fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function addStyles(){
    if(document.getElementById('pp-auth-css')) return;
    var css = document.createElement('style');
    css.id = 'pp-auth-css';
    css.textContent =
      '.pp-auth-gate{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:24px 16px;' +
        'background:var(--parchment,#FBF7F2);overflow:auto;font-family:var(--font-body,"Jost",system-ui,sans-serif);color:var(--ink,#2E241F)}' +
      '.pp-auth-card{width:100%;max-width:380px;text-align:center;background:var(--panel,#fff);border:1px solid var(--line,rgba(46,36,31,.12));' +
        'border-radius:var(--radius-lg,18px);box-shadow:var(--lift,0 10px 30px rgba(46,36,31,.08));padding:32px 26px 26px}' +
      '.pp-auth-card .pp-auth-emblem{display:flex;justify-content:center;gap:4px;margin-bottom:8px}' +
      '.pp-auth-card .pp-auth-emblem svg{width:40px;height:40px}' +
      '.pp-auth-card h1{font-family:var(--font-serif,"Cormorant Garamond",Georgia,serif);font-weight:600;font-size:2rem;margin:0 0 6px}' +
      '.pp-auth-card p{margin:0 0 20px;color:var(--ink-soft,#6B5E55);font-size:.95rem;line-height:1.5}' +
      '.pp-auth-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:46px;padding:10px 18px;' +
        'font:500 1rem var(--font-body,"Jost",system-ui,sans-serif);color:#1f1f1f;background:#fff;border:1px solid #747775;border-radius:999px;cursor:pointer}' +
      '.pp-auth-btn:hover{background:#f6f6f6}' +
      '.pp-auth-btn:disabled{opacity:.6;cursor:wait}' +
      '.pp-auth-btn svg{width:20px;height:20px;flex:none}' +
      '.pp-auth-err{min-height:1.4em;margin:14px 0 0!important;color:#A33A3A!important;font-size:.88rem!important}' +
      'html.pp-auth-locked,html.pp-auth-locked body{overflow:hidden}' +
      '.pp-signedin{margin:6px 0 0;font-size:.8rem;color:var(--ink-soft,#6B5E55)}' +
      '.pp-signedin button{font:inherit;color:inherit;text-decoration:underline;background:none;border:0;padding:0;margin-left:4px;cursor:pointer}';
    document.head.appendChild(css);
  }

  var GOOGLE_G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

  // the tiara and sword from every page's header
  var EMBLEM =
    '<svg viewBox="0 0 64 64" fill="none"><path d="M8 44 L4 20 L20 32 L32 12 L44 32 L60 20 L56 44 Z" fill="#E87CA6" stroke="#9C7440" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M8 44 H56" stroke="#9C7440" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="10" r="3.5" fill="#9C7440"/>' +
      '<circle cx="4" cy="18" r="3" fill="#9C7440"/><circle cx="60" cy="18" r="3" fill="#9C7440"/></svg>' +
    '<svg viewBox="0 0 64 64" fill="none"><g transform="translate(16,0)"><path d="M16 2 L20 6 L20 40 L16 46 L12 40 L12 6 Z" fill="#B23A3A" stroke="#7C1F2A" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<rect x="6" y="40" width="20" height="5" rx="1.5" fill="#9C7440" stroke="#7C5B30" stroke-width="1.2"/><rect x="14" y="45" width="4" height="15" rx="1.5" fill="#7C1F2A"/>' +
      '<circle cx="16" cy="60" r="3.4" fill="#9C7440" stroke="#7C5B30" stroke-width="1.2"/></g></svg>';

  var gate = null;
  function showGate(message){
    onReady(function(){
      addStyles();
      document.documentElement.classList.add('pp-auth-locked');
      if(!gate){
        gate = document.createElement('div');
        gate.className = 'pp-auth-gate';
        gate.setAttribute('role', 'dialog');
        gate.setAttribute('aria-modal', 'true');
        gate.setAttribute('aria-labelledby', 'pp-auth-title');
        gate.innerHTML =
          '<div class="pp-auth-card">' +
            '<div class="pp-auth-emblem" aria-hidden="true">' + EMBLEM + '</div>' +
            '<h1 id="pp-auth-title">Princess &amp; Paladin</h1>' +
            '<p>Sign in to come in. You only need to do this once on each device.</p>' +
            '<button type="button" class="pp-auth-btn">' + GOOGLE_G + '<span>Sign in with Google</span></button>' +
            '<p class="pp-auth-err" role="alert"></p>' +
          '</div>';
        document.body.appendChild(gate);
        gate.querySelector('.pp-auth-btn').addEventListener('click', signIn);
      }
      if(message !== undefined) gate.querySelector('.pp-auth-err').textContent = message;
      gate.querySelector('.pp-auth-btn').focus();
    });
  }

  function signIn(){
    var btn = gate.querySelector('.pp-auth-btn'), err = gate.querySelector('.pp-auth-err');
    btn.disabled = true; err.textContent = '';
    var provider = new fb.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    auth.signInWithPopup(provider)
      .then(function(result){ return checkMember(result.user); })
      .then(function(ok){ if(ok) location.reload(); else btn.disabled = false; })
      .catch(function(e){
        btn.disabled = false;
        err.textContent = ERRORS[e && e.code] || ('Sign-in didn’t work' + (e && e.code ? ' (' + e.code + ')' : '') + '. Try again.');
      });
  }

  // The rules refuse every read to an account that isn't one of the two, so
  // one read says whether this one is. Anything other than a refusal (no
  // connection, say) lets them in: the pages will sort themselves out.
  function checkMember(user){
    if(!fb.firestore) return Promise.resolve(true);
    return fb.firestore().collection('members').doc('check').get()
      .then(function(){ return true; })
      .catch(function(e){
        if(!e || e.code !== 'permission-denied') return true;
        var who = user && user.email ? user.email : 'That account';
        return auth.signOut().then(function(){
          gate.querySelector('.pp-auth-err').textContent =
            who + ' isn’t one of the castle’s accounts. Sign in with yours.';
          return false;
        });
      });
  }

  function showSignedIn(user){
    onReady(function(){
      var foot = document.querySelector('.pp-footer');
      if(!foot || foot.querySelector('.pp-signedin')) return;
      addStyles();
      var line = document.createElement('p');
      line.className = 'pp-signedin';
      var name = (user.displayName || user.email || 'you').split(' ')[0];
      line.appendChild(document.createTextNode('Signed in as ' + name + ' ·'));
      var out = document.createElement('button');
      out.type = 'button';
      out.textContent = 'Sign out';
      out.addEventListener('click', function(){ auth.signOut().then(function(){ location.reload(); }); });
      line.appendChild(out);
      foot.appendChild(line);
    });
  }

  auth.onAuthStateChanged(function(user){
    if(user) showSignedIn(user);
    else showGate();
  });
})();
