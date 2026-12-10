/* Shared by every app page: turns on offline support and records study time
   for the streak and "last studied" on the home page. It never reads or
   changes an app's own saved progress. */
(function () {
  var script = document.currentScript;
  var root = new URL('../', script.src).href;
  var app = location.href.indexOf(root) === 0 ? location.href.slice(root.length).split('/')[0] : '';
  if (/\.html$/.test(app)) app = ''; // the home page itself

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register(root + 'sw.js', { scope: root }).catch(function () {});
  }

  if (!app) return;
  var KEY = 'dodo-hub:v1';
  var MIN_SECONDS_FOR_STUDY_DAY = 120;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(h) {
    try { localStorage.setItem(KEY, JSON.stringify(h)); } catch (e) {}
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  var h = load();
  h.apps = h.apps || {};
  h.apps[app] = h.apps[app] || { seconds: 0 };
  h.apps[app].last = Date.now();
  save(h);

  // Count only time with the page visible, saved every 15 seconds.
  var visibleSince = document.visibilityState === 'visible' ? Date.now() : 0;
  function flush() {
    if (!visibleSince) return;
    var now = Date.now();
    var secs = Math.round((now - visibleSince) / 1000);
    visibleSince = now;
    if (secs <= 0 || secs > 600) return; // ignore sleep/wake jumps
    var h = load();
    h.apps = h.apps || {};
    var a = h.apps[app] = h.apps[app] || { seconds: 0 };
    a.seconds = (a.seconds || 0) + secs;
    a.last = now;
    h.days = h.days || {};
    var d = today();
    h.days[d] = (h.days[d] || 0) + secs;
    var keys = Object.keys(h.days).sort();
    while (keys.length > 400) delete h.days[keys.shift()];
    h.minStudySeconds = MIN_SECONDS_FOR_STUDY_DAY;
    save(h);
  }
  setInterval(flush, 15000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') visibleSince = Date.now();
    else { flush(); visibleSince = 0; }
  });
  window.addEventListener('pagehide', flush);
})();
