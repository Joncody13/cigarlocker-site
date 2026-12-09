// Cigar Locker's console (2026-10-29): his control panel, on the web only.
// Since 2026-11-11 it opens on Mission Control (the last part of this file;
// mission.js writes its words): every part that was here before is still here.
// This page holds nothing. It signs in with his console email (a link, or a
// code where the email shows one), then the six-digit code from his
// authenticator app, and only then asks the console function for the
// figures (supabase/functions/console). The sign-in lives in this tab only
// and ends after 30 minutes untouched. Every name, note and address on the
// screen was typed by somebody, so all of it goes in as text, never as HTML.

(() => {
  const SUPABASE_URL = 'https://nypahhdmoxrfvwnfufdf.supabase.co';
  const PUBLIC_KEY = 'sb_publishable_QeBMueHE5KTcVrtU4Ys8AA_nFi_kdb1';
  const IDLE_MINUTES = 30;
  const REFRESH_MINUTES = 5;
  const ZONE = 'America/New_York';

  const client = window.supabase.createClient(SUPABASE_URL, PUBLIC_KEY, {
    auth: {
      storage: window.sessionStorage,
      storageKey: 'cigar.console',
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'implicit',
    },
  });

  const $ = (id) => document.getElementById(id);

  // What this computer remembers: the look, the part shown, the folded filters.
  function remember(key, value) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch {
      // A browser that keeps nothing starts as new each time.
    }
  }
  function recall(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  // Bright, or the website's dark (his words, 2026-10-30: "I need to make it brighter").
  const LOOK = 'console.look';
  function setLook(look) {
    if (look === 'dark') document.documentElement.dataset.look = 'dark';
    else delete document.documentElement.dataset.look;
    $('look').textContent = look === 'dark' ? 'Bright' : 'Dark';
    remember(LOOK, look === 'dark' ? 'dark' : '');
  }
  setLook(recall(LOOK));
  $('look').addEventListener('click', () => setLook(document.documentElement.dataset.look === 'dark' ? '' : 'dark'));

  // The buttons along the top (his words: "buttons at the top that'll say
  // global"): one part of the console at a time, remembered.
  const TAB = 'console.tab';
  const TABS = ['global', 'ask', 'marketing', 'excellence', 'growth', 'people', 'market', 'knowledge', 'emails', 'deals', 'featured', 'money', 'health'];
  const TAB_NAMES = { global: 'Mission Control', ask: 'Ask Claude', marketing: 'Marketing', excellence: 'Excellence', growth: 'Growth', people: 'People', market: 'Market', knowledge: 'Knowledge', emails: 'Emails', deals: 'Deals', featured: 'Featured', money: 'Revenue and costs', health: 'Health' };
  function showTab(name) {
    const tab = TABS.includes(name) ? name : 'global';
    for (const el of document.querySelectorAll('[data-tab]')) el.hidden = el.dataset.tab !== tab;
    for (const b of document.querySelectorAll('#tabs [data-show]')) b.setAttribute('aria-selected', b.dataset.show === tab ? 'true' : 'false');
    remember(TAB, tab);
    if (tab === 'ask' && !$('board').hidden) void loadAsks();
    if (tab === 'featured' && !$('board').hidden) loadFeatured();
    if (tab === 'deals' && !$('board').hidden) loadDeals();
    if (tab === 'marketing' && !$('board').hidden) loadMarketing();
    if (tab === 'excellence' && !$('board').hidden) void loadExcellence();
    if (tab === 'money' && !$('board').hidden) void loadMetaAds();
  }
  for (const b of document.querySelectorAll('#tabs [data-show]')) {
    b.addEventListener('click', () => {
      showTab(b.dataset.show);
      window.scrollTo(0, 0);
    });
  }
  showTab(recall(TAB) || 'global');
  /** To another part of the console, from a figure or a notice. */
  function go(tab) {
    showTab(tab);
    window.scrollTo(0, 0);
  }

  /** An element with its attributes and children; strings become text. */
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      // Set through the page's own script: the page allows no inline styles.
      else if (k === 'style') Object.assign(el.style, v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (const c of children.flat()) {
      if (c === null || c === undefined || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  const SVG = 'http://www.w3.org/2000/svg';
  function s(tag, attrs) {
    const el = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, String(v));
    return el;
  }

  // ---- words and figures ----------------------------------------------------

  const whole = new Intl.NumberFormat('en-US');
  const n = (x) => whole.format(Math.round(Number(x) || 0));
  const money = (cents) => {
    const d = (Number(cents) || 0) / 100;
    return d >= 100 ? `$${whole.format(Math.round(d))}` : `$${d.toFixed(2)}`;
  };
  const minutes = (m) => {
    m = Math.round(Number(m) || 0);
    if (m < 60) return `${m} min`;
    return `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim();
  };
  const plural = (count, one, many) => `${n(count)} ${Number(count) === 1 ? one : many || `${one}s`}`;
  const dayFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: ZONE });
  const dayYearFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: ZONE });
  const timeFmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: ZONE });
  const dayTimeFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: ZONE });
  const weekdayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' });
  /** A calendar day ("2026-10-29") read as that day, wherever this computer is. */
  const calendarDay = (d) => new Date(`${d}T12:00:00Z`);
  const shortDay = (d) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(calendarDay(d));
  const longDay = (d) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(calendarDay(d));

  function ago(iso) {
    if (!iso) return '';
    const sec = (Date.now() - Date.parse(iso)) / 1000;
    if (sec < 90) return 'just now';
    if (sec < 3600) return `${Math.round(sec / 60)} min ago`;
    if (sec < 86400) return `${Math.round(sec / 3600)} h ago`;
    if (sec < 7 * 86400) return `${Math.round(sec / 86400)} days ago`;
    return dayYearFmt.format(new Date(iso));
  }

  let today = '';
  function whichDay(d) {
    if (!d) return '';
    if (d === today) return 'today';
    const yesterday = new Date(calendarDay(today).getTime() - 86400000).toISOString().slice(0, 10);
    if (d === yesterday) return 'yesterday';
    return `on ${weekdayFmt.format(calendarDay(d))}`;
  }

  // ---- signing in -------------------------------------------------------------

  let typedEmail = '';

  function gate(title, words, show) {
    $('board').hidden = true;
    $('top-right').hidden = true;
    $('tabs').hidden = true;
    $('gate').hidden = false;
    $('gate-title').textContent = title;
    $('gate-words').textContent = words;
    $('gate-error').textContent = '';
    for (const id of ['email-form', 'otp-form', 'enroll', 'code-form']) $(id).hidden = !show.includes(id);
    const first = show.map((id) => $(id).querySelector('input')).find(Boolean);
    if (first) setTimeout(() => first.focus(), 0);
  }

  const failed = (e) => {
    $('gate-error').textContent = e && e.message ? e.message : String(e);
  };

  function askEmail() {
    gate('Sign in', 'The console opens only for its own account, with a code from your authenticator app.', ['email-form']);
  }

  $('email-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    typedEmail = $('email').value.trim();
    const { error } = await client.auth.signInWithOtp({
      email: typedEmail,
      options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname },
    });
    // The same words whether or not the address has an account here.
    if (error && !/signups not allowed|user not found/i.test(error.message)) return failed(error);
    gate('Check your email', `If ${typedEmail} can open the console, a sign-in link is on its way. Open it on this computer.`, ['otp-form']);
  });

  $('otp-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const { error } = await client.auth.verifyOtp({ email: typedEmail, token: $('otp').value.trim(), type: 'email' });
    if (error) return failed(error);
    await afterSignIn();
  });

  $('start-over').addEventListener('click', askEmail);

  let factorId = null;

  /** Signed in with the email: now the authenticator code, set up the first time. */
  async function afterSignIn() {
    const { data: level, error } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error) return failed(error);
    if (level.currentLevel === 'aal2') return openBoard();
    const { data: factors, error: listError } = await client.auth.mfa.listFactors();
    if (listError) return failed(listError);
    const ready = (factors.totp || []).find((f) => f.status === 'verified');
    if (ready) {
      factorId = ready.id;
      return gate('One more step', 'Enter the six-digit code your authenticator app shows for Cigar Locker Console.', ['code-form']);
    }
    // First time: an authenticator app is set up now. A half-finished one
    // from an earlier try is cleared first.
    for (const f of factors.all || []) {
      if (f.factor_type === 'totp' && f.status !== 'verified') await client.auth.mfa.unenroll({ factorId: f.id });
    }
    const { data: made, error: enrollError } = await client.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Cigar Locker Console' });
    if (enrollError) return failed(enrollError);
    factorId = made.id;
    $('qr').src = made.totp.qr_code;
    // On a phone the QR code cannot be scanned: its link opens the phone's
    // authenticator app with the account filled in, and the key is in
    // fours, copied whole by a button.
    $('totp-link').href = made.totp.uri;
    $('secret').textContent = made.totp.secret.replace(/(.{4})/g, '$1 ').trim();
    $('copy-secret').onclick = () =>
      navigator.clipboard.writeText(made.totp.secret).then(
        () => ($('copy-secret').textContent = 'Copied'),
        () => ($('copy-secret').textContent = 'Copy failed: type it in'),
      );
    gate(
      'Set up your authenticator',
      "Scan this with your phone's camera or authenticator app (the iPhone's Passwords app, Google Authenticator or 1Password), then enter the six digits it shows. From now on the console asks for them each time.",
      ['enroll', 'code-form'],
    );
  }

  $('code-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const { error } = await client.auth.mfa.challengeAndVerify({ factorId, code: $('code').value.trim() });
    $('code').value = '';
    if (error) return failed(error);
    await openBoard();
  });

  async function signOut(words) {
    clearInterval(refreshTimer);
    await client.auth.signOut().catch(() => undefined);
    askEmail();
    if (words) $('gate-words').textContent = words;
  }

  $('sign-out').addEventListener('click', () => signOut('Signed out.'));

  // Untouched for half an hour: signed out.
  let lastTouch = Date.now();
  for (const evName of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
    window.addEventListener(evName, () => (lastTouch = Date.now()), { passive: true });
  }
  setInterval(() => {
    if (!$('board').hidden && Date.now() - lastTouch > IDLE_MINUTES * 60000) {
      signOut(`Signed out after ${IDLE_MINUTES} minutes untouched.`);
    }
  }, 30000);

  // ---- asking the server ------------------------------------------------------

  async function ask(body) {
    const { data } = await client.auth.getSession();
    const token = data.session && data.session.access_token;
    if (!token) throw Object.assign(new Error('Sign in first.'), { code: 'no sign-in' });
    const res = await fetch(`${SUPABASE_URL}/functions/v1/console`, {
      method: 'POST',
      headers: { apikey: PUBLIC_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(out.error || 'The console could not be read.'), { code: out.code, status: res.status });
    return out;
  }

  let refreshTimer = null;
  let snapshot = null;
  // Mission Control's answer (116): the front page's figures, the schedule, what is known and lacking, the
  // market by state, prices, shops and connections. Null, or a part of it null, when it could not be read.
  let mission = null;

  async function openBoard() {
    $('gate').hidden = true;
    $('board').hidden = false;
    $('top-right').hidden = false;
    $('tabs').hidden = false;
    await refresh();
    if (recall(TAB) === 'featured') loadFeatured();
    if (recall(TAB) === 'deals') loadDeals();
    if (recall(TAB) === 'marketing') loadMarketing();
    void finishInstagram();
    clearInterval(refreshTimer);
    refreshTimer = setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, REFRESH_MINUTES * 60000);
  }

  /** The board again; worked out afresh on the server when he asks (the Refresh button). */
  async function refresh(fresh = false) {
    $('board').classList.add('loading');
    try {
      const [board, more] = await Promise.all([ask({ action: 'snapshot', fresh: fresh === true }), ask({ action: 'mission' }).catch(() => null)]);
      snapshot = board;
      mission = more;
      render(snapshot);
      drawMission();
    } catch (e) {
      if (e.status === 401 || e.status === 403) {
        await signOut(e.message);
        return;
      }
      $('updated').textContent = e.message;
    } finally {
      $('board').classList.remove('loading');
    }
  }

  // The figures are worked out once a day overnight (201); this works them out again now.
  $('refresh').addEventListener('click', async () => {
    const b = $('refresh');
    b.disabled = true;
    b.textContent = 'Updating…';
    try {
      await refresh(true);
    } finally {
      b.disabled = false;
      b.textContent = 'Update now';
    }
  });

  // ---- the board ----------------------------------------------------------------

  // The names of the members in "What's happening", from the server.
  let names = {};

  function who(id, install) {
    if (!id) return install ? `Someone not signed in (install ${install})` : 'Someone not signed in';
    return names[id] || 'A member';
  }

  function render(d) {
    today = d.today;
    names = d.names || {};
    $('updated').textContent = `Figures as of ${dayTimeFmt.format(new Date(d.at))} · updated once a day overnight`;
    tiles(d.totals, d.plus || {}, d.errors);
    barChart($('chart-active'), d.daily, 'active', (v) => plural(v, 'person', 'people'));
    barChart($('chart-scans'), d.daily, 'scans', (v) => plural(v, 'scan'));
    feed(d.feed);
    renderFilters();
    loadPeople(false);
    market(d.market);
    knowledge(d.knowledge);
    mailBox(d.mail, d.totals);
    health(d.health, d.totals);
    log(d.log);
    drawLaunch(d.launch);
    // The board carries a week of errors; another span is asked for on its own.
    if (errorDays === 7) drawErrors(d.errors);
    else loadErrors();
    drawSwitches(d.flags);
    void loadSuggestions();
    void loadOwnerAlerts();
    void loadShops();
    void loadMaps();
    void loadExcellence();
  }

  /** What Cigar Locker knows of cigars: its libraries, look-ups and scans. */
  function knowledge(k) {
    if (!k) return $('knowledge').replaceChildren();
    const added = k.newThisMonth || {};
    $('knowledge').replaceChildren(
      tile('Cigar lines on record', n(k.lines), `From ${n(k.makers)} makers, ${n(k.sizes)} sizes · ${n(k.linesFromWeb)} found on the web`),
      tile('Bands it recognises', n(k.bands), k.bandsFromScans ? `${n(k.bandsFromScans)} learned from members’ scans` : 'From makers’ catalogues and your photos'),
      tile('Cigars looked up in detail', n(k.lookedUp), `${n(k.withPhoto)} with a photo`),
      tile('Scans so far', n(k.scans), `${n(k.scans30)} in the last 30 days`),
      tile('Kinds in members’ humidors', n(k.kindsOwned), k.kindsOwned ? `${Math.round((k.kindsKnown / k.kindsOwned) * 100)}% with full details` : ''),
      tile('Added this month', n((added.lines || 0) + (added.bands || 0) + (added.lookedUp || 0)), `${n(added.lines)} lines, ${n(added.bands)} bands, ${n(added.lookedUp)} look-ups`),
    );
  }

  function tile(label, value, note) {
    return h('div', { class: 'tile' }, h('div', { class: 'tile-label', text: label }), h('div', { class: 'tile-value', text: value }), note ? h('div', { class: 'tile-note', text: note }) : null);
  }

  function tiles(t, plus, errors) {
    const wrong = L.errorTotals(errors);
    $('tiles').replaceChildren(
      tile('Members', n(t.accounts), `${n(t.joined7)} new this week · ${n(t.finished)} finished sign-up`),
      tile('Plus members', n(plus.plus), `${n(plus.paying)} paying · ${n(plus.gifts)} given · ${plus.keysSet ? 'Apple keys in' : 'Apple keys not set yet'}`),
      tile('Installs', n(t.installs), `${n(t.installs7)} new this week · App Store figures to come`),
      tile('In the app today', n(t.activeToday), `${n(t.active7)} this week · ${n(t.active30)} in 30 days`),
      tile('Opens today', n(t.opensToday), `${minutes(t.minutesToday)} in all · a visit averages ${minutes(t.avgVisitSeconds7 / 60)}`),
      tile('Scans today', n(t.scansToday), `${n(t.scans30)} in 30 days · ${n(t.lookups30)} look-ups · ${n(t.suggestions30)} suggestions`),
      tile('AI this month', money(t.aiCentsMonth), 'Estimated; the bill is in the Anthropic Console'),
      tile('Cigars tracked', n(t.cigarsTracked), 'In members’ humidors now'),
      tile('On Friends', n(t.usernames), `${plural(t.posts7, 'post')} and ${plural(t.messages7, 'message')} this week${t.openReports ? ` · ${plural(t.openReports, 'report')} waiting` : ''}`),
      // What the app itself reported going wrong; the Health tab has each one.
      tile(
        'Errors from the app, 7 days',
        errors ? n(errors.times) : '–',
        wrong.none ? (errors ? 'None reported' : 'Could not be read just now') : `On ${plural(errors.installs, 'phone')} · ${plural((errors.groups || []).length, 'kind')} · ${n(errors.fatal)} stopped the app · see Health`,
      ),
    );
  }

  // One series per chart, so no legend: the title says what it is. Each bar
  // shows its day and figure on hover or focus, and the numbers are below.
  function barChart(box, daily, key, words, fmt = {}) {
    const tickWords = fmt.tick || compact;
    const cellWords = fmt.cell || n;
    const W = 520;
    const H = 170;
    const pad = { l: 34, r: 8, t: 10, b: 26 };
    const values = daily.map((d) => Number(d[key]) || 0);
    const top = niceTop(Math.max(1, ...values));
    const slot = (W - pad.l - pad.r) / daily.length;
    const bar = Math.min(24, Math.max(3, slot - 2));
    const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - v / top);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'bars', role: 'img', 'aria-label': box.previousElementSibling.textContent });
    for (const tick of [0, top / 2, top]) {
      svg.append(s('line', { x1: pad.l, x2: W - pad.r, y1: y(tick), y2: y(tick), class: 'grid' }));
      const label = s('text', { x: pad.l - 6, y: y(tick) + 4, class: 'tick', 'text-anchor': 'end' });
      label.textContent = tickWords(tick);
      svg.append(label);
    }
    daily.forEach((d, i) => {
      const v = values[i];
      const x = pad.l + i * slot + (slot - bar) / 2;
      const hit = s('rect', { x: pad.l + i * slot, y: pad.t, width: slot, height: H - pad.t - pad.b, class: 'hit', tabindex: 0 });
      const text = `${fmt.label ? fmt.label(d) : shortDay(d.day)}: ${words(v)}`;
      hit.setAttribute('aria-label', text);
      const show = (ev) => tip(text, ev, hit);
      hit.addEventListener('pointermove', show);
      hit.addEventListener('focus', show);
      hit.addEventListener('pointerleave', hideTip);
      hit.addEventListener('blur', hideTip);
      if (v > 0) {
        const g = s('path', { d: roundedTop(x, y(v), bar, y(0) - y(v)), class: d.day === today ? 'bar now' : 'bar' });
        svg.append(g);
      }
      svg.append(hit);
      if (i === 0 || i === daily.length - 1 || i === Math.floor(daily.length / 2)) {
        const label = s('text', { x: x + bar / 2, y: H - 8, class: 'tick', 'text-anchor': 'middle' });
        label.textContent = i === daily.length - 1 ? fmt.last || 'Today' : shortDay(d.day);
        svg.append(label);
      }
    });
    const rows = daily
      .filter((d, i) => values[i] > 0)
      .reverse()
      .map((d) => h('tr', {}, h('td', { text: fmt.long ? fmt.long(d) : longDay(d.day) }), h('td', { class: 'num', text: cellWords(d[key]) })));
    box.replaceChildren(
      svg,
      h('details', { class: 'numbers' }, h('summary', { text: 'Show the numbers' }), rows.length ? h('table', { class: 'plain' }, h('tbody', {}, rows)) : h('p', { class: 'muted small', text: 'Nothing yet.' })),
    );
  }

  function niceTop(max) {
    const step = Math.pow(10, Math.floor(Math.log10(max)));
    for (const m of [1, 2, 4, 5, 10]) if (m * step >= max) return Math.max(2, m * step);
    return max;
  }
  const compact = (v) => (v >= 1000 ? `${Math.round(v / 100) / 10}K` : String(Math.round(v)));

  /** A bar with a 4px rounded top and a square foot on the baseline. */
  function roundedTop(x, top, w, height) {
    const r = Math.min(4, w / 2, height);
    const bottom = top + height;
    return `M${x},${bottom}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${bottom}Z`;
  }

  function tip(text, ev, target) {
    const t = $('tip');
    t.textContent = text;
    t.hidden = false;
    const box = target.getBoundingClientRect();
    const x = ev && ev.clientX ? ev.clientX : box.left + box.width / 2;
    t.style.left = `${Math.min(window.innerWidth - t.offsetWidth - 8, Math.max(8, x - t.offsetWidth / 2))}px`;
    t.style.top = `${box.top + window.scrollY - t.offsetHeight - 6}px`;
  }
  const hideTip = () => ($('tip').hidden = true);

  const SCAN_WORDS = {
    scans: (k) => `scanned ${plural(k, 'cigar')}`,
    lookups: (k) => `looked up ${plural(k, 'cigar')}`,
    pairings: (k) => `asked for ${plural(k, 'suggestion')}`,
    shops: (k) => `looked up ${plural(k, 'shop')}`,
  };

  function feedWords(item) {
    const name = who(item.who, item.install);
    switch (item.kind) {
      case 'joined':
        return `${name} joined Cigar Locker`;
      case 'opens':
        return `${name} opened the app ${item.n === 1 ? 'once' : `${n(item.n)} times`} ${whichDay(item.day)} (${minutes(item.minutes)})`;
      case 'purchase':
        return `${name} added ${n(item.n)} ${item.cigar || 'cigars'}${item.shop ? ` from ${item.shop}` : ''}${item.cents ? ` (${money(item.cents)})` : ''}`;
      case 'import':
        return `${name} brought in a collection: ${plural(item.n, 'cigar')}, ${plural(item.kinds, 'kind')}`;
      case 'rating':
        return `${name} rated ${item.cigar || 'a cigar'} ${n(item.rating)} of 10`;
      case 'post':
        return `${name} told friends they're enjoying ${item.cigar || 'a cigar'}`;
      default:
        return SCAN_WORDS[item.kind] ? `${name} ${SCAN_WORDS[item.kind](item.n)} ${whichDay(item.day)}` : null;
    }
  }

  function feed(items) {
    const lines = items.map((i) => [i, feedWords(i)]).filter(([, w]) => w);
    $('feed').replaceChildren(
      ...(lines.length
        ? lines.map(([i, w]) => h('li', {}, h('span', { text: w }), h('time', { datetime: i.at, text: ago(i.at) })))
        : [h('li', { class: 'muted', text: 'Nothing in the last few days.' })]),
    );
  }

  // ---- members ------------------------------------------------------------------

  const COLUMNS = [
    { key: 'member', label: 'Member', sort: (m) => (m.name || m.username || m.email).toLowerCase() },
    { key: 'phone', label: 'Phone', sort: (m) => m.phone },
    { key: 'home', label: 'Lives in', sort: (m) => `${m.state} ${m.city} ${m.zip}` },
    { key: 'age', label: 'Age', num: true, sort: (m) => m.age ?? -1 },
    { key: 'joined', label: 'Joined', sort: (m) => m.joined },
    { key: 'seen', label: 'Last seen', sort: (m) => m.lastSeen || m.lastSignIn || '' },
    { key: 'visits', label: 'In the app', num: true, sort: (m) => m.minutesToday * 1e6 + m.minutes7 },
    { key: 'scans', label: 'Scans', num: true, sort: (m) => m.scans30 * 1000 + m.scansToday },
    { key: 'now', label: 'Cigars now', num: true, sort: (m) => m.cigarsNow },
    { key: 'bought', label: 'Bought, 12 mo', num: true, sort: (m) => m.bought12 },
    { key: 'paid', label: 'Paid vs retail', num: true, sort: (m) => (m.retailCents ? m.paidCents / m.retailCents : -1) },
    { key: 'ratings', label: 'Ratings', num: true, sort: (m) => m.rated },
    { key: 'sensors', label: 'Sensors', num: true, sort: (m) => m.sensors },
    { key: 'shop', label: 'Buys most at', sort: (m) => m.topShop.toLowerCase() },
    { key: 'mail', label: 'Emails', sort: (m) => (m.news ? 2 : 0) + (m.offers ? 1 : 0) },
  ];

  let sortBy = 'joined';
  let sortDown = true;

  function paidWords(m) {
    if (!m.retailCents) return '';
    const pct = Math.round((m.paidCents / m.retailCents) * 100);
    return `${pct}%`;
  }

  function cells(m) {
    const where = [m.city, [m.state, m.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    return {
      member: h(
        'div',
        { class: 'who' },
        h('strong', { text: m.name || (m.username ? `@${m.username}` : 'No name given') }),
        m.name && m.username ? h('span', { class: 'muted', text: ` @${m.username}` }) : null,
        h('div', { class: 'muted small', text: m.email + (m.relay ? ' (Apple relay)' : '') }),
        m.profile ? null : h('div', { class: 'warn small', text: 'Sign-up not finished' }),
      ),
      phone: m.phone ? formatPhone(m.phone) : '',
      home: h('div', {}, where, m.street ? h('div', { class: 'muted small', text: m.street }) : null),
      age: m.age ?? '',
      joined: dayYearFmt.format(new Date(m.joined)),
      seen: ago(m.lastSeen || m.lastSignIn),
      visits: m.opens7
        ? h(
            'div',
            {},
            m.opensToday ? `${plural(m.opensToday, 'open')} today, ${minutes(m.minutesToday)}` : 'Not today',
            h('div', { class: 'muted small', text: `${plural(m.opens7, 'open')} this week, ${minutes(m.minutes7)}` }),
          )
        : '',
      scans: m.scans30 ? h('div', {}, `${n(m.scansToday)} today`, h('div', { class: 'muted small', text: `${n(m.scans30)} in 30 days` })) : '',
      now: m.cigarsNow ? h('div', {}, n(m.cigarsNow), h('div', { class: 'muted small', text: plural(m.kindsNow, 'kind') })) : '',
      bought: m.bought12 ? h('div', {}, n(m.bought12), h('div', { class: 'muted small', text: m.spent12 ? money(m.spent12) : 'no prices' })) : '',
      paid: paidWords(m),
      ratings: m.rated ? `${m.avgRating} avg · ${n(m.rated)}` : '',
      sensors: sensorCell(m),
      shop: m.topShop,
      mail: h(
        'div',
        { class: 'chips' },
        h('span', { class: m.news ? 'chip on' : 'chip', text: 'News' }),
        h('span', { class: m.offers ? 'chip on' : 'chip', text: 'Offers' }),
        h('span', { class: m.insights ? 'chip on' : 'chip', text: 'Insights' }),
      ),
    };
  }

  /** "6 sensors", then their humidity as the phone last sent it: "60–68% · 1 off · 2 hr ago". */
  function sensorCell(m) {
    const s = m.sensorStatus;
    const count = Math.max(m.sensors || 0, (s && s.sensors) || 0);
    if (!count) return '';
    const range = s && s.low != null ? (s.low === s.high ? `${s.low}%` : `${s.low}–${s.high}%`) : '';
    const line = s
      ? [range || 'No readings', s.off ? `${n(s.off)} off target` : '', s.quiet ? `${n(s.quiet)} quiet` : '', s.read ? ago(s.read) : ''].filter(Boolean).join(' · ')
      : 'No readings sent yet';
    return h('div', {}, plural(count, 'sensor'), h('div', { class: s && s.off ? 'warn small' : 'muted small', text: line }));
  }

  const formatPhone = (p) => {
    const d = p.replace(/\D/g, '').slice(-10);
    return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p;
  };

  // ---- people: any group he likes (groups.js), then email or a spreadsheet -------

  const G = window.CigarGroups;
  let filters = [];
  let loadedGroup = null;
  const ctx = () => ({ now: Date.now() });

  const placeFilter = () => filters.find((f) => f.field === 'place' && f.place);
  const milesTo = (m) => {
    const f = placeFilter();
    return f && m.lat != null ? G.milesBetween(f.place, m) : null;
  };

  /** What a filtered field shows in its own column. */
  function fieldText(f, m) {
    if (f.type === 'place') {
      const miles = milesTo(m);
      return miles == null ? '' : `${n(miles)} mi`;
    }
    const v = f.get(m, ctx());
    if (v === null || v === undefined || v === '') return '';
    if (f.type === 'yesno') return v ? 'Yes' : 'No';
    if (f.unit === 'dollars') return `$${n(v)}`;
    if (Array.isArray(v)) {
      const words = v.map(f.words || ((x) => x));
      return words.length > 4 ? `${words.slice(0, 4).join(', ')} and ${words.length - 4} more` : words.join(', ');
    }
    if (f.key === 'cigars') {
      const t = ((filters.find((x) => x.field === 'cigars') || {}).text || '').toLowerCase();
      return (m.cigars || []).filter((c) => !t || c.toLowerCase().includes(t)).slice(0, 3).join(', ');
    }
    return typeof v === 'number' ? n(v) : (f.words || ((x) => x))(String(v));
  }

  function fieldColumn(f) {
    return {
      key: `f:${f.key}`,
      label: f.key === 'place' ? 'Miles away' : f.label,
      num: f.type === 'range' || f.type === 'place',
      sort: (m) => {
        const v = f.type === 'place' ? milesTo(m) : f.get(m, ctx());
        if (v === null || v === undefined) return f.type === 'range' || f.type === 'place' ? -Infinity : '';
        return Array.isArray(v) ? v.join(', ') : typeof v === 'boolean' ? Number(v) : v;
      },
      cell: (m) => fieldText(f, m),
    };
  }

  function columnsNow() {
    const seen = new Set();
    const extra = [];
    for (const filter of filters) {
      const f = G.byKey.get(filter.field);
      if (f && !seen.has(f.key) && f.key !== 'age') {
        seen.add(f.key);
        extra.push(fieldColumn(f));
      }
    }
    return [...COLUMNS, ...extra];
  }

  // The group, a page at a time, filtered, searched and sorted on the server
  // (console_find), so it is the same with ten members or half a million.
  const PAGE = 200;
  let page = { total: 0, reach: { news: 0, offers: 0 }, rows: [] };
  let pageAsked = 0;
  let pageTimer = null;
  let pageError = '';

  const search = () => $('member-search').value.trim();

  /** The group changed: ask again, once he has stopped typing for a moment. */
  function people() {
    clearTimeout(pageTimer);
    pageTimer = setTimeout(() => loadPeople(false), 250);
  }

  async function loadPeople(more) {
    if (!snapshot) return;
    const asked = ++pageAsked;
    try {
      const got = await ask({
        action: 'people',
        filters,
        search: search(),
        sort: sortBy,
        desc: sortDown,
        offset: more ? page.rows.length : 0,
        limit: PAGE,
      });
      if (asked !== pageAsked) return;
      page = more ? { ...got, rows: [...page.rows, ...got.rows] } : got;
      pageError = '';
    } catch (e) {
      if (asked !== pageAsked) return;
      pageError = e.message;
    }
    drawPeople();
  }

  function drawPeople() {
    const shown = page.rows;
    const all = (snapshot && snapshot.people && snapshot.people.total) || 0;
    const q = search();
    const columns = columnsNow();
    const narrowed = filters.some((f) => G.describe(f)) || q;
    $('member-count').textContent = pageError || (narrowed ? `${n(page.total)} of ${plural(all, 'member')}` : plural(all, 'member'));
    $('group-words').textContent = narrowed ? G.describeAll(filters) + (q ? ` · search "${q}"` : '') : 'Everyone';
    $('email-group').textContent = page.total === 1 ? 'Email this person' : `Email these ${n(page.total)} people`;
    $('email-group').disabled = page.total === 0;
    $('group-reach').textContent = `${n(page.reach.offers)} can get offers, ${n(page.reach.news)} can get news`;
    $('download-group').disabled = page.total === 0;
    $('members').tHead.replaceChildren(
      h(
        'tr',
        {},
        columns.map((c) =>
          h(
            'th',
            { class: c.num ? 'num' : null, 'aria-sort': c.key === sortBy ? (sortDown ? 'descending' : 'ascending') : null },
            h('button', {
              type: 'button',
              class: 'sort',
              text: c.label + (c.key === sortBy ? (sortDown ? ' ↓' : ' ↑') : ''),
              onclick: () => {
                if (sortBy === c.key) sortDown = !sortDown;
                else {
                  sortBy = c.key;
                  sortDown = true;
                }
                loadPeople(false);
              },
            }),
          ),
        ),
      ),
    );
    const body = [];
    for (const m of shown) {
      const c = cells(m);
      body.push(
        h(
          'tr',
          {
            class: 'member',
            tabindex: 0,
            title: 'Open their page',
            onclick: () => openPerson(m),
            onkeydown: (ev) => (ev.key === 'Enter' || ev.key === ' ') && (ev.preventDefault(), openPerson(m)),
          },
          columns.map((col) => h('td', { class: col.num ? 'num' : null }, col.cell ? col.cell(m) : c[col.key])),
        ),
      );
    }
    if (shown.length < page.total) {
      body.push(
        h(
          'tr',
          {},
          h(
            'td',
            { colspan: columns.length, class: 'muted' },
            `Showing ${n(shown.length)} of ${n(page.total)}. `,
            h('button', { type: 'button', class: 'link', text: `Show ${n(Math.min(PAGE, page.total - shown.length))} more`, onclick: () => loadPeople(true) }),
            ' The spreadsheet has them all.',
          ),
        ),
      );
    }
    if (!shown.length) body.push(h('tr', {}, h('td', { colspan: columns.length, class: 'muted', text: all ? 'Nobody matches.' : 'No members yet.' })));
    $('members').tBodies[0].replaceChildren(...body);
  }

  $('member-search').addEventListener('input', people);

  // "Look up a person" in the top bar: the People list narrows as he types,
  // and Enter opens the one person found (or shows the list when several are).
  $('lookup').addEventListener('input', () => {
    $('member-search').value = $('lookup').value;
    showTab('people');
    people();
  });
  $('lookup').addEventListener('keydown', async (ev) => {
    if (ev.key !== 'Enter') return;
    ev.preventDefault();
    clearTimeout(pageTimer);
    await loadPeople(false);
    showTab('people');
    if (page.rows.length === 1) openPerson(page.rows[0]);
  });

  // The filters, one row each.
  function renderFilters() {
    $('filters').replaceChildren(
      ...filters.map((filter, i) => {
        const f = G.byKey.get(filter.field);
        if (!f) return h('div');
        const remove = h('button', {
          type: 'button',
          class: 'remove',
          'aria-label': `Remove ${f.label}`,
          text: '×',
          onclick: () => {
            filters.splice(i, 1);
            renderFilters();
            people();
          },
        });
        return h('div', { class: 'filter-row' }, h('span', { class: 'filter-label', text: f.label }), editor(f, filter), remove);
      }),
    );
    renderGroupsBar();
    drawFilterChoices();
  }

  function numberBox(filter, key, placeholder) {
    return h('input', {
      type: 'number',
      inputmode: 'decimal',
      class: 'num-box',
      placeholder,
      value: filter[key] ?? '',
      oninput: (ev) => {
        filter[key] = ev.target.value;
        people();
      },
    });
  }

  function toggles(values, chosen, words, onToggle) {
    return h(
      'div',
      { class: 'toggles' },
      values.map((v) =>
        h('button', {
          type: 'button',
          class: chosen.includes(v) ? 'toggle on' : 'toggle',
          'aria-pressed': chosen.includes(v) ? 'true' : 'false',
          text: words(v),
          onclick: (ev) => {
            onToggle(v);
            const on = chosen.includes(v);
            ev.target.classList.toggle('on', on);
            ev.target.setAttribute('aria-pressed', on ? 'true' : 'false');
            people();
          },
        }),
      ),
    );
  }

  /** A choice or "has" filter's buttons: its own, or what members have, most common first (worked out on the server). */
  const choicesOf = (f) => f.options || (snapshot && snapshot.people && snapshot.people.choices && snapshot.people.choices[f.key]) || [];

  function editor(f, filter) {
    switch (f.type) {
      case 'range':
        return h('div', { class: 'editor' }, numberBox(filter, 'min', 'from'), h('span', { class: 'muted', text: 'to' }), numberBox(filter, 'max', 'to'), h('span', { class: 'muted small', text: f.unit || '' }));
      case 'choice':
      case 'has': {
        filter.values = filter.values || [];
        const options = choicesOf(f);
        if (!options.length) return h('span', { class: 'muted small', text: 'Nobody has one yet.' });
        return toggles(options.slice(0, 60), filter.values, f.words || ((x) => x), (v) => {
          const at = filter.values.indexOf(v);
          if (at >= 0) filter.values.splice(at, 1);
          else filter.values.push(v);
        });
      }
      case 'text':
        return h('input', {
          type: 'text',
          class: 'text-box',
          value: filter.text || '',
          placeholder: f.key === 'cigars' ? 'Padrón 1964, OpusX…' : '',
          oninput: (ev) => {
            filter.text = ev.target.value;
            people();
          },
        });
      case 'yesno': {
        const chosen = filter.yes === true ? ['Yes'] : filter.yes === false ? ['No'] : [];
        return toggles(['Yes', 'No'], chosen, (x) => x, (v) => {
          const want = v === 'Yes';
          filter.yes = filter.yes === want ? null : want;
          chosen.splice(0, chosen.length, ...(filter.yes === true ? ['Yes'] : filter.yes === false ? ['No'] : []));
          renderFilters();
        });
      }
      case 'place': {
        const found = h('span', { class: 'muted small', text: filter.place ? `Found: ${filter.place.name}` : '' });
        const where = h('input', { type: 'text', class: 'text-box', placeholder: 'St. Petersburg, FL or a ZIP code', value: filter.query || '' });
        const look = async () => {
          filter.query = where.value.trim();
          if (!filter.query) return;
          found.textContent = 'Finding…';
          try {
            filter.place = await ask({ action: 'place', query: filter.query });
            found.textContent = `Found: ${filter.place.name}`;
          } catch (e) {
            filter.place = null;
            found.textContent = e.message;
          }
          people();
        };
        where.addEventListener('keydown', (ev) => ev.key === 'Enter' && (ev.preventDefault(), look()));
        where.addEventListener('change', look);
        if (filter.miles === undefined) filter.miles = 100;
        return h('div', { class: 'editor' }, numberBox(filter, 'miles', 'miles'), h('span', { class: 'muted', text: 'miles of' }), where, h('button', { type: 'button', class: 'ghost', text: 'Find', onclick: look }), found);
      }
      case 'brand': {
        // Matched on the server from the marketing profile (096); only members
        // who allow personalized offers are ever chosen by it.
        const brand = h('input', {
          type: 'text',
          class: 'text-box',
          placeholder: 'Padrón',
          value: filter.brand || '',
          oninput: (ev) => {
            filter.brand = ev.target.value;
            people();
          },
        });
        const bought = filter.bought === true ? ['Has bought it'] : filter.bought === false ? ['Never bought it'] : [];
        return h(
          'div',
          { class: 'editor wrap-editor' },
          brand,
          toggles(['Has bought it', 'Never bought it'], bought, (x) => x, (v) => {
            const want = v === 'Has bought it';
            filter.bought = filter.bought === want ? null : want;
            renderFilters();
          }),
          h('span', { class: 'muted small', text: 'fondness at least' }),
          numberBox(filter, 'likesAtLeast', '0 to 1'),
          h('span', { class: 'muted small', text: 'left at most' }),
          numberBox(filter, 'leftAtMost', 'cigars'),
          h('span', { class: 'muted small', text: 'likely rating at least' }),
          numberBox(filter, 'likelyAtLeast', 'of 10'),
          h('span', { class: 'muted small', text: 'runs out within' }),
          numberBox(filter, 'runsOutWithin', 'days'),
        );
      }
      case 'retailer': {
        const name = h('input', {
          type: 'text',
          class: 'text-box',
          placeholder: 'Two Guys',
          value: filter.retailer || '',
          oninput: (ev) => {
            filter.retailer = ev.target.value;
            people();
          },
        });
        if (filter.bought === undefined) filter.bought = true;
        const chosen = filter.bought === false ? ['Never bought there'] : ['Has bought there'];
        return h(
          'div',
          { class: 'editor' },
          name,
          toggles(['Has bought there', 'Never bought there'], chosen, (x) => x, (v) => {
            filter.bought = v === 'Has bought there';
            renderFilters();
          }),
        );
      }
      default:
        return h('span');
    }
  }

  // Adding a filter: every field, by section.
  // Every filter on view, by section (his words, 2026-10-30: "I just want a
  // million filter options to be able to check everything"): click one to
  // add it to the list's filters; one in use is marked. A box finds them by
  // name, and the whole panel folds away.
  function addFilter(key) {
    filters.push({ field: key });
    renderFilters();
    const rows = $('filters').querySelectorAll('.filter-row');
    const last = rows[rows.length - 1];
    const first = last && last.querySelector('input, button.toggle');
    if (first) first.focus();
    people();
  }

  function drawFilterChoices() {
    const q = $('filter-find').value.trim().toLowerCase();
    const used = new Set(filters.map((f) => f.field));
    const groups = [...new Set(G.FIELDS.map((f) => f.group))];
    let shown = 0;
    $('filter-groups').replaceChildren(
      ...groups
        .map((g) => {
          const fields = G.FIELDS.filter((f) => f.group === g && (!q || f.label.toLowerCase().includes(q) || g.toLowerCase().includes(q)));
          shown += fields.length;
          if (!fields.length) return null;
          return h(
            'div',
            { class: 'filter-group' },
            h('h5', { text: g }),
            h(
              'div',
              { class: 'toggles' },
              fields.map((f) =>
                h('button', {
                  type: 'button',
                  class: used.has(f.key) ? 'toggle on' : 'toggle',
                  'aria-pressed': used.has(f.key) ? 'true' : 'false',
                  text: f.label,
                  onclick: () => addFilter(f.key),
                }),
              ),
            ),
          );
        })
        .filter(Boolean),
    );
    $('filter-count').textContent = q
      ? `${n(shown)} of ${n(G.FIELDS.length)} filters`
      : `${n(G.FIELDS.length)} filters. Click any to narrow the list: the people below match every filter you add.`;
  }

  $('filter-find').addEventListener('input', drawFilterChoices);
  const FOLD = 'console.filters-folded';
  function foldFilters(folded) {
    $('filter-groups').hidden = folded;
    $('filter-find').hidden = folded;
    $('filter-fold').textContent = folded ? 'Show all the filters' : 'Hide the filters';
    remember(FOLD, folded ? '1' : '');
  }
  $('filter-fold').addEventListener('click', () => foldFilters(!$('filter-groups').hidden));
  foldFilters(recall(FOLD) === '1');
  drawFilterChoices();

  // Saved groups.
  function renderGroupsBar() {
    const groups = (snapshot && snapshot.mail && snapshot.mail.groups) || [];
    const bar = [];
    if (groups.length) {
      bar.push(h('span', { class: 'muted small', text: 'Saved groups:' }));
      for (const g of groups) {
        bar.push(
          h('button', {
            type: 'button',
            class: loadedGroup && loadedGroup.id === g.id ? 'toggle on' : 'toggle',
            text: g.name,
            onclick: () => {
              filters = JSON.parse(JSON.stringify(g.filters || []));
              loadedGroup = { id: g.id, name: g.name };
              renderFilters();
              people();
            },
          }),
        );
      }
    }
    const has = filters.length > 0;
    if (has) bar.push(h('button', { type: 'button', class: 'ghost', text: loadedGroup ? `Save changes to “${loadedGroup.name}”` : 'Save as a group', onclick: () => saveGroup(!!loadedGroup) }));
    if (has && loadedGroup) bar.push(h('button', { type: 'button', class: 'ghost', text: 'Save as a new group', onclick: () => saveGroup(false) }));
    if (loadedGroup) bar.push(h('button', { type: 'button', class: 'ghost', text: `Delete “${loadedGroup.name}”`, onclick: deleteGroup }));
    if (has) {
      bar.push(
        h('button', {
          type: 'button',
          class: 'link',
          text: 'Clear the filters',
          onclick: () => {
            filters = [];
            loadedGroup = null;
            renderFilters();
            people();
          },
        }),
      );
    }
    $('groups-bar').replaceChildren(...bar);
  }

  async function saveGroup(update) {
    const name = update ? loadedGroup.name : (window.prompt('Name this group', loadedGroup ? `${loadedGroup.name} (copy)` : '') || '').trim();
    if (!name) return;
    try {
      const saved = await ask({ action: 'save-group', id: update ? loadedGroup.id : null, name, filters });
      const groups = snapshot.mail.groups.filter((g) => g.id !== saved.id);
      groups.push({ id: saved.id, name, filters: JSON.parse(JSON.stringify(filters)) });
      groups.sort((a, b) => a.name.localeCompare(b.name));
      snapshot.mail.groups = groups;
      loadedGroup = { id: saved.id, name };
      renderGroupsBar();
    } catch (e) {
      window.alert(e.message);
    }
  }

  async function deleteGroup() {
    if (!window.confirm(`Delete the group “${loadedGroup.name}”? The people in it are not touched.`)) return;
    try {
      await ask({ action: 'delete-group', id: loadedGroup.id });
      snapshot.mail.groups = snapshot.mail.groups.filter((g) => g.id !== loadedGroup.id);
      loadedGroup = null;
      renderGroupsBar();
    } catch (e) {
      window.alert(e.message);
    }
  }

  // A spreadsheet of the people shown, with everything known of them.
  const SHEET = [
    { label: 'Name', get: (m) => m.name },
    { label: 'Username', get: (m) => (m.username ? `@${m.username}` : '') },
    { label: 'Email', get: (m) => m.email },
    { label: 'Phone', get: (m) => (m.phone ? formatPhone(m.phone) : '') },
    { label: 'Street', get: (m) => m.street },
    { label: 'Town', get: (m) => m.city },
    { label: 'State', get: (m) => m.state },
    { label: 'ZIP', get: (m) => m.zip },
    { label: 'Age', get: (m) => m.age },
    { label: 'Birthday', get: (m) => m.birthDate },
    { label: 'Joined', get: (m) => (m.joined || '').slice(0, 10) },
    { label: 'Last in the app', get: (m) => (m.lastSeen || '').slice(0, 10) },
    { label: 'News emails', get: (m) => (m.news ? 'yes' : 'no') },
    { label: 'Offers emails', get: (m) => (m.offers ? 'yes' : 'no') },
    { label: 'Market insights', get: (m) => (m.insights ? 'yes' : 'no') },
    ...G.FIELDS.filter((f) => !['age', 'place', 'state', 'city', 'zip', 'news', 'offers', 'insights', 'birthMonth', 'hasName', 'hasPhone', 'hasAddress', 'joinedDays', 'lastSeenDays'].includes(f.key)).map((f) => ({
      label: f.label,
      get: (m, c) => {
        const v = f.get(m, c);
        return typeof v === 'boolean' ? (v ? 'yes' : 'no') : Array.isArray(v) ? v.map(f.words || ((x) => x)) : v;
      },
    })),
  ];

  // Every page of the group, then the spreadsheet.
  $('download-group').addEventListener('click', async () => {
    const button = $('download-group');
    const words = button.textContent;
    button.disabled = true;
    try {
      const rows = [];
      for (;;) {
        button.textContent = `Reading ${n(rows.length)} of ${n(page.total)}…`;
        const got = await ask({ action: 'people', filters, search: search(), sort: sortBy, desc: sortDown, offset: rows.length, limit: 5000 });
        rows.push(...got.rows);
        if (got.rows.length === 0 || rows.length >= got.total) break;
      }
      const extra = placeFilter() ? [{ label: `Miles from ${placeFilter().place.name}`, get: (m) => (milesTo(m) == null ? '' : Math.round(milesTo(m))) }] : [];
      const blob = new Blob([G.csv(rows, [...SHEET, ...extra], ctx())], { type: 'text/csv;charset=utf-8' });
      const link = h('a', { href: URL.createObjectURL(blob), download: `cigar-locker-people-${today || 'today'}.csv` });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    } catch (e) {
      window.alert(e.message);
    } finally {
      button.textContent = words;
      button.disabled = page.total === 0;
    }
  });

  // ---- emailing the group ---------------------------------------------------------

  function emailReady(mail) {
    const st = mail.settings || {};
    return [
      mail.keySet ? null : 'Connect the email service (Resend): its key goes in Supabase’s secrets as RESEND_API_KEY.',
      (st.postal_address || '').trim() ? null : 'Add your postal address below: the law wants it in every promotional email.',
      st.from_news && st.from_offers ? null : 'Add who the emails come from, below.',
    ].filter(Boolean);
  }

  function composeKind() {
    return document.querySelector('input[name="compose-kind"]:checked').value;
  }

  // Who the composer writes to: the group on the People tab, or (from a
  // deal) everyone who said yes to offers; and the deal it is for, if any.
  let target = null;
  let composeDeal = null;

  function updateCompose() {
    const kind = composeKind();
    const t = target || { words: $('group-words').textContent, total: page.total, reach: page.reach };
    const reach = t.reach[kind];
    const missing = emailReady(snapshot.mail);
    $('compose-title').textContent = composeDeal ? `Email the deal: ${composeDeal.shop}` : 'Email this group';
    $('compose-deal-words').hidden = !composeDeal;
    $('compose-who').textContent = `${t.words}: ${plural(t.total, 'person', 'people')}.`;
    const skipped = kind === 'offers' && t.reach.skipped ? ` ${plural(t.reach.skipped, 'more lives', 'more live')} where offers are never sent, or gave no ZIP code.` : '';
    $('compose-reach').textContent = `${plural(reach, 'of them said', 'of them said')} yes to ${kind === 'news' ? 'news from Cigar Locker' : 'offers from shops'} and will get it.${
      t.total > reach ? ` The other ${n(t.total - reach)} said no, gave no address, or bounced.` : ''
    }${skipped}`;
    $('compose-missing').replaceChildren(...missing.map((m) => h('li', { text: m })));
    $('compose-missing').hidden = missing.length === 0;
    $('compose-send').textContent = `Send to ${plural(reach, 'person', 'people')}`;
    $('compose-send').disabled = missing.length > 0 || reach === 0;
    $('compose-test').disabled = missing.length > 0;
  }

  $('email-group').addEventListener('click', () => {
    target = null;
    composeDeal = null;
    for (const r of document.querySelectorAll('input[name="compose-kind"]')) r.disabled = false;
    $('compose-error').textContent = '';
    $('compose-done').textContent = '';
    updateCompose();
    $('compose').showModal();
    $('compose-subject').focus();
  });
  for (const r of document.querySelectorAll('input[name="compose-kind"]')) r.addEventListener('change', updateCompose);
  $('compose-cancel').addEventListener('click', () => $('compose').close());

  function letter() {
    return {
      kind: composeKind(),
      subject: $('compose-subject').value.trim(),
      body: $('compose-body').value.trim(),
      tagLinks: $('compose-tag').checked,
      paidLinks: $('compose-paid').checked,
      deal: composeDeal ? composeDeal.id : null,
    };
  }

  $('compose-test').addEventListener('click', async () => {
    const l = letter();
    $('compose-error').textContent = '';
    if (!l.subject || !l.body) return ($('compose-error').textContent = 'Write a subject and a message first.');
    try {
      await ask({ action: 'email-test', ...l });
      $('compose-done').textContent = 'A test is on its way to your console email.';
    } catch (e) {
      $('compose-error').textContent = e.message;
    }
  });

  $('compose-send').addEventListener('click', async () => {
    const l = letter();
    $('compose-error').textContent = '';
    if (!l.subject || !l.body) return ($('compose-error').textContent = 'Write a subject and a message first.');
    const t = target || { filters, search: search(), words: $('group-words').textContent, reach: page.reach };
    const reach = t.reach[l.kind];
    if (!window.confirm(`Send “${l.subject}” to ${plural(reach, 'person', 'people')}? It cannot be called back.`)) return;
    try {
      // The server works the group out again from its filters and sends only if it is still these people.
      const out = await ask({ action: 'email-send', ...l, filters: t.filters, search: t.search, audience: t.words, expect: reach });
      $('compose').close();
      if (composeDeal) setTimeout(loadDeals, 8000);
      target = null;
      composeDeal = null;
      $('compose-subject').value = '';
      $('compose-body').value = '';
      $('mail-note').textContent = `Sending to ${plural(out.sending, 'person', 'people')}. The figures fill in below as the email service reports back.`;
      setTimeout(refresh, 8000);
    } catch (e) {
      $('compose-error').textContent = e.message;
    }
  });

  // A person's own page (his words, 2026-10-30: "I need to be able to click
  // on individual people's names. And see how many cigars they have, their
  // full history of where they bought them, where their humidors are, how
  // much they pay, how often they scan, how often they use the app"): over
  // the whole console, Back (or Esc) returns to the list where it was.
  const details = new Map();
  let personFor = null;
  let scrollBefore = 0;

  function openPerson(m) {
    personFor = m.id;
    scrollBefore = window.scrollY;
    const sheet = $('person');
    const inner = $('person-inner');
    inner.replaceChildren(personHead(m), h('p', { class: 'muted', text: 'Reading…' }));
    sheet.hidden = false;
    sheet.scrollTop = 0;
    document.body.classList.add('locked');
    $('person-back').focus();
    const known = details.get(m.id);
    // Drawn again, where it was, after Plus is given or ended on it.
    const show = (d) => personFor === m.id && inner.replaceChildren(personHead(m), ...detail(m, d, () => show(d)));
    // What was said after the last change belongs to that visit.
    if (known) delete known.plusSaid;
    if (known) show(known);
    else
      ask({ action: 'member', id: m.id })
        .then((d) => {
          details.set(m.id, d);
          show(d);
        })
        .catch((e) => personFor === m.id && inner.replaceChildren(personHead(m), h('p', { class: 'error', text: e.message })));
  }

  function closePerson() {
    personFor = null;
    $('person').hidden = true;
    document.body.classList.remove('locked');
    window.scrollTo(0, scrollBefore);
  }

  document.addEventListener('keydown', (ev) => ev.key === 'Escape' && personFor && closePerson());

  /** Back, the name, and who they are in a line. */
  function personHead(m) {
    const where = [m.city, [m.state, m.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    return h(
      'div',
      { class: 'person-head' },
      h('button', { type: 'button', class: 'ghost', id: 'person-back', text: '← Back to People', onclick: closePerson }),
      h('h2', { class: 'person-name', id: 'person-name', text: m.name || (m.username ? `@${m.username}` : m.email) }),
      h(
        'p',
        { class: 'person-sub' },
        [m.name && m.username ? `@${m.username}` : '', m.email, m.phone ? formatPhone(m.phone) : '', where].filter(Boolean).join(' · '),
      ),
      h(
        'p',
        { class: 'muted small' },
        [
          `Joined ${dayYearFmt.format(new Date(m.joined))}`,
          m.lastSeen || m.lastSignIn ? `last seen ${ago(m.lastSeen || m.lastSignIn)}` : '',
          m.profile ? '' : 'sign-up not finished',
        ]
          .filter(Boolean)
          .join(' · '),
      ),
    );
  }

  /** A figure in a tile, with a line under it. */
  function tile(label, value, note) {
    return h('div', { class: 'tile' }, h('div', { class: 'tile-label', text: label }), h('div', { class: 'tile-value', text: value }), note ? h('div', { class: 'tile-note', text: note }) : null);
  }

  function detail(m, d, redraw) {
    const about = h(
      'dl',
      { class: 'facts' },
      fact('Email', m.email + (m.relay ? ' (Apple relay: reaches them once the domain is registered with Apple)' : '')),
      fact('Cigar Locker Plus', P ? P.line(d.plus) : 'Reload this page to see it'),
      fact('Phone', m.phone ? formatPhone(m.phone) : 'Not given'),
      fact('Address', [m.street, m.city, [m.state, m.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ') || 'Not given'),
      fact('Born', m.birthDate ? `${longDay(m.birthDate)} (${m.age})` : 'Not given'),
      fact('Signs in with', m.provider === 'apple' ? 'Apple' : m.provider || 'Unknown'),
      fact('Joined', `${dayYearFmt.format(new Date(m.joined))}${m.lastSignIn ? ` · last signed in ${ago(m.lastSignIn)}` : ''}`),
      fact('Friends', `${plural(d.social.friends, 'friend')} · ${plural(d.social.posts, 'post')} · ${plural(d.social.messages, 'message')}${d.social.reported ? ` · reported ${n(d.social.reported)} times` : ''}`),
      fact('Says yes to', [m.news && 'News emails', m.offers && 'Offers from shops', m.insights && 'Market insights'].filter(Boolean).join(', ') || 'Nothing'),
    );
    const buys = table(
      ['Bought', 'Cigar', 'Shop', 'How many', 'Left', 'Paid', 'Each', 'Retail each', 'Why'],
      d.purchases.map((p) => [
        p.imported ? 'Imported' : p.boughtOn ? longDay(p.boughtOn) : '',
        p.cigar,
        [p.shop, p.city].filter(Boolean).join(', '),
        n(p.qty),
        n(p.left),
        p.cents != null ? money(p.cents) : '',
        p.cents != null && p.qty ? money(p.cents / p.qty) : '',
        p.retail != null ? money(p.retail * 100) : '',
        [p.how === 'shipped' ? 'Shipped' : p.how === 'in-person' ? 'In person' : '', p.reasons.split(',').filter(Boolean).map(reasonWords).join(', ')].filter(Boolean).join(' · '),
      ]),
      [3, 4, 5, 6, 7],
    );
    const rated = table(
      ['Rated', 'Cigar', 'Stars', 'Tasting notes'],
      d.ratings.map((r) => [r.imported ? 'Imported' : r.on ? longDay(r.on) : '', r.cigar, `${n(r.rating)} of 10`, r.notes || '']),
      [2],
    );
    const days = table(
      ['Day', 'Opens', 'Time', 'Scans', 'Look-ups', 'Suggestions'],
      d.days.map((x) => [longDay(x.day), n(x.opens), minutes(x.minutes), n(x.scans), n(x.lookups), n(x.suggestions)]),
      [1, 2, 3, 4, 5],
    );
    const outs = table(
      ['Day', 'What', 'Cigar', 'To'],
      d.outs.map((o) => [o.on ? longDay(o.on) : '', { gifted: 'Gave away', traded: 'Traded', lost: 'Lost', damaged: 'Damaged' }[o.kind] || o.kind, `${n(o.n)} ${o.cigar}`, o.to]),
      [],
    );
    const time = G.usualTime(m);
    const habits = h(
      'dl',
      { class: 'facts' },
      fact('Cigars enjoyed', m.enjoyedAll ? `${n(m.enjoyedAll)} in all · ${n(m.enjoyed30)} in the last 30 days · about ${m.perWeek} a week` : 'None logged yet'),
      m.enjoyedAll ? fact('On a day they enjoy one', `${m.perEnjoyDay} on average, ${n(m.mostInADay)} at most`) : null,
      m.enjoyedAll
        ? fact('When', `${time ? `Usually in the ${time.toLowerCase()}` : 'Not known'} (morning ${n(m.morning)}, afternoon ${n(m.afternoon)}, evening ${n(m.evening)}, night ${n(m.night)}; ${n(m.weekend)} on weekends)`)
        : null,
      m.lastEnjoyed ? fact('Last enjoyed', longDay(m.lastEnjoyed)) : null,
      fact('Ratings', m.rated ? `${m.avgRating} of 10 on average, ${plural(m.rated, 'cigar')} · ${n(m.loved)} rated 8 or more · favorite ${m.favorite}` : 'None yet'),
      fact('Wrappers', [m.shadeMost && `keeps ${m.shadeMost} most`, m.shadesLoved && m.shadesLoved.length && `loves ${m.shadesLoved.join(', ')}`].filter(Boolean).join('; ') || 'Not known'),
      fact('Strength', m.strengthMost ? `${G.strengthWords(m.strengthMost)} most` : 'Not known'),
    );
    const STATUS = { ok: 'In range', dry: 'Too dry', humid: 'Too humid', quiet: 'No reading for 90 min', '': '' };
    const pct = (v) => (v == null ? '' : `${Math.round(v)}%`);
    const sensors = table(
      ['Humidor', 'Sensor', 'Humidity', 'Last hour', 'Temp', 'Target', 'Status', 'Read'],
      (d.sensors || []).map((x) => [
        x.humidor || 'In no humidor',
        x.name,
        pct(x.humidity),
        pct(x.hourHumidity),
        x.temperatureF == null ? '' : `${Math.round(x.temperatureF)}°F`,
        x.min != null && x.max != null ? `${Math.round(x.min)}–${Math.round(x.max)}%` : '',
        STATUS[x.status] ?? '',
        x.read ? ago(x.read) : 'Never',
      ]),
      [2, 3, 4],
    );
    const mails = table(
      // Carts and sales are the email's, never a person's (097).
      ['Sent', 'Email', 'Delivered', 'Opened', 'Clicked'],
      (d.emails || []).map((e) => [
        dayYearFmt.format(new Date(e.sent)),
        `${e.subject} (${e.kind})${e.unsubscribed ? ' · unsubscribed from it' : ''}${e.bounced ? ' · bounced' : ''}`,
        e.delivered ? 'Yes' : '',
        e.opened ? `${n(e.opens)} times` : '',
        e.clicked ? `${n(e.clicks || 1)} times` : '',
      ]),
      [],
    );
    const figures = h(
      'div',
      { class: 'tiles' },
      tile('Cigars now', n(m.cigarsNow), plural(m.kindsNow, 'kind')),
      tile('Worth', m.valueCents ? money(m.valueCents) : '—', 'paid, else retail'),
      tile('Humidors', n(m.humidors), m.sensors ? plural(m.sensors, 'sensor') : 'no sensors'),
      tile('Spent this year', money(m.spentYear), plural(m.boughtYear, 'cigar')),
      tile('Paid a cigar', m.avgPaidCents != null ? money(m.avgPaidCents) : '—', m.paidPct != null ? `${m.paidPct}% of retail` : 'retail not known'),
      tile('Scans, 30 days', n(m.scans30), `${n(m.scansToday)} today · ${n(m.scansAll)} in all`),
      tile('App opens, 30 days', n(m.opens30), `${n(m.opensToday)} today · ${n(m.opensAll)} in all`),
      tile('Time in the app, 30 days', minutes(m.minutes30), `${minutes(m.minutesAll)} in all`),
    );
    const pctRange = (x) => (x.low == null ? '' : x.low === x.high ? `${x.low}%` : `${x.low}–${x.high}%`);
    const humidors = table(
      ['Humidor', 'Where', 'Cigars', 'Kinds', 'Sensors', 'Humidity'],
      (d.humidors || []).map((x) => [
        x.name,
        x.location || 'Not said',
        n(x.cigars),
        n(x.kinds),
        x.sensors ? n(x.sensors) : '',
        [pctRange(x), x.off ? `${n(x.off)} off target` : '', x.read ? ago(x.read) : ''].filter(Boolean).join(' · '),
      ]),
      [2, 3, 4],
    );
    // Where they buy: each shop's purchases, cigars, spend and last day, most spent first.
    const byShop = new Map();
    for (const p of d.purchases) {
      const key = p.imported && !p.shop ? 'Imported, no shop given' : p.shop || 'No shop given';
      const s = byShop.get(key) || { name: key, city: [p.city, p.region].filter(Boolean).join(', '), lots: 0, cigars: 0, cents: 0, priced: false, last: null };
      s.lots += 1;
      s.cigars += p.qty || 0;
      if (p.cents != null) {
        s.cents += p.cents;
        s.priced = true;
      }
      if (!p.imported && p.boughtOn && (!s.last || p.boughtOn > s.last)) s.last = p.boughtOn;
      byShop.set(key, s);
    }
    const shops = table(
      ['Shop', 'Town', 'Purchases', 'Cigars', 'Spent', 'Last bought'],
      [...byShop.values()]
        .sort((a, b) => b.cents - a.cents || b.cigars - a.cigars)
        .map((s) => [s.name, s.city, n(s.lots), n(s.cigars), s.priced ? money(s.cents) : '', s.last ? longDay(s.last) : '']),
      [2, 3, 4],
    );
    const use = h(
      'dl',
      { class: 'facts' },
      fact('Scans', `${n(m.scansToday)} today · ${n(m.scans30)} in 30 days · ${n(m.scansAll)} in all`),
      fact('Look-ups and suggestions', `${n(m.lookups30)} look-ups · ${n(m.suggestions30)} suggestions, in 30 days`),
      fact('App opens', `${n(m.opensToday)} today · ${n(m.opens7)} this week · ${n(m.opens30)} in 30 days · ${n(m.opensAll)} in all`),
      fact('Time in the app', `${minutes(m.minutesToday)} today · ${minutes(m.minutes7)} this week · ${minutes(m.minutes30)} in 30 days · ${minutes(m.minutesAll)} in all`),
      fact('Days they opened it', `${plural(m.days30, 'day')} of the last 30 · ${plural(m.daysAll, 'day')} in all`),
      fact('First and last seen', [m.firstSeen ? `first ${dayYearFmt.format(new Date(m.firstSeen))}` : '', m.lastSeen ? `last ${ago(m.lastSeen)}` : ''].filter(Boolean).join(' · ') || 'Not seen yet'),
      fact('Runs on', [(m.platform || '').replace(/^ios/, 'iPhone').replace(/^android/, 'Android'), m.version && `version ${m.version}`].filter(Boolean).join(', ') + (d.installs > 1 ? ` · ${n(d.installs)} phones` : '') || 'Not seen yet'),
    );
    // What Cigar Locker worked out from their collection and activity (096):
    // inside Cigar Locker only, never exported or given to a shop or partner.
    const mk = d.marketing || {};
    const prof = (mk.profile && mk.profile.profile) || {};
    const consent = prof.consent || {};
    const hundred = (x) => (x == null ? '' : `${Math.round(Number(x) * 100)}`);
    const brands = table(
      ['Brand', 'Fondness', 'Have', 'Bought', 'Their rating', 'Likely', 'Lasts', 'Pays a cigar'],
      (mk.brands || []).slice(0, 20).map((b) => [
        b.brand,
        hundred(b.affinity),
        n(b.on_hand),
        n(b.bought_total),
        b.rating_avg != null ? String(b.rating_avg) : '',
        b.likely != null ? String(b.likely) : '',
        b.days_left != null ? `${n(Math.round(b.days_left))} days` : '',
        b.median_unit_cents != null ? money(b.median_unit_cents) : '',
      ]),
      [1, 2, 3, 4, 5, 6, 7],
    );
    const shares = (o) => Object.entries(o || {}).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} ${hundred(v)}`).join(' · ');
    const events = mk.events || {};
    const knows = h(
      'dl',
      { class: 'facts' },
      fact('Offers', `${consent.personalized ? 'Allows personalized offers' : 'No personalized offers'} · offers email ${consent.offers ? 'on' : 'off'} · 21+ ${consent.adult21At ? `confirmed ${dayYearFmt.format(new Date(consent.adult21At))}` : 'not confirmed'}${consent.consentVersion ? ` · words: ${consent.consentVersion}` : ''}`),
      fact('Buys boxes', mk.profile && mk.profile.box_buyer != null ? `${hundred(mk.profile.box_buyer)}% likely` : '—'),
      fact('Pays a cigar', mk.profile && mk.profile.median_unit_cents != null ? `${money(mk.profile.median_unit_cents)} usually (median)` : 'No prices typed'),
      fact('Wrappers they favour', shares(prof.shades) || '—'),
      fact('Sizes they keep', shares(prof.vitolas) || '—'),
      fact('Runs out soonest', (prof.runsOutSoonest || []).slice(0, 3).map((c) => `${c.cigar} (${n(c.onHand)} left, about ${n(Math.round(c.daysLeft))} days)`).join(' · ') || 'Not enough history yet'),
      fact('Last 30 days', Object.keys(events).length ? Object.entries(events).map(([k, v]) => `${v} ${k.replace(/_/g, ' ')}`).join(' · ') : 'No activity recorded yet'),
      fact('Recent searches', (mk.searches || []).slice(0, 6).map((x) => `“${x.q}”`).join(', ') || '—'),
    );
    // Only what there is: an empty slot would show as words.
    return [
      figures,
      plusPanel(m, d, redraw),
      h(
        'div',
        { class: 'detail-grid' },
        h('div', {}, h('h4', { text: `Humidors (${n((d.humidors || []).length)})` }), humidors),
        h('div', {}, h('h4', { text: 'Where they buy' }), shops),
      ),
      d.marketing
        ? h(
            'div',
            { class: 'detail-grid' },
            h('div', {}, h('h4', { text: 'What Cigar Locker knows' }), knows, h('p', { class: 'muted small', text: 'Worked out inside Cigar Locker. Never exported, sold or given to a shop or partner.' })),
            h('div', {}, h('h4', { text: 'Their brands' }), brands),
          )
        : null,
      h(
        'div',
        { class: 'detail-grid' },
        h('div', {}, h('h4', { text: 'Scans and time in the app' }), use, h('p', { class: 'muted small', text: 'Counted since Oct 29, 2026, when the console began.' })),
        h('div', {}, h('h4', { text: 'Habits' }), habits),
      ),
      h('h4', { text: `Every purchase (${n(d.purchases.length)}), newest first` }),
      buys,
      m.sensors || (d.sensors || []).length
        ? h('h4', { text: `Sensors (${n(Math.max(m.sensors || 0, (d.sensors || []).length))}), as their phone last sent them` })
        : null,
      m.sensors || (d.sensors || []).length ? sensors : null,
      // How their phone's last SensorPush check went (085): when it last worked, and why it failed if it did.
      d.sensorCheck
        ? h('p', {
            class: d.sensorCheck.lastError ? 'error' : 'muted small',
            text: `SensorPush: last worked ${d.sensorCheck.lastSync ? ago(d.sensorCheck.lastSync) : 'never'} · reported ${ago(d.sensorCheck.sentAt)} from ${d.sensorCheck.platform || 'a phone'} ${d.sensorCheck.appVersion || ''}${d.sensorCheck.lastError ? ` · last check failed: ${d.sensorCheck.lastError}` : ''}`,
          })
        : null,
      // Phone alerts (086): on or off, the last check, their phones and the last alerts sent.
      d.alerts && (d.alerts.linked || (d.alerts.recent || []).length)
        ? h('div', {},
            h('h4', { text: `Alerts ${d.alerts.linked ? 'on' : 'off'}` }),
            h('p', {
              class: d.alerts.error || d.alerts.pushError ? 'error' : 'muted small',
              text: [
                d.alerts.linked ? `${n(d.alerts.watched)} sensors watched` : '',
                d.alerts.checkedAt ? `checked ${ago(d.alerts.checkedAt)}` : '',
                d.alerts.error ? `SensorPush: ${d.alerts.error}` : '',
                d.alerts.pushError ? `sending: ${d.alerts.pushError === 'not-set-up' ? 'no push key at expo.dev yet' : d.alerts.pushError}` : '',
                d.alerts.quiet ? '' : 'quiet sensors off',
                (d.alerts.devices || []).map((x) => `${x.platform} ${x.version}`).join(', '),
              ].filter(Boolean).join(' · '),
            }),
            ...(d.alerts.recent || []).slice(0, 8).map((a) =>
              h('p', { class: 'small', text: `${ago(a.at)} · ${a.title}: ${a.body}${a.error ? ` (${a.error})` : ''}` })))
        : null,
      h('div', { class: 'detail-grid' }, h('div', {}, h('h4', { text: d.installs > 1 ? `Days in the app (on ${n(d.installs)} phones)` : 'Days in the app' }), days), h('div', {}, h('h4', { text: 'About' }), about)),
      h('h4', { text: `Ratings (${n(d.ratings.length)})` }),
      rated,
      d.outs.length ? h('h4', { text: 'Given, traded, lost' }) : null,
      d.outs.length ? outs : null,
      h('h4', { text: 'Emails from you' }),
      mails,
    ].filter(Boolean);
  }

  // The stored names (src/data/reasons.ts) and the words the app shows.
  const REASONS = {
    planned: 'Planned', favorite: 'A favorite', new: 'Trying something new', sale: 'On sale', coupon: 'Coupon or deal',
    impulse: 'Spur of the moment', shop: 'Shop recommended', friend: 'Friend recommended',
    review: 'Read a review', limited: 'Limited release', occasion: 'Special occasion', 'to-give': 'To give as a gift', given: 'Given to me',
  };
  const reasonWords = (r) => REASONS[r] || r;

  function fact(label, value) {
    return [h('dt', { text: label }), h('dd', { text: value })];
  }

  // Cigar Locker Plus on a person's page (his words, 2026-11-11: "would it be
  // possible to be able to see someones profile from my console and turn on
  // Plus for them for free?"): how they have it, and Plus given free, changed
  // or ended (118). plus.js writes every word; the server checks each request
  // again and keeps it in the log of looks.
  const P = window.CigarPlus || null;

  function plusPanel(m, d, redraw) {
    // A browser still holding the page from before this part was added: the rest of the person's page opens all the same.
    if (!P) return h('p', { class: 'muted small', text: 'Reload this page to see Cigar Locker Plus here.' });
    const name = m.name || (m.username ? `@${m.username}` : m.email) || 'this member';
    const st = P.standing(d.plus);
    const said = h('p', { class: 'plus-said', role: 'status', text: d.plusSaid || '' });
    const formSlot = h('div', {});
    const buttons = () => [...panel.querySelectorAll('button, select, input')];

    /** One request at a time; the page is drawn again with the answer, or says why not. */
    async function act(body, words) {
      const held = buttons();
      for (const b of held) b.disabled = true;
      said.classList.remove('error');
      said.textContent = 'Saving…';
      try {
        const out = await ask(body);
        d.plus = out.plus;
        d.plusSaid = words(out.plus);
        if (redraw) redraw();
      } catch (e) {
        for (const b of held) b.disabled = false;
        said.classList.add('error');
        said.textContent = e.message;
      }
    }

    function openForm() {
      const todayDay = P.today();
      const length = h('select', { 'aria-label': 'How long' }, P.LENGTHS.map((l) => h('option', { value: l.key, text: l.label })));
      const day = h('input', { type: 'date', min: todayDay, 'aria-label': 'The last day', hidden: true });
      const note = h('input', { type: 'text', maxlength: P.NOTE_MAX, placeholder: 'A note for yourself (they never see it)', 'aria-label': 'A note for yourself' });
      // Changing how long keeps the note he wrote, unless he changes that too.
      if (st.canEnd && d.plus && d.plus.gift && d.plus.gift.note) note.value = d.plus.gift.note;
      const means = h('p', { class: 'muted small plus-means' });
      const say = () => {
        day.hidden = length.value !== 'day';
        const u = P.untilFor(length.value, day.value, todayDay);
        means.textContent = u.error ? '' : P.meansWords(u.until);
        // What was said of an earlier choice no longer holds.
        said.classList.remove('error');
        said.textContent = '';
      };
      length.addEventListener('change', say);
      day.addEventListener('change', say);
      const give = h('button', { type: 'button', class: 'primary inline', text: st.canEnd ? 'Save' : 'Give Plus' });
      give.addEventListener('click', () => {
        const u = P.untilFor(length.value, day.value, todayDay);
        if (u.error) {
          said.classList.add('error');
          said.textContent = u.error;
          return;
        }
        act({ action: 'plus-give', id: m.id, until: u.until, note: note.value.trim() }, (plus) => P.givenWords(name, plus, st.canEnd));
      });
      const cancel = h('button', {
        type: 'button',
        class: 'ghost',
        text: 'Cancel',
        onclick: () => {
          formSlot.replaceChildren();
          actions.hidden = false;
          said.textContent = '';
        },
      });
      formSlot.replaceChildren(h('div', { class: 'plus-form' }, length, day, note, give, cancel), means);
      actions.hidden = true;
      said.classList.remove('error');
      said.textContent = '';
      say();
      length.focus();
    }

    const actions = h(
      'div',
      { class: 'plus-actions' },
      st.canGive ? h('button', { type: 'button', class: 'primary inline', text: 'Give Plus free', onclick: openForm }) : null,
      st.canEnd ? h('button', { type: 'button', class: 'ghost', text: 'Change how long', onclick: openForm }) : null,
      st.canEnd
        ? h('button', {
            type: 'button',
            class: 'ghost',
            text: 'End the gift',
            onclick: () => {
              if (!confirm(P.END_QUESTION(name))) return;
              act({ action: 'plus-end', id: m.id }, (plus) => P.endedWords(name, plus));
            },
          })
        : null,
    );
    const log = P.history(d.plus);
    const panel = h(
      'section',
      { class: 'plus-panel', 'aria-label': 'Cigar Locker Plus' },
      h(
        'div',
        { class: 'plus-head' },
        h(
          'div',
          { class: 'plus-words' },
          h('h4', { class: 'plus-kicker', text: 'Cigar Locker Plus' }),
          h('div', { class: `plus-title${st.on ? ' on' : ''}`, text: st.headline }),
          st.lines.map((t) => h('p', { class: 'plus-line', text: t })),
        ),
        actions,
      ),
      st.warn && (st.canGive || st.canEnd) ? h('p', { class: 'plus-warn', text: st.warn }) : null,
      formSlot,
      said,
      log.length ? h('details', { class: 'plus-history' }, h('summary', { text: `History (${n(log.length)})` }), h('ul', {}, log.map((t) => h('li', { text: t })))) : null,
    );
    return panel;
  }

  function table(heads, rows, numeric) {
    if (!rows.length) return h('p', { class: 'muted small', text: 'None.' });
    return h(
      'div',
      { class: 'table-wrap' },
      h(
        'table',
        { class: 'plain' },
        h('thead', {}, h('tr', {}, heads.map((t, i) => h('th', { class: numeric.includes(i) ? 'num' : null, text: t })))),
        h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c, i) => h('td', { class: numeric.includes(i) ? 'num' : null, text: c }))))),
      ),
    );
  }

  // ---- the market, emails, health, the log ----------------------------------------

  function market(mk) {
    $('shops').replaceChildren(
      ...(mk.shops.length
        ? [
            h('thead', {}, h('tr', {}, h('th', { text: 'Shop' }), h('th', { class: 'num', text: 'Members' }), h('th', { class: 'num', text: 'Cigars' }), h('th', { class: 'num', text: 'Spent' }))),
            h('tbody', {}, mk.shops.map((x) => h('tr', {}, h('td', {}, x.name, h('div', { class: 'muted small', text: [x.city, x.region].filter(Boolean).join(', ') })), h('td', { class: 'num', text: n(x.members) }), h('td', { class: 'num', text: n(x.cigars) }), h('td', { class: 'num', text: x.cents ? money(x.cents) : '' })))),
          ]
        : [h('tbody', {}, h('tr', {}, h('td', { class: 'muted', text: 'No shops yet.' })))]),
    );
    $('brands').replaceChildren(
      h('thead', {}, h('tr', {}, h('th', { text: 'Brand' }), h('th', { class: 'num', text: 'Members' }), h('th', { class: 'num', text: 'Cigars' }))),
      h('tbody', {}, mk.brands.map((x) => h('tr', {}, h('td', { text: x.brand }), h('td', { class: 'num', text: n(x.members) }), h('td', { class: 'num', text: n(x.cigars) })))),
    );
    hbars($('reasons'), Object.entries(mk.reasons).map(([k, v]) => [reasonWords(k), v]), 'purchases');
    hbars($('how'), Object.entries(mk.how).map(([k, v]) => [{ 'in-person': 'In person', shipped: 'Shipped', unsaid: 'Not said' }[k] || k, v]), 'purchases');
    hbars($('states'), Object.entries(mk.states).map(([k, v]) => [k === 'unsaid' ? 'Not said' : k, v]), 'members');
  }

  /** Bars across, longest first, each with its figure at the tip. */
  function hbars(box, pairs, unit) {
    pairs.sort((a, b) => b[1] - a[1]);
    const most = Math.max(1, ...pairs.map((p) => p[1]));
    box.replaceChildren(
      ...(pairs.length
        ? pairs.map(([label, v]) =>
            h(
              'div',
              { class: 'hbar', title: `${label}: ${plural(v, unit.replace(/s$/, ''), unit)}` },
              h('span', { class: 'hbar-label', text: label }),
              h('span', { class: 'hbar-track' }, h('span', { class: 'hbar-fill', style: { width: `${Math.max(2, (v / most) * 100)}%` } })),
              h('span', { class: 'hbar-value', text: n(v) }),
            ),
          )
        : [h('p', { class: 'muted small', text: 'Nothing yet.' })]),
    );
  }

  // Emails: ready to send or not, the settings, and every email sent with what became of it.
  function mailBox(mail, t) {
    const st = mail.settings || {};
    const check = (ok, words) => h('li', { class: ok ? 'ok' : 'todo' }, h('span', { class: 'mark', text: ok ? '✓' : '•' }), words);
    $('mail-ready').replaceChildren(
      check(mail.keySet, mail.keySet ? 'Email service connected' : 'Email service (Resend): not connected yet'),
      check(mail.webhookSet, mail.webhookSet ? 'Opens and taps reported back' : 'Opens and taps: not reported back yet (Resend webhook)'),
      check(!!(st.postal_address || '').trim(), (st.postal_address || '').trim() ? `Postal address: ${st.postal_address}` : 'Postal address: not given yet'),
    );
    $('set-from-news').value = st.from_news || '';
    $('set-from-offers').value = st.from_offers || '';
    $('set-reply-to').value = st.reply_to || '';
    $('set-postal').value = st.postal_address || '';
    $('mail-audience').replaceChildren(
      ...fact('Say yes to news', plural(t.news, 'member')),
      ...fact('Say yes to offers', plural(t.offers, 'member')),
      ...fact('Say yes to market insights', plural(t.insights, 'member')),
      ...(t.insightsOff != null ? fact('Market insights off', `${plural(t.insightsOff, 'member')}: left out of the collection and market figures`) : []),
      ...fact('Apple relay addresses', `${n(t.relay)} of ${n(t.accounts)}: they reach people once cigarlocker.app is registered with Apple`),
      ...fact('Never written to again', `${plural(mail.blocked, 'address', 'addresses')} (bounced, or marked as spam)`),
    );
    // Every email to members, from sent to sold.
    const real = mail.campaigns.filter((c) => !c.test && c.status !== 'preparing');
    lastAverage = { rates: G.averageRates(real), count: real.length };
    const all = mail.totals || {};
    const r = G.emailRates(all);
    $('mail-totals').replaceChildren(
      tile('Emails sent', n(all.sent), `${plural(all.campaigns || 0, 'campaign')} · ${pctWords(r.delivery)} delivered`),
      tile('Opened', pctWords(r.open), `${n(all.opened)} people`),
      tile('Clicked a link', pctWords(r.click), `${n(all.clicked)} people · ${pctWords(r.clickToOpen)} of those who opened`),
      tile('Put something in a cart', n(all.carted), `${pctWords(r.cart)} of those who clicked`),
      tile('Orders', n(r.buyers), money(all.revenueCents)),
      tile('Conversion rate', pctWords(r.conversion, 2), `orders for every email delivered · ${pctWords(r.clickConversion, 1)} of clicks`),
      tile('Revenue per email', r.revenuePerEmailCents == null ? '—' : money(r.revenuePerEmailCents), r.averageOrderCents == null ? 'no sales reported yet' : `an order averages ${money(r.averageOrderCents)}`),
    );
    $('campaigns').replaceChildren(
      ...(mail.campaigns.length
        ? [
            h(
              'thead',
              {},
              h(
                'tr',
                {},
                ['Sent', 'Email', 'To', 'Delivered', 'Opened', 'Clicked', 'Cart', 'Bought', 'Revenue', 'Conversion'].map((x, i) => h('th', { class: i > 1 ? 'num' : null, text: x })),
              ),
            ),
            h(
              'tbody',
              {},
              mail.campaigns.map((c) => {
                const cr = G.emailRates(c);
                return h(
                  'tr',
                  { class: c.test ? 'test' : null },
                  h('td', { text: `${dayFmt.format(new Date(c.created))}, ${timeFmt.format(new Date(c.created))}` }),
                  h(
                    'td',
                    {},
                    h('button', { type: 'button', class: 'name-link', text: c.subject, onclick: () => openCampaign(c) }),
                    h('div', { class: 'muted small', text: `${c.test ? 'Test · ' : ''}${c.kind === 'news' ? 'News' : 'Offers'} · ${c.audience}` }),
                    c.status === 'sending' ? h('div', { class: 'warn small', text: `Sending: ${n(c.sent)} of ${n(c.recipients)} so far` }) : null,
                    c.failed ? h('div', { class: 'error small', text: `${n(c.failed)} did not go: ${c.error}` }) : null,
                  ),
                  h('td', { class: 'num', text: n(c.sent) }),
                  h('td', { class: 'num', text: `${n(c.delivered)}${pctAfter(cr.delivery)}` }),
                  h('td', { class: 'num', text: `${n(c.opened)}${pctAfter(cr.open)}` }),
                  h('td', { class: 'num', text: `${n(c.clicked)}${pctAfter(cr.click)}` }),
                  h('td', { class: 'num', text: n(c.carted) }),
                  h('td', { class: 'num', text: n(cr.buyers) }),
                  h('td', { class: 'num', text: c.revenueCents ? money(c.revenueCents) : '' }),
                  h('td', { class: 'num', text: pctWords(cr.conversion, 2) }),
                );
              }),
            ),
          ]
        : [h('tbody', {}, h('tr', {}, h('td', { class: 'muted', text: 'No emails sent yet. Pick a group above, then "Email these people".' })))]),
    );
  }

  /** "12%" (or "1.25%"), or a dash with nothing to measure. */
  function pctWords(v, places = 0) {
    if (v === null || v === undefined || Number.isNaN(v)) return '—';
    const shown = v > 0 && v < 1 && places === 0 ? v.toFixed(1) : v.toFixed(places);
    return `${shown.replace(/\.0+$/, '')}%`;
  }
  const pctAfter = (v) => (v === null || v === undefined ? '' : ` (${pctWords(v)})`);

  /** The emails' average, for comparing one email with the rest. */
  let lastAverage = { rates: null, count: 0 };

  // ---- one email, person by person ------------------------------------------

  function openCampaign(c) {
    personFor = `campaign:${c.id}`;
    scrollBefore = window.scrollY;
    const sheet = $('person');
    const inner = $('person-inner');
    inner.replaceChildren(campaignHead(c), h('p', { class: 'muted', text: 'Reading…' }));
    sheet.hidden = false;
    sheet.scrollTop = 0;
    document.body.classList.add('locked');
    $('person-back').focus();
    const show = (d) => personFor === `campaign:${c.id}` && inner.replaceChildren(campaignHead(c), ...campaignDetail(c, d));
    ask({ action: 'campaign', id: c.id })
      .then(show)
      .catch((e) => personFor === `campaign:${c.id}` && inner.replaceChildren(campaignHead(c), h('p', { class: 'error', text: e.message })));
  }

  function campaignHead(c) {
    return h(
      'div',
      { class: 'person-head' },
      h('button', { type: 'button', class: 'ghost', id: 'person-back', text: '← Back to Emails', onclick: closePerson }),
      h('h2', { class: 'person-name', id: 'person-name', text: c.subject }),
      h(
        'p',
        { class: 'person-sub' },
        [`${c.test ? 'Test · ' : ''}${c.kind === 'news' ? 'News' : 'Offers'}`, `sent ${dayYearFmt.format(new Date(c.created))}`, c.audience].filter(Boolean).join(' · '),
      ),
    );
  }

  function campaignDetail(c, d) {
    const f = d.funnel || {};
    const r = G.emailRates(f);
    const others = Math.max(0, (lastAverage.count || 0) - (c.test ? 0 : 1));
    const v = lastAverage.rates ? G.verdict(r, lastAverage.rates, others) : null;
    // From sent to sold, each step against the emails delivered.
    const steps = [
      ['Sent', f.sent, null],
      ['Delivered (reached the inbox)', f.delivered, r.delivery],
      ['Opened (looked at it)', f.opened, r.open],
      ['Clicked a link', f.clicked, r.click],
      ['Put something in a cart', f.carted, r.cart === null ? null : (100 * (f.carted || 0)) / (r.base || 1)],
      ['Ordered', r.buyers, r.conversion],
    ];
    const top = Math.max(1, Number(f.sent) || 0, Number(f.delivered) || 0);
    const funnel = h(
      'div',
      { class: 'funnel' },
      ...steps.map(([label, count, rate]) =>
        h(
          'div',
          { class: 'funnel-row' },
          h('div', { class: 'funnel-label', text: label }),
          h('div', { class: 'funnel-track' }, h('div', { class: 'funnel-bar', style: { width: `${Math.max(0.5, (100 * (Number(count) || 0)) / top)}%` } })),
          h('div', { class: 'funnel-count', text: `${n(count)}${rate === null ? '' : ` · ${pctWords(rate, rate < 10 ? 1 : 0)}`}` }),
        ),
      ),
    );
    const figures = h(
      'div',
      { class: 'tiles' },
      tile('Open rate', pctWords(r.open), 'of emails delivered'),
      tile('Click rate', pctWords(r.click, 1), `${pctWords(r.clickToOpen)} of those who opened`),
      tile('Conversion rate', pctWords(r.conversion, 2), `${pctWords(r.clickConversion, 1)} of those who clicked`),
      tile('Revenue', money(f.revenueCents), `${plural(f.orders || 0, 'order')}${r.averageOrderCents == null ? '' : ` · ${money(r.averageOrderCents)} an order`}`),
      tile('Revenue per email', r.revenuePerEmailCents == null ? '—' : money(r.revenuePerEmailCents), 'for every email delivered'),
      tile('Unsubscribed', n(f.unsubscribed), `${n((f.bounced || 0) + (f.complained || 0))} bounced or marked as spam`),
    );
    const verdictLine = v
      ? h('p', { class: 'verdict' }, h('strong', { text: `${v.word}. ` }), `Its ${v.measure === 'conversion' ? 'conversion rate' : 'click rate'} is ${pctWords(v.mine, 2)} against ${pctWords(v.usual, 2)} for your emails on average.`)
      : h('p', { class: 'muted small', text: c.test ? 'A test email: not counted in the averages.' : 'Your first email to members: the comparison with your average starts with the next one.' });
    const sites = table(
      ['Shop', 'Carts', 'Orders', 'Revenue'],
      (d.sites || []).map((x) => [x.site || 'From an affiliate report', n(x.carted), n(x.orders), money(x.revenueCents)]),
      [1, 2, 3],
    );
    // Each link: taps counted by Cigar Locker's redirect, carts and orders the shops reported for it.
    const byLink = table(
      ['Link', 'Taps', 'People', 'Carts', 'Orders', 'Revenue'],
      (d.byLink || []).map((x) => [linkWords(x.url), n(x.taps), n(x.people), n(x.carts), n(x.orders), money(x.revenueCents)]),
      [1, 2, 3, 4, 5],
    );
    const reported = h(
      'div',
      {},
      ...(d.reported || []).map((x) =>
        h(
          'div',
          { class: 'reported-line' },
          h('span', { text: `${x.site || 'A shop'}: ${plural(x.carts, 'cart')}, ${plural(x.orders, 'order')}, ${money(x.revenueCents)}${x.note ? ` (${x.note})` : ''}, added ${dayFmt.format(new Date(x.at))}` }),
          h('button', { type: 'button', class: 'ghost small', text: 'Remove', onclick: () => ask({ action: 'email-reported-remove', id: x.id, campaign: c.id }).then((nd) => refreshCampaign(c, nd)) }),
        ),
      ),
    );
    const addForm = h(
      'form',
      { class: 'settings inline-form' },
      h('h4', { text: 'Add totals a shop sent you' }),
      h('p', { class: 'muted small', text: 'When a shop tells you how this email did (from its own statistics, by the utm_campaign tag), put the totals here. They count for the email, not for any one person.' }),
      h('label', { for: 'rep-site', text: 'Shop' }),
      h('input', { id: 'rep-site', type: 'text', placeholder: 'twoguyscigars.com' }),
      h('label', { for: 'rep-carts', text: 'Carts' }),
      h('input', { id: 'rep-carts', type: 'number', min: '0', step: '1', value: '0' }),
      h('label', { for: 'rep-orders', text: 'Orders' }),
      h('input', { id: 'rep-orders', type: 'number', min: '0', step: '1', value: '0' }),
      h('label', { for: 'rep-revenue', text: 'Sales, dollars' }),
      h('input', { id: 'rep-revenue', type: 'number', min: '0', step: '0.01', value: '0' }),
      h('label', { for: 'rep-note', text: 'Note (only you see it)' }),
      h('input', { id: 'rep-note', type: 'text' }),
      h('button', { type: 'submit', class: 'ghost', text: 'Add' }),
      h('span', { class: 'muted small', id: 'rep-msg' }),
    );
    addForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const body = {
        action: 'email-reported',
        campaign: c.id,
        site: $('rep-site').value.trim(),
        carts: Math.max(0, Math.round(Number($('rep-carts').value) || 0)),
        orders: Math.max(0, Math.round(Number($('rep-orders').value) || 0)),
        revenueCents: Math.max(0, Math.round((Number($('rep-revenue').value) || 0) * 100)),
        note: $('rep-note').value.trim(),
      };
      if (!body.carts && !body.orders && !body.revenueCents) {
        $('rep-msg').textContent = 'Put in at least one figure.';
        return;
      }
      ask(body).then((nd) => refreshCampaign(c, nd)).catch((e) => ($('rep-msg').textContent = e.message));
    });
    const pasteForm = h(
      'form',
      { class: 'settings inline-form' },
      h('h4', { text: 'Paste an affiliate report' }),
      h('p', { class: 'muted small', text: "Each email's links carry a reference for that person, which CJ, Awin and Impact show as the sub-ID (sid, clickref, subId1). Paste the rows of a sales report: each row with a reference counts as a purchase by that person, with the first amount on the row." }),
      h('textarea', { id: 'paste-report', rows: '5', placeholder: '3f9a1c2b7d4e5f60, Order GPA-1234, $86.40' }),
      h('button', { type: 'submit', class: 'ghost', text: 'Count these sales' }),
      h('span', { class: 'muted small', id: 'paste-msg' }),
    );
    pasteForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const text = $('paste-report').value;
      if (!text.trim()) return;
      ask({ action: 'email-report-paste', campaign: c.id, text })
        .then((nd) => {
          refreshCampaign(c, nd);
          $('paste-msg') && ($('paste-msg').textContent = `${plural(nd.pasted.lines, 'row')} with a click code, ${plural(nd.pasted.counted, 'new sale')} counted.`);
        })
        .catch((e) => ($('paste-msg').textContent = e.message));
    });
    const people = d.people || [];
    const yes = (t) => (t ? 'Yes' : '');
    const peopleTable = table(
      ['Person', 'Email', 'Delivered', 'Opened', 'Clicked', 'Links'],
      people.map((p) => [
        p.name || '',
        p.email,
        p.bounced ? 'Bounced' : yes(p.delivered),
        p.opened ? `${n(p.opens)} ${p.opens === 1 ? 'time' : 'times'}` : '',
        p.clicked ? `${n(p.clicks)} ${p.clicks === 1 ? 'time' : 'times'}` : '',
        (p.links || []).map(linkWords).join(', '),
      ]),
      [],
    );
    const download = h('button', {
      type: 'button',
      class: 'ghost',
      text: 'Download as a spreadsheet',
      onclick: () => {
        const cols = [
          { label: 'Name', get: (p) => p.name },
          { label: 'Email', get: (p) => p.email },
          { label: 'Delivered', get: (p) => (p.delivered ? 'yes' : p.bounced ? 'bounced' : '') },
          { label: 'Opens', get: (p) => p.opens },
          { label: 'Clicks', get: (p) => p.clicks },
          { label: 'Links', get: (p) => (p.links || []).map(linkWords) },
          { label: 'Unsubscribed', get: (p) => (p.unsubscribed ? 'yes' : '') },
        ];
        const blob = new Blob([G.csv(people, cols, {})], { type: 'text/csv;charset=utf-8' });
        const link = h('a', { href: URL.createObjectURL(blob), download: `cigar-locker-email-${c.id.slice(0, 8)}.csv` });
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      },
    });
    return [
      h('div', { class: 'detail-grid' }, h('div', {}, h('h4', { text: 'From sent to sold' }), funnel, verdictLine), h('div', {}, h('h4', { text: 'How it did' }), figures)),
      h(
        'p',
        { class: 'muted small' },
        'Opens are counted when a mail app loads the email’s pictures; Apple Mail loads them for everyone, so opens run high and clicks are the surer sign. Carts and sales come from shops that report them (send them cigarlocker.app/partners.html), affiliate reports pasted below, and totals shops send you. They are counted for the email and its links, never for a person: a shop only ever sees a code for one click.',
      ),
      h('div', { class: 'detail-grid' }, h('div', {}, h('h4', { text: 'By shop' }), sites, reported), h('div', {}, addForm, pasteForm)),
      h('h4', { text: 'By link' }),
      byLink,
      h('div', { class: 'card-head' }, h('h4', { text: `Who opened and clicked (${n(people.length)}${people.length >= 500 ? ', the 500 most engaged' : ''})` }), download),
      peopleTable,
    ];
  }

  function refreshCampaign(c, d) {
    if (personFor !== `campaign:${c.id}`) return;
    $('person-inner').replaceChildren(campaignHead(c), ...campaignDetail(c, d));
  }

  /** A link as a shop's address and page, without the tags added for its statistics. */
  function linkWords(link) {
    try {
      const u = new URL(link);
      for (const k of [...u.searchParams.keys()]) if (k.toLowerCase().startsWith('utm_')) u.searchParams.delete(k);
      const rest = `${u.pathname === '/' ? '' : u.pathname}${u.search}`;
      return `${u.hostname.replace(/^www\./, '')}${rest}`.slice(0, 80);
    } catch {
      return link.slice(0, 80);
    }
  }

  $('mail-settings').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    $('settings-note').textContent = '';
    try {
      await ask({
        action: 'email-settings',
        fromNews: $('set-from-news').value,
        fromOffers: $('set-from-offers').value,
        replyTo: $('set-reply-to').value,
        postalAddress: $('set-postal').value,
      });
      $('settings-note').textContent = 'Saved.';
      refresh();
    } catch (e) {
      $('settings-note').textContent = e.message;
    }
  });

  function health(x, t) {
    $('health').replaceChildren(
      ...fact('Look-ups that failed, 7 days', n(x.failedLookups7)),
      ...fact('Scans that never finished, last day', `${n(x.unfinishedScans)} of ${n(x.scansKept)}`),
      ...fact('Average visit, 7 days', minutes(t.avgVisitSeconds7 / 60)),
    );
    $('versions').replaceChildren(
      ...(x.versions.length
        ? [
            h('thead', {}, h('tr', {}, h('th', { text: 'Phone' }), h('th', { text: 'Version' }), h('th', { class: 'num', text: 'Installs' }), h('th', { text: 'Last seen' }))),
            h('tbody', {}, x.versions.map((v) => h('tr', {}, h('td', { text: v.platform || 'Unknown' }), h('td', { text: v.version || '' }), h('td', { class: 'num', text: n(v.installs) }), h('td', { text: ago(v.lastSeen) })))),
          ]
        : [h('tbody', {}, h('tr', {}, h('td', { class: 'muted', text: 'No visits recorded yet: they start with the next app update.' })))]),
    );
  }

  const OUTCOMES = {
    ok: 'Opened',
    'no code': 'Refused: no authenticator code',
    'not an admin': 'Refused: not the console account',
    ended: 'Refused: sign-in ended or forged',
    'no sign-in': 'Refused: not signed in',
    'unknown request': 'Refused: not a question the console asks',
    'read failed': 'Signed in, but the figures could not be read',
    'auth down': 'Could not check the sign-in',
    'admins unread': 'Could not check the sign-in',
  };

  function log(rows) {
    $('log').replaceChildren(
      h('thead', {}, h('tr', {}, h('th', { text: 'When' }), h('th', { text: 'What' }), h('th', { text: 'From' }))),
      h(
        'tbody',
        {},
        rows.map((r) =>
          h(
            'tr',
            { class: r.outcome === 'ok' ? null : 'refused' },
            h('td', { text: `${dayFmt.format(new Date(r.at))}, ${timeFmt.format(new Date(r.at))}` }),
            h('td', {}, OUTCOMES[r.outcome] || r.outcome, r.email ? h('div', { class: 'muted small', text: r.email }) : null),
            h('td', {}, r.ip, h('div', { class: 'muted small', text: browserOf(r.agent) })),
          ),
        ),
      ),
    );
  }

  // ---- what the launch build reports: errors, switches, the funnel ----------------
  // (2026-11-11; 104_app_errors.sql, 106_app_flags.sql, 112_console_launch.sql.)
  // The words and figures are launch.js's; this only draws them. Everything a
  // phone sent (a message, a stack, a campaign's name) goes in as text.

  const L = window.CigarLaunch;
  const when = (iso) => (iso ? `${dayFmt.format(new Date(iso))}, ${timeFmt.format(new Date(iso))}` : '');

  let errorDays = 7;

  function drawErrors(e) {
    for (const b of document.querySelectorAll('#error-days [data-days]')) b.setAttribute('aria-pressed', Number(b.dataset.days) === errorDays ? 'true' : 'false');
    const totals = L.errorTotals(e);
    $('errors-note').textContent = totals.line;
    $('error-tiles').replaceChildren(...(totals.tiles || []).map((t) => tile(t.label, t.value, t.note)));
    const areas = L.byArea(e);
    $('error-areas').textContent = areas.length ? `Where: ${areas.map((a) => `${a.words} ${n(a.times)}`).join(' · ')}` : '';
    if (totals.none) return $('errors').replaceChildren();
    $('errors').replaceChildren(
      h(
        'div',
        { class: 'errors' },
        (e.groups || []).map((g) => {
          const r = L.errorRow(g);
          return h(
            'details',
            {},
            h(
              'summary',
              {},
              h('span', {}, r.area, r.fatal ? [' ', h('span', { class: 'pill bad', text: 'Stopped the app' })] : null),
              h('span', {}, h('span', { class: 'what', text: r.message }), h('div', { class: 'muted small', text: [r.name, r.version].filter(Boolean).join(' · ') })),
              h('span', {}, r.times, h('div', { class: 'muted small', text: `Last ${ago(r.lastSeen)}` })),
            ),
            h('p', { class: 'more muted small', text: `First seen ${when(r.firstSeen)} · last seen ${when(r.lastSeen)}` }),
            r.phone ? h('p', { class: 'more small', text: `The newest came from: ${r.phone}` }) : null,
            r.extra ? h('p', { class: 'more small', text: `What the app noted: ${r.extra}` }) : null,
            r.stack ? h('pre', { text: r.stack }) : h('p', { class: 'more muted small', text: 'No more detail was sent with it.' }),
          );
        }),
      ),
    );
  }

  async function loadErrors() {
    try {
      drawErrors(await ask({ action: 'errors', days: errorDays }));
    } catch (e) {
      $('errors-note').textContent = e.message;
    }
  }

  for (const b of document.querySelectorAll('#error-days [data-days]')) {
    b.addEventListener('click', () => {
      errorDays = Number(b.dataset.days);
      $('errors-note').textContent = 'Reading…';
      loadErrors();
    });
  }

  function drawSwitches(flags) {
    $('switches').replaceChildren(
      h(
        'div',
        { class: 'switches' },
        L.switchStates(flags).map((sw) =>
          h(
            'div',
            {},
            h(
              'label',
              { class: 'switch-row' },
              h('input', {
                type: 'checkbox',
                checked: sw.on,
                disabled: !flags,
                onchange: (ev) => setSwitch(sw, ev.target),
              }),
              sw.title,
              sw.on ? null : h('span', { class: 'off', text: ' · Off for everyone' }),
            ),
            h('p', { class: 'stops muted small', text: `Off stops: ${sw.stops}` }),
          ),
        ),
      ),
    );
    if (!flags) $('switch-result').textContent = 'The switches could not be read just now. Nothing is changed; the app treats a switch it cannot read as on.';
  }

  async function setSwitch(sw, box) {
    const on = box.checked;
    // Turning one off stops a part of the app for every member: asked first.
    if (!on && !confirm(L.OFF_QUESTION(sw))) {
      box.checked = true;
      return;
    }
    box.disabled = true;
    try {
      const out = await ask({ action: 'flag-set', name: sw.name, on });
      if (snapshot) snapshot.flags = out.flags;
      drawSwitches(out.flags);
      $('switch-result').textContent = on
        ? `“${sw.title}” is on again. Phones pick it up the next time the app is opened, or within a quarter of an hour.`
        : `“${sw.title}” is off. Phones pick it up the next time the app is opened, or within a quarter of an hour.`;
    } catch (e) {
      box.checked = !on;
      box.disabled = false;
      $('switch-result').textContent = e.message;
    }
  }

  // ---- shops and lounges: on record, listed by the day or week, and what members looked at (139) ----
  // The words are shops.js's. A name a member typed goes in as text, never as HTML.
  const SH = window.CigarShops || null;
  const shopAsk = { days: 30, by: 'day', kind: '', state: '', user: null };

  /** Who it was, with their home town under the name and a way to their page. */
  function shopWho(r) {
    return h(
      'td',
      {},
      h('div', { class: 'shop-who' }, r.person ? h('button', { type: 'button', class: 'name-link', text: r.who, onclick: () => openPerson(r.person) }) : h('span', { text: r.who }), r.home ? h('span', { class: 'muted small', text: `Home: ${r.home}` }) : null),
    );
  }

  function shopTable(heads, rows, empty) {
    if (!rows.length) return h('p', { class: 'muted small', text: empty });
    return h('div', { class: 'table-wrap' }, h('table', { class: 'plain' }, h('thead', {}, h('tr', {}, heads.map((t) => h('th', { text: t })))), h('tbody', {}, rows)));
  }

  function pairsTable(box, pairs, empty) {
    box.replaceChildren(pairs.length ? h('tbody', {}, pairs.map(([a, b]) => h('tr', {}, h('td', { text: a }), h('td', { class: 'num', text: b })))) : h('tbody', {}, h('tr', {}, h('td', { class: 'muted', text: empty }))));
  }

  function shopChoices(x) {
    const seg = (box, items, key) =>
      box.replaceChildren(
        ...items.map((it) =>
          h('button', {
            type: 'button',
            class: 'ghost small',
            text: it.label,
            'aria-pressed': shopAsk[key] === it[key] ? 'true' : 'false',
            onclick: () => {
              shopAsk[key] = it[key];
              void loadShops();
            },
          }),
        ),
      );
    seg($('shop-days'), SH.DAYS, 'days');
    seg($('shop-by'), SH.BY, 'by');
    const pick = (el, options, value, onchange) => {
      el.replaceChildren(...options.map((o) => h('option', { value: o.value, text: o.label, selected: o.value === value })));
      el.value = value;
      el.onchange = () => onchange(el.value);
    };
    pick($('shop-kind'), SH.KINDS.map((k) => ({ value: k.kind, label: k.label })), shopAsk.kind, (v) => {
      shopAsk.kind = v;
      void loadShops();
    });
    pick($('shop-state'), [{ value: '', label: 'Every state' }, ...SH.states(x).map((st) => ({ value: st.state, label: st.label }))], shopAsk.state, (v) => {
      shopAsk.state = v;
      void loadShops();
    });
    const people = SH.people(x);
    // Whoever is chosen stays in the list even when the span no longer holds them.
    if (shopAsk.user && !people.some((p) => p.id === shopAsk.user)) people.unshift({ id: shopAsk.user, label: 'The member chosen' });
    pick($('shop-user'), [{ value: '', label: 'Everyone' }, ...people.map((p) => ({ value: p.id, label: p.label }))], shopAsk.user || '', (v) => {
      shopAsk.user = v || null;
      void loadShops();
    });
  }

  function drawShops(x) {
    // The little block on Mission Control: always the whole directory, whatever the filters below say.
    const t = SH.tiles(x);
    $('mc-shops-note').textContent = SH.summary(x);
    $('mc-shops').replaceChildren(...(t ? t.map((it) => tile(it.label, it.value, it.note)) : [h('p', { class: 'muted', text: UNREAD })]));
    shopChoices(x);
    $('shop-activity-note').textContent = SH.asked(x);
    const sr = SH.series(x);
    $('shop-chart-title').textContent = `Places listed, ${sr.week ? 'by week' : 'by day'}`;
    if (sr.rows.length) {
      barChart($('shop-chart'), sr.rows, 'places', (v) => plural(v, 'place'), { last: sr.last, label: (d) => d.label, long: (d) => d.long });
    } else $('shop-chart').replaceChildren(h('p', { class: 'muted small', text: 'Nothing in this span.' }));
    $('shop-chart-note').textContent = SH.chartNote(x);
    hbars($('shop-towns'), SH.byTown(x), 'places');
    const ts = SH.townsSearched(x);
    $('shop-searched').replaceChildren(ts.rows.length ? table(ts.heads, ts.rows, ts.numeric) : h('p', { class: 'muted small', text: 'No town was searched for the first time in this span.' }));
    $('shop-limits').textContent = SH.LIMITS;
    pairsTable($('shop-top-places'), SH.topPlaces(x), SH.EMPTY.looks);
    pairsTable($('shop-top-cities'), SH.topCities(x), SH.EMPTY.looks);
    $('shop-looks').replaceChildren(
      shopTable(['When', 'Who', 'Place', 'Town'], SH.looks(x).map((r) => h('tr', {}, h('td', { text: r.when }), shopWho(r), h('td', {}, r.what, r.kind ? h('div', { class: 'muted small', text: r.kind }) : null), h('td', { text: r.where }))), SH.EMPTY.looks),
    );
    $('shop-searches-note').textContent = SH.searchesHow(x);
    $('shop-searches').replaceChildren(
      shopTable(['When', 'Who', 'How it was asked', 'Came back'], SH.searches(x).map((r) => h('tr', {}, h('td', { text: r.when }), shopWho(r), h('td', { text: r.how }), h('td', { text: r.found }))), SH.EMPTY.searches),
    );
    $('shop-own').replaceChildren(
      shopTable(['Added', 'Who', 'Shop', 'Town'], SH.ownShops(x).map((r) => h('tr', {}, h('td', { text: r.when }), shopWho(r), h('td', { text: r.what }), h('td', { text: r.where }))), SH.EMPTY.ownShops),
    );
  }

  async function loadShops() {
    if (!SH) {
      $('mc-shops-note').textContent = 'Reload this page to see the shops.';
      return;
    }
    try {
      drawShops(await ask({ action: 'shop-activity', ...shopAsk }));
    } catch (e) {
      $('mc-shops-note').textContent = e.message;
      $('shop-activity-note').textContent = e.message;
    }
  }
  $('mc-shops-more').addEventListener('click', () => {
    go('market');
    $('h-shop-activity').scrollIntoView();
  });

  // ---- Product Excellence (143_product_excellence.sql) ----
  // Every word and figure is excellence.js's, from what the server sent. Nothing here judges another product:
  // an entry about one is what its own listing said, with a word saying so, or a hands-on test on record.
  const PX = window.CigarExcellence || null;
  let excellence = null;

  function pxMark(state, mark) {
    return h('span', { class: `px-mark px-${state}`, text: mark });
  }

  function pxList(box, lines) {
    box.replaceChildren(...lines.map((t) => h('li', { text: t })));
  }

  function drawExcellenceReport(r) {
    const box = $('px-report');
    const doc = PX.report(r);
    if (!doc) {
      box.replaceChildren(h('p', { class: 'muted small', text: 'No weekly report has been made yet. The first is made on Monday morning, for the week just ended.' }));
      return;
    }
    const section = (s) =>
      h(
        'div',
        { class: 'px-section' },
        h('h4', { text: s.head }),
        s.items.length
          ? h('ul', { class: 'px-points' }, s.items.map((it) => h('li', {}, h('strong', { text: `${it.head}. ` }), h('span', { text: it.text }), it.evidence ? h('div', { class: 'muted small', text: `Evidence: ${it.evidence}` }) : null)))
          : h('p', { class: 'muted small', text: s.none }),
      );
    const lines = (head, items) => h('div', { class: 'px-section' }, h('h4', { text: head }), h('ul', { class: 'px-points' }, items.map((t) => h('li', { text: t }))));
    box.replaceChildren(
      h('p', { class: 'px-report-title', text: doc.title }),
      section(doc.leads),
      section(doc.trails),
      section(doc.even),
      section(doc.unknown),
      lines('What the evidence is', doc.evidence),
      lines('Cigar Locker’s own measures', doc.own),
      lines('What changed at the others', doc.moved),
      lines('What is being improved next', doc.next),
    );
  }

  function drawExcellence() {
    const x = excellence;
    const t = PX.tiles(x);
    $('mc-px-note').textContent = PX.summary(x);
    $('mc-px').replaceChildren(...(t ? t.map((it) => tile(it.label, it.value, it.note)) : [h('p', { class: 'muted small', text: 'No scorecard is loaded yet.' })]));
    $('px-standing').textContent = PX.summary(x);
    $('px-limits').textContent = PX.LIMITS;
    $('px-tiles').replaceChildren(...(t ? t.map((it) => tile(it.label, it.value, it.note)) : []));

    // The weekly report: the newest, or the week chosen.
    const weeks = PX.weeks(x);
    $('px-week').hidden = weeks.length < 2;
    $('px-week').replaceChildren(...weeks.map((w) => h('option', { value: w.week, text: w.label })));
    drawExcellenceReport(x.report);

    const opps = PX.opportunities(x);
    $('px-opps-note').textContent = opps.length ? 'In order. Foundations come before new scope.' : '';
    $('px-opps').replaceChildren(
      ...opps.map((o) =>
        h(
          'li',
          { class: 'px-opp' },
          h('div', { class: 'px-opp-head' }, h('strong', { text: o.title }), h('span', { class: 'muted small', text: ` · ${[o.kind, o.status].filter(Boolean).join(' · ')}` })),
          h('p', { class: 'small', text: o.why }),
          o.evidence ? h('p', { class: 'muted small', text: `Evidence: ${o.evidence}` }) : null,
          o.next ? h('p', { class: 'small', text: `Next: ${o.next}` }) : null,
          o.needs ? h('p', { class: 'muted small', text: `Needs: ${o.needs}` }) : null,
        ),
      ),
    );

    const stand = PX.standings(x);
    $('px-stand').replaceChildren(
      stand.length
        ? h(
            'div',
            { class: 'table-wrap' },
            h(
              'table',
              { class: 'plain px-table' },
              h('thead', {}, h('tr', {}, ['Measure', 'Standing', 'Why', 'What it rests on'].map((c) => h('th', { text: c })))),
              h(
                'tbody',
                {},
                stand.map((r) =>
                  h(
                    'tr',
                    {},
                    h('td', {}, h('strong', { text: r.name })),
                    h('td', {}, pxMark(r.standing, r.word)),
                    h('td', {}, h('div', { text: r.why }), r.words ? h('div', { class: 'muted small', text: r.words }) : null),
                    h('td', { class: 'small' }, h('div', { text: r.rests }), r.evidence.length ? h('div', { class: 'muted', text: r.evidence.join(' · ') }) : null),
                  ),
                ),
              ),
            ),
          )
        : h('p', { class: 'muted small', text: 'No scorecard is loaded yet.' }),
    );

    const g = PX.grid(x);
    $('px-grid-note').textContent = g.columns.length ? 'A row a measure. Each entry says what it rests on.' : '';
    $('px-grid').replaceChildren(
      g.rows.length
        ? h(
            'div',
            { class: 'table-wrap' },
            h(
              'table',
              { class: 'plain px-table px-grid' },
              h(
                'thead',
                {},
                h('tr', {}, h('th', { text: 'Measure' }), h('th', { text: 'Cigar Locker' }), g.columns.map((c) => h('th', {}, h('div', { text: c.name }), h('div', { class: 'muted small px-kind', text: c.kind })))),
              ),
              h(
                'tbody',
                {},
                g.rows.map((r) =>
                  h(
                    'tr',
                    {},
                    h('td', {}, h('strong', { text: r.name }), h('div', { class: 'muted small', text: r.what })),
                    h('td', {}, pxMark('ours', r.ours.mark), h('div', { class: 'small', text: r.ours.words })),
                    r.cells.map((c) => h('td', {}, pxMark(c.state, c.mark), c.words ? h('div', { class: 'small', text: c.words }) : null)),
                  ),
                ),
              ),
            ),
          )
        : h('p', { class: 'muted small', text: 'No scorecard is loaded yet.' }),
    );

    $('px-measures').replaceChildren(
      h(
        'table',
        { class: 'plain px-table' },
        h('tbody', {}, PX.measures(x).map((m) => h('tr', {}, h('td', {}, h('div', { text: m.label }), h('div', { class: 'muted small', text: m.note })), h('td', { class: 'num', text: m.value })))),
      ),
    );
    $('px-measures-note').textContent = PX.measureNotes(x);

    $('px-rivals').replaceChildren(
      h(
        'div',
        { class: 'table-wrap' },
        h(
          'table',
          { class: 'plain px-table' },
          h('thead', {}, h('tr', {}, ['Product', 'Version', 'Rating', 'Read'].map((c) => h('th', { text: c })))),
          h(
            'tbody',
            {},
            PX.rivals(x).map((r) =>
              h(
                'tr',
                {},
                h('td', {}, h('strong', { text: r.name }), h('div', { class: 'muted small', text: r.status })),
                h('td', { text: r.version }),
                h('td', {}, h('div', { text: r.rating }), r.moved ? h('div', { class: 'muted small', text: r.moved }) : null),
                h('td', { class: 'small', text: r.read || PX.DASH }),
              ),
            ),
          ),
        ),
      ),
    );
    const ch = PX.changes(x);
    $('px-changes').replaceChildren(
      ch.length
        ? h('ul', { class: 'px-points' }, ch.map((c) => h('li', {}, h('strong', { text: `${c.when} · ${c.name}. ` }), h('span', { text: c.what }), c.now ? h('div', { class: 'muted small', text: c.now }) : null)))
        : h('p', { class: 'muted small', text: 'Nothing has changed in their store records since they were first read.' }),
    );

    const tests = PX.tests(x);
    $('px-tests').replaceChildren(
      tests.length
        ? table(
            ['When', 'Product', 'Measure', 'How', 'On', 'Result'],
            tests.map((r) => [r.on, r.product, r.measure, r.protocol, r.device, r.words]),
            [],
          )
        : h('p', { class: 'muted small', text: 'None yet.' }),
    );
    $('px-tests-note').textContent = 'A result is recorded here only after someone has run the test by the written method (docs/product-excellence.md). Until a rival has one, nothing about it is called tested.';
  }

  async function loadExcellence() {
    if (!PX) {
      $('mc-px-note').textContent = 'Reload this page to see the scorecard.';
      return;
    }
    try {
      excellence = await ask({ action: 'excellence' });
      drawExcellence();
    } catch (e) {
      $('mc-px-note').textContent = e.message;
      $('px-standing').textContent = e.message;
    }
  }
  $('mc-px-more').addEventListener('click', () => go('excellence'));
  $('px-to-health').addEventListener('click', () => go('health'));
  $('px-week').addEventListener('change', async () => {
    try {
      $('px-report-note').textContent = '';
      drawExcellenceReport((await ask({ action: 'excellence-report', week: $('px-week').value })).report);
    } catch (e) {
      $('px-report-note').textContent = e.message;
    }
  });

  // ---- Alerts on his own phone (155_owner_alerts.sql): the switches, a test, the last alerts ----
  const OA_KIND = { install: 'New install', plus: 'New Plus member', test: 'Test alert' };
  const OA_STATE = { queued: 'Waiting', sending: 'Sending', sent: 'Sent', skipped: 'Not sent (switched off)', failed: 'Could not be sent' };

  function drawOwnerAlerts(x, said) {
    $('owner-alerts-on').value = x.on ? 'on' : 'off';
    $('owner-alerts-installs').value = x.installs;
    $('owner-alerts-plus').value = x.plus ? 'on' : 'off';
    $('owner-alerts-note').textContent =
      said || (!x.ready ? 'Pushover is not set up yet: its two keys are not in Supabase.' : x.on ? 'On' : 'Off: nothing is sent');
    const rows = x.recent || [];
    $('owner-alerts-recent').replaceChildren(
      ...(rows.length
        ? [
            h('thead', {}, h('tr', {}, ['When', 'What', 'How it went'].map((t) => h('th', { text: t })))),
            h(
              'tbody',
              {},
              rows.map((r) =>
                h(
                  'tr',
                  {},
                  h('td', { text: new Date(r.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) }),
                  h('td', { text: `${OA_KIND[r.kind] || r.kind}${r.kind === 'plus' && r.detail && r.detail.test ? ' (a test purchase)' : ''}` }),
                  h('td', { text: `${OA_STATE[r.state] || r.state}${r.error ? `: ${r.error}` : ''}` }),
                ),
              ),
            ),
          ]
        : [h('tbody', {}, h('tr', {}, h('td', { class: 'muted', text: 'No alerts yet.' })))]),
    );
  }

  async function loadOwnerAlerts() {
    try {
      drawOwnerAlerts(await ask({ action: 'owner-alerts' }));
    } catch (e) {
      $('owner-alerts-note').textContent = e.message;
    }
  }

  $('owner-alerts-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      drawOwnerAlerts(
        await ask({ action: 'owner-alerts-set', on: $('owner-alerts-on').value === 'on', installs: $('owner-alerts-installs').value, plus: $('owner-alerts-plus').value === 'on' }),
        'Saved.',
      );
    } catch (e) {
      $('owner-alerts-note').textContent = e.message;
    }
  });
  $('owner-alerts-test').addEventListener('click', async () => {
    try {
      drawOwnerAlerts(await ask({ action: 'owner-alerts-test' }), 'A test alert is on its way. It should reach your phone within a minute.');
    } catch (e) {
      $('owner-alerts-note').textContent = e.message;
    }
  });

  // ---- what members sent through Settings > Suggest an app fix (131_suggestions.sql) ----
  // The words are suggestions.js's. What a member wrote goes in as text, never as HTML.
  const SG = window.CigarSuggestions;

  function drawSuggestions(x) {
    $('suggestions-note').textContent = SG.summary(x);
    $('suggestions').replaceChildren(
      ...SG.rows(x).map((r) =>
        h(
          'div',
          { class: `suggestion${r.status === 'new' ? ' is-new' : ''}` },
          h('p', { class: 'small' }, h('strong', { text: `${r.statusWords} · ${r.kindWords}` }), h('span', { class: 'muted', text: ` · ${r.head}` })),
          h('p', { class: 'suggestion-body', text: r.body }),
          r.from ? h('p', { class: 'muted small', text: `Sent from ${r.from}` }) : null,
          r.note ? h('p', { class: 'small', text: `Your note: ${r.note}` }) : null,
          h(
            'p',
            { class: 'suggestion-actions' },
            ...SG.marks(r.status).map((m) => h('button', { type: 'button', class: 'ghost small', text: m.label, onclick: () => markSuggestion(r.id, m.status, null) })),
            h('button', {
              type: 'button',
              class: 'ghost small',
              text: r.note ? 'Change your note' : 'Add a note',
              onclick: () => {
                const note = prompt('A note for yourself about this suggestion (members never see it):', r.note);
                if (note !== null) markSuggestion(r.id, r.status, note.trim().slice(0, 500));
              },
            }),
            r.person ? h('button', { type: 'button', class: 'ghost small', text: 'Open this person', onclick: () => openPerson(r.person) }) : null,
          ),
        ),
      ),
    );
  }

  async function loadSuggestions() {
    try {
      drawSuggestions(await ask({ action: 'suggestions' }));
    } catch (e) {
      $('suggestions-note').textContent = e.message;
    }
  }

  async function markSuggestion(id, status, note) {
    try {
      drawSuggestions(await ask({ action: 'suggestion-set', id, status, note }));
    } catch (e) {
      $('suggestions-note').textContent = e.message;
    }
  }

  // ---- Marketing: what the hourly monitor recorded (135_marketing_monitor.sql) ----
  // The words and figures are marketing.js's. A proposal approved here is a decision on record; nothing
  // is published, posted or sent from this page.
  const MK = window.CigarMarketing;
  let marketing = null;

  function drawMarketing() {
    const intel = marketing && marketing.intel;
    $('mk-standing').textContent = MK.standing(intel);
    const brief = MK.brief(intel);
    $('mk-brief-day').textContent = brief.day ? `For ${brief.day}` : '';
    $('mk-brief').replaceChildren(...brief.sentences.map((t) => h('p', { text: t })));

    const panels = MK.panels(intel) || [];
    $('mk-panels').replaceChildren(
      ...panels.map((p) =>
        h(
          'div',
          { class: `mk-panel is-${p.state}` },
          h('span', { class: 'kpi-label', text: p.title }),
          h('span', { class: 'mk-headline' }, p.standing ? standingMark(p.standing, p.headline) : p.headline),
          p.spark && p.spark.length > 1 ? sparkline(p.spark) : null,
          ...p.lines.map((t) => h('span', { class: 'mk-line', text: t })),
          p.trend ? h('span', { class: 'mk-trend', text: MK.trendWords(p.trend) }) : null,
        ),
      ),
    );

    const found = MK.findings(intel);
    $('mk-findings').replaceChildren(
      ...(found.length
        ? found.map((f) => h('div', { class: 'suggestion' }, h('p', { class: 'small' }, standingMark(f.kind, f.kindWords), h('span', { class: 'muted', text: ` · ${f.since}` })), h('p', { class: 'suggestion-body', text: f.title }), f.detail ? h('p', { class: 'muted small', text: f.detail }) : null))
        : [h('p', { class: 'muted small', text: 'Nothing found at the last check.' })]),
    );

    const recs = MK.recommendations(intel);
    $('mk-recs').replaceChildren(
      ...(recs.length
        ? recs.map((r) =>
            h(
              'div',
              { class: `suggestion${r.status === 'proposed' ? ' is-new' : ''}` },
              h('p', { class: 'small muted', text: r.head }),
              h('p', { class: 'suggestion-body', text: r.opportunity }),
              h('dl', { class: 'mk-rec' }, ...r.rows.flatMap(([k, v]) => [h('dt', { text: k }), h('dd', { text: v })])),
              h(
                'p',
                { class: 'suggestion-actions' },
                ...r.actions.map((a) =>
                  h('button', {
                    type: 'button',
                    class: 'ghost small',
                    text: a.label,
                    onclick: () => {
                      const result = a.status === 'done' ? prompt('What came of it? (kept with the proposal)', '') : null;
                      if (a.status === 'done' && result === null) return;
                      decideMarketing(r.id, a.status, result ? result.trim().slice(0, 2000) : null);
                    },
                  }),
                ),
              ),
            ),
          )
        : [h('p', { class: 'muted small', text: 'None yet. The monitor proposes one when it finds something measured to act on.' })]),
    );

    const ai = (intel && intel.ai) || {};
    const auditOn = intel && intel.settings && intel.settings.aiAudit === 'on';
    $('mk-ai-note').textContent = ai.limits || '';
    $('mk-ai-switch').textContent = auditOn ? 'Turn the daily sample off' : 'Turn the daily sample on';
    $('mk-ai-switch').onclick = () => {
      if (!auditOn && !confirm('Turn on the daily sample of AI answers? Six questions each morning are put to Claude with web search on. Each costs money at Anthropic: the first morning measures how much.')) return;
      setMarketing('ai-audit', !auditOn);
    };
    $('mk-ai').replaceChildren(table(['When', 'Asked of', 'Kind', 'Question', 'Cigar Locker', 'Other apps named', 'Pages cited'], MK.aiRows(intel).map((r) => [r.when, r.platform, r.method, r.question, r.us, r.others, n(r.cited)]), [6]));
    $('mk-rivals').replaceChildren(table(['Other apps in sampled answers', 'Answers'], (ai.competitors || []).map((c) => [c.name, n(c.answers)]), [1]));

    const site = MK.siteRows(intel);
    $('mk-site-note').textContent = site.counting ? 'Counted by the website itself, by day. No visitor is identified.' : 'Not counted yet: the counting line goes out with the website.';
    $('mk-sources').replaceChildren(table(['Came from', 'Page views', 'Store taps'], site.sources, [1, 2]));
    $('mk-pages').replaceChildren(table(['Page', 'Page views', 'Store taps'], site.pages, [1, 2]));
    $('mk-campaigns').replaceChildren(table(['Campaign (source / medium / name)', 'Page views', 'Store taps'], site.campaigns, [1, 2]));
    const byPage = MK.pages(intel);
    $('mk-bypage-note').textContent = `Last ${byPage.days} days. ${byPage.note}`;
    $('mk-bypage').replaceChildren(byPage.empty ? h('p', { class: 'muted', text: byPage.empty }) : table(byPage.head, byPage.rows, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]));
    $('mk-bypage-limits').textContent = byPage.limits;
    $('mk-checks-note').textContent = site.checkedAt ? `Checked ${site.checkedAt}` : 'Not checked yet.';
    $('mk-checks').replaceChildren(table(['Page', 'How it stands', 'Answered in'], site.checks, [2]));

    $('mk-links').replaceChildren(table(['Source', 'What it brings', 'How it stands'], MK.connections(intel).map((c) => [c.name, c.feeds, c.words]), []));
    $('mk-runs').replaceChildren(table(['Started', 'By', 'Outcome', 'What it did'], MK.runs(intel), []));
    const monitorOn = !(intel && intel.settings && intel.settings.monitor === 'off');
    $('mk-monitor-switch').textContent = monitorOn ? 'Pause the hourly monitor' : 'Start the hourly monitor';
    $('mk-monitor-switch').onclick = () => {
      if (monitorOn && !confirm('Pause the hourly monitor? Nothing is recorded while it is paused.')) return;
      setMarketing('monitor', !monitorOn);
    };

    $('mk-tokens-help').textContent = MK.TOKEN_HELP;
    const passes = MK.tokens(marketing && marketing.tokens);
    $('mk-tokens').replaceChildren(
      ...(passes.length
        ? passes.map((t) =>
            h('p', { class: 'small' }, h('strong', { text: t.name }), h('span', { class: 'muted', text: ` · ${t.words} ` }), t.live ? h('button', { type: 'button', class: 'ghost small', text: 'End this pass', onclick: () => confirm(`End the pass “${t.name}”? Whatever uses it stops being able to read.`) && endMarketingPass(t.id) }) : null),
          )
        : [h('p', { class: 'muted small', text: 'No pass has been made.' })]),
    );
  }

  async function loadMarketing() {
    void loadInstagram();
    try {
      marketing = await ask({ action: 'marketing' });
      drawMarketing();
    } catch (e) {
      $('mk-standing').textContent = e.message;
    }
  }

  async function decideMarketing(id, status, result) {
    try {
      await ask({ action: 'marketing-rec', id, status, result });
      $('mk-recs-note').textContent = 'Recorded. Carrying it out is still asked of you, step by step.';
      await loadMarketing();
    } catch (e) {
      $('mk-recs-note').textContent = e.message;
    }
  }

  async function setMarketing(key, on) {
    try {
      marketing = await ask({ action: 'marketing-setting', key, on });
      drawMarketing();
    } catch (e) {
      $('mk-standing').textContent = e.message;
    }
  }

  async function endMarketingPass(id) {
    try {
      const out = await ask({ action: 'marketing-token-revoke', id });
      marketing = { ...(marketing || {}), tokens: out.tokens };
      drawMarketing();
    } catch (e) {
      $('mk-tokens-note').textContent = e.message;
    }
  }

  $('mk-token-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const name = $('mk-token-name').value.trim();
    if (name.length < 2) return void ($('mk-tokens-note').textContent = 'Give the pass a name.');
    try {
      const out = await ask({ action: 'marketing-token-new', name });
      marketing = { ...(marketing || {}), tokens: out.tokens };
      $('mk-token-name').value = '';
      // Shown once, as text. It is in no table and no log: copy it now.
      $('mk-token-made').hidden = false;
      $('mk-token-made').replaceChildren(
        h('p', { class: 'small', text: `The pass “${out.made.name}”, shown this once. Copy it now and paste it where the agent asks for a key:` }),
        h('p', { class: 'mk-token', text: out.made.token }),
        h('p', { class: 'muted small', text: 'The agent sends it as “Authorization: Bearer” to the marketing address of this server, and can only read.' }),
      );
      drawMarketing();
    } catch (e) {
      $('mk-tokens-note').textContent = e.message;
    }
  });

  // ---- Instagram, inside Marketing (142_social_insights.sql) ----------------------------------------------
  // The official account's own figures, read hourly on the server with a read-only pass. The words and
  // figures are instagram.js's. Nothing here posts, deletes or spends; the pass never reaches this page.
  const IG = window.CigarInstagram;
  const IG_RETURN = 'cigar.console.instagram';
  let instagram = null;
  let igDays = 30;
  let igShown = 30;

  /** Bars by day or week (a line for followers). A day with no figure gets a small mark, never a zero bar. */
  function igChart(box, ser) {
    const rows = ser.rows;
    const known = rows.filter((r) => typeof r.value === 'number');
    if (!known.length) return box.replaceChildren(h('p', { class: 'muted', text: 'No figure in this span yet.' }));
    const W = 520;
    const H = 190;
    const pad = { l: 40, r: 8, t: 10, b: 26 };
    const values = known.map((r) => r.value);
    let lo = 0;
    let hi = niceTop(Math.max(1, ...values));
    if (ser.level) {
      const room = Math.max(1, Math.ceil((Math.max(...values) - Math.min(...values)) * 0.15));
      lo = Math.max(0, Math.min(...values) - room);
      hi = Math.max(...values) + room;
    }
    const slot = (W - pad.l - pad.r) / rows.length;
    const bar = Math.min(24, Math.max(2, slot - 2));
    const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - (v - lo) / (hi - lo));
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'bars', role: 'img', 'aria-label': ser.title });
    for (const tick of [lo, (lo + hi) / 2, hi]) {
      svg.append(s('line', { x1: pad.l, x2: W - pad.r, y1: y(tick), y2: y(tick), class: 'grid' }));
      const label = s('text', { x: pad.l - 6, y: y(tick) + 4, class: 'tick', 'text-anchor': 'end' });
      label.textContent = compact(tick);
      svg.append(label);
    }
    let line = '';
    const dots = [];
    const hits = [];
    rows.forEach((r, i) => {
      const x = pad.l + i * slot + (slot - bar) / 2;
      const cx = pad.l + i * slot + slot / 2;
      const measured = typeof r.value === 'number';
      if (measured && ser.level) {
        line += `${line ? 'L' : 'M'}${cx},${y(r.value)}`;
        if (rows.length <= 45) dots.push(s('circle', { cx, cy: y(r.value), r: 2.5, class: 'dot' }));
      } else if (measured && r.value > 0) {
        svg.append(s('path', { d: roundedTop(x, y(r.value), bar, y(lo) - y(r.value)), class: i === rows.length - 1 ? 'bar now' : 'bar' }));
      } else if (!measured) {
        svg.append(s('line', { x1: cx - Math.min(3, slot / 3), x2: cx + Math.min(3, slot / 3), y1: y(lo) - 4, y2: y(lo) - 4, class: 'gap' }));
      }
      const hit = s('rect', { x: pad.l + i * slot, y: pad.t, width: slot, height: H - pad.t - pad.b, class: 'hit', tabindex: 0 });
      const text = `${r.long}: ${measured ? n(r.value) : r.why}`;
      hit.setAttribute('aria-label', text);
      const show = (ev) => tip(text, ev, hit);
      hit.addEventListener('pointermove', show);
      hit.addEventListener('focus', show);
      hit.addEventListener('pointerleave', hideTip);
      hit.addEventListener('blur', hideTip);
      hits.push(hit);
      if (i === 0 || i === rows.length - 1 || i === Math.floor(rows.length / 2)) {
        const label = s('text', { x: cx, y: H - 8, class: 'tick', 'text-anchor': i === 0 ? 'start' : i === rows.length - 1 ? 'end' : 'middle' });
        label.textContent = r.label;
        svg.append(label);
      }
    });
    if (line) svg.append(s('path', { d: line, class: 'trend' }), ...dots);
    svg.append(...hits);
    const numbers = rows
      .slice()
      .reverse()
      .map((r) => h('tr', { class: typeof r.value === 'number' ? null : 'muted' }, h('td', { text: r.long }), h('td', { class: 'num', text: typeof r.value === 'number' ? n(r.value) : r.why })));
    box.replaceChildren(svg, h('details', { class: 'numbers' }, h('summary', { text: 'Show the numbers' }), h('table', { class: 'plain' }, h('tbody', {}, numbers))));
  }

  /** A post's thumbnail from Instagram's own picture servers, or the kind in words when there is none. */
  function igThumb(p) {
    const blank = () => h('span', { class: 'ig-thumb ig-thumb-none', 'aria-hidden': 'true', text: p.kindWords });
    let ok = false;
    try {
      const u = new URL(p.thumb);
      ok = u.protocol === 'https:' && /(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(u.hostname);
    } catch {
      ok = false;
    }
    if (!ok) return blank();
    const img = h('img', { class: 'ig-thumb', src: p.thumb, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' });
    // Instagram's picture addresses run out after a while; the next hourly reading brings a fresh one.
    img.addEventListener('error', () => img.replaceWith(blank()));
    return img;
  }

  function igGroups(box, title, groups, empty) {
    box.replaceChildren(
      h('p', { class: 'small ig-sub', text: title }),
      groups.length ? table(IG.GROUP_HEAD.map((t, i) => (i === 0 ? '' : t)), groups.map(IG.groupRow), [1, 2, 3, 4]) : h('p', { class: 'muted small', text: empty }),
    );
  }

  function drawInstagram() {
    const board = instagram && instagram.board;
    const st = IG.standing(instagram);
    $('ig-standing').textContent = st.words;
    $('ig-readonly').textContent = IG.READ_ONLY;
    $('ig-connect').hidden = !(st.state === 'not-connected' || st.state === 'needs-reconnect');
    $('ig-sync').hidden = !(st.state === 'reading' || st.state === 'waiting');
    $('ig-disconnect').hidden = !(st.state === 'reading' || st.state === 'waiting' || st.state === 'needs-reconnect');
    $('ig-setup').hidden = st.state !== 'not-set-up';
    $('ig-setup').replaceChildren(...IG.SETUP.map((t) => h('li', { text: t })));
    $('ig-spans').replaceChildren(
      ...IG.SPANS.map(([d, words]) =>
        h('button', {
          type: 'button',
          class: 'ghost small',
          'aria-pressed': d === igDays ? 'true' : 'false',
          text: words,
          onclick: () => {
            igDays = d;
            igShown = 30;
            void loadInstagram();
          },
        }),
      ),
    );

    // The parts below show once there is an account on record, connected or not: what was collected is kept.
    const any = !!(board && board.account && (board.account.status !== 'disconnected' || (board.daysRead || []).length || (board.media || []).length));
    for (const el of document.querySelectorAll('.ig-part, .ig-tiles')) el.classList.toggle('ig-off', !any);
    if (!any) return;

    const tiles = IG.overview(board) || [];
    $('ig-tiles').replaceChildren(
      ...tiles.map((t) =>
        h(
          'div',
          { class: `mk-panel${t.measured ? '' : ' is-waiting'}` },
          h('span', { class: 'kpi-label', text: t.label }),
          h('span', { class: 'mk-headline', text: t.value }),
          h('span', { class: 'mk-line', text: t.note }),
          t.change ? h('span', { class: 'mk-trend', text: t.change }) : null,
        ),
      ),
    );

    const metric = $('ig-metric');
    if (!metric.options.length) metric.replaceChildren(...IG.CHARTS.map(([k, words]) => h('option', { value: k, text: words })));
    const ser = IG.series(board, metric.value || 'reach');
    igChart($('ig-chart'), ser);
    $('ig-chart-note').textContent = [ser.unit === 'week' ? 'Each bar is a week.' : '', ser.note].filter(Boolean).join(' ');

    const sort = $('ig-sort');
    const kind = $('ig-kind');
    if (!sort.options.length) sort.replaceChildren(...IG.SORTS.map(([k, words]) => h('option', { value: k, text: words })));
    if (!kind.options.length) kind.replaceChildren(...IG.KIND_FILTERS.map(([k, words]) => h('option', { value: k, text: words })));
    const ranked = IG.ranking(board, sort.value || 'posted', kind.value || '');
    $('ig-posts-note').textContent = ranked.note;
    const shown = ranked.rows.slice(0, igShown);
    $('ig-posts').replaceChildren(
      ...(shown.length
        ? shown.map((p, i) =>
            h(
              'div',
              { class: 'ig-post' },
              igThumb(p),
              h(
                'div',
                { class: 'ig-post-body' },
                h('p', { class: 'small muted' }, h('strong', { text: `${i + 1}. ${p.kindWords}` }), ` · ${p.posted}`, p.settling ? ' · still filling in' : '', p.readings ? ` · ${plural(p.readings, 'reading')} kept` : ''),
                h('p', { class: 'ig-caption', text: p.caption }),
                h(
                  'p',
                  { class: 'ig-figures' },
                  ...p.figures.map((f) => h('span', { class: f.measured ? null : 'muted' }, h('span', { class: 'ig-figure-name', text: f.name }), ' ', h('strong', { text: f.value }))),
                  h('span', { class: p.engagement === null ? 'muted' : null }, h('span', { class: 'ig-figure-name', text: 'Engagement rate' }), ' ', h('strong', { text: p.engagementWords })),
                  p.bioLink ? h('span', {}, h('span', { class: 'ig-figure-name', text: 'Bio link taps' }), ' ', h('strong', { text: p.bioLink })) : null,
                ),
                p.unavailable ? h('p', { class: 'muted small', text: p.unavailable }) : null,
                /^https:\/\/www\.instagram\.com\//.test(p.permalink) ? h('p', { class: 'small' }, h('a', { href: p.permalink, target: '_blank', rel: 'noopener noreferrer', text: 'Open on Instagram' })) : null,
              ),
            ),
          )
        : [h('p', { class: 'muted', text: 'Nothing published in this span.' })]),
      ...(ranked.rows.length > shown.length
        ? [h('p', {}, h('button', { type: 'button', class: 'ghost small', text: `Show ${Math.min(30, ranked.rows.length - shown.length)} more`, onclick: () => ((igShown += 30), drawInstagram()) }))]
        : []),
    );

    igGroups($('ig-formats'), 'By format', IG.formats(board), 'Nothing published in this span.');
    const times = IG.times(board);
    igGroups($('ig-days'), 'By the day it was published', times.days, 'No post in this span.');
    igGroups($('ig-parts'), 'By the time of day (Massachusetts time)', times.parts, 'No post in this span.');
    $('ig-few').textContent = IG.FEW_WORDS;
    igGroups($('ig-topics'), 'By hashtag, each used on two posts or more', IG.topics(board), 'No hashtag has been used on two posts in this span, so there is nothing to compare yet.');

    const audience = IG.audience(board);
    $('ig-audience').replaceChildren(
      ...(audience.length
        ? audience.map((a) => h('div', { class: 'ig-audience' }, h('p', { class: 'small ig-sub', text: a.title }), table(['', 'Accounts', 'Share'], a.pairs.map(([k, v, share]) => [k, n(v), `${Math.round(share * 100)}%`]), [1, 2])))
        : [h('p', { class: 'muted', text: 'Instagram has not reported the audience.' })]),
    );
    $('ig-audience-limits').textContent = IG.AUDIENCE_LIMITS;

    const attr = IG.attribution(board);
    $('ig-attr').replaceChildren(attr.rows.length ? table(IG.ATTR_HEAD, attr.rows, [1, 2, 3, 4]) : h('p', { class: 'muted', text: attr.empty }));
    $('ig-attr-limits').replaceChildren(...attr.limits.map((t) => h('li', { text: t })));

    const health = IG.health(board);
    $('ig-health').replaceChildren(...health.lines.map((t) => h('p', { class: 'small', text: t })));
    $('ig-runs').replaceChildren(table(health.head, health.runs, [2]));
    $('ig-limits').textContent = IG.LIMITS;

    const made = IG.analysis((board.analyses || [])[0]);
    $('ig-analyst-help').textContent = IG.ANALYST_HELP;
    $('ig-analyse').hidden = !(instagram && instagram.analyst);
    $('ig-analysis').replaceChildren(
      ...(made
        ? [
            h('p', { class: 'muted small', text: made.when }),
            ...(made.headline ? [h('p', { class: 'ig-headline', text: made.headline })] : []),
            ...made.sections.flatMap(([title, items]) => [h('p', { class: 'small ig-sub', text: title }), h('ul', { class: 'ig-list' }, ...items.map((t) => h('li', { text: t })))]),
            ...(made.recommendations.length ? [h('p', { class: 'small ig-sub', text: 'Proposed, for your decision' })] : []),
            ...made.recommendations.map((r) =>
              h(
                'div',
                { class: 'suggestion' },
                h('p', { class: 'suggestion-body', text: r.action }),
                h('dl', { class: 'mk-rec' }, h('dt', { text: 'Why' }), h('dd', { text: r.why }), h('dt', { text: 'How to tell' }), h('dd', { text: r.measure }), h('dt', { text: 'Confidence' }), h('dd', { text: r.confidence })),
              ),
            ),
          ]
        : [h('p', { class: 'muted', text: 'No analysis has been written yet.' })]),
    );
  }

  // ---- The Facebook Page (156; the words are facebook.js's). Read only: nothing here posts, comments or spends.
  const FB = window.CigarFacebook;
  let facebook = null;

  function fbTable(head, rows, numFrom) {
    return h(
      'div',
      { class: 'table-wrap' },
      h('table', { class: 'plain' }, h('thead', {}, h('tr', {}, head.map((t, i) => h('th', { class: i >= numFrom ? 'num' : null, text: t })))), h('tbody', {}, rows)),
    );
  }

  function drawFacebook() {
    const board = facebook && facebook.board;
    const igOn = !!(instagram && instagram.board && instagram.board.account && instagram.board.account.status === 'connected');
    const st = FB.standing(board, igOn);
    $('fb-standing').textContent = st.words;
    $('fb-readonly').textContent = FB.READ_ONLY;
    $('fb-sync').hidden = !igOn;
    $('fb-limits').replaceChildren(...FB.LIMITS.map((t) => h('li', { text: t })));
    const days = board ? FB.dayRows(board, 14) : [];
    const posts = board ? FB.postRows(board) : [];
    $('fb-totals').replaceChildren(
      ...(days.length ? [h('p', { class: 'small', text: FB.totals(board).map((t) => `${t.label}: ${t.value}${t.days ? ` over ${t.days} ${t.days === 1 ? 'day' : 'days'}` : ''}`).join(' · ') })] : []),
    );
    $('fb-days').replaceChildren(
      days.length
        ? fbTable(FB.DAY_HEAD, days.map((d) => h('tr', {}, h('td', {}, d.day, d.note ? h('div', { class: 'muted small', text: d.note }) : null), ...d.cells.map((c) => h('td', { class: 'num', text: c })))), 1)
        : h('p', { class: 'muted', text: FB.NOT_READ }),
    );
    $('fb-posts').replaceChildren(
      posts.length
        ? fbTable(
            FB.POST_HEAD,
            posts.map((p) =>
              h(
                'tr',
                {},
                h('td', { text: p.when }),
                h('td', {}, p.text, h('div', { class: 'muted small' }, p.read, p.permalink ? ' · ' : null, p.permalink ? h('a', { href: p.permalink, target: '_blank', rel: 'noopener noreferrer', text: 'Open on Facebook' }) : null)),
                ...p.cells.map((c) => h('td', { class: 'num', text: c })),
              ),
            ),
            2,
          )
        : h('p', { class: 'muted', text: 'No posts on the Page have been read yet.' }),
    );
  }

  async function loadFacebook() {
    try {
      facebook = await ask({ action: 'facebook', days: igDays });
      $('fb-note').textContent = '';
    } catch (e) {
      facebook = null;
      $('fb-note').textContent = e.message;
    }
    drawFacebook();
  }

  $('fb-sync').addEventListener('click', async () => {
    $('fb-note').textContent = 'Reading the Page…';
    $('fb-sync').disabled = true;
    try {
      const out = await ask({ action: 'facebook-sync' });
      facebook = { board: out.board };
      $('fb-note').textContent = out.ran && out.ran.why ? String(out.ran.why).slice(0, 200) : 'Read.';
    } catch (e) {
      $('fb-note').textContent = e.message;
    }
    $('fb-sync').disabled = false;
    drawFacebook();
  });

  // ---- Ask Claude (175). His question goes to the console function, which lets Claude read the database and
  // nothing else. Every answer is drawn as text.
  const ASK_TRIES = ['What did our newest members scan today?', 'How many people opened the app each day this week?', 'Which cigars are scanned most?', 'Where did this week\u2019s website visitors come from?', 'Any errors in the last 24 hours?'];
  let askTurns = [];
  let askBusy = false;
  function askWords(text) {
    // Paragraphs, and lines that start with "- " as a list. Text only.
    const out = [];
    let list = null;
    for (const raw of String(text || '').split('\n')) {
      const line = raw.trim();
      if (!line) {
        list = null;
        continue;
      }
      if (/^[-\u2022]\s+/.test(line)) {
        if (!list) {
          list = h('ul', {});
          out.push(list);
        }
        list.append(h('li', { text: line.replace(/^[-\u2022]\s+/, '') }));
      } else {
        list = null;
        out.push(h('p', { text: line }));
      }
    }
    return out;
  }
  function askCard(q, a, foot) {
    return h('div', { class: 'ask-turn' }, h('p', { class: 'ask-q', text: q }), h('div', { class: 'ask-a' }, ...(a ? askWords(a) : [h('p', { class: 'muted', text: 'Looking through the records\u2026 this can take up to a minute.' })])), foot ? h('p', { class: 'muted small', text: foot }) : '');
  }
  function drawAskThread(pending) {
    $('ask-thread').replaceChildren(...askTurns.map((t) => askCard(t.q, t.a, t.foot)), ...(pending ? [askCard(pending, '', '')] : []));
    $('ask-tries').replaceChildren(
      ...(askTurns.length || pending
        ? []
        : ASK_TRIES.map((q) => {
            const b = h('button', { type: 'button', class: 'ghost small', text: q });
            b.addEventListener('click', () => void sendAsk(q));
            return b;
          })),
    );
  }
  async function sendAsk(question) {
    const q = String(question || '').trim();
    if (askBusy) return;
    if (q.length < 3) {
      $('ask-note').textContent = 'Type a question first.';
      return;
    }
    askBusy = true;
    $('ask-send').disabled = true;
    $('ask-note').textContent = '';
    $('ask-box').value = '';
    drawAskThread(q);
    try {
      const out = await ask({ action: 'ask-claude', question: q, history: askTurns.slice(-6).map((t) => ({ q: t.q, a: t.a })) });
      askTurns.push({ q, a: out.answer, foot: `Looked ${out.looked} ${out.looked === 1 ? 'time' : 'times'} \u00b7 ${out.seconds} s \u00b7 about ${out.costCents < 1 ? 'a cent' : Math.round(out.costCents) + ' cents'}` });
    } catch (e) {
      $('ask-note').textContent = e.message;
      $('ask-box').value = q;
    }
    askBusy = false;
    $('ask-send').disabled = false;
    drawAskThread('');
    void loadAsks();
  }
  async function loadAsks() {
    drawAskThread('');
    try {
      const rows = ((await ask({ action: 'ask-recent' })).asks || []).filter((r) => r.ok && r.answer && !askTurns.some((t) => t.q === r.question && t.a === r.answer));
      $('ask-earlier-head').hidden = !rows.length;
      $('ask-earlier').replaceChildren(
        ...rows.map((r) => {
          const d = h('details', { class: 'ask-old' }, h('summary', { text: `${new Date(r.asked_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} \u00b7 ${r.question}` }));
          d.append(h('div', { class: 'ask-a' }, ...askWords(r.answer)));
          return d;
        }),
      );
    } catch {
      $('ask-earlier-head').hidden = true;
    }
  }
  $('ask-form').addEventListener('submit', (e) => {
    e.preventDefault();
    void sendAsk($('ask-box').value);
  });
  $('ask-box').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      void sendAsk($('ask-box').value);
    }
  });
  $('ask-new').addEventListener('click', () => {
    askTurns = [];
    $('ask-note').textContent = '';
    void loadAsks();
  });

  // ---- Shop payouts (165; the words are payouts.js's). A rate is set from today; what is owed is worked out on the server.
  const PAY = window.CigarPayouts;
  let payBoard = null;

  function drawPay() {
    $('pay-standing').textContent = PAY.standing(payBoard);
    $('pay-limits').replaceChildren(...PAY.LIMITS.map((t) => h('li', { text: t })));
    $('pay-typed').textContent = PAY.typedWords(payBoard);
    const rows = PAY.shopRows(payBoard);
    $('pay-shops').replaceChildren(
      ...(rows.length
        ? [
            fbTable(
              PAY.SHOP_HEAD,
              rows.map((r) => {
                const box = h('input', { type: 'text', inputmode: 'decimal', placeholder: '0.00', 'aria-label': `What you pay ${r.name} an account`, value: r.rateCents == null ? '' : (r.rateCents / 100).toFixed(2), size: '7' });
                const save = h('button', { type: 'button', class: 'ghost small', text: 'Save' });
                save.addEventListener('click', () => void setPay(r.place, r.name, box.value, save));
                return h('tr', {}, h('td', { text: r.name }), h('td', {}, h('div', { class: 'muted small', text: r.rate }), h('div', { class: 'pay-rate' }, box, save)), ...r.cells.map((x) => h('td', { class: 'num', text: x })));
              }),
              2,
            ),
          ]
        : []),
    );
    $('pay-months-list').replaceChildren(
      ...rows
        .filter((r) => r.months.length)
        .map((r) => h('div', {}, h('h4', { text: r.name }), fbTable(PAY.MONTH_HEAD, r.months.map((m) => h('tr', {}, h('td', { text: m.month }), ...m.cells.map((x) => h('td', { class: 'num', text: x })))), 1))),
    );
  }

  async function setPay(place, name, typed, button) {
    const cents = PAY.readRate(typed);
    if (cents == null) {
      $('pay-note').textContent = `Type an amount for ${name}, like 2 or 2.50.`;
      return;
    }
    button.disabled = true;
    try {
      const out = await ask({ action: 'shop-rate-set', place, cents, months: Number($('pay-months').value) || 6 });
      payBoard = out.board;
      $('pay-note').textContent = out.set && out.set.ok ? `${name}: ${PAY.usd(cents)} an account from today.` : 'That rate was not saved.';
    } catch (e) {
      $('pay-note').textContent = e.message;
    }
    button.disabled = false;
    drawPay();
  }

  async function loadPay() {
    try {
      payBoard = (await ask({ action: 'shop-downloads', months: Number($('pay-months').value) || 6 })).board;
      $('pay-note').textContent = '';
    } catch (e) {
      payBoard = null;
      $('pay-note').textContent = e.message;
    }
    drawPay();
  }
  $('pay-months').addEventListener('change', () => void loadPay());
  $('pay-refresh').addEventListener('click', () => void loadPay());

  // ---- Printed QR codes (158; the words are qr.js's). Read only: scans counted by the website's own visit counter.
  const QR = window.CigarQr;
  let qrBoard = null;

  function drawQr() {
    $('qr-standing').textContent = QR.standing(qrBoard);
    $('qr-limits').replaceChildren(...QR.LIMITS.map((t) => h('li', { text: t })));
    const codes = QR.codeRows(qrBoard);
    const days = QR.dayRows(qrBoard, 60);
    $('qr-codes').replaceChildren(
      ...(codes.length ? [fbTable(QR.CODE_HEAD, codes.map((c) => h('tr', {}, h('td', { text: c.where }), h('td', { text: c.on }), ...c.cells.map((x) => h('td', { class: 'num', text: x })))), 2)] : []),
    );
    $('qr-by-day').replaceChildren(
      days.length
        ? fbTable(QR.DAY_HEAD, days.map((d) => h('tr', {}, h('td', { text: d.day }), h('td', { text: d.where }), h('td', { text: d.on }), ...d.cells.map((x) => h('td', { class: 'num', text: x })))), 3)
        : h('p', { class: 'muted', text: 'No scans in this span.' }),
    );
  }

  async function loadQr() {
    try {
      qrBoard = (await ask({ action: 'qr-codes', days: Number($('qr-days').value) || 30 })).board;
      $('qr-note').textContent = '';
    } catch (e) {
      qrBoard = null;
      $('qr-note').textContent = e.message;
    }
    drawQr();
  }
  $('qr-days').addEventListener('change', () => void loadQr());
  $('qr-refresh').addEventListener('click', () => void loadQr());

  // ---- Maps (209; the words are maps.js's, the outline usmap.js's). Read only: counts by state, town and city.
  const MAP = window.CigarMap;
  const MP = window.CigarMaps;
  let mapsAnswer = null;

  /** One map of the country: states shaded by `shades` ({AB: 0..5}), then `dots` ({lon, lat, n, title}). */
  function usMap(label, shades, dots, top, most) {
    const svg = s('svg', { viewBox: `0 0 ${MAP.W} ${MAP.H}`, class: 'usmap-svg', role: 'img', 'aria-label': label });
    for (const st of MAP.states) {
      const p = s('path', { d: st.d, class: `shade${shades ? shades[st.ab] || 0 : 0}` });
      const t = s('title');
      t.textContent = shades ? `${st.name}: ${MP.n(shades.counts[st.ab] || 0)}` : st.name;
      p.append(t);
      svg.append(p);
    }
    svg.append(s('path', { d: MAP.borders, class: 'usmap-borders' }));
    for (const d of dots) {
      const at = MAP.project(Number(d.lon), Number(d.lat));
      if (!at) continue;
      const c = s('circle', { cx: at[0].toFixed(1), cy: at[1].toFixed(1), r: MAP.radius(d.n, top, most).toFixed(1), class: 'usmap-dot' });
      const t = s('title');
      t.textContent = d.title;
      c.append(t);
      svg.append(c);
    }
    return svg;
  }

  function drawMaps() {
    const m = mapsAnswer && mapsAnswer.members;
    const f = mapsAnswer && mapsAnswer.followers;
    $('map-members-standing').textContent = MP.memberStanding(m);
    $('map-followers-standing').textContent = MP.followerStanding(f);
    $('map-members-limits').replaceChildren(...MP.MEMBER_LIMITS.map((t) => h('li', { text: t })));
    $('map-followers-limits').replaceChildren(...MP.FOLLOWER_LIMITS.map((t) => h('li', { text: t })));
    const by = MP.byState(m);
    const shades = { counts: by.counts };
    for (const [ab, k] of Object.entries(by.counts)) shades[ab] = MAP.shade(k, by.top);
    const towns = ((m && m.towns) || []).filter((t) => t.lat != null).slice().sort((a, b) => b.n - a.n);
    const townTop = towns.reduce((x, t) => Math.max(x, t.n), 0);
    $('map-members').replaceChildren(
      usMap('Members by state and town', shades, towns.map((t) => ({ lon: t.lon, lat: t.lat, n: t.n, title: `${t.place}, ${t.state}: ${MP.n(t.n)}` })), townTop, 12),
    );
    $('map-members-key').replaceChildren(
      h('span', { class: 'muted small', text: 'Members in the state:' }),
      ...[0, 1, 2, 3, 4, 5].map((k) => h('span', { class: 'map-key-step' }, h('i', { class: `shade${k}` }), h('span', { class: 'muted small', text: MP.SHADE_WORDS[k] }))),
      h('span', { class: 'map-key-step' }, h('i', { class: 'map-key-dot' }), h('span', { class: 'muted small', text: 'a town; bigger means more' })),
    );
    const states = MP.stateRows(m);
    const townRows = MP.townRows(m, 3);
    $('map-states').replaceChildren(states.length ? fbTable(MP.STATE_HEAD, states.map((r) => h('tr', {}, h('td', { text: r.name }), ...r.cells.map((x) => h('td', { class: 'num', text: x })))), 1) : h('p', { class: 'muted', text: 'None yet.' }));
    $('map-towns').replaceChildren(townRows.length ? fbTable(MP.TOWN_HEAD, townRows.map((r) => h('tr', {}, h('td', { text: r.name }), ...r.cells.map((x) => h('td', { class: 'num', text: x })))), 1) : h('p', { class: 'muted', text: 'None yet.' }));
    const cities = ((f && f.cities) || []).filter((c) => c.lat != null);
    const cityTop = cities.reduce((x, c) => Math.max(x, c.n), 0);
    $('map-followers').replaceChildren(
      usMap('Instagram followers by city', null, cities.map((c) => ({ lon: c.lon, lat: c.lat, n: c.n, title: `${c.city}, ${c.state}: ${MP.n(c.n)}` })), cityTop, 34),
    );
    const cityRows = MP.cityRows(f);
    $('map-cities').replaceChildren(cityRows.length ? fbTable(MP.CITY_HEAD, cityRows.map((r) => h('tr', {}, h('td', { text: r.name }), ...r.cells.map((x) => h('td', { class: 'num', text: x })))), 1) : h('p', { class: 'muted', text: 'None yet.' }));
  }

  async function loadMaps() {
    try {
      mapsAnswer = (await ask({ action: 'maps' })).maps;
      $('map-note').textContent = '';
    } catch (e) {
      mapsAnswer = null;
      $('map-note').textContent = e.message;
    }
    drawMaps();
  }
  $('map-refresh').addEventListener('click', () => void loadMaps());

  // ---- Apple Ads (157; the words are appleads.js's). Read only: nothing here changes a bid, a budget or a campaign.
  const AA = window.CigarAppleAds;
  let appleAds = null;

  function drawAppleAds() {
    const board = appleAds && appleAds.board;
    const st = AA.standing(board);
    const step = AA.step(board);
    $('aa-standing').textContent = st.words;
    $('aa-readonly').textContent = AA.READ_ONLY;
    $('aa-start').hidden = step !== 'none';
    $('aa-sync').hidden = step === 'none' || step === 'key';
    $('aa-setup').hidden = step !== 'key';
    $('aa-read').hidden = step === 'none' || step === 'key';
    if (step === 'key') {
      $('aa-steps').replaceChildren(...AA.STEPS.map((t) => h('li', { text: t })));
      $('aa-key').value = (board.account && board.account.publicKey) || '';
      $('aa-noapi').textContent = AA.NO_API_TAB;
    }
    if (step === 'connected' || step === 'trouble') {
      const lines = AA.campaignLines(board);
      $('aa-campaigns').replaceChildren(...(lines.length ? lines.map((c) => h('li', {}, h('strong', { text: c.name }), ` · ${c.words}`)) : [h('li', { class: 'muted', text: 'No campaign has been read yet.' })]));
      $('aa-totals').textContent = AA.totalsWords(board);
      const days = AA.dayRows(board, 14);
      $('aa-days').replaceChildren(
        days.length ? fbTable(AA.DAY_HEAD, days.map((d) => h('tr', {}, h('td', { text: d.day }), ...d.cells.map((c) => h('td', { class: 'num', text: c })))), 1) : h('p', { class: 'muted', text: 'Apple has reported no day yet. Figures appear once the ads have run.' }),
      );
      const kws = AA.keywordRows(board);
      $('aa-span').textContent = AA.keywordSpan(board);
      $('aa-keywords').replaceChildren(
        kws.length
          ? fbTable(
              AA.KW_HEAD,
              kws.map((k) => h('tr', {}, h('td', {}, k.keyword, k.note ? h('div', { class: 'muted small', text: k.note }) : null, k.dear ? h('div', { class: 'small', text: `Over $${AA.DEAR} a download: worth a look` }) : null), h('td', { text: k.cells[0] }), ...k.cells.slice(1).map((c) => h('td', { class: 'num', text: c })))),
              2,
            )
          : h('p', { class: 'muted', text: 'No keyword has been read yet.' }),
      );
      $('aa-limits').replaceChildren(...AA.LIMITS.map((t) => h('li', { text: t })));
    }
  }

  async function loadAppleAds() {
    try {
      appleAds = await ask({ action: 'apple-ads', days: 30 });
      $('aa-note').textContent = '';
    } catch (e) {
      appleAds = null;
      $('aa-note').textContent = e.message;
    }
    drawAppleAds();
  }

  async function aaDo(body, working, done) {
    $('aa-note').textContent = working;
    try {
      const out = await ask(body);
      appleAds = { board: out.board };
      $('aa-note').textContent = out.ran && out.ran.why ? String(out.ran.why).slice(0, 200) : done;
    } catch (e) {
      $('aa-note').textContent = e.message;
    }
    drawAppleAds();
  }

  $('aa-start').addEventListener('click', () => aaDo({ action: 'apple-ads-key' }, 'Making the key…', 'The key is made.'));
  $('aa-sync').addEventListener('click', () => aaDo({ action: 'apple-ads-sync' }, 'Reading Apple Ads…', 'Read.'));
  $('aa-copy').addEventListener('click', async () => {
    const box = $('aa-key');
    try {
      await navigator.clipboard.writeText(box.value);
      $('aa-note').textContent = 'Copied.';
    } catch {
      box.focus();
      box.select();
      $('aa-note').textContent = 'Select it and copy.';
    }
  });
  $('aa-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const read = AA.readIds({ clientId: $('aa-client').value, teamId: $('aa-team').value, keyId: $('aa-keyid').value });
    if (read.problem) {
      $('aa-note').textContent = read.problem;
      return;
    }
    void aaDo({ action: 'apple-ads-connect', ...read.ids }, 'Asking Apple…', 'Connected.');
  });
  $('aa-disconnect').addEventListener('click', () => {
    if ($('aa-disconnect').dataset.sure !== '1') {
      $('aa-disconnect').dataset.sure = '1';
      $('aa-disconnect').textContent = 'Press again to disconnect (what was read is kept)';
      return;
    }
    $('aa-disconnect').dataset.sure = '';
    $('aa-disconnect').textContent = 'Disconnect Apple Ads';
    void aaDo({ action: 'apple-ads-disconnect' }, 'Disconnecting…', 'Disconnected.');
  });

  // ---- Instagram and Facebook ads (179; the words are metaads.js's). Read only: nothing here changes an ad.
  const MA = window.CigarMetaAds;
  let metaAds = null;

  function drawMetaAds() {
    const board = metaAds && metaAds.board;
    $('ma-standing').textContent = MA.standing(board);
    $('ma-readonly').textContent = MA.READ_ONLY;
    $('ma-limits').replaceChildren(...MA.LIMITS.map((t) => h('li', { text: t })));
    $('ma-tiles').replaceChildren(...(board ? MA.tiles(board).map((t) => tile(t.label, t.value)) : []));
    const ads = MA.adRows(board);
    $('ma-ads').replaceChildren(
      ads.length
        ? fbTable(MA.AD_HEAD, ads.map((a) => h('tr', {}, h('td', {}, a.name, a.note ? h('div', { class: 'muted small', text: a.note }) : null), ...a.cells.map((c) => h('td', { class: 'num', text: c })))), 1)
        : h('p', { class: 'muted', text: 'No ad has been read yet.' }),
    );
    const days = MA.dayRows(board, 14);
    $('ma-days').replaceChildren(
      days.length
        ? fbTable(MA.DAY_HEAD, days.map((d) => h('tr', {}, h('td', { text: d.day }), ...d.cells.map((c) => h('td', { class: 'num', text: c })))), 1)
        : h('p', { class: 'muted', text: 'No day has been read yet.' }),
    );
  }

  async function loadMetaAds() {
    try {
      metaAds = await ask({ action: 'meta-ads', days: 30 });
      $('ma-note').textContent = '';
    } catch (e) {
      metaAds = null;
      $('ma-note').textContent = e.message;
    }
    drawMetaAds();
  }

  $('ma-sync').addEventListener('click', async () => {
    $('ma-note').textContent = 'Reading Meta…';
    try {
      const out = await ask({ action: 'meta-ads-sync' });
      metaAds = { board: out.board };
      $('ma-note').textContent = out.ran && out.ran.why ? String(out.ran.why).slice(0, 200) : 'Read.';
    } catch (e) {
      $('ma-note').textContent = e.message;
    }
    drawMetaAds();
  });

  // ---- Other accounts, watched (154; the words are watch.js's). Read only: nothing here follows, likes or posts.
  const WT = window.CigarWatch;
  let watch = null;

  function drawWatch() {
    $('wt-help').textContent = WT.HELP;
    $('wt-limits').replaceChildren(...WT.LIMITS.map((t) => h('li', { text: t })));
    const accounts = (watch && watch.accounts) || [];
    $('wt-summary').replaceChildren(...(watch ? WT.summary(watch).map((t) => h('p', { text: t })) : []));
    if (!accounts.length) {
      $('wt-accounts').replaceChildren(h('p', { class: 'muted', text: WT.EMPTY }));
      $('wt-more').hidden = true;
      return;
    }
    $('wt-accounts').replaceChildren(
      h(
        'div',
        { class: 'table-wrap' },
        h(
          'table',
          { class: 'plain' },
          h('thead', {}, h('tr', {}, WT.ACCOUNT_HEAD.map((t, i) => h('th', { class: i > 0 && i < 6 ? 'num' : null, text: t })))),
          h(
            'tbody',
            {},
            accounts.map((a) => {
              const r = WT.accountRow(a, watch.days);
              const off = h('button', { type: 'button', class: 'ghost small', text: 'Take off' });
              off.addEventListener('click', () => void changeWatch({ action: 'instagram-watch-remove', username: r.username }));
              return h(
                'tr',
                {},
                h('td', {}, h('strong', { text: r.handle }), r.name ? h('span', { class: 'muted small', text: ` ${r.name}` }) : null, r.problem ? h('div', { class: 'muted small', text: r.problem }) : null),
                ...r.cells.map((c, i) => h('td', { class: i < 5 ? 'num' : null, text: c })),
                h('td', {}, off),
              );
            }),
          ),
        ),
      ),
    );
    const when = WT.whenRows(watch);
    $('wt-more').hidden = !(watch.posts > 0);
    $('wt-days').replaceChildren(table(['Day', 'Posts', 'How they did'], when.days, [1]));
    $('wt-hours').replaceChildren(table(['Hour (Eastern)', 'Posts', 'How they did'], when.hours, [1]));
    $('wt-kinds').replaceChildren(table(['Kind', 'Posts', 'Typical likes', 'Typical comments', 'How they did'], WT.kindRows(watch), [1, 2, 3]));
    const top = WT.topRows(watch);
    $('wt-top').replaceChildren(
      ...(top.length
        ? top.map((t) =>
            h(
              'div',
              { class: 'wt-post' },
              h('p', {}, h('strong', { text: t.who }), h('span', { class: 'muted small', text: ` ${t.kind} · ${t.when}` })),
              h('p', { class: 'small', text: t.figures }),
              t.caption ? h('p', { class: 'muted small ig-caption', text: t.caption }) : null,
              t.permalink ? h('p', { class: 'small' }, h('a', { href: t.permalink, target: '_blank', rel: 'noopener noreferrer', text: 'Open on Instagram' })) : null,
            ),
          )
        : [h('p', { class: 'muted small', text: 'No post stands out yet.' })]),
    );
  }

  async function loadWatch() {
    try {
      watch = await ask({ action: 'instagram-watch', days: igDays });
      $('wt-note').textContent = '';
    } catch (e) {
      watch = null;
      $('wt-note').textContent = e.message;
    }
    drawWatch();
  }

  async function changeWatch(what) {
    $('wt-note').textContent = what.action === 'instagram-watch-add' ? 'Asking Instagram…' : 'Taking it off…';
    try {
      watch = await ask({ ...what, days: igDays });
      $('wt-note').textContent = '';
      if (what.action === 'instagram-watch-add') $('wt-name').value = '';
    } catch (e) {
      $('wt-note').textContent = e.message;
    }
    drawWatch();
  }

  $('wt-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('wt-name').value.trim().replace(/^@+/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[/?#].*$/, '').toLowerCase();
    if (!/^[a-z0-9._]{1,30}$/.test(name)) {
      $('wt-note').textContent = 'Type the account’s Instagram username, like cigaraficionado.';
      return;
    }
    void changeWatch({ action: 'instagram-watch-add', username: name });
  });

  async function loadInstagram() {
    try {
      instagram = await ask({ action: 'instagram', days: igDays });
    } catch (e) {
      instagram = null;
      $('ig-note').textContent = e.message;
    }
    drawInstagram();
    void loadWatch();
    void loadFacebook();
    void loadAppleAds();
    void loadQr();
    void loadPay();
  }

  /** Back from Instagram's own sign-in page: hand the one-time code to the server, once. */
  async function finishInstagram() {
    let got = null;
    try {
      got = JSON.parse(sessionStorage.getItem(IG_RETURN) || 'null');
      sessionStorage.removeItem(IG_RETURN);
    } catch {
      got = null;
    }
    if (!got || typeof got !== 'object') return;
    showTab('marketing');
    if (got.error || !got.code) {
      $('ig-note').textContent = got.error === 'access_denied' ? 'Instagram was not connected: the request was declined on Instagram’s page.' : `Instagram was not connected${got.why ? `: ${String(got.why).slice(0, 200)}` : '.'}`;
      return;
    }
    $('ig-note').textContent = 'Finishing the connection…';
    try {
      const out = await ask({ action: 'instagram-connect-finish', code: got.code, state: got.state });
      instagram = out.board;
      $('ig-note').textContent = `Connected @${out.username}. The first reading is under way.`;
      drawInstagram();
      setTimeout(loadInstagram, 30000);
      setTimeout(loadInstagram, 90000);
    } catch (e) {
      $('ig-note').textContent = e.message;
    }
  }

  $('ig-connect').addEventListener('click', async () => {
    $('ig-note').textContent = 'Opening Instagram’s sign-in page…';
    try {
      const out = await ask({ action: 'instagram-connect-start' });
      // Only ever to Instagram's own page, whatever came back.
      if (typeof out.url !== 'string' || !/^https:\/\/www\.facebook\.com\/v\d+\.\d+\/dialog\/oauth\?/.test(out.url)) throw new Error('That could not be started. Try again.');
      location.assign(out.url);
    } catch (e) {
      $('ig-note').textContent = e.message;
    }
  });
  $('ig-sync').addEventListener('click', async () => {
    try {
      await ask({ action: 'instagram-sync' });
      $('ig-note').textContent = 'Reading Instagram now. The figures here bring themselves up to date in about a minute.';
      setTimeout(loadInstagram, 25000);
      setTimeout(loadInstagram, 70000);
    } catch (e) {
      $('ig-note').textContent = e.message;
    }
  });
  $('ig-disconnect').addEventListener('click', async () => {
    if (!confirm('Disconnect Instagram? The pass is destroyed and the hourly readings stop. Everything collected so far is kept. To remove Cigar Locker on Instagram’s side too, use Instagram’s Settings, Website permissions, Apps and websites.')) return;
    try {
      instagram = await ask({ action: 'instagram-disconnect' });
      $('ig-note').textContent = 'Disconnected.';
      drawInstagram();
    } catch (e) {
      $('ig-note').textContent = e.message;
    }
  });
  $('ig-analyse').addEventListener('click', async () => {
    $('ig-analyse').disabled = true;
    $('ig-analyst-note').textContent = 'Reading the figures… about half a minute.';
    try {
      const out = await ask({ action: 'instagram-analyst', days: igDays });
      instagram = out.board;
      $('ig-analyst-note').textContent = '';
      drawInstagram();
    } catch (e) {
      $('ig-analyst-note').textContent = e.message;
    }
    $('ig-analyse').disabled = false;
  });
  for (const id of ['ig-metric', 'ig-sort', 'ig-kind']) $(id).addEventListener('change', drawInstagram);

  function drawLaunch(launch) {
    const sections = L.funnel(launch);
    if (!sections) {
      $('launch-note').textContent = 'The launch figures could not be read just now.';
      return $('launch').replaceChildren();
    }
    $('launch-note').textContent = L.nothingYet(launch)
      ? 'Nothing counted yet. These start with version 1.3.0, the launch build; days are Massachusetts time.'
      : `Counted since ${dayYearFmt.format(new Date(launch.since))}, by version 1.3.0 and later. Days are Massachusetts time; “7 days” is today and the six before.`;
    const fails = L.scanFailures(launch);
    const campaigns = L.campaignRows(launch);
    $('launch').replaceChildren(
      h(
        'div',
        { class: 'funnel' },
        sections.map((sec) =>
          h(
            'div',
            {},
            h('h4', { text: sec.title }),
            h('p', { class: 'muted small', text: sec.note }),
            h(
              'div',
              { class: 'table-wrap' },
              h(
                'table',
                { class: 'plain' },
                h('thead', {}, h('tr', {}, h('th', { text: '' }), L.SPAN_HEADS.map((t) => h('th', { class: 'num', text: t })))),
                h(
                  'tbody',
                  {},
                  sec.rows.map((r) => h('tr', {}, h('td', {}, r.label, h('div', { class: 'counts', text: `Counts ${r.counts}` })), r.cells.map((c) => h('td', { class: 'num', text: c })))),
                ),
              ),
            ),
          ),
        ),
      ),
      h('h4', { text: 'Why scans failed, 30 days' }),
      fails.length ? h('p', { class: 'small', text: fails.map((f) => `${f.words}: ${n(f.times)}`).join(' · ') }) : h('p', { class: 'muted small', text: 'None failed.' }),
      h('h4', { text: 'Where installs came from, 30 days' }),
      campaigns.length
        ? table(L.CAMPAIGN_HEADS, campaigns, [3, 4, 5, 6, 7])
        : h('p', { class: 'muted small', text: 'None came from a tagged link yet. A link to the app with utm_source, utm_medium and utm_campaign on it shows here; an install that came with no link is in no row.' }),
    );
  }

  // ---- Mission Control (2026-11-11; 116_mission_control.sql, mission.js) ----------
  // His words: "the central command center and intelligence platform for the entire Cigar Locker business",
  // "Never invent insights". Every sentence, figure and row here is mission.js's, made from what the server
  // sent; this only draws them. A part that could not be read says so and leaves the rest standing.

  const MC = window.CigarMission;
  const UNREAD = 'Could not be read just now. Try Refresh.';
  const dayOf = (iso) => (iso ? dayFmt.format(new Date(iso)) : '');

  function standingMark(standing, words) {
    return h('span', { class: `standing ${standing}` }, h('span', { class: 'mark', 'aria-hidden': 'true', text: MC.STANDING_MARKS[standing] }), words || MC.STANDING_WORDS[standing]);
  }

  /** Fourteen days as a small line, today as its dot. The figure beside it carries the meaning. */
  function sparkline(values) {
    const sp = MC.spark(values, 96, 28);
    if (!sp) return null;
    const svg = s('svg', { viewBox: '0 0 96 28', class: 'kpi-spark', 'aria-hidden': 'true' });
    svg.append(s('path', { d: sp.area, class: 'area' }), s('path', { d: sp.line, class: 'line' }), s('circle', { cx: sp.last.x, cy: sp.last.y, r: 3.5, class: 'now' }));
    return svg;
  }

  const ARROWS = { up: ['▲', 'Up'], down: ['▼', 'Down'], flat: ['–', 'No change'] };

  function drawKpis(all) {
    const figures = MC.metrics(mission && mission.mission, all);
    if (!figures) return $('kpis').replaceChildren(h('p', { class: 'kpi-unread', text: `The day’s figures: ${UNREAD.toLowerCase()}` }));
    $('kpis').replaceChildren(
      ...figures.map((m) =>
        h(
          'button',
          { type: 'button', class: 'kpi', onclick: () => go(m.tab), title: m.spark ? `The last 14 days, oldest first: ${m.spark.map(n).join(', ')}` : null },
          h('span', { class: 'kpi-label', text: m.label }),
          h('span', { class: 'kpi-value' }, m.standing ? standingMark(m.standing) : m.value),
          m.spark ? sparkline(m.spark) : null,
          h(
            'span',
            { class: 'kpi-delta' },
            m.change
              ? [
                  h('span', { class: `arrow${m.change.good === true ? ' good' : m.change.good === false ? ' bad' : ''}`, role: 'img', 'aria-label': ARROWS[m.change.dir][1], text: ARROWS[m.change.dir][0] }),
                  h('span', { text: m.change.words }),
                ]
              : null,
          ),
          h('span', { class: 'kpi-note', text: m.note }),
        ),
      ),
    );
  }

  function notice(a) {
    return h(
      'li',
      { class: a.standing },
      h('div', { class: 'notice-head' }, standingMark(a.standing), h('span', { class: 'notice-area', text: a.area })),
      h('div', { class: 'notice-title', text: a.title }),
      a.detail ? h('div', { class: 'notice-detail', text: a.detail }) : null,
      a.tab ? h('button', { type: 'button', class: 'notice-go', onclick: () => go(a.tab), text: `Open ${TAB_NAMES[a.tab]}` }) : null,
    );
  }

  function drawFront() {
    const m = mission && mission.mission;
    const opts = { clock: (iso) => timeFmt.format(new Date(iso)) };
    const all = MC.alerts({ ...(mission || {}), totals: snapshot && snapshot.totals, errors: snapshot && snapshot.errors }, opts);
    $('mc-day').textContent = m ? `${MC.dayWords(m.today)} · as of ${timeFmt.format(new Date(m.asOf))}, Massachusetts time` : '';
    $('mc-summary').textContent = MC.summary(mission || {}, opts).join(' ');
    drawKpis(all);
    const top = MC.attention(all);
    $('attention').replaceChildren(...(top.length ? top.map(notice) : [h('li', { class: 'none', text: mission ? 'Nothing needs you today.' : UNREAD })]));
    // A line a part of the business, its worst notice first; the three above have the detail.
    const parts = MC.board(all);
    $('alerts').replaceChildren(
      ...parts.map((p) =>
        h(
          'li',
          { class: `part ${p.standing}`, title: p.detail || null },
          h('button', { type: 'button', class: 'part-go', onclick: () => go(p.tab) }, h('span', { class: 'part-area', text: p.area }), standingMark(p.standing), h('span', { class: 'part-title', text: p.more ? `${p.title} (and ${n(p.more)} more)` : p.title })),
        ),
      ),
    );
    const counts = MC.STANDINGS.map((st) => [st, parts.filter((p) => p.standing === st).length]).filter(([, c]) => c);
    $('standing-note').textContent = mission ? `${plural(parts.length, 'part')} of the business: ${counts.map(([st, c]) => `${c} ${MC.STANDING_WORDS[st].toLowerCase()}`).join(' · ')}` : UNREAD;
  }

  function drawGrowth() {
    const m = mission && mission.mission;
    if (!m) return $('chart-installs').replaceChildren(h('p', { class: 'muted small', text: UNREAD }));
    barChart($('chart-installs'), MC.daily(m, 'installs'), 'installs', (v) => plural(v, 'install'));
  }

  function drawMoney() {
    const m = mission && mission.mission;
    const facts = MC.moneyFacts(m, mission && mission.fromScans);
    if (!facts) {
      $('money-facts').replaceChildren(h('p', { class: 'muted', text: UNREAD }));
      $('chart-ai').replaceChildren();
      return $('chart-plus').replaceChildren();
    }
    $('money-facts').replaceChildren(...facts.map(([label, value, note]) => tile(label, value, note)));
    barChart($('chart-ai'), MC.daily(m, 'aiCents'), 'aiCents', (v) => money(v), { tick: (v) => `$${Math.round(v / 100)}`, cell: money });
    barChart($('chart-plus'), MC.daily(m, 'plusViews'), 'plusViews', (v) => plural(v, 'time'));
  }

  function drawMarketMap() {
    const st = MC.byState(mission && mission.byState);
    $('by-state').replaceChildren(
      ...(st
        ? [
            st.rows.length ? table(st.heads, st.rows, st.numeric) : h('p', { class: 'muted', text: st.empty }),
            st.smallWords ? h('p', { class: 'held-back', text: st.smallWords }) : null,
            st.unplacedWords ? h('p', { class: 'held-back', text: st.unplacedWords }) : null,
            st.insightsOffWords ? h('p', { class: 'held-back', text: st.insightsOffWords }) : null,
          ].filter(Boolean)
        : [h('p', { class: 'muted', text: UNREAD })]),
    );
    const shopRows = MC.shops(mission && mission.shops);
    $('shop-facts').replaceChildren(...(shopRows ? shopRows.flatMap(([label, value]) => fact(label, value)) : fact('Shops', UNREAD)));
    const pr = MC.prices(mission && mission.prices);
    $('price-note').textContent = pr ? pr.note : UNREAD;
    $('price-table').replaceChildren(
      ...(pr && pr.rows.length
        ? [
            h('thead', {}, h('tr', {}, pr.heads.map((t, i) => h('th', { class: pr.numeric.includes(i) ? 'num' : null, text: t })))),
            h('tbody', {}, pr.rows.map((r) => h('tr', {}, r.map((c, i) => h('td', { class: pr.numeric.includes(i) ? 'num' : null, text: c }))))),
          ]
        : pr
          ? [h('tbody', {}, h('tr', {}, h('td', { class: 'muted', text: 'No price is on record yet.' })))]
          : []),
    );
  }

  function coverRows(rows) {
    return rows.map((r) =>
      h(
        'div',
        { class: 'cover-row', title: `${r.label}: ${n(r.have)} of ${n(r.of)} have it, ${n(r.missing)} do not` },
        h('span', { text: r.label }),
        h('span', { class: 'cover-track' }, h('span', { class: 'cover-fill', style: { width: `${r.pct}%` } })),
        h('span', { class: 'cover-pct', text: `${r.pct}%` }),
        h('span', { class: 'cover-count', text: `${n(r.have)} of ${n(r.of)}` }),
      ),
    );
  }

  function drawKnowledge() {
    const c = MC.coverage(mission && mission.coverage);
    if (c) {
      $('cover-note').textContent = c.images ? '' : 'Photos of scans are not kept, so no image counts as evidence. What a photo showed is kept in words, below.';
      $('cover-lines-head').textContent = `Lines in the library (${n(c.linesOf)})`;
      $('cover-products-head').textContent = `Makers’ listed sizes (${n(c.productsOf)})`;
      $('cover-lines').replaceChildren(...coverRows(c.lines));
      $('cover-products').replaceChildren(...coverRows(c.products));
      $('evidence-states').replaceChildren(h('tbody', {}, c.states.map((st) => h('tr', {}, h('td', { text: st.name }), h('td', { class: 'means', text: st.means }), h('td', { class: 'num', text: n(st.count) })))));
      $('evidence-sources').replaceChildren(...c.sources.flatMap(([label, value]) => fact(`Lines: ${label.toLowerCase()}`, value)));
    } else {
      $('cover-note').textContent = UNREAD;
      for (const id of ['cover-lines', 'cover-products', 'evidence-states', 'evidence-sources']) $(id).replaceChildren();
    }
    const g = MC.growth(mission && mission.growth);
    $('learned').replaceChildren(
      ...(g
        ? [
            h('thead', {}, h('tr', {}, MC.GROWTH_HEADS.map((t, i) => h('th', { class: i ? 'num' : null, text: t })))),
            h('tbody', {}, g.map((r) => h('tr', {}, h('td', { text: r.label }), r.cells.map((v) => h('td', { class: 'num', text: v }))))),
          ]
        : [h('tbody', {}, h('tr', {}, h('td', { class: 'muted', text: UNREAD })))]),
    );
    drawScans();
    drawQueues();
  }

  // What scans have taught (117): sentences from figures that were read, each kind of fact, what stood beside
  // the scanned cigar, and how much a scan may leave behind.
  function drawScans() {
    const f = MC.fromScans(mission && mission.fromScans);
    const pick = $('learn-setting');
    if (!f) {
      $('scans-says').replaceChildren(h('p', { class: 'muted', text: UNREAD }));
      $('scans-facts').replaceChildren();
      $('scans-seen').replaceChildren();
      pick.replaceChildren();
      pick.disabled = true;
      $('learn-save').disabled = true;
      $('learn-means').textContent = '';
      return;
    }
    $('scans-says').replaceChildren(...f.says.map((t) => h('p', { text: t })));
    $('scans-facts').replaceChildren(
      ...(f.rows.length
        ? [
            h('thead', {}, h('tr', {}, f.heads.map((t, i) => h('th', { class: i ? 'num' : null, text: t })))),
            h('tbody', {}, f.rows.map((r) => h('tr', {}, r.map((v, i) => h('td', { class: i ? 'num' : null, text: v }))))),
          ]
        : []),
    );
    const seen = (title, rows, empty) =>
      h('div', { class: 'seen' }, h('h4', { text: title }), rows.length ? h('table', { class: 'plain' }, h('tbody', {}, rows.map((r) => h('tr', {}, r.map((v, i) => h('td', { class: i === r.length - 1 ? 'num' : null, text: v })))))) : h('p', { class: 'muted small', text: empty }));
    $('scans-seen').replaceChildren(
      seen('Other cigars and boxes read in photos', f.nearby, 'None yet.'),
      seen('Boxes and cases described', f.packages, 'None yet.'),
      seen('Accessories, by maker', f.accessories, 'None yet.'),
    );
    pick.replaceChildren(...MC.LEARN_SETTINGS.map((v) => h('option', { value: v, text: MC.LEARN_WORDS[v][0] })));
    pick.value = f.setting;
    pick.dataset.now = f.setting;
    pick.disabled = false;
    $('learn-save').disabled = false;
    $('learn-means').textContent = MC.LEARN_WORDS[f.setting][1];
  }

  $('learn-setting').addEventListener('change', () => {
    $('learn-means').textContent = MC.LEARN_WORDS[$('learn-setting').value][1];
  });
  $('learn-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const pick = $('learn-setting');
    const to = pick.value;
    const now = pick.dataset.now;
    if (to === now) return ($('learn-result').textContent = 'That is how it already stands.');
    // Turning it down stops something being kept from every scan: asked first.
    if (MC.LEARN_SETTINGS.indexOf(to) > MC.LEARN_SETTINGS.indexOf(now) && !confirm(MC.LEARN_QUESTION(to))) {
      pick.value = now;
      $('learn-means').textContent = MC.LEARN_WORDS[now][1];
      return;
    }
    $('learn-save').disabled = true;
    try {
      const out = await ask({ action: 'learn-setting', value: to });
      if (mission && out.fromScans) mission.fromScans = out.fromScans;
      drawScans();
      $('learn-result').textContent = `From the next scan: ${MC.LEARN_WORDS[to][0].toLowerCase()}.`;
    } catch (e) {
      pick.value = now;
      $('learn-save').disabled = false;
      $('learn-result').textContent = e.message;
    }
  });

  // How a code he names is known: his own choice, never "inferred".
  const NAMED_AS = [
    ['VERIFIED', 'On the maker’s own page'],
    ['SUPPORTED', 'On a distributor’s or shop’s listing'],
    ['OBSERVED', 'Seen on the box or band'],
  ];
  const NAMES_A = [
    ['product', 'A cigar in one size'],
    ['package', 'A box or pack'],
    ['line', 'A line'],
    ['brand', 'A brand'],
    ['maker', 'A maker'],
    ['vitola', 'A size'],
  ];

  function nameCodeForm(item) {
    const kind = h('select', { 'aria-label': 'What it names' }, NAMES_A.map(([v, t]) => h('option', { value: v, text: t })));
    const key = h('input', { type: 'text', maxlength: 300, placeholder: 'Maker, line and size, as the library writes them', 'aria-label': 'Which one' });
    const how = h('select', { 'aria-label': 'How you know' }, NAMED_AS.map(([v, t]) => h('option', { value: v, text: t })));
    const note = h('input', { type: 'text', maxlength: 500, placeholder: 'A note (where you found it)', 'aria-label': 'A note' });
    const save = h('button', { type: 'button', class: 'ghost small', text: 'Name it' });
    save.addEventListener('click', async () => {
      if (!key.value.trim()) return ($('queue-result').textContent = 'Say which cigar, box or line the code is for.');
      save.disabled = true;
      try {
        const out = await ask({ action: 'identifier-assign', id: item.id, entityType: kind.value, entityKey: key.value.trim(), state: how.value, note: note.value.trim() });
        if (mission && out.queues) mission.queues = out.queues;
        $('queue-result').textContent = `${item.value} is now on record as ${key.value.trim()}. What it was before is kept in its history.`;
        drawQueues();
        drawFront();
      } catch (e) {
        save.disabled = false;
        $('queue-result').textContent = e.message;
      }
    });
    return h('div', { class: 'name-code' }, kind, key, how, note, save);
  }

  function queueBox(title, count, noteWords, body, open) {
    return h(
      'details',
      { class: 'queue', open: open ? true : null },
      h('summary', {}, h('span', { class: `queue-count${count ? '' : ' none'}`, text: typeof count === 'string' ? count : n(count) }), h('span', { class: 'queue-title', text: title }), h('span', { class: 'queue-note', text: noteWords })),
      h('div', { class: 'queue-body' }, body),
    );
  }

  function drawQueues() {
    const q = MC.queues(mission && mission.queues, { when: dayOf });
    if (!q) return $('queues').replaceChildren(h('p', { class: 'muted', text: UNREAD }));
    const codes = q.identifiers;
    $('queues').replaceChildren(
      queueBox(
        codes.title,
        codes.count,
        codes.note,
        codes.items.length
          ? codes.items.map((it) =>
              h(
                'div',
                {},
                h('div', {}, h('span', { class: 'code', text: it.value }), ` · ${it.kind} · ${it.seenWords} · first ${it.firstSeen}, last ${it.lastSeen} · ${it.status}`),
                it.likely ? h('div', { class: 'muted small', text: it.likely }) : null,
                nameCodeForm(it),
              ),
            )
          : h('p', { class: 'empty', text: codes.empty }),
        codes.count > 0,
      ),
      ...q.sections.map((sec) => queueBox(sec.title, sec.count, sec.note, sec.rows.length ? table(sec.heads, sec.rows, sec.numeric) : h('p', { class: 'empty', text: sec.empty }), false)),
      queueBox(
        'Fill these first',
        q.fillFirst.rows.length ? q.fillFirst.count : 0,
        'Lines members hold that still lack something, the most held first.',
        q.fillFirst.rows.length ? table(q.fillFirst.heads, q.fillFirst.rows, q.fillFirst.numeric) : h('p', { class: 'empty', text: 'Every line members hold is complete.' }),
        false,
      ),
      h('h4', { text: 'Still missing across the catalogue' }),
      q.missing.length ? h('ul', { class: 'missing-list' }, q.missing.map((r) => h('li', {}, h('b', { text: n(r.count) }), ` ${r.words}`))) : h('p', { class: 'muted small', text: 'Nothing is missing.' }),
    );
  }

  function drawPlatform() {
    const jobs = MC.jobRows(mission && mission.jobs, { clock: (iso) => timeFmt.format(new Date(iso)) });
    $('jobs').replaceChildren(
      ...(jobs
        ? [
            h('thead', {}, h('tr', {}, MC.JOB_HEADS.map((t, i) => h('th', { class: i >= 1 && i <= 3 ? 'num' : null, text: t })))),
            h(
              'tbody',
              {},
              jobs.map((j) =>
                h(
                  'tr',
                  {},
                  h('td', {}, j.name, h('span', { class: 'muted small', text: j.code })),
                  h('td', { class: 'num', text: j.runs }),
                  h('td', { class: 'num', text: j.failed }),
                  h('td', { class: 'num', text: j.slowest }),
                  h('td', { text: j.last }),
                  h('td', {}, standingMark(j.standing), h('span', { class: 'muted small', text: j.words })),
                ),
              ),
            ),
          ]
        : [h('tbody', {}, h('tr', {}, h('td', { class: 'muted', text: UNREAD })))]),
    );
    const providers = MC.providerRows(mission && mission.providers);
    $('providers').replaceChildren(
      ...(providers
        ? providers.map((p) =>
            h(
              'div',
              { class: 'provider' },
              h('span', { class: 'provider-name', text: p.name }),
              h('span', { class: `plug ${p.status}`, text: p.standing }),
              h('span', { class: 'provider-feeds', text: p.feeds }),
              h('span', { class: 'provider-words', text: p.words }),
            ),
          )
        : [h('p', { class: 'muted', text: UNREAD })]),
    );
  }

  function drawMission() {
    drawFront();
    drawGrowth();
    drawMoney();
    drawMarketMap();
    drawKnowledge();
    drawPlatform();
  }

  function browserOf(agent) {
    if (!agent) return '';
    const browser = /Edg\//.test(agent) ? 'Edge' : /Chrome\//.test(agent) ? 'Chrome' : /Firefox\//.test(agent) ? 'Firefox' : /Safari\//.test(agent) ? 'Safari' : /curl/i.test(agent) ? 'a script' : 'another browser';
    const system = /Mac OS X/.test(agent) ? 'Mac' : /Windows/.test(agent) ? 'Windows' : /iPhone|iPad/.test(agent) ? 'iPhone' : /Android/.test(agent) ? 'Android' : /Linux/.test(agent) ? 'Linux' : '';
    return system ? `${browser} on ${system}` : browser;
  }

  // ---- featured shops ---------------------------------------------------------------
  // His words, 2026-10-30: "featured shops that will always come up on top of
  // the search in there area" (071_featured_places.sql). A shop chosen from
  // Places, its days and its area; the switch hides them all while Apple
  // reviews the app.

  const STATUS_WORDS = { showing: 'Showing', waiting: 'Starts later', over: 'Ended' };
  const KIND_WORDS = { shop: 'Shop', lounge: 'Lounge', both: 'Shop and lounge' };
  let chosenPlace = null;

  const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dayWords = (iso) => {
    const [y, m, d] = String(iso).split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };
  const placeWhere = (p) => [p.city, p.state].filter(Boolean).join(', ');

  function drawFeatured(out) {
    $('featured-on').checked = !!out.on;
    $('featured-today').textContent = out.on ? 'Showing in the app' : 'Hidden in the app';
    const table = $('features');
    table.replaceChildren();
    if (!out.features || out.features.length === 0) {
      table.append(h('tbody', null, h('tr', null, h('td', { class: 'muted' }, 'No shop featured yet. Find one on the right.'))));
      return;
    }
    table.append(
      h('thead', null, h('tr', null, h('th', null, 'Shop'), h('th', null, 'Days'), h('th', null, 'Area'), h('th', null, ''), h('th', null, ''))),
      h(
        'tbody',
        null,
        out.features.map((f) =>
          h(
            'tr',
            { class: f.status === 'over' ? 'muted' : null },
            h('td', null, h('strong', null, f.name), h('br'), h('span', { class: 'muted small' }, `${KIND_WORDS[f.kind] || ''} · ${placeWhere(f)}`), f.note ? h('div', { class: 'muted small' }, f.note) : null),
            h('td', null, `${dayWords(f.startsOn)} – ${dayWords(f.endsOn)}`),
            h('td', null, `${f.miles} mi`),
            h('td', null, h('span', { class: `pill ${f.status === 'showing' ? 'good' : ''}` }, STATUS_WORDS[f.status] || f.status)),
            h(
              'td',
              null,
              h('button', {
                type: 'button',
                class: 'ghost small',
                text: 'Remove',
                onclick: async () => {
                  if (!confirm(`Stop featuring ${f.name} (${dayWords(f.startsOn)} – ${dayWords(f.endsOn)})?`)) return;
                  try {
                    drawFeatured(await ask({ action: 'feature-remove', id: f.id }));
                  } catch (e) {
                    $('feature-result').textContent = e.message;
                  }
                },
              }),
            ),
          ),
        ),
      ),
    );
  }

  async function loadFeatured() {
    try {
      drawFeatured(await ask({ action: 'featured' }));
    } catch (e) {
      $('feature-result').textContent = e.message;
    }
  }

  $('featured-on').addEventListener('change', async (ev) => {
    const on = ev.target.checked;
    try {
      drawFeatured(await ask({ action: 'featured-switch', on }));
    } catch (e) {
      ev.target.checked = !on;
      $('feature-result').textContent = e.message;
    }
  });

  function choose(p) {
    chosenPlace = p;
    $('feature-chosen').textContent = p ? `Chosen: ${p.name}, ${[p.street, placeWhere(p)].filter(Boolean).join(', ')}` : 'No shop chosen yet.';
    $('feature-found').replaceChildren();
  }

  let findTimer = null;
  $('feature-find').addEventListener('input', (ev) => {
    clearTimeout(findTimer);
    const query = ev.target.value.trim();
    if (query.length < 2) {
      $('feature-found').replaceChildren();
      return;
    }
    findTimer = setTimeout(async () => {
      try {
        const out = await ask({ action: 'featured-find', query });
        $('feature-found').replaceChildren(
          ...(out.places.length
            ? out.places.map((p) =>
                h('button', { type: 'button', class: 'ghost small', onclick: () => choose(p) }, `${p.name} · ${placeWhere(p)}`),
              )
            : [h('span', { class: 'muted small' }, 'No place by that name or town. Places are added by their town’s search.')]),
        );
      } catch (e) {
        $('feature-result').textContent = e.message;
      }
    }, 300);
  });

  {
    const today = new Date();
    $('feature-starts').value = isoDay(today);
    $('feature-ends').value = isoDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30));
  }

  $('feature-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const result = $('feature-result');
    if (!chosenPlace) {
      result.textContent = 'Find and choose the shop first.';
      return;
    }
    const startsOn = $('feature-starts').value;
    const endsOn = $('feature-ends').value;
    if (!startsOn || !endsOn || endsOn < startsOn) {
      result.textContent = 'The last day comes on or after the first.';
      return;
    }
    try {
      const out = await ask({
        action: 'feature-add',
        place: chosenPlace.id,
        startsOn,
        endsOn,
        miles: Math.round(Number($('feature-miles').value) || 30),
        note: $('feature-note').value.trim(),
      });
      drawFeatured(out);
      result.textContent = `${chosenPlace.name} is featured from ${dayWords(startsOn)} to ${dayWords(endsOn)}.`;
      choose(null);
      $('feature-find').value = '';
      $('feature-note').value = '';
    } catch (e) {
      result.textContent = e.message;
    }
  });

  // ---- deals from shops -----------------------------------------------------------
  // His words, 2026-10-31: "email a person nationwide for a special from any
  // shop... a linjk or a discount code so my 40% markdown the buyer using my
  // code gets say 25% off and i keep the rest... If someone smokes there last
  // padron cigar in their humidor i wan tto be able to email them a code for
  // a discount on a new box" (083_deals.sql). Email only, never in the app.

  const DEAL_STATE = { running: 'Running', later: 'Starts later', ended: 'Ended' };
  let editingDeal = null;
  let dealsShown = [];

  const pctText = (v) => (v === null || v === undefined || v === '' ? '' : `${Number(v)}%`);
  const brandLine = (d) => [d.brand, d.line].filter(Boolean).join(' ');

  /** The words a deal's email starts with: his to change before sending. */
  function dealLetter(d) {
    const off = d.buyerPercent ? `${Number(d.buyerPercent)}% off ` : '';
    const until = d.endsOn ? `, through ${dayWords(d.endsOn)}` : '';
    const subject = `${off}${brandLine(d) || d.what} at ${d.shop}`.replace(/^./, (c) => c.toUpperCase());
    const body = [
      'Hi {first name},',
      `${d.shop} has ${d.what}${d.buyerPercent ? ` at ${Number(d.buyerPercent)}% off` : ''} for Cigar Locker members${until}.`,
      d.brand ? 'Last time you bought {brand}, you paid {last paid}.' : null,
      d.code ? `Use code ${d.code} at checkout.` : null,
      d.link ? `[Shop the offer](${d.link})` : null,
    ].filter(Boolean).join('\n\n');
    return { subject, body };
  }

  /** The automatic email's first words. */
  function autoLetter(d) {
    const off = d.buyerPercent ? `${Number(d.buyerPercent)}% off` : 'A members’ deal';
    const until = d.endsOn ? ` through ${dayWords(d.endsOn)}` : '';
    return {
      subject: `Out of {brand}? ${off} at ${d.shop}`,
      body: [
        'Hi {first name},',
        'Looks like you’ve enjoyed the last of your {brand}.',
        'Last time you paid {last paid}.',
        `${d.shop} has ${d.what}${d.buyerPercent ? ` at ${Number(d.buyerPercent)}% off` : ''} for Cigar Locker members${until}${d.code ? `, with code ${d.code}` : ''}.`,
        d.link ? `[Shop the offer](${d.link})` : null,
      ].filter(Boolean).join('\n\n'),
    };
  }

  function dealFigures(d) {
    const yours = d.yourPercent && d.revenueCents ? Math.round((d.revenueCents * Number(d.yourPercent)) / 100) : 0;
    const parts = [
      `<b>${n(d.sent)}</b> got it`,
      `<b>${n(d.opened)}</b> opened`,
      `<b>${n(d.clicked)}</b> tapped`,
      `<b>${n(d.carts)}</b> carts`,
      `<b>${n(d.orders)}</b> orders`,
      `<b>${money(d.revenueCents)}</b> in sales`,
    ];
    if (d.yourPercent) parts.push(`yours <b>${money(yours)}</b>`);
    // Built from numbers and fixed words only, so safe as HTML.
    const el = h('div', { class: 'deal-figures' });
    el.innerHTML = parts.join(' · ');
    return el;
  }

  function drawDeals(out) {
    dealsShown = out.deals || [];
    const r = out.ready || {};
    const check = (ok, words) => h('li', { class: ok ? 'ok' : 'todo' }, h('span', { class: 'mark', text: ok ? '✓' : '•' }), words);
    $('deals-ready').replaceChildren(
      check(r.key, r.key ? 'Email service connected' : 'Email service (Resend): not connected yet, so nothing goes out'),
      check(r.from && r.postal, r.from && r.postal ? 'Offers sender and postal address set' : 'Add who offers come from and your postal address (Emails tab)'),
    );
    if (document.activeElement !== $('skip-list')) $('skip-list').value = out.offersSkip || '';
    const box = $('deals');
    if (dealsShown.length === 0) {
      box.replaceChildren(h('p', { class: 'muted' }, 'No deals yet. Add one on the right.'));
      return;
    }
    box.replaceChildren(
      ...dealsShown.map((d) => {
        const terms = [
          d.code ? `Code ${d.code}` : 'No code',
          d.buyerPercent ? `buyer saves ${pctText(d.buyerPercent)}` : null,
          d.yourPercent ? `you keep ${pctText(d.yourPercent)}` : null,
          `${dayWords(d.startsOn)} – ${dayWords(d.endsOn)}`,
        ].filter(Boolean).join(' · ');
        const watch = brandLine(d);
        const autoWords = watch
          ? `By itself when someone runs out of ${watch}: ${d.autoOn ? 'on' : 'off'} · ${plural(d.autoSent, 'sent', 'sent')}${d.autoWaiting ? ` · ${n(d.autoWaiting)} waiting` : ''} · ${plural(d.ranOut30 || 0, 'member')} ran out in 30 days · ${plural(d.keepers || 0, 'member')} keep it now`
          : 'Give it a brand to send it by itself when someone runs out.';
        return h(
          'div',
          { class: `deal${d.state === 'ended' ? ' ended' : ''}` },
          h('div', { class: 'deal-head' }, h('strong', null, `${d.shop} · ${d.what}`), h('span', { class: `pill ${d.state === 'running' ? 'good' : ''}` }, DEAL_STATE[d.state] || d.state)),
          h('div', { class: 'deal-line' }, terms),
          d.link ? h('div', { class: 'deal-line link-line' }, d.link) : null,
          d.note ? h('div', { class: 'deal-line' }, d.note) : null,
          dealFigures(d),
          h('div', { class: 'deal-line' }, `${plural(d.emails, 'email')} sent by hand. ${autoWords}`),
          h(
            'div',
            { class: 'deal-buttons' },
            d.state !== 'ended' ? h('button', { type: 'button', class: 'primary inline small', text: 'Email everyone who said yes', onclick: () => emailDeal(d, true) }) : null,
            d.state !== 'ended' ? h('button', { type: 'button', class: 'ghost small', text: 'Email the People group', onclick: () => emailDeal(d, false) }) : null,
            h('button', { type: 'button', class: 'ghost small', text: 'Change', onclick: () => editDeal(d) }),
            h('button', {
              type: 'button',
              class: 'ghost small',
              text: 'Remove',
              onclick: async () => {
                if (!confirm(`Remove the ${d.shop} deal (${d.what})? Its emails and their figures stay on the Emails tab.`)) return;
                try {
                  drawDeals(await ask({ action: 'deal-remove', id: d.id }));
                  if (editingDeal && editingDeal.id === d.id) clearDeal();
                } catch (e) {
                  $('deals-note').textContent = e.message;
                }
              },
            }),
          ),
        );
      }),
    );
  }

  async function loadDeals() {
    try {
      drawDeals(await ask({ action: 'deals' }));
    } catch (e) {
      $('deals-note').textContent = e.message;
    }
  }

  /** The composer, written for a deal: to everyone who said yes to offers, or to the People group. */
  async function emailDeal(d, everyone) {
    try {
      if (everyone) {
        const all = await ask({ action: 'people', filters: [], search: '', limit: 1 });
        target = { filters: [], search: '', words: 'Everyone, anywhere', total: all.total, reach: all.reach };
      } else {
        target = { filters, search: search(), words: $('group-words').textContent, total: page.total, reach: page.reach };
      }
    } catch (e) {
      $('deals-note').textContent = e.message;
      return;
    }
    composeDeal = d;
    const l = dealLetter(d);
    document.querySelector('input[name="compose-kind"][value="offers"]').checked = true;
    // A deal is always an offer.
    for (const r of document.querySelectorAll('input[name="compose-kind"]')) r.disabled = r.value !== 'offers';
    $('compose-subject').value = l.subject;
    $('compose-body').value = l.body;
    $('compose-tag').checked = true;
    $('compose-paid').checked = true;
    $('compose-error').textContent = '';
    $('compose-done').textContent = '';
    updateCompose();
    $('compose').showModal();
    $('compose-subject').focus();
  }

  function dealDefaults() {
    const today = new Date();
    $('deal-starts').value = isoDay(today);
    $('deal-ends').value = isoDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30));
  }

  function clearDeal() {
    editingDeal = null;
    $('deal-form').reset();
    dealDefaults();
    $('deal-auto-box').hidden = true;
    $('deal-form-title').textContent = 'Add a deal';
    $('deal-save').textContent = 'Save the deal';
  }

  function editDeal(d) {
    editingDeal = d;
    $('deal-shop').value = d.shop;
    $('deal-what').value = d.what;
    $('deal-brand').value = d.brand || '';
    $('deal-line').value = d.line || '';
    $('deal-code').value = d.code || '';
    $('deal-link').value = d.link || '';
    $('deal-buyer').value = d.buyerPercent ?? '';
    $('deal-yours').value = d.yourPercent ?? '';
    $('deal-starts').value = d.startsOn;
    $('deal-ends').value = d.endsOn;
    $('deal-note').value = d.note || '';
    $('deal-auto').checked = !!d.autoOn;
    $('deal-auto-subject').value = d.autoSubject || '';
    $('deal-auto-body').value = d.autoBody || '';
    $('deal-auto-box').hidden = !d.autoOn;
    $('deal-form-title').textContent = `Change the ${d.shop} deal`;
    $('deal-save').textContent = 'Save the changes';
    $('deal-result').textContent = '';
    $('deal-shop').focus();
  }

  function dealFromForm() {
    const num = (id) => ($(id).value === '' ? null : Number($(id).value));
    return {
      id: editingDeal ? editingDeal.id : null,
      shop: $('deal-shop').value.trim(),
      what: $('deal-what').value.trim(),
      brand: $('deal-brand').value.trim(),
      line: $('deal-line').value.trim(),
      code: $('deal-code').value.trim(),
      link: $('deal-link').value.trim(),
      buyerPercent: num('deal-buyer'),
      yourPercent: num('deal-yours'),
      startsOn: $('deal-starts').value,
      endsOn: $('deal-ends').value,
      note: $('deal-note').value.trim(),
      autoOn: $('deal-auto').checked,
      autoSubject: $('deal-auto-subject').value.trim(),
      autoBody: $('deal-auto-body').value.trim(),
    };
  }

  $('deal-auto').addEventListener('change', (ev) => {
    $('deal-auto-box').hidden = !ev.target.checked;
    if (ev.target.checked && !$('deal-auto-subject').value && !$('deal-auto-body').value) {
      const l = autoLetter(dealFromForm());
      $('deal-auto-subject').value = l.subject;
      $('deal-auto-body').value = l.body;
    }
  });
  $('deal-clear').addEventListener('click', clearDeal);

  $('deal-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const d = dealFromForm();
    const result = $('deal-result');
    if (!d.shop || !d.what) return (result.textContent = 'Name the shop and the deal.');
    if (!d.startsOn || !d.endsOn || d.endsOn < d.startsOn) return (result.textContent = 'The last day comes on or after the first.');
    if (d.autoOn && !d.brand) return (result.textContent = 'Give the brand it watches, to send it by itself.');
    if (d.autoOn && (!d.autoSubject || !d.autoBody)) return (result.textContent = 'Write the automatic email’s subject and message.');
    try {
      const out = await ask({ action: 'deal-save', deal: d });
      drawDeals(out);
      result.textContent = editingDeal ? 'Saved.' : `Saved. Email it from the list${d.autoOn ? ', and it goes by itself to anyone who runs out' : ''}.`;
      editingDeal = (out.deals || []).find((x) => x.id === out.saved) || null;
      if (editingDeal) {
        $('deal-form-title').textContent = `Change the ${editingDeal.shop} deal`;
        $('deal-save').textContent = 'Save the changes';
      }
    } catch (e) {
      result.textContent = e.message;
    }
  });

  $('deal-auto-test').addEventListener('click', async () => {
    const d = dealFromForm();
    const result = $('deal-result');
    if (!editingDeal) return (result.textContent = 'Save the deal first, then send yourself a test.');
    if (!d.autoSubject || !d.autoBody) return (result.textContent = 'Write the subject and message first.');
    try {
      await ask({ action: 'email-test', kind: 'offers', subject: d.autoSubject, body: d.autoBody, tagLinks: true, paidLinks: true, deal: editingDeal.id });
      result.textContent = 'A test is on its way to your console email, with an example of {last paid}.';
    } catch (e) {
      result.textContent = e.message;
    }
  });

  $('skip-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const st = (snapshot && snapshot.mail && snapshot.mail.settings) || {};
    $('skip-note').textContent = '';
    try {
      await ask({
        action: 'email-settings',
        fromNews: st.from_news || '',
        fromOffers: st.from_offers || '',
        replyTo: st.reply_to || '',
        postalAddress: st.postal_address || '',
        offersSkip: $('skip-list').value,
      });
      $('skip-note').textContent = 'Saved.';
      loadDeals();
    } catch (e) {
      $('skip-note').textContent = e.message.includes('Unknown') ? 'Only states (FL), ZIP codes (02903) and first three digits (100), with spaces between.' : e.message;
    }
  });

  dealDefaults();

  // ---- starting -------------------------------------------------------------------

  async function start() {
    // Arriving from the email's link: the sign-in is in the address; take it out.
    const fromLink = /access_token=|error_description=/.test(location.hash);
    const params = new URLSearchParams(location.hash.slice(1));
    if (fromLink) history.replaceState(null, '', location.pathname);
    const { data } = await client.auth.getSession();
    if (data.session) return afterSignIn();
    askEmail();
    if (params.get('error_description')) failed(new Error(`${params.get('error_description')}. Ask for a new link.`));
  }

  client.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT' && !$('board').hidden) askEmail();
  });

  start();
})();
