// After signing in with Apple or Google in a phone's browser (the app's
// Android sign-in, and Google anywhere): the server sends the answer here in
// the address's fragment, which never reaches any server, and this page
// opens the app with it (cigarlocker://signin-done). The token is of no use
// without the one-time value only the app holds. The address is cleared at
// once so the token stays out of the browser's history.
(() => {
  const given = new URLSearchParams(location.hash.slice(1));
  const keep = new URLSearchParams();
  for (const key of ['provider', 'state', 'id_token', 'error']) {
    const v = given.get(key);
    if (v && v.length < 8000) keep.set(key, v);
  }
  history.replaceState(null, '', location.pathname);
  const button = document.getElementById('back-button');
  const note = document.getElementById('back-note');

  // The web version's own Google sign-in (2026-12-23) comes back here too:
  // its sign-in page left a note in this tab (signin.js, startGoogle) with
  // the state it asked with. When the answer carries that state, it is for
  // the web version, not a phone's app: the token is left for the web app as
  // Apple's is (src/cloud/account.ts, finishWebSignIn) and the page goes on
  // to it. A phone's browser tab holds no such note, so nothing changes there.
  let web = null;
  try {
    web = JSON.parse(sessionStorage.getItem('cigar.google') || 'null');
  } catch (e) {
    web = null;
  }
  if (web && typeof web.state === 'string' && web.state === keep.get('state') && typeof web.nonce === 'string') {
    try {
      sessionStorage.removeItem('cigar.google');
    } catch (e) {
      // Nothing to do: the note is good for ten minutes only.
    }
    const back = typeof web.back === 'string' && /^\/app(\/[A-Za-z0-9/_\-.?=&%]*)?$/.test(web.back) ? web.back : '/app/';
    const again = `/signin/?back=${encodeURIComponent(back)}`;
    document.querySelector('h1').textContent = 'Signing you in';
    button.textContent = 'Back to sign in';
    button.setAttribute('href', again);
    const token = keep.get('id_token');
    if (!token || keep.get('provider') !== 'google' || Date.now() - Number(web.at) > 10 * 60000) {
      const why = keep.get('error') || 'no_token';
      note.textContent = why === 'access_denied' ? 'Google sign-in was cancelled.' : `Google could not sign you in (${why}). Try again.`;
      return;
    }
    try {
      localStorage.setItem('cigar.apple', JSON.stringify({ provider: 'google', token, nonce: web.nonce, at: Date.now() }));
    } catch (e) {
      note.textContent = 'This browser keeps nothing for websites (a private window?). Open Cigar Locker in a regular window.';
      return;
    }
    note.textContent = 'Signing you in to Cigar Locker…';
    button.textContent = 'Continue to Cigar Locker';
    button.setAttribute('href', back);
    location.replace(back);
    return;
  }
  if (!keep.get('state')) {
    note.textContent = 'There is nothing to sign in with here. Go back to Cigar Locker and try again.';
    button.setAttribute('href', 'cigarlocker://account');
    return;
  }
  const app = `cigarlocker://signin-done?${keep}`;
  button.setAttribute('href', app);
  if (keep.get('error')) note.textContent = 'Going back to Cigar Locker…';
  // Most browsers open the app straight away; some wait for the tap.
  setTimeout(() => location.replace(app), 50);
})();
