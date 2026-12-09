/* Mission Control's maps (209): the words and figures. Pure: no network, no page.
   The answer read here is the console function's `maps`: console_maps().
   Members are counted by the ZIP code they gave; Instagram names only its top cities. Counts only: nobody is named. */
(function (root) {
  'use strict';
  function n(x) { return typeof x === 'number' && isFinite(x) ? x.toLocaleString('en-US') : '—'; }
  function plural(k, one, many) { return n(k) + ' ' + (k === 1 ? one : many); }
  function dayWords(iso) {
    if (!iso) return '';
    var d = new Date(String(iso).length === 10 ? iso + 'T12:00:00Z' : iso);
    return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  }
  var STATE_NAMES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
  function stateName(ab) { return STATE_NAMES[ab] || ab || ''; }

  /** What the members' map covers, in a sentence. */
  function memberStanding(m) {
    if (!m) return 'The members’ map could not be read.';
    var acc = m.accounts, placed = m.placed, states = (m.states || []).length, towns = (m.towns || []).length;
    if (!(placed > 0)) return 'No member has given a ZIP code yet, so there is nothing to put on the map.';
    var rest = acc - placed;
    return n(placed) + ' of ' + plural(acc, 'member account is', 'member accounts are') + ' on the map, in ' + plural(states, 'state', 'states') + ' and ' + plural(towns, 'town', 'towns') + '.'
      + (rest > 0 ? ' The other ' + n(rest) + ' gave no ZIP code, which is optional, so their town is not known.' : '');
  }
  /** What the followers' map covers, in a sentence. */
  function followerStanding(f) {
    if (!f || !f.day) return 'Instagram has not reported followers by city yet. It does so from 100 followers.';
    var cities = (f.cities || []).length, named = f.named, all = f.followers;
    var s = 'Instagram names only its top ' + plural(cities, 'city', 'cities') + ': ' + n(named) + (typeof all === 'number' ? ' of your ' + n(all) + ' followers' : ' followers') + '. The rest live in places Instagram does not name, so they are not on the map.';
    if (typeof f.us === 'number') s += ' ' + n(f.us) + ' followers are in the United States.';
    if (f.unplaced > 0) s += ' ' + n(f.unplaced) + ' are in a named city that could not be placed.';
    return s + ' As of ' + dayWords(f.day) + '.';
  }
  var STATE_HEAD = ['State', 'Members'], TOWN_HEAD = ['Town', 'Members'], CITY_HEAD = ['City', 'Followers'];
  function stateRows(m) { return ((m && m.states) || []).map(function (r) { return { name: stateName(r.state), cells: [n(r.n)] }; }); }
  /** Towns with at least `least` members, most first. */
  function townRows(m, least) { return ((m && m.towns) || []).filter(function (t) { return t.n >= (least || 1); }).map(function (t) { return { name: t.place + ', ' + t.state, cells: [n(t.n)] }; }); }
  function cityRows(f) { return ((f && f.cities) || []).map(function (c) { return { name: c.city + (c.state ? ', ' + c.state : ''), cells: [n(c.n)] }; }); }
  /** Members by state as {AB: count}, and the largest. */
  function byState(m) { var o = {}, top = 0; ((m && m.states) || []).forEach(function (r) { o[r.state] = r.n; if (r.n > top) top = r.n; }); return { counts: o, top: top }; }
  var SHADE_WORDS = ['None', 'Fewest', '', '', '', 'Most'];
  var MEMBER_LIMITS = ['A member is placed by the ZIP code they gave, never by where their phone is.', 'Counts only. Console, owner and store review accounts are left out.'];
  var FOLLOWER_LIMITS = ['A circle is a city Instagram named; a bigger circle means more followers there.', 'Read from Instagram once a day with the other audience figures.'];
  var api = { n: n, stateName: stateName, memberStanding: memberStanding, followerStanding: followerStanding, STATE_HEAD: STATE_HEAD, TOWN_HEAD: TOWN_HEAD, CITY_HEAD: CITY_HEAD, stateRows: stateRows, townRows: townRows, cityRows: cityRows, byState: byState, SHADE_WORDS: SHADE_WORDS, MEMBER_LIMITS: MEMBER_LIMITS, FOLLOWER_LIMITS: FOLLOWER_LIMITS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CigarMaps = api;
})(typeof self !== 'undefined' ? self : this);
