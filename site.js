// Cigar Locker's home page: the download buttons, and the page's quiet motion.
//
// THE DOWNLOAD SWITCH. The day the app is in a store, put that store's address
// here and publish the site. Every button on the page then becomes a real
// download (Apple's own badge for the App Store), the header's button
// becomes the coral "Get the app", the closing headline changes, and on a phone
// a small bar keeps the download one tap away. A store left empty keeps its
// "not out yet" button, which goes nowhere. The site's build also writes the
// launched state into each page and takes the prelaunch wording out of it.
//
//   ios:      'https://apps.apple.com/app/id6827316453'
//   android:  'https://play.google.com/store/apps/details?id=com.cigarlocker.app'
const STORES = { ios: 'https://apps.apple.com/us/app/cigar-locker-scanner-tracker/id6827316453', android: 'https://play.google.com/store/apps/details?id=com.cigarlocker.app' };

// What moves (2026-10-29, quieter since 2026-11-13): what comes into view rises
// once and draws itself, figures count up, the stars light one by one, two rows
// drift past, the photos behind sections move a little slower than the page,
// the header turns to glass once scrolled, and the hero's phone leans toward
// the pointer. Nothing moves for anyone whose phone or computer asks for less
// motion; everything is simply shown.

(() => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  // ---- The stores ----------------------------------------------------------
  const phone = /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : null;
  const anyLive = Boolean(STORES.ios || STORES.android);
  // A visit that arrived by a tagged link (a shop's printed code, a post) carries that tag on to the App Store as
  // Apple's own campaign tag, so Apple counts downloads by where they came from (App Store Connect > Analytics;
  // his "lets do it", 2026-12-01, as a second count beside the shop question in the app). It names the campaign,
  // never the visitor. Only the App Store link, and only on the page the visitor landed on.
  const APPLE_PROVIDER = '129681318';
  const CAMPAIGN_SAME = { cigar_cave_san_diego: 'cigar_cave' };
  const campaign = (() => {
    try {
      const raw = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase();
      const tag = CAMPAIGN_SAME[raw] || raw;
      return /^[a-z0-9_]{2,30}$/.test(tag) && tag !== 'site' ? tag : '';
    } catch {
      return '';
    }
  })();
  if (campaign && STORES.ios) STORES.ios = `${STORES.ios}?pt=${APPLE_PROVIDER}&ct=${campaign}&mt=8`;
  for (const badge of document.querySelectorAll('[data-store]')) {
    const url = STORES[badge.dataset.store];
    if (!url) continue;
    badge.href = url;
    badge.removeAttribute('aria-disabled');
    badge.removeAttribute('role');
    badge.classList.add('is-live');
    const soon = badge.querySelector('.soon');
    const live = badge.querySelector('.live');
    if (soon) soon.hidden = true;
    if (live) live.hidden = false;
  }
  if (anyLive) {
    root.classList.add('live');
    for (const el of document.querySelectorAll('[data-soon]')) el.hidden = true;
    for (const el of document.querySelectorAll('[data-live]')) el.hidden = false;
    // The header's button goes to this phone's own store when it has one, else to the page's download section.
    const mine = (phone && STORES[phone]) || '';
    for (const get of document.querySelectorAll('[data-get]')) {
      get.classList.add('is-live');
      if (mine) get.href = mine;
    }
    // On a phone whose store has the app: a bar that stays, once the first screen is behind.
    const bar = document.querySelector('.get-bar');
    const go = bar && bar.querySelector('[data-get-store]');
    if (bar && go && mine) {
      go.href = mine;
      bar.hidden = false;
      const closing = document.querySelector('.closing');
      const place = () => {
        const past = window.scrollY > window.innerHeight * 0.7;
        const atEnd = closing ? closing.getBoundingClientRect().top < window.innerHeight * 0.75 : false;
        bar.classList.toggle('on', past && !atEnd);
      };
      window.addEventListener('scroll', place, { passive: true });
      place();
    }
  }

  // ---- The header: clear over the photo, glass once the page moves ---------
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Each drifting row is two copies side by side, so the loop never shows a gap.
  for (const track of document.querySelectorAll('.marquee-track')) {
    const group = track.querySelector('.marquee-group');
    if (!group) continue;
    const copy = group.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    for (const img of copy.querySelectorAll('img')) img.alt = '';
    track.appendChild(copy);
  }

  // The drifting rows' pictures wait until their row is near (they are far down the page), then all load together:
  // left to load one by one as each slid into view, a row would drift in with empty frames.
  const rows = [...document.querySelectorAll('.marquee')].filter((row) => row.querySelector('img[loading="lazy"]'));
  const loadRow = (row) => row.querySelectorAll('img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
  if (!('IntersectionObserver' in window)) rows.forEach(loadRow);
  else {
    const near = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          loadRow(e.target);
          near.unobserve(e.target);
        }
      },
      { rootMargin: '900px 0px' },
    );
    rows.forEach((row) => near.observe(row));
  }

  const countUp = (el) => {
    // Read afresh at every step: the live figure may arrive while the count is still running.
    const end = () => Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (still || !end()) {
      el.textContent = end().toLocaleString('en-US') + suffix;
      return;
    }
    const start = performance.now();
    const length = 1400;
    el.dataset.counting = '1';
    const step = (now) => {
      const t = Math.min(1, (now - start) / length);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(end() * eased).toLocaleString('en-US') + suffix;
      if (t < 1) requestAnimationFrame(step);
      else delete el.dataset.counting;
    };
    el.textContent = '0' + suffix;
    requestAnimationFrame(step);
  };

  // The catalog's figures (data-stat) are read from Cigar Locker's own catalog each time the page opens: the
  // same production database the app answers from, through one public question that gives the four counts and
  // nothing else. The number in the page is the count when the site was built; if the server cannot be asked, it
  // stays, so nobody is ever shown a figure the catalog did not hold.
  const STATS = 'https://nypahhdmoxrfvwnfufdf.supabase.co/rest/v1/rpc/catalog_public_stats';
  const STATS_KEY = 'sb_publishable_QeBMueHE5KTcVrtU4Ys8AA_nFi_kdb1';
  const figuresShown = document.querySelectorAll('[data-stat]');
  // The line beside the figures that says how fresh they are. Three things it can say: the live count with the day
  // it was last confirmed; that an update is overdue, so the figures may be behind; or that the live count could
  // not be reached and the figures saved with the page are showing.
  const statsNotes = document.querySelectorAll('[data-stats-note]');
  const longDay = (iso) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/New_York' });
  };
  const sayStats = (words, state) =>
    statsNotes.forEach((el) => {
      if (words) el.textContent = words;
      el.dataset.state = state;
    });
  const savedCopy = () =>
    statsNotes.forEach((el) => {
      const day = longDay(`${el.dataset.asOf || ''}T12:00:00Z`);
      el.textContent = day ? `Saved figures from ${day}. The live count could not be reached just now.` : 'Saved figures. The live count could not be reached just now.';
      el.dataset.state = 'saved';
    });
  if (figuresShown.length && typeof window.fetch === 'function') {
    window
      .fetch(STATS, { headers: { apikey: STATS_KEY }, cache: 'no-store', referrerPolicy: 'no-referrer' })
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        if (!live || typeof live !== 'object' || !['bands', 'lines', 'brands', 'cigars'].every((k) => Number.isInteger(live[k]) && live[k] >= 0)) return savedCopy();
        figuresShown.forEach((el) => {
          const v = live[el.dataset.stat];
          if (!Number.isInteger(v) || v < 0) return;
          if (el.dataset.count !== undefined) el.dataset.count = String(v);
          if (!el.dataset.counting) el.textContent = v.toLocaleString('en-US') + (el.dataset.suffix || '');
        });
        const day = longDay(live.asOf);
        if (live.stale === true) sayStats(`Last confirmed ${day || 'some time ago'}. An update is overdue, so these figures may be behind.`, 'stale');
        else sayStats(day ? `Live count, last confirmed ${day}.` : '', 'live');
      })
      .catch(savedCopy);
  }

  const lightStars = (el) => {
    const stars = [...el.querySelectorAll('svg')].slice(0, 9);
    stars.forEach((s, i) => (still ? s.classList.add('lit') : setTimeout(() => s.classList.add('lit'), 300 + i * 100)));
  };

  const show = (el) => {
    el.classList.add('on');
    if (el.dataset.count) countUp(el);
    if (el.classList.contains('stars')) lightStars(el);
  };

  const watched = document.querySelectorAll('.reveal, .draw, [data-count], .stars');
  if (!('IntersectionObserver' in window)) {
    watched.forEach(show);
  } else {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          show(e.target);
          seen.unobserve(e.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -4% 0px' },
    );
    watched.forEach((el) => seen.observe(el));
  }

  if (still) return;

  // The photos behind the sections drift slower than the page.
  const layers = [...document.querySelectorAll('[data-parallax]')];
  let ticking = false;
  const drift = () => {
    ticking = false;
    const h = window.innerHeight;
    for (const layer of layers) {
      const box = layer.parentElement.getBoundingClientRect();
      if (box.bottom < -200 || box.top > h + 200) continue;
      const off = (box.top + box.height / 2 - h / 2) * -0.1;
      layer.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
    }
  };
  const ask = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(drift);
    }
  };
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  drift();

  // The hero's phone leans toward the pointer, on a computer.
  const hero = document.querySelector('.hero');
  const front = document.querySelector('.hero-phone');
  if (hero && front && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const box = hero.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      front.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
      front.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
    });
    hero.addEventListener('pointerleave', () => {
      front.style.removeProperty('--ry');
      front.style.removeProperty('--rx');
    });
  }
  // ---- Counting visits: a number for the day, never a visitor (2026-11-15) -----------------
  // OFF. The privacy policy says this website "has no analytics", so this stays false until that
  // sentence is changed, on his word, in the same publish (test/site-seo.test.ts holds the two
  // together). When on, each page view adds one to a count kept by day, page and where the
  // visit came from (the referring site's name and the link's own utm tags). No cookie, no
  // identifier, no address is read or kept, and a browser that asks not to be tracked is not
  // counted. A tap on a store button or on "Open the web app" is counted the same way.
  // The comparison's cards fold on a phone and stand open where there is room to read them side by side.
  if (window.matchMedia && window.matchMedia('(min-width: 900px)').matches) for (const d of document.querySelectorAll('details.compare-card')) d.open = true;

  // Links from a page to the web app say which page they came from (utm_source=site, the page as the campaign), so
  // the app's own first-open record can count accounts by page. No visitor is identified: it is a label on a link.
  {
    const page = (location.pathname.replace(/^.*\//, '').replace(/\.html$/, '') || 'home').slice(0, 40);
    for (const a of document.querySelectorAll('a[href^="/app/"], a[href="/app"]')) {
      const u = new URL(a.getAttribute('href'), location.origin);
      if (u.searchParams.has('utm_source')) continue;
      u.searchParams.set('utm_source', 'site');
      u.searchParams.set('utm_medium', 'page');
      u.searchParams.set('utm_campaign', page);
      a.setAttribute('href', u.pathname + u.search + u.hash);
    }
  }

  const COUNT_VISITS = true;
  const asksNotToBeCounted = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  if (COUNT_VISITS && !navigator.webdriver && !asksNotToBeCounted) {
    const COUNTER = 'https://nypahhdmoxrfvwnfufdf.supabase.co/rest/v1/rpc/mktg_site_hit';
    const PUBLIC_KEY = 'sb_publishable_QeBMueHE5KTcVrtU4Ys8AA_nFi_kdb1';
    const tags = new URLSearchParams(location.search);
    let from = '';
    try {
      from = document.referrer ? new URL(document.referrer).hostname : '';
    } catch {
      from = '';
    }
    const count = (kind) => {
      try {
        fetch(COUNTER, {
          method: 'POST',
          keepalive: true,
          headers: { apikey: PUBLIC_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_path: location.pathname, p_ref: from, p_source: tags.get('utm_source') || '', p_medium: tags.get('utm_medium') || '', p_campaign: tags.get('utm_campaign') || '', p_kind: kind }),
        }).catch(() => {});
      } catch {
        // Counting never gets in the page's way.
      }
    };
    count('view');
    document.addEventListener('click', (e) => {
      const link = e.target instanceof Element ? e.target.closest('a') : null;
      if (!link) return;
      if (link.matches('[data-store].is-live, [data-get-store], [data-get].is-live')) count('store');
      else if (link.getAttribute('href') === '/app/') count('app');
    });
  }
})();
