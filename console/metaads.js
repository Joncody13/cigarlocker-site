// Meta ad spend (2026-11-29, his "can you put that into our mission control dashboard", "would be nice if that
// figure was under our revanue and cost tab"): the words and figures of the "Instagram and Facebook ads" card
// under Revenue and costs, kept apart from the page so the app's tests can run them (test/metaads.test.ts). The
// answer read here is the console function's `meta-ads`: mktg_meta_ads_board(days) (supabase/sql/179_meta_ads.sql).
//
// His rule stands: a figure Meta did not report is a dash, never zero, and a cost per download is worked out only
// when there was a download. Read only: nothing here can start, stop or change an ad or spend anything.

(function (root) {
  const whole = new Intl.NumberFormat('en-US');
  const dayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const DASH = '—';
  const has = (x) => typeof x === 'number' && Number.isFinite(x);
  const toNum = (x) => (x === null || x === undefined || x === '' ? null : Number(x));
  const n = (x) => (has(toNum(x)) ? whole.format(Math.round(toNum(x))) : DASH);
  const usd = (x) => (has(toNum(x)) ? `$${(Math.round((toNum(x) + Number.EPSILON) * 100) / 100).toFixed(2)}` : DASH);
  const per = (spend, count) => {
    const s = toNum(spend);
    const c = toNum(count);
    return has(s) && has(c) && c > 0 ? s / c : null;
  };
  const dayWords = (iso) => (iso ? dayFmt.format(new Date(`${iso}T12:00:00Z`)) : '');

  const READ_ONLY = 'Read from Meta once an hour with your Instagram connection. Read only: nothing here can start, stop or change an ad, or spend anything.';
  const LIMITS = [
    'Spend is Meta’s own figure for each day in Eastern time; a day’s figures keep moving for a day or two.',
    'App Store downloads are Apple’s count of first-time downloads from anywhere, not only from ads, and arrive a day or two late. New iPhones is our own count of new phones that opened the app (yours left out).',
    'Meta cannot say who downloaded the app after an ad, so cost a download is the day’s spend over all of that day’s downloads: a ceiling, not a measure.',
    'A figure Meta did not report is a dash, never zero.',
  ];
  const AD_HEAD = ['Ad', 'Spend', 'Reach', 'Link taps', 'Likes', 'Cost a link tap'];
  const DAY_HEAD = ['Day', 'Spend', 'Link taps', 'App Store downloads', 'New iPhones', 'Spend a new iPhone'];

  const STATUS = { ACTIVE: 'running', PAUSED: 'paused', CAMPAIGN_PAUSED: 'paused', ADSET_PAUSED: 'paused', DELETED: 'deleted', ARCHIVED: 'ended', IN_PROCESS: 'starting', WITH_ISSUES: 'has a problem', DISAPPROVED: 'refused by Meta', PENDING_REVIEW: 'in Meta’s review' };
  const statusWords = (s) => (s ? STATUS[s] || String(s).toLowerCase().replace(/_/g, ' ') : '');

  /** The line at the top of the card. */
  function standing(board) {
    if (!board) return 'Not read yet. If this stays, Instagram may not be connected (Marketing tab).';
    const runs = board.runs || [];
    const last = runs[0];
    const ads = board.ads || [];
    if (!last) return 'Not read yet. The first reading comes within the hour, or press Read now.';
    if (last.outcome !== 'ok') return `The last reading did not go through: ${(last.notes && last.notes.why) || 'Meta gave no reason'}.`;
    if (!ads.length) return `No ad has spent anything in the last ${board.days} days.`;
    const spend = ads.reduce((t, a) => t + (toNum(a.spend) || 0), 0);
    const running = ads.filter((a) => a.status === 'ACTIVE').length;
    return `${usd(spend)} spent in the last ${board.days} days on ${ads.length} ad${ads.length === 1 ? '' : 's'}${running ? `, ${running} running now` : ''}.`;
  }

  /** The figures across the top: spent in 7 days, in the span, ever, and link taps. */
  function tiles(board) {
    const days = (board && board.byDay) || [];
    const lastN = (k) => {
      const keep = days.slice(-k);
      return keep.length ? keep.reduce((t, d) => t + (toNum(d.spend) || 0), 0) : null;
    };
    const taps = days.reduce((t, d) => (has(toNum(d.linkClicks)) ? t + toNum(d.linkClicks) : t), 0);
    const spent = lastN(days.length || 0);
    const ever = board && board.ever ? toNum(board.ever.spend) : null;
    return [
      { label: 'Ad spend, last 7 days', value: usd(lastN(7)) },
      { label: `Ad spend, last ${(board && board.days) || 30} days`, value: usd(spent) },
      { label: 'Ad spend since the first reading', value: usd(ever) },
      { label: 'Cost a link tap', value: usd(per(spent, taps)) },
    ];
  }

  function adRows(board) {
    return ((board && board.ads) || []).map((a) => ({
      name: a.name || `Ad ${a.id}`,
      note: [statusWords(a.status), a.first && a.last ? (a.first === a.last ? dayWords(a.first) : `${dayWords(a.first)} to ${dayWords(a.last)}`) : ''].filter(Boolean).join(' · '),
      cells: [usd(a.spend), n(a.reach), n(a.linkClicks), n(a.likes), usd(per(a.spend, a.linkClicks))],
    }));
  }

  function dayRows(board, most) {
    const days = ((board && board.byDay) || []).slice().reverse().slice(0, most || 14);
    return days.map((d) => ({
      day: dayWords(d.day),
      cells: [usd(d.spend), n(d.linkClicks), d.downloads === null || d.downloads === undefined ? 'not reported yet' : n(d.downloads), n(d.newIphones), usd(per(d.spend, d.newIphones))],
    }));
  }

  const api = { READ_ONLY, LIMITS, AD_HEAD, DAY_HEAD, standing, tiles, adRows, dayRows, statusWords };
  root.CigarMetaAds = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
