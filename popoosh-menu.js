/* Popoosh menu: one headline bar and one "My apps" bookshelf, shared by every app.

   Each app loads it with one line, just before </body>:
     <script src="https://momoz2080.github.io/adactype/popoosh-menu.js" data-app="writing"></script>

   TO ADD AN APP: add one line to APPS below, then put the line above in that app
   with its own id. Every other app shows it straight away.

   If this file cannot load (no internet, or a copy opened inside Claude), the app
   simply looks and works as it did before. */
(function () {
  var me = document.currentScript;
  if (!me || window.__popooshMenu || window.top !== window) return; /* not inside another app's player */
  window.__popooshMenu = true;
  var here = me.getAttribute('data-app');

  var SHELVES = [['words', 'Read and write'], ['numbers', 'Numbers'], ['explore', 'Explore and play']];

  /* url is relative to this file's folder (adactype) */
  var APPS = [
    { id: 'reading',   shelf: 'words',   name: 'Reading',         line: 'Sounds, stories and new words',    color: '#0f7478', url: '../adacread/' },
    { id: 'writing',   shelf: 'words',   name: 'Writing',         line: 'Build, hear and type sentences',   color: '#a8481c', url: './' },
    { id: 'wordquest', shelf: 'words',   name: 'Word Quest',      line: 'A sight word adventure',           color: '#2952e3', url: '../re/' },
    { id: 'cvc',       shelf: 'words',   name: 'CVC Dictation',   line: 'Hear it, then spell it',           color: '#7d3bb0', url: 'cvc-dictation.html' },
    { id: 'math',      shelf: 'numbers', name: 'Math',            line: 'Count, add, share and measure',    color: '#b8322a', url: 'math.html' },
    { id: 'ten',       shelf: 'numbers', name: 'Make a Ten',      line: 'Subtract by jumping to 10',        color: '#1d66a8', url: '../go/' },
    { id: 'cross',     shelf: 'numbers', name: 'Number Cross',    line: 'A crossword made of numbers',      color: '#1f2f55', url: 'number-cross.html' },
    { id: 'explorers', shelf: 'explore', name: 'Explorers',       line: 'Polar animals, cats, dinosaurs and sharks', color: '#0b5a73', url: '../adacanimals/' },
    { id: 'run',       shelf: 'explore', name: 'Karl’s Power Run', line: 'Run, read and launch the rocket', color: '#c2401f', url: 'power-run.html' }
  ];

  /* Small layout fixes so the bar never covers anything. --pm is the bar's height. */
  var notebook = '#island{top:var(--pm)!important}#island .hud .logo{display:none!important}';
  var FIT = {
    reading: notebook, writing: notebook, math: notebook,
    wordquest: '.top,.hud{top:var(--pm)!important}#mapS .top h1{display:none}#mapS .top .pills{margin-left:0}body:has(#playS.on) popoosh-bar{display:none}body:has(#playS.on) .hud{top:0!important}',
    explorers: 'header{top:var(--pm)!important}',
    cross: 'body h1{display:none}',
    cvc: 'body h1{display:none}body{padding-top:calc(var(--pm) + 14px)!important}',
    run: '#title{padding-top:calc(var(--pm) + 20px)!important}body:not(:has(#title:not([hidden]))) popoosh-bar{display:none}'
  };
  var PINNED = { reading: 1, writing: 1, math: 1, run: 1, cvc: 1 };

  /* Earned apps: return null when open, or the words to show while locked.
     Power Run follows Word Quest's own rule: 5 new levels today. */
  var LOCK = {
    run: function () {
      var q = {}, d = new Date(), n = 0;
      try { q = JSON.parse(localStorage.getItem('popoosh-wordquest-v1')) || {}; } catch (e) {}
      if (q.run && q.run.date === d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()) n = q.run.n || 0;
      return q.unlock || n >= 5 ? null : { text: n + ' of 5 Word Quest levels', go: 'wordquest' };
    }
  };

  var sq = function (x, y, w, h, f, t, s) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="' + f + '"/>' +
      (t ? '<text x="' + (x + w / 2) + '" y="' + (y + h / 2) + '" dy=".36em" text-anchor="middle" font-family="Andika,Baloo 2,sans-serif" font-weight="700" font-size="' + (s || 24) + '" fill="#1f2545">' + t + '</text>' : '');
  };
  var dots = function () {
    var o = '<rect x="12" y="24" width="96" height="42" rx="5" fill="#fff"/>';
    for (var i = 0; i < 10; i++) o += '<circle cx="' + (23 + i % 5 * 18.5) + '" cy="' + (35 + (i / 5 | 0) * 20) + '" r="7" fill="' + (i < 7 ? '#ffc83d' : '#c9dcec') + '"/>';
    return o;
  };
  var ART = {
    reading: '<path d="M60 26C46 14 26 14 12 20v50c14-6 34-6 48 6 14-12 34-12 48-6V20c-14-6-34-6-48 6z" fill="#fff"/><path d="M60 26v50" stroke="#0f7478" stroke-width="3"/><path d="M22 33c10-3 20-2 29 3M22 45c10-3 20-2 29 3M69 36c9-5 19-6 29-3M69 48c9-5 19-6 29-3" stroke="#8cc5c6" stroke-width="4" stroke-linecap="round" fill="none"/>',
    writing: '<path d="M14 76c16-9 25 7 41-1s24 4 34 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><g transform="rotate(42 64 38)"><rect x="54" y="2" width="20" height="10" rx="4" fill="#ff9db0"/><rect x="54" y="11" width="20" height="40" fill="#ffc83d"/><path d="M54 51h20L64 70z" fill="#ffe9c7"/><path d="M60.500 63.500h7L64 70z" fill="#1f2545"/></g>',
    wordquest: '<ellipse cx="32" cy="46" rx="11" ry="22" fill="#b9761f"/><ellipse cx="88" cy="46" rx="11" ry="22" fill="#b9761f"/><circle cx="60" cy="46" r="31" fill="#f2b04a"/><ellipse cx="60" cy="59" rx="18" ry="14" fill="#fff1d6"/><circle cx="48" cy="41" r="5" fill="#2a1a10"/><circle cx="72" cy="41" r="5" fill="#2a1a10"/><ellipse cx="60" cy="53" rx="7" ry="5" fill="#2a1a10"/><path d="M52 62q8 8 16 0" stroke="#2a1a10" stroke-width="3" fill="none" stroke-linecap="round"/>',
    cvc: sq(9, 28, 32, 36, '#fff', 'c') + sq(44, 28, 32, 36, '#ffc83d', 'a') + sq(79, 28, 32, 36, '#fff', 't'),
    math: sq(26, 10, 32, 32, '#ffc83d', '1') + sq(62, 10, 32, 32, '#fff', '+') + sq(26, 46, 32, 32, '#fff', '2') + sq(62, 46, 32, 32, '#8fd3c4', '3'),
    ten: dots(),
    cross: ['2,0,0,#ffe3a3', '+,1,0,#ffe3a3', '3,2,0,#8fd3c4', '=,3,0,#ffe3a3', '5,4,0,#fff', '+,2,1,#ffe3a3', '1,2,2,#fff'].map(function (c) { c = c.split(','); return sq(5 + c[1] * 22, 12 + c[2] * 22, 21, 21, c[3], c[0], 16); }).join(''),
    explorers: '<circle cx="38" cy="24" r="11" fill="#e4eef2"/><circle cx="82" cy="24" r="11" fill="#e4eef2"/><circle cx="60" cy="46" r="33" fill="#fff"/><ellipse cx="60" cy="58" rx="16" ry="13" fill="#dbe8ee"/><circle cx="47" cy="42" r="4.500" fill="#14262e"/><circle cx="73" cy="42" r="4.500" fill="#14262e"/><ellipse cx="60" cy="52" rx="7" ry="5" fill="#14262e"/><path d="M60 57v5" stroke="#14262e" stroke-width="3"/>',
    run: '<path d="M60 6c16 12 19 32 14 52H46C41 38 44 18 60 6z" fill="#fff"/><path d="M47 40 34 60l12 2zM73 40l13 20-12 2z" fill="#ffc83d"/><circle cx="60" cy="32" r="8" fill="#1d66a8"/><path d="M50 62h20l-10 24z" fill="#ffc83d"/>'
  };
  var art = function (id) { return '<svg viewBox="0 0 120 90" aria-hidden="true">' + (ART[id] || '') + '</svg>'; };
  var base = me.src, link = function (a) { return new URL(a.url, base).href; };
  var app = APPS.filter(function (a) { return a.id === here; })[0];
  if (!app) return;

  var font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&display=swap';
  document.head.appendChild(font);

  var fit = document.createElement('style');
  fit.textContent = ':root{--pm:60px}popoosh-bar{display:block;position:' + (PINNED[here] ? 'fixed;left:0;right:0' : 'sticky') + ';top:0;z-index:50;height:var(--pm);margin:0}' + (FIT[here] || '');
  document.head.appendChild(fit);

  var css =
    ':host{font-family:"Baloo 2","Trebuchet MS",sans-serif;-webkit-user-select:none;user-select:none}*{box-sizing:border-box;margin:0}' +
    '.bar{height:100%;display:flex;align-items:center;gap:12px;padding:0 12px;background:var(--c);color:#fff}' +
    '.bar svg{width:56px;height:42px;flex:none}.t{flex:1;min-width:0;display:flex;align-items:baseline;gap:12px;white-space:nowrap;overflow:hidden}' +
    '.n{font-size:28px;font-weight:800;line-height:1.1}.l{font-size:17px;font-weight:600;overflow:hidden;text-overflow:ellipsis}' +
    'button{font:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.open,.shut{flex:none;min-height:46px;padding:0 18px;border-radius:14px;background:#ffc83d;color:#1f2545;font-size:20px;font-weight:800;display:flex;align-items:center;gap:9px}' +
    '.open:active,.shut:active{transform:translateY(2px)}.open i{display:grid;grid-template-columns:8px 8px;gap:3px}.open b{width:8px;height:8px;border-radius:2px;background:#1f2545}' +
    ':focus-visible{outline:4px solid #ffc83d;outline-offset:3px}.bar :focus-visible{outline-color:#fff}' +
    'dialog{border:0;padding:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;background:#5b3420;color:#fff;overflow:auto;overscroll-behavior:contain;touch-action:pan-y}' +
    '.in{max-width:1080px;margin:0 auto;padding:14px 18px 34px}.head{display:flex;align-items:center;justify-content:space-between;gap:12px}' +
    'h2{font-size:38px;font-weight:800;line-height:1.1}h3{font-size:21px;font-weight:600;margin:14px 0 8px;color:#ffe6c4}' +
    '.shelf{list-style:none;padding:0 12px;display:flex;flex-wrap:wrap;background:#432415;border-radius:10px 10px 0 0}' +
    /* each book stands on its own piece of shelf, so wrapped rows get a shelf too */
    'li{flex:0 0 25%;padding:16px 8px 0;position:relative;border-bottom:14px solid #c98a4b}' +
    '.shelf::after{content:"";flex:1 1 0;border-bottom:14px solid #c98a4b}' +
    '.bk{width:100%;height:100%;min-height:150px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:12px 10px 12px 20px;border-radius:5px 12px 0 5px;background:linear-gradient(90deg,#0003 10px,#fff3 10px 12px,transparent 12px) var(--c);color:#fff;text-decoration:none;transition:transform .15s}' +
    'a.bk:hover{transform:translateY(-6px)}.bk:active{transform:translateY(2px)}.bk svg{width:104px;height:78px}.bk strong{font-size:23px;font-weight:800;line-height:1.1}.bk span{font-size:15px;font-weight:600;line-height:1.2}' +
    '.bk.locked svg,.bk.locked strong{opacity:.55}.bk.locked span{background:#fff;color:#1f2545;border-radius:8px;padding:2px 10px}' +
    '.bk.me{box-shadow:0 0 0 4px #ffc83d}.bk em{font-style:normal;font-size:15px;font-weight:800;background:#ffc83d;color:#1f2545;border-radius:8px;padding:2px 10px}' +
    '@media(max-width:700px){.l{display:none}.n{font-size:24px}.bar{gap:8px;padding:0 8px}.bar svg{width:44px;height:34px}.open{padding:0 12px;font-size:18px}h2{font-size:30px}.in{padding:10px 10px 28px}.shelf{padding:0 6px}li{flex:0 0 50%;padding:12px 5px 0}.shelf::after{content:none}.shelf{border-bottom:0}.bk{min-height:138px;padding:8px 6px 10px 16px}.bk svg{width:80px;height:60px}.bk strong{font-size:20px}.bk span{font-size:14px}}' +
    '@media(max-width:440px){.bar svg{display:none}.n{font-size:23px}.open i{display:none}}' +
    '@media(min-width:701px) and (max-width:900px){li{flex-basis:33.33%}}' +
    '@media(prefers-reduced-motion:reduce){*{transition:none!important}}';

  var host = document.createElement('popoosh-bar');
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' + css + '</style>' +
    '<div class="bar" style="--c:' + app.color + '">' + art(app.id) +
      '<div class="t"><span class="n" role="heading" aria-level="1">' + app.name + '</span><span class="l">' + app.line + '</span></div>' +
      '<button class="open" aria-haspopup="dialog"><i aria-hidden="true"><b></b><b></b><b></b><b></b></i>My apps</button></div>' +
    '<dialog aria-label="My apps"><div class="in"><div class="head"><h2>My apps</h2><button class="shut">Close</button></div>' +
      SHELVES.map(function (s) {
        return '<h3>' + s[1] + '</h3><ul class="shelf">' + APPS.filter(function (a) { return a.shelf === s[0]; }).map(function (a) {
          var face = art(a.id) + '<strong>' + a.name + '</strong>';
          return '<li data-id="' + a.id + '">' + (a === app
            ? '<button class="bk me" style="--c:' + a.color + '" aria-current="page">' + face + '<em>You are here</em></button>'
            : '<a class="bk" style="--c:' + a.color + '" href="' + link(a) + '">' + face + '<span>' + a.line + '</span></a>') + '</li>';
        }).join('') + '</ul>';
      }).join('') + '</div></dialog>';

  /* keep taps and keys on the menu from also steering the game behind it */
  ['keydown', 'keyup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'click'].forEach(function (t) {
    host.addEventListener(t, function (e) { e.stopPropagation(); });
  });

  var dlg = root.querySelector('dialog'), checked = false;
  function locks() {
    APPS.forEach(function (a) {
      var el = LOCK[a.id] && root.querySelector('li[data-id="' + a.id + '"] a');
      if (!el) return;
      var k = LOCK[a.id]();
      el.classList.toggle('locked', !!k);
      el.href = link(k ? APPS.filter(function (x) { return x.id === k.go; })[0] : a);
      el.querySelector('span').textContent = k ? k.text : a.line;
    });
  }

  /* One cash-out rule: 30% goes to savings. Only Writing's Piggy Bank does that,
     so Cash Out in Reading and Math opens the Piggy Bank there. */
  var bank = new URL('./#bank', base).href;
  if (here === 'reading' || here === 'math') document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#cashOutBtn');
    if (!b || b.disabled) return;
    e.preventDefault(); e.stopImmediatePropagation();
    location.href = bank;
  }, true);
  if (here === 'writing') {
    var showBank = function () {
      if (location.hash !== '#bank') return;
      history.replaceState(null, '', location.pathname);
      var b = document.getElementById('btnBank') || document.getElementById('isCoins');
      if (b) b.click();
    };
    if (document.readyState === 'complete') setTimeout(showBank, 0); else addEventListener('load', showBank);
    addEventListener('hashchange', showBank);
  }
  root.querySelector('.open').onclick = function () {
    try { speechSynthesis.cancel(); } catch (e) {}
    locks();
    dlg.showModal();
    if (checked || !/^http/.test(location.protocol)) return;
    checked = true;
    /* a book whose page is not on GitHub yet is taken off the shelf */
    APPS.forEach(function (a) {
      if (a === app) return;
      fetch(link(a), { method: 'HEAD' }).then(function (r) {
        if (r.status === 404) root.querySelector('li[data-id="' + a.id + '"]').hidden = true;
      }).catch(function () {});
    });
  };
  root.querySelector('.shut').onclick = root.querySelector('.me').onclick = function () { dlg.close(); };
  addEventListener('pageshow', function (e) { if (e.persisted && dlg.open) dlg.close(); });

  var add = function () { document.body.insertBefore(host, document.body.firstChild); dispatchEvent(new Event('resize')); };
  if (document.body) add(); else addEventListener('DOMContentLoaded', add);
})();
