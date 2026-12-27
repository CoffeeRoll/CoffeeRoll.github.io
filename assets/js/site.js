/* CoffeeRoll's café: theme switch, phone menu, post search and the typewriter line. No libraries. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Theme: light or dark, following the device until the toggle is used ---- */
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  function deviceTheme() { return darkQuery.matches ? 'dark' : 'light'; }
  function currentTheme() { return root.dataset.theme || deviceTheme(); }
  function labelThemeButtons() {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    });
  }
  function setTheme(theme) {
    try {
      if (theme === deviceTheme()) { delete root.dataset.theme; localStorage.removeItem('theme'); }
      else { root.dataset.theme = theme; localStorage.setItem('theme', theme); }
    } catch (e) { root.dataset.theme = theme; }
    labelThemeButtons();
    // Disqus picks its colours when it loads, so reload the comments in the new colours.
    if (window.DISQUS && window.disqus_config) {
      try { window.DISQUS.reset({ reload: true, config: window.disqus_config }); } catch (e) {}
    }
  }
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () { setTheme(currentTheme() === 'dark' ? 'light' : 'dark'); });
  });
  if (darkQuery.addEventListener) darkQuery.addEventListener('change', labelThemeButtons);
  labelThemeButtons();

  /* ---- Phone menu ---- */
  var menuBtn = document.querySelector('[data-menu-toggle]');
  var nav = document.getElementById('site-nav');
  function setMenu(open) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !e.target.closest('.site-header')) setMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 760) setMenu(false); });
  }

  /* ---- Search ---- */
  var dialog = document.getElementById('search-dialog');
  var input = document.getElementById('search-input');
  var results = document.getElementById('search-results');
  var posts = null, loading = null;

  function loadPosts() {
    if (posts) return Promise.resolve(posts);
    if (!loading) {
      loading = fetch(dialog.dataset.index || '/search.json').then(function (r) { return r.json(); })
        .then(function (data) { posts = data; return posts; })
        .catch(function () { loading = null; return []; });
    }
    return loading;
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function highlight(text, terms) {
    var out = escapeHtml(text);
    if (!terms.length) return out;
    var re = new RegExp('(' + terms.map(function (t) { return escapeRegExp(escapeHtml(t)); }).join('|') + ')', 'gi');
    return out.replace(re, '<mark>$1</mark>');
  }
  function snippet(post, terms) {
    var text = post.text || '';
    var lower = text.toLowerCase(), at = -1;
    for (var i = 0; i < terms.length && at < 0; i++) at = lower.indexOf(terms[i]);
    if (at < 0) return post.summary || text.slice(0, 140);
    var start = Math.max(0, at - 60);
    return (start > 0 ? '… ' : '') + text.slice(start, start + 160).trim() + ' …';
  }
  function hitHtml(post, terms) {
    return '<a class="search-hit" href="' + escapeHtml(post.url) + '">' +
      '<strong>' + highlight(post.title, terms) + '</strong>' +
      '<small>' + escapeHtml(post.date) + (post.category ? ' · ' + escapeHtml(post.category) : '') + '</small>' +
      '<p>' + highlight(snippet(post, terms), terms) + '</p></a>';
  }
  function render() {
    var q = input.value.trim().toLowerCase();
    loadPosts().then(function (list) {
      if (q !== input.value.trim().toLowerCase()) return; // a newer search is on its way
      if (!list.length) { results.innerHTML = '<p class="search-note">Search isn\u2019t available right now.</p>'; return; }
      var terms = q.split(/\s+/).filter(Boolean);
      if (!terms.length) {
        results.innerHTML = '<p class="search-note">Latest posts</p>' +
          list.slice(0, 5).map(function (p) { return hitHtml(p, []); }).join('');
        return;
      }
      var scored = [];
      list.forEach(function (p) {
        var title = p.title.toLowerCase();
        var rest = (p.summary + ' ' + p.category + ' ' + p.text).toLowerCase();
        var score = 0;
        for (var i = 0; i < terms.length; i++) {
          var inTitle = title.indexOf(terms[i]) >= 0, inRest = rest.indexOf(terms[i]) >= 0;
          if (!inTitle && !inRest) return;
          score += inTitle ? 3 : 1;
        }
        scored.push({ p: p, score: score });
      });
      scored.sort(function (a, b) { return b.score - a.score; });
      results.innerHTML = scored.length
        ? scored.slice(0, 8).map(function (s) { return hitHtml(s.p, terms); }).join('')
        : '<p class="search-note">No posts match \u201c' + escapeHtml(input.value.trim()) + '\u201d.</p>';
    });
  }
  function openSearch() {
    if (!dialog || dialog.open) return;
    setMenu(false);
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
    input.focus();
    input.select();
    render();
  }
  if (dialog && input && results) {
    document.querySelectorAll('[data-search-open]').forEach(function (b) { b.addEventListener('click', openSearch); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var first = results.querySelector('.search-hit'); if (first) { e.preventDefault(); first.click(); } }
      if (e.key === 'ArrowDown') { var hit = results.querySelector('.search-hit'); if (hit) { e.preventDefault(); hit.focus(); } }
    });
    results.addEventListener('keydown', function (e) {
      var hits = Array.prototype.slice.call(results.querySelectorAll('.search-hit'));
      var i = hits.indexOf(document.activeElement);
      if (i < 0) return;
      if (e.key === 'ArrowDown' && hits[i + 1]) { e.preventDefault(); hits[i + 1].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (hits[i - 1] || input).focus(); }
    });
    // A click on the dimmed backdrop closes the search.
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    document.addEventListener('keydown', function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openSearch(); }
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* ---- Typewriter line on the home page: a random one each visit ---- */
  var tw = document.querySelector('[data-typewriter]');
  if (tw && tw.dataset.src) {
    fetch(tw.dataset.src).then(function (r) { return r.json(); }).then(function (data) {
      var lines = (data && data.typetexts) || [];
      if (!lines.length) return;
      var line = lines[Math.floor(Math.random() * lines.length)];
      if (reduceMotion) { tw.textContent = line; return; }
      tw.textContent = '';
      var i = 0;
      (function type() {
        tw.textContent = line.slice(0, ++i);
        if (i < line.length) setTimeout(type, 38 + Math.random() * 55);
      })();
    }).catch(function () {});
  }
})();
