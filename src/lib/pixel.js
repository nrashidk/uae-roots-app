// Meta Pixel — uaeroots
//
// Dataset "uaeroots" (ID below), owned by the Usraty business portfolio and
// shared with ad account 932986313141771.
//
// Loaded from here rather than from a <script> in index.html, so that two
// rules hold in one place instead of depending on every page remembering
// them:
//
// 1. NO AUTOMATIC PageView. Meta's own snippet fires PageView the moment it
//    loads, reading whatever is in the address bar at that instant, and every
//    fbq event carries the current URL. On this app the address bar can hold
//    /share/<token>, and that token is a bearer credential for a tree that was
//    never published. An automatic PageView would hand a live credential to
//    Meta. Nothing is loaded and nothing is sent while such a path is open.
//
// 2. NO PARAMETERS, EVER. Events are bare counts. No name, email, phone, user
//    id, tree id or person data reaches any fbq call. Most of the people named
//    in these trees never signed up for anything and cannot be asked.

const PIXEL_ID = "2186215418639341";

// Deliberately kept in step with PUBLIC_PATH_PATTERNS in App.jsx, where a
// share token is matched as exactly 32 hex characters. If that format ever
// changes, change it here in the same commit.
const TOKEN_BEARING_PATH = /^\/share\/[a-f0-9]{32}$/;

let scriptLoaded = false;

// Fails CLOSED. If the path cannot be read for any reason, treat it as
// token-bearing: the cost of guessing this way is one missing PageView, and
// the cost of guessing the other way is a leaked credential.
function isTokenBearingPath() {
  try {
    return TOKEN_BEARING_PATH.test(window.location.pathname);
  } catch {
    return true;
  }
}

// Meta's standard loader, with its trailing fbq('track','PageView') removed —
// see rule 1 above. Kept otherwise verbatim so it stays recognisable.
function loadScript() {
  if (scriptLoaded) return;
  scriptLoaded = true;
  /* eslint-disable */
  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod
        ? n.callMethod.apply(n, arguments)
        : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = "2.0";
    n.queue = [];
    t = b.createElement(e);
    t.async = !0;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(
    window,
    document,
    "script",
    "https://connect.facebook.net/en_US/fbevents.js",
  );
  /* eslint-enable */
  window.fbq("init", PIXEL_ID);
}

function send(eventName) {
  if (typeof window === "undefined") return;
  if (isTokenBearingPath()) return;
  try {
    loadScript();
    window.fbq("track", eventName);
  } catch (error) {
    // Tracking must never break the app. A failed pixel is a lost metric; a
    // thrown error here would be a broken sign-in.
    console.error("[pixel] failed to send", eventName, error);
  }
}

// Fired on first render and on every route change, from PixelTracker.
export function trackPageView() {
  send("PageView");
}

// Fired ONLY where the server has said an account was actually created. The
// server is the authority here, not Firebase: isNewUser is derived from the
// users table, so someone returning through a different provider is not a
// sign-up. See api.auth.getToken and api.auth.verifySmsCode.
//
// KNOWN GAP: a sign-up completed while /share/<token> is still in the address
// bar is not counted, because send() refuses to fire there. Under-counting
// conversions is the right side to err on. The proper fix is to strip the
// token from the URL once it has been resolved, which would also stop it
// leaking through the Referer header to every third party — see the PR.
export function trackSignup() {
  send("CompleteRegistration");
}
