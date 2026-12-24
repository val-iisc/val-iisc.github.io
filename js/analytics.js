/* Visitor statistics with Google Analytics 4 (country, city, device, traffic source).
   Nothing is loaded from Google and no cookies are set until the visitor clicks Accept.
   The choice is remembered in the browser; "Privacy" in the footer opens the bar again. */
(function () {
  'use strict';
  var ID = 'G-V2Y5YL7FJW';
  var HOST = 'val.cds.iisc.ac.in'; // previews on other addresses are not counted
  var KEY = 'val-analytics';       // "yes" or "no"
  var bar = document.getElementById('consent');
  var loaded = false;

  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* storage blocked: ask again next time */ } }

  function start() {
    window['ga-disable-' + ID] = false;
    if (loaded || location.hostname !== HOST) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    // "set" must come before "js", or Google shares the cookies with all of iisc.ac.in
    window.gtag('set', { cookie_domain: HOST, allow_google_signals: false, allow_ad_personalization_signals: false });
    window.gtag('js', new Date());
    window.gtag('config', ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }
  function stop() {
    window['ga-disable-' + ID] = true;
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (/^_ga(_|$)/.test(name)) document.cookie = name + '=; Max-Age=0; path=/; domain=' + HOST;
    });
  }
  function choose(yes) {
    save(yes ? 'yes' : 'no');
    bar.hidden = true;
    if (yes) { start(); return; }
    stop();
    if (loaded) location.reload(); // removes the running Google script from the page
  }

  document.getElementById('consent-yes').addEventListener('click', function () { choose(true); });
  document.getElementById('consent-no').addEventListener('click', function () { choose(false); });
  document.getElementById('privacy-open').addEventListener('click', function () {
    bar.hidden = false;
    document.getElementById('consent-no').focus();
  });

  if (saved() === 'yes') start();
  else {
    stop();
    if (saved() !== 'no') bar.hidden = false;
  }
})();
