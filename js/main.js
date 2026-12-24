/* Vision and AI Lab - page behaviour. Plain JavaScript, no libraries.
   Content lives in data/*.js ; this file only draws it. */
(function () {
  'use strict';
  var V = window.VAL;
  var $ = function (id) { return document.getElementById(id); };
  var NEWS_SHOWN = 8;    // news items visible before "More news"
  var LATEST_SHOWN = 5;  // newest news items under the lab description
  var PHOTO_SECONDS = 2; // time each group photo stays before the next slides in
  var PRESS_SHOWN = 9;   // press items visible before "More press coverage"

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function icon(name) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  var CHEVRON = '<svg class="icon icon-chevron" aria-hidden="true"><use href="#i-chevron-down"/></svg>';
  var DOT = '<span class="dot" aria-hidden="true">·</span>';
  function newTab(url) { return 'href="' + esc(url) + '" target="_blank" rel="noopener noreferrer"'; }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  /* Marks one button in a group as selected */
  function select(group, button) {
    group.querySelectorAll('button').forEach(function (b) {
      var on = b === button;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  }
  /* Button that shows or hides the element named in aria-controls.
     The two labels come from data-more and data-less. */
  function setToggle(btn, open) {
    $(btn.getAttribute('aria-controls')).hidden = !open;
    btn.setAttribute('aria-expanded', open);
    btn.firstElementChild.textContent = open ? btn.dataset.less : btn.dataset.more;
  }
  document.querySelectorAll('[data-more]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setToggle(btn, btn.getAttribute('aria-expanded') !== 'true');
    });
  });
  function copy(text, btn) {
    if (!navigator.clipboard) return;
    var original = btn.innerHTML;
    navigator.clipboard.writeText(text).then(function () {
      btn.innerHTML = icon('check') + 'Copied';
      btn.disabled = true;
      setTimeout(function () { btn.innerHTML = original; btn.disabled = false; }, 2000);
    }, function () {});
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('menu-btn'), mobileNav = $('mobile-nav');
  function setMenu(open) {
    mobileNav.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    menuBtn.innerHTML = icon(open ? 'x' : 'menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(mobileNav.hidden); });
  mobileNav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

  /* ---------- Dialogs: close button and click on the backdrop (Esc is built in) ---------- */
  document.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { d.close(); return; }
      var r = d.getBoundingClientRect();
      if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
    });
  });
  function openLightbox(title, src, alt, isPhoto) {
    $('lb-title').innerHTML = title;
    $('lb-img').src = src;
    $('lb-img').alt = alt;
    $('lb-nav').hidden = !isPhoto;
    if (!$('lightbox').open) $('lightbox').showModal();
  }

  /* ---------- Group photos ---------- */
  var photo = V.startPhoto || 0, years = $('photo-years');
  years.innerHTML = V.groupPhotos.map(function (p, i) {
    return '<button type="button" data-i="' + i + '">' + esc(p.year) + '</button>';
  }).join('');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  function slide(img, direction) {
    // The old photo moves out on one side while the new one moves in from the other
    var frame = $('photo-open'), left = frame.querySelector('.leaving');
    if (left) left.remove();
    if (calm.matches || !img.animate) return;
    var old = img.cloneNode();
    old.removeAttribute('id');
    old.alt = '';
    old.className = 'leaving';
    frame.appendChild(old);
    var timing = { duration: 600, easing: 'ease-in-out' };
    img.animate([{ transform: 'translateX(' + direction * 100 + '%)' }, { transform: 'none' }], timing);
    old.animate([{ transform: 'none' }, { transform: 'translateX(' + direction * -100 + '%)' }], timing).onfinish = function () { old.remove(); };
  }
  function showPhoto(i) {
    var n = V.groupPhotos.length, next = (i + n) % n;
    if (next !== photo) slide($('photo-img'), i > photo ? 1 : -1);
    photo = next;
    var p = V.groupPhotos[photo];
    $('photo-img').src = p.image;
    $('photo-img').alt = p.alt;
    $('photo-caption').textContent = p.caption + ' (' + p.date + ')';
    select(years, years.children[photo]);
    if ($('lightbox').open) enlargePhoto();
  }
  function enlargePhoto() {
    var p = V.groupPhotos[photo];
    $('lb-count').textContent = (photo + 1) + ' / ' + V.groupPhotos.length;
    openLightbox(esc(p.caption) + DOT + '<span class="count">' + esc(p.date) + '</span>', p.image, p.alt, true);
  }
  function step(d) { return function () { showPhoto(photo + d); }; }
  years.addEventListener('click', function (e) { if (e.target.dataset.i) showPhoto(+e.target.dataset.i); });
  $('photo-prev').addEventListener('click', step(-1));
  $('photo-next').addEventListener('click', step(1));
  $('lb-prev').addEventListener('click', step(-1));
  $('lb-next').addEventListener('click', step(1));
  $('photo-open').addEventListener('click', enlargePhoto);
  $('photo-full').addEventListener('click', enlargePhoto);
  $('lightbox').addEventListener('keydown', function (e) {
    if ($('lb-nav').hidden) return;
    if (e.key === 'ArrowLeft') showPhoto(photo - 1);
    if (e.key === 'ArrowRight') showPhoto(photo + 1);
  });
  showPhoto(photo);

  /* Automatic slideshow. It waits while the mouse or keyboard focus is on the photo,
     while a photo is enlarged, and while the photos are not on screen. */
  var viewer = $('view-photos'), photoTimer, onScreen = true;
  function restartSlideshow() {
    clearInterval(photoTimer);
    if (calm.matches) return;
    photoTimer = setInterval(function () {
      if (document.hidden || !onScreen || viewer.hidden || $('lightbox').open || viewer.matches(':hover') || viewer.querySelector(':focus-visible')) return;
      showPhoto(photo + 1);
    }, PHOTO_SECONDS * 1000);
  }
  viewer.addEventListener('click', restartSlideshow);
  viewer.addEventListener('mouseleave', restartSlideshow);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { onScreen = e[e.length - 1].isIntersecting; }).observe(viewer);
  window.addEventListener('load', function () {
    // Load every photo first, so that no slide comes in blank
    Promise.all(V.groupPhotos.map(function (p) {
      return new Promise(function (done) { var im = new Image(); im.onload = im.onerror = done; im.src = p.image; });
    })).then(restartSlideshow);
  });

  $('showcase-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var photos = b.dataset.view === 'photos';
    select(this, b);
    $('view-photos').hidden = !photos;
    $('photo-full').hidden = !photos;
    $('view-cloud').hidden = photos;
  });

  /* ---------- Topic and venue cloud ---------- */
  var cloud = $('cloud'), cloudHint = $('cloud-caption').innerHTML;
  cloud.innerHTML = V.cloud.map(function (t, i) {
    return '<button type="button" data-i="' + i + '" class="s' + t.size + (t.kind === 'venue' ? ' venue' : '') + '">' + esc(t.text) + '</button>';
  }).join('');
  function cloudHover(btn) {
    cloud.classList.toggle('hovering', !!btn);
    cloud.querySelectorAll('.active').forEach(function (b) { b.classList.remove('active'); });
    if (btn) btn.classList.add('active');
    var t = btn && V.cloud[btn.dataset.i];
    $('cloud-caption').innerHTML = t ? '<b>' + esc(t.text) + '</b> — ' + esc(t.label) + ' · Click to filter publications' : cloudHint;
  }
  ['mouseover', 'focusin'].forEach(function (ev) { cloud.addEventListener(ev, function (e) { cloudHover(e.target.closest('button')); }); });
  ['mouseleave', 'focusout'].forEach(function (ev) { cloud.addEventListener(ev, function () { cloudHover(null); }); });
  cloud.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) goToPublications(V.cloud[b.dataset.i]);
  });

  /* ---------- Recognition ---------- */
  var maxScore = Math.max.apply(null, V.scorecard.map(function (s) { return s.count; }));
  $('scorecard').innerHTML = V.scorecard.map(function (s) {
    return '<div class="score"><span>' + esc(s.venue) + '</span><span class="score-bar"><i style="width:' + (s.count / maxScore * 100) + '%"></i></span><span class="score-num">' + s.count + '</span></div>';
  }).join('');
  var exhibitTab = $('exhibit-tabs').firstElementChild;
  $('exhibit-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    exhibitTab = b;
    select(this, b);
    $('exhibit-img').src = b.dataset.img;
    $('exhibit-img').alt = b.dataset.alt;
    $('exhibit-caption').textContent = b.dataset.caption;
    var open = $('exhibit-open');
    open.classList.toggle('padded', 'padded' in b.dataset);
    open.href = b.dataset.url || b.dataset.img;
    open.target = b.dataset.url ? '_blank' : '';
    open.rel = b.dataset.url ? 'noopener noreferrer' : '';
    open.title = b.dataset.url ? 'Open ' + new URL(b.dataset.url).hostname + ' in a new tab' : 'Enlarge image';
  });
  function enlargeExhibit() { openLightbox(esc(exhibitTab.dataset.title), exhibitTab.dataset.img, exhibitTab.dataset.alt, false); }
  $('exhibit-open').addEventListener('click', function (e) {
    if (exhibitTab.dataset.url) return; // follow the link
    e.preventDefault();
    enlargeExhibit();
  });
  $('exhibit-full').addEventListener('click', enlargeExhibit);

  /* ---------- Publications ---------- */
  var recent = V.publications, older = V.morePublications, all = recent.concat(older);
  var filter = { year: '', venue: '', topic: '', q: '' }, moreOpen = false;
  var firstYear = Math.min.apply(null, recent.map(function (p) { return p.year; }));
  function unique(list) { return list.filter(function (x, i) { return x && list.indexOf(x) === i; }); }

  $('pub-years').innerHTML = '<button type="button" data-year="">All</button>' +
    unique(recent.map(function (p) { return p.year; })).sort(function (a, b) { return b - a; }).map(function (y) {
      return '<button type="button" data-year="' + y + '">' + y + '</button>';
    }).join('') + '<button type="button" data-year="earlier">Earlier</button>';

  var venueOrder = ['CVPR', 'NeurIPS', 'ECCV', 'ICCV', 'ICML', 'ICLR', 'AAAI', '3DV', 'WACV', 'BMVC', 'ACMMM'];
  var venueLast = ['Workshop', 'Journal', 'Other'];
  var venues = unique(all.map(function (p) { return p.venueShort; }));
  var middle = venues.filter(function (v) { return venueOrder.concat(venueLast).indexOf(v) < 0; }).sort();
  $('pub-venue').innerHTML += venueOrder.concat(middle, venueLast).filter(function (v) { return venues.indexOf(v) >= 0; }).map(function (v) {
    return '<option value="' + esc(v) + '">' + esc({ Workshop: 'Workshops', Journal: 'Journals', Other: 'Other venues', ACMMM: 'ACM MM' }[v] || v) + '</option>';
  }).join('');
  $('pub-topic').innerHTML += unique(recent.map(function (p) { return p.topic; })).sort().map(function (t) {
    return '<option value="' + esc(t) + '">' + esc(t) + '</option>';
  }).join('');

  function matches(p) {
    if (filter.year === 'earlier' ? p.year >= firstYear : filter.year && p.year !== +filter.year) return false;
    if (filter.venue && p.venueShort !== filter.venue) return false;
    if (filter.topic && p.topic !== filter.topic) return false;
    return !filter.q.trim() || [p.title, p.authors, p.venue, p.honor].join(' ').toLowerCase().indexOf(filter.q.trim().toLowerCase()) >= 0;
  }
  var LINK_ICONS = { 'Project Page': 'globe', PDF: 'file', Paper: 'file', Code: 'code', 'MATLAB Code': 'code' };
  function pubHtml(p) {
    var links = Object.keys(p.links || {}).map(function (name) {
      return '<a ' + newTab(p.links[name]) + '>' + icon(LINK_ICONS[name] || 'external') + esc(name) + '</a>';
    }).join('');
    return '<article class="pub"><p class="pub-meta"><b>' + esc(p.venue) + '</b>' +
      (p.topic ? DOT + esc(p.topic) : '') + (p.honor ? DOT + '<span class="honor">' + esc(p.honor) + '</span>' : '') + '</p>' +
      '<h4>' + esc(p.title) + '</h4><p class="pub-authors">' + esc(p.authors) + '</p>' +
      (p.note ? '<p class="pub-note">' + esc(p.note) + '</p>' : '') +
      '<div class="pub-links">' + links + '<button type="button" data-cite="' + all.indexOf(p) + '">' + icon('quote') + 'Cite</button></div></article>';
  }
  function byYear(list, word) {
    return unique(list.map(function (p) { return p.year; })).sort(function (a, b) { return b - a; }).map(function (y) {
      var items = list.filter(function (p) { return p.year === y; });
      return '<div class="year-group"><div class="year-label"><div><h3>' + y + '</h3><p>' + plural(items.length, word) + '</p></div></div>' +
        '<div class="year-list">' + items.map(pubHtml).join('') + '</div></div>';
    }).join('');
  }
  function block(title, list, word) {
    return list.length ? '<div class="pub-block">' + (title ? '<h3 class="pub-block-title">' + title + '</h3>' : '') + byYear(list, word) + '</div>' : '';
  }
  function renderPubs() {
    var active = filter.year || filter.venue || filter.topic || filter.q.trim();
    var a = recent.filter(matches), b = older.filter(matches);
    var showOlder = active || moreOpen;
    var conf = b.filter(function (p) { return p.type !== 'journal'; }), jour = b.filter(function (p) { return p.type === 'journal'; });

    $('pub-list').innerHTML = block('', a, 'paper') +
      (showOlder ? block('More conference &amp; workshop papers', conf, 'paper') + block('Journal articles', jour, 'article') : '');
    $('pub-empty').hidden = a.length + b.length > 0;
    $('pub-count').textContent = 'Showing ' + (a.length + (showOlder ? b.length : 0)) + ' of ' + all.length + ' works';

    // A filter already searches the full list, so the "More" button is only needed without one
    $('pub-more').hidden = !!active;
    $('pub-more-btn').setAttribute('aria-expanded', moreOpen);
    $('pub-more-btn').firstElementChild.textContent = moreOpen ? 'Show recent publications only' : 'More publications (' + older.length + ' earlier papers and journal articles)';

    $('pub-filter').hidden = !active;
    $('pub-filter-text').textContent = ['Filtered', filter.topic, filter.venue, filter.year === 'earlier' ? 'before ' + firstYear : filter.year, filter.q.trim() && '“' + filter.q.trim() + '”'].filter(Boolean).join(' · ');
    $('pub-venue').value = filter.venue;
    $('pub-topic').value = filter.topic;
    $('pub-clear').hidden = !filter.q;
    if ($('pub-search').value !== filter.q) $('pub-search').value = filter.q;
    select($('pub-years'), $('pub-years').querySelector('[data-year="' + filter.year + '"]'));
  }
  function setFilter(f) {
    filter = { year: f.year || '', venue: f.venue || '', topic: f.topic || '', q: f.query || '' };
    renderPubs();
  }
  function goToPublications(f) {
    setFilter(f);
    $('publications').scrollIntoView();
  }
  $('pub-years').addEventListener('click', function (e) { if ('year' in e.target.dataset) { filter.year = e.target.dataset.year; renderPubs(); } });
  $('pub-venue').addEventListener('change', function () { filter.venue = this.value; renderPubs(); });
  $('pub-topic').addEventListener('change', function () { filter.topic = this.value; renderPubs(); });
  $('pub-search').addEventListener('input', function () { filter.q = this.value; renderPubs(); });
  $('pub-clear').addEventListener('click', function () { filter.q = ''; renderPubs(); $('pub-search').focus(); });
  document.querySelectorAll('[data-reset]').forEach(function (b) { b.addEventListener('click', function () { setFilter({}); }); });
  $('pub-more-btn').addEventListener('click', function () {
    moreOpen = !moreOpen;
    renderPubs();
    if (!moreOpen) $('publications').scrollIntoView();
  });
  document.querySelectorAll('[data-topic]').forEach(function (b) {
    b.addEventListener('click', function () { goToPublications({ topic: b.dataset.topic }); });
  });

  /* BibTeX */
  function bibtex(p) {
    var authors = p.authors.split(',').map(function (a) { return a.trim(); }).filter(Boolean);
    var last = authors[0].split(' ').pop().toLowerCase().replace(/[^a-z]/g, '') || 'val';
    var word = p.title.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ')[0] || 'paper';
    var journal = p.type === 'journal';
    return '@' + (journal ? 'article' : 'inproceedings') + '{' + last + p.year + word + ',\n' +
      '  title     = {' + p.title + '},\n  author    = {' + authors.join(' and ') + '},\n  ' +
      (journal ? 'journal  ' : 'booktitle') + ' = {' + p.venue + '},\n  year      = {' + p.year + '}\n}';
  }
  $('pub-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cite]');
    if (!b) return;
    var p = all[b.dataset.cite];
    $('cite-title').textContent = p.title;
    $('cite-text').textContent = bibtex(p);
    $('cite').showModal();
  });
  $('cite-copy').addEventListener('click', function () { copy($('cite-text').textContent, this); });
  renderPubs();

  /* ---------- People ---------- */
  // Name, linked when the person has a url, with an icon for LinkedIn or a website
  function personName(p) {
    if (!p.url) return esc(p.name);
    return '<a ' + newTab(p.url) + '>' + esc(p.name) + icon(/linkedin\.com/.test(p.url) ? 'linkedin' : 'globe') + '</a>';
  }
  function personLinks(p) {
    var names = Object.keys(p.links || {});
    return names.length ? '<p class="p-links">' + names.map(function (n) {
      return '<a ' + newTab(p.links[n]) + ' aria-label="' + esc(p.name + ' on ' + n) + '">' + esc(n) + icon('external') + '</a>';
    }).join('') + '</p>' : '';
  }
  function card(p) {
    return '<article class="card"><div class="avatar">' +
      (p.photo ? '<img src="' + esc(p.photo) + '" alt="' + esc(p.name) + '" loading="lazy">' : '<span aria-hidden="true">' + esc(p.initials) + '</span>') +
      '</div><div><h4>' + personName(p) + '</h4><p>' + esc(p.role) + (p.period ? DOT + esc(p.period) : '') + '</p>' +
      (p.affiliation ? '<p class="affiliation">' + esc(p.affiliation) + '</p>' : '') +
      (p.fellowship ? '<p class="fellowship">' + esc(p.fellowship) + '</p>' : '') +
      (p.note ? '<p class="note">' + esc(p.note) + '</p>' : '') + personLinks(p) + '</div></article>';
  }
  function listItem(p) {
    return '<li><p class="p-name">' + personName(p) + '</p><p class="p-info">' + esc(p.role) + ' · ' + esc(p.period) + '</p>' + personLinks(p) + '</li>';
  }
  function mini(p) {
    return '<div><p class="p-name">' + personName(p) + '</p>' +
      '<p class="p-info">' + esc(p.info) + '</p>' + (p.now ? '<p class="p-now">' + esc(p.now) + '</p>' : '') +
      (p.note ? '<p class="p-note">' + esc(p.note) + '</p>' : '') +
      (p.award ? '<p class="p-award">' + esc(p.award) + '</p>' : '') + personLinks(p) + '</div>';
  }
  function fill(id, list, fn) { $(id).innerHTML = list.map(fn).join(''); }
  fill('phd', V.phd, card);
  fill('phd-alumni', V.phdAlumni, card);
  fill('masters', V.masters, listItem);
  fill('assistants', V.assistants, listItem);
  fill('interns', V.interns, listItem);
  fill('masters-alumni', V.mastersAlumni, mini);
  fill('masters-alumni-more', V.mastersAlumniMore, mini);
  fill('mtech-alumni', V.mtechAlumni, mini);
  fill('past-members', V.pastMembers, mini);
  fill('past-interns', V.pastInterns, mini);
  $('phd-count').textContent = plural(V.phd.length, 'researcher');
  $('phd-alumni-count').textContent = plural(V.phdAlumni.length, 'graduate');

  $('people-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    select(this, b);
    ['team', 'masters', 'alumni'].forEach(function (t) { $('tab-' + t).hidden = t !== b.dataset.tab; });
  });

  /* ---------- News and press ---------- */
  var newsCat = 'all', newsOpen = false, pressOpen = false;
  function newsItem(n) {
    // n.text is not escaped, so that entries can contain links
    return '<li class="news-item"><time>' + esc(n.date) + '</time><div>' + (n.highlight ? '<b>' + esc(n.highlight) + ' ·</b>' : '') + n.text +
      (n.link ? '<a class="news-link" ' + newTab(n.link) + '>' + esc(n.linkLabel || 'Read more') + icon('external') + '</a>' : '') + '</div></li>';
  }
  $('latest-news').innerHTML = V.news.slice(0, LATEST_SHOWN).map(newsItem).join('');
  function renderNews() {
    var list = V.news.filter(function (n) { return newsCat === 'all' || n.category === newsCat; });
    $('news-list').innerHTML = (newsOpen ? list : list.slice(0, NEWS_SHOWN)).map(newsItem).join('');
    var btn = $('news-more');
    btn.hidden = list.length <= NEWS_SHOWN;
    btn.setAttribute('aria-expanded', newsOpen);
    btn.firstElementChild.textContent = newsOpen ? 'Show fewer updates' : 'More news (' + (list.length - NEWS_SHOWN) + ' earlier updates)';
  }
  $('news-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    newsCat = b.dataset.cat; newsOpen = false;
    select(this, b);
    renderNews();
  });
  $('news-more').addEventListener('click', function () {
    newsOpen = !newsOpen;
    renderNews();
    if (!newsOpen) $('news').scrollIntoView();
  });
  function renderPress() {
    $('press-list').innerHTML = (pressOpen ? V.press : V.press.slice(0, PRESS_SHOWN)).map(function (p) {
      return '<li><a ' + newTab(p.url) + '><p><b>' + esc(p.outlet) + '</b>' + DOT + '<time>' + esc(p.date) + '</time></p><h3><span>' + esc(p.title) + '</span>' + icon('external') + '</h3></a></li>';
    }).join('');
    var btn = $('press-more');
    btn.hidden = V.press.length <= PRESS_SHOWN;
    btn.setAttribute('aria-expanded', pressOpen);
    btn.firstElementChild.textContent = pressOpen ? 'Show fewer articles' : 'More press coverage (' + (V.press.length - PRESS_SHOWN) + ')';
  }
  $('press-more').addEventListener('click', function () { pressOpen = !pressOpen; renderPress(); });
  renderNews();
  renderPress();

  /* ---------- Contact and sponsors ---------- */
  $('copy-email').addEventListener('click', function () { copy($('email').textContent.trim(), this); });
  fill('sponsor-grid', V.sponsors, function (s) {
    return '<div class="sponsor" title="' + esc(s.name) + '"><img src="' + esc(s.logo) + '" alt="' + esc(s.name) + '" loading="lazy"></div>';
  });
  $('sponsor-count').textContent = V.sponsors.length + ' funding agencies & industry partners';

  /* Links such as index.html#people arrive before the lists are drawn, so scroll again */
  if (location.hash.length > 1) {
    var target = $(location.hash.slice(1));
    if (target) window.addEventListener('load', function () { target.scrollIntoView({ behavior: 'instant' }); });
  }
})();
