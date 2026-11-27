// Documentation tabs
document.querySelectorAll('.tab').forEach(function (tab) {
  tab.addEventListener('click', function () {
    document.querySelectorAll('.tab').forEach(function (t) {
      t.setAttribute('aria-selected', 'false');
    });
    document.querySelectorAll('.panel').forEach(function (p) {
      p.classList.remove('on');
    });
    tab.setAttribute('aria-selected', 'true');
    document.getElementById(tab.dataset.t).classList.add('on');
  });
});

// Contact form: sends the message to Gmail through Formspree (no backend needed).
// 1) Create a free form at https://formspree.io  2) Paste your form link below.
var FORMSPREE_URL = 'https://formspree.io/f/xyewnknd';

var form = document.getElementById('f');
var statusBox = document.getElementById('status');
var sendBtn = document.getElementById('send');
form.addEventListener('submit', function (ev) {
  ev.preventDefault();
  sendBtn.disabled = true;
  sendBtn.textContent = 'Sending...';
  statusBox.className = 'status';
  statusBox.textContent = '';
  fetch(FORMSPREE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({
      name: form.elements['name'].value,
      email: form.elements['email'].value,
      message: form.elements['message'].value,
      _subject: 'Portfolio message from ' + form.elements['name'].value,
      _gotcha: form.elements['_gotcha'].value
    })
  })
    .then(function (r) {
      if (!r.ok) { throw new Error('Not sent'); }
      statusBox.className = 'status ok';
      statusBox.textContent = 'Message sent! Thank you, I will reply soon.';
      form.reset();
    })
    .catch(function () {
      statusBox.className = 'status err';
      statusBox.textContent = 'Sorry, the message was not sent. Please email me directly at joycastor86@gmail.com.';
    })
    .finally(function () {
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send message';
    });
});

// Email card: opens Gmail compose in a new tab on computers.
// On phones and tablets it uses a normal mailto link so the Gmail app opens.
var emailCard = document.getElementById('emailCard');
if (emailCard && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) {
  emailCard.href = 'mailto:joycastor86@gmail.com?subject=Hello%20Joy';
  emailCard.removeAttribute('target');
}

// Modals: certificate preview and demo video
var lb = document.getElementById('lightbox');
var lbImg = lb.querySelector('img');
var lbBox = lb.querySelector('.lb-box');
var vm = document.getElementById('videoModal');
var vid = vm.querySelector('video');
var vmsg = vm.querySelector('.video-msg');

function closeAll() {
  lb.hidden = true;
  vm.hidden = true;
  vid.pause();
  vid.removeAttribute('src');
  vid.load();
  vmsg.hidden = true;
  document.body.style.overflow = '';
}

document.querySelectorAll('.cert-img').forEach(function (b) {
  b.addEventListener('click', function () {
    lbImg.src = b.dataset.full;
    lbImg.alt = b.getAttribute('aria-label') || 'Certificate';
    lbBox.classList.remove('wide');
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  });
});

// Project screenshots: click to view a bigger preview
document.querySelectorAll('.gallery figure').forEach(function (f) {
  var img = f.querySelector('img');
  f.tabIndex = 0;
  f.setAttribute('role', 'button');
  f.setAttribute('aria-label', 'View ' + img.alt + ' larger');
  function openShot() {
    lbImg.src = img.getAttribute('src');
    lbImg.alt = img.alt;
    lbBox.classList.add('wide');
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  f.addEventListener('click', openShot);
  f.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openShot(); }
  });
});

document.querySelectorAll('[data-video]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    e.preventDefault();
    vmsg.hidden = true;
    vid.src = a.dataset.video;
    vm.hidden = false;
    document.body.style.overflow = 'hidden';
    var p = vid.play();
    if (p && p.catch) { p.catch(function () {}); }
  });
});

vid.addEventListener('error', function () {
  if (vid.getAttribute('src')) { vmsg.hidden = false; }
});

[lb, vm].forEach(function (m) {
  m.addEventListener('click', function (e) {
    if (e.target === m || e.target.classList.contains('close')) { closeAll(); }
  });
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeAll(); } });

// Certificates: filter by type
(function () {
  var btns = document.querySelectorAll('.filter');
  var groups = document.querySelectorAll('.cert-group');
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      var f = b.dataset.filter;
      groups.forEach(function (g) { g.hidden = !(f === 'all' || g.dataset.type === f); });
    });
  });
})();

// Skills: filter by level
(function () {
  var btns = document.querySelectorAll('.legend .lvl');
  var skills = document.querySelectorAll('.matrix .skill');
  var cards = document.querySelectorAll('.matrix .card');
  var empty = document.getElementById('skillEmpty');
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      var lvl = b.dataset.level;
      skills.forEach(function (s) {
        s.hidden = !(lvl === 'all' || s.querySelector('.tier.' + lvl));
      });
      var shown = 0;
      cards.forEach(function (c) {
        var any = c.querySelector('.skill:not([hidden])');
        c.hidden = !any;
        if (any) { shown++; }
      });
      empty.hidden = shown > 0;
    });
  });
})();

// Profile portrait: a circular spotlight follows the cursor and reveals the other portrait underneath.
// The "Switch portrait" button changes which portrait is on top.
(function () {
  var photo = document.getElementById('photoSpot');
  var btn = document.getElementById('switchPortrait');
  var label = document.getElementById('switchLabel');
  if (!photo) { return; }
  function move(ev) {
    var r = photo.getBoundingClientRect();
    photo.style.setProperty('--x', (ev.clientX - r.left - 6) + 'px');
    photo.style.setProperty('--y', (ev.clientY - r.top - 6) + 'px');
  }
  photo.addEventListener('pointerenter', function (ev) { move(ev); photo.classList.add('on'); });
  photo.addEventListener('pointermove', move);
  photo.addEventListener('pointerdown', function (ev) { move(ev); photo.classList.add('on'); });
  photo.addEventListener('pointerleave', function () { photo.classList.remove('on'); });
  photo.addEventListener('pointercancel', function () { photo.classList.remove('on'); });
  photo.addEventListener('focus', function () {
    photo.style.setProperty('--x', '50%');
    photo.style.setProperty('--y', '50%');
    photo.classList.add('on');
  });
  photo.addEventListener('blur', function () { photo.classList.remove('on'); });

  if (btn) {
    btn.addEventListener('click', function () {
      var on = photo.classList.toggle('swapped');
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      label.textContent = on ? 'Show photo' : 'Show avatar';
      photo.classList.remove('pop');
      void photo.offsetWidth;
      photo.classList.add('pop');
    });
  }
})();

// Background animation: pink objects fall from the top, float gently, and sometimes zip across the page
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var SHAPES = {
    heart: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-7-4.4-9.3-9C1.2 8.6 3 5 6.4 5c2 0 3.6 1.2 5.6 3.3C14 6.2 15.6 5 17.6 5 21 5 22.8 8.6 21.3 12c-2.3 4.6-9.3 9-9.3 9z"/></svg>',
    strawberry: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 22C6.5 19.5 4 14 5 9.5 5.8 6.5 8.5 6 12 6s6.2.5 7 3.5c1 4.5-1.5 10-7 12.5z"/><path fill="#8fd0a4" d="M12 7.5 8 3.5l2.6 1.2L12 2l1.4 2.7L16 3.5z"/><g fill="#fff" opacity=".85"><circle cx="9" cy="11" r=".9"/><circle cx="14.5" cy="11.5" r=".9"/><circle cx="12" cy="14.5" r=".9"/><circle cx="9.5" cy="17" r=".9"/><circle cx="14.5" cy="17" r=".9"/></g></svg>',
    ribbon: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 12 3.5 6.5v11zM12 12l8.5-5.5v11z"/><path fill="currentColor" opacity=".8" d="M10.5 13.5 8 21l3-2 1-4.5zM13.5 13.5 16 21l-3-2-1-4.5z"/><rect x="9.8" y="9.8" width="4.4" height="4.4" rx="1.4" fill="#fff" opacity=".6"/></svg>',
    flower: '<svg viewBox="0 0 24 24"><g fill="currentColor"><circle cx="12" cy="5.5" r="4"/><circle cx="18.2" cy="10" r="4"/><circle cx="15.8" cy="17.3" r="4"/><circle cx="8.2" cy="17.3" r="4"/><circle cx="5.8" cy="10" r="4"/></g><circle cx="12" cy="12" r="3" fill="#fff3b0"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/></svg>',
    bubble: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor" opacity=".55"/><circle cx="8.5" cy="8.5" r="2.4" fill="#fff" opacity=".7"/></svg>'
  };
  var KINDS = ['heart', 'heart', 'strawberry', 'ribbon', 'flower', 'sparkle', 'bubble'];
  var ZIPKINDS = ['heart', 'sparkle', 'strawberry', 'ribbon'];
  var COLORS = ['#f5359b', '#f58fc3', '#ffb3d6', '#ff7eb6', '#e0488f', '#f9a8d4'];

  var layer = document.createElement('div');
  layer.className = 'bg-float';
  layer.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(layer, document.body.firstChild);
  var front = document.createElement('div');
  front.className = 'zip-layer';
  front.setAttribute('aria-hidden', 'true');
  document.body.appendChild(front);

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  var small = window.innerWidth < 700;
  // ===== CHANGE THESE NUMBERS to get more or fewer objects =====
  var MAX_FALL = small ? 10 : 24;      // falling objects on screen at once
  var MAX_RISE = small ? 6 : 12;       // floating objects on screen at once
  var FALL_EVERY = [500, 1100];        // a new falling object every 0.5 to 1.1 seconds
  var RISE_EVERY = [1200, 2200];       // a new floating object every 1.2 to 2.2 seconds
  var START_FALL = small ? 6 : 12;     // how many are already there when the page opens
  var START_RISE = small ? 3 : 6;
  // =============================================================

  // The background layer covers the whole page (down to the end of the footer), so objects can travel the full length of the site.
  var foot = document.querySelector('footer.site');
  function pageTop(el) { return el.getBoundingClientRect().top + window.pageYOffset; }
  function footTop() { return foot ? pageTop(foot) : document.documentElement.scrollHeight; }
  function sizeLayer() { layer.style.height = (foot ? pageTop(foot) + foot.offsetHeight : document.documentElement.scrollHeight) + 'px'; }
  sizeLayer();
  window.addEventListener('load', sizeLayer);
  window.addEventListener('resize', sizeLayer);

  function make(cls, size) {
    var el = document.createElement('span');
    el.className = 'fl ' + cls;
    el.innerHTML = SHAPES[pick(KINDS)];
    el.style.width = el.style.height = size + 'px';
    el.style.color = pick(COLORS);
    return el;
  }

  // Moves an object straight down or up the page with a gentle sway, fading in at the start and out at the end.
  function drift(el, y0, y1, speed, sway, spin) {
    var dist = Math.abs(y1 - y0);
    var a = 0.07, b = Math.min(0.45, 170 / dist);
    var ts = [0, a, 1 - b, 1], i;
    for (i = 1; i < 12; i++) { ts.push(i / 12); }
    ts.sort(function (p, q) { return p - q; });
    var frames = ts.filter(function (t, k) { return k === 0 || t - ts[k - 1] > 0.002; }).map(function (t) {
      var sc = t < a ? 0.4 + 0.6 * (t / a) : (t > 1 - b ? 1 - 0.35 * ((t - (1 - b)) / b) : 1);
      var op = t < a ? 0.72 * (t / a) : (t > 1 - b ? 0.72 * (1 - (t - (1 - b)) / b) : 0.72);
      return {
        offset: t,
        opacity: op,
        transform: 'translate3d(' + (sway * Math.sin(t * 5)).toFixed(1) + 'px,' + (y0 + (y1 - y0) * t).toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ') rotate(' + (spin * t).toFixed(1) + 'deg)'
      };
    });
    var anim = el.animate(frames, { duration: dist / speed * 1000, easing: 'linear', fill: 'forwards' });
    anim.onfinish = function () { el.remove(); };
  }

  // 1) Falling: starts above what you are viewing and drifts down until it lands at the end of the page (the footer)
  function fall(seed) {
    if (reduce || layer.querySelectorAll('.fl-fall').length >= MAX_FALL) { return; }
    sizeLayer();
    var size = rand(20, 40);
    var y0 = window.pageYOffset + (seed ? rand(-40, window.innerHeight * 0.7) : -rand(50, window.innerHeight * 0.4));
    y0 = Math.max(-40, y0);
    var y1 = footTop() - size - 6;
    if (y1 - y0 < 120) { return; }
    var el = make('fl-fall', size);
    el.style.left = rand(2, 96) + '%';
    layer.appendChild(el);
    drift(el, y0, y1, rand(65, 105), rand(18, 46) * (Math.random() < 0.5 ? -1 : 1), rand(-200, 200));
  }

  // 2) Floating: rises slowly from the lower part of the screen up to the top of the page, fading away above
  function rise(seed) {
    if (reduce || layer.querySelectorAll('.fl-rise').length >= MAX_RISE) { return; }
    sizeLayer();
    var size = rand(22, 38);
    var vh = window.innerHeight;
    var y0 = Math.min(window.pageYOffset + rand(seed ? vh * 0.15 : vh * 0.8, vh * 1.05), footTop() - size - 6);
    var y1 = -30;
    if (y0 - y1 < 160) { return; }
    var el = make('fl-rise', size);
    el.style.left = rand(3, 94) + '%';
    layer.appendChild(el);
    drift(el, y0, y1, rand(38, 62), rand(14, 34) * (Math.random() < 0.5 ? -1 : 1), rand(-50, 50));
  }

  // Removes objects that are far outside the screen so only nearby ones keep animating
  function cull() {
    var vh = window.innerHeight;
    layer.querySelectorAll('.fl').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -vh * 1.2 || r.top > vh * 2.2) { el.remove(); }
    });
  }

  // 3) Fast crossers: they pass BEHIND the page content (see .zip-layer in the CSS), never over text, boxes or pictures
  function zip() {
    if (reduce || front.childElementCount > 0) { return; }
    var w = window.innerWidth, h = window.innerHeight;
    var ltr = Math.random() < 0.5;
    var sx = ltr ? -160 : w + 160, ex = ltr ? w + 160 : -160;
    var sy = rand(h * 0.1, h * 0.9), ey = sy + rand(-h * 0.35, h * 0.35);
    var ang = Math.atan2(ey - sy, ex - sx) * 180 / Math.PI;
    var el = document.createElement('span');
    var size = rand(22, 34);
    el.className = 'zip';
    el.innerHTML = '<i class="streak"></i><span class="zi">' + SHAPES[pick(ZIPKINDS)] + '</span>';
    el.style.color = pick(COLORS);
    el.style.setProperty('--sx', sx + 'px');
    el.style.setProperty('--sy', sy + 'px');
    el.style.setProperty('--ex', ex + 'px');
    el.style.setProperty('--ey', ey + 'px');
    el.style.setProperty('--a', ang + 'deg');
    el.style.setProperty('--s', size + 'px');
    el.style.animationDuration = rand(1.0, 1.7) + 's';
    el.addEventListener('animationend', function () { el.remove(); });
    front.appendChild(el);
  }

  // Click pop: a random object (heart, strawberry, ribbon, flower, sparkle or bubble) pops out big,
  // and small pieces fly out around it, either spreading outward or shooting up like a fountain.
  function animatePiece(el, frames, opts) {
    var a = el.animate(frames, opts);
    a.onfinish = function () { el.remove(); };
  }
  function burst(x, y, count) {
    var kinds = Object.keys(SHAPES);
    var main = pick(kinds);
    var mixed = Math.random() < 0.35;
    var style = pick(['radial', 'fountain']);
    var color0 = pick(COLORS);
    function piece(kind, size, color) {
      var p = document.createElement('span');
      p.className = 'burst2';
      p.innerHTML = SHAPES[kind];
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.width = p.style.height = size + 'px';
      p.style.marginLeft = p.style.marginTop = (-size / 2) + 'px';
      p.style.color = color;
      layer.appendChild(p);
      return p;
    }
    // 1) the big random object pops out of the click point
    var big = piece(main, rand(38, 56), color0);
    var lift = rand(45, 85), tilt = rand(-25, 25);
    animatePiece(big, [
      { transform: 'translate(0,0) scale(.2) rotate(0deg)', opacity: 0 },
      { transform: 'translate(0,' + (-lift * 0.35) + 'px) scale(1.3) rotate(' + tilt + 'deg)', opacity: 1, offset: 0.3 },
      { transform: 'translate(0,' + (-lift * 0.6) + 'px) scale(1) rotate(' + (-tilt * 0.6) + 'deg)', opacity: 1, offset: 0.65 },
      { transform: 'translate(0,' + (-lift) + 'px) scale(.8) rotate(0deg)', opacity: 0 }
    ], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
    // 2) small pieces fly out
    var n = count + 4;
    for (var k = 0; k < n; k++) {
      var kind = mixed ? pick(kinds) : main;
      var color = mixed ? pick(COLORS) : (Math.random() < 0.6 ? color0 : pick(COLORS));
      var p = piece(kind, rand(12, 24), color);
      var spin = rand(-180, 180), frames, dur = rand(750, 1200), ease;
      if (style === 'radial') {
        var ang = (k / n) * Math.PI * 2 + rand(-0.25, 0.25), dist = rand(55, 115);
        frames = [
          { transform: 'translate(0,0) scale(.3) rotate(0deg)', opacity: 1 },
          { transform: 'translate(' + Math.cos(ang) * dist + 'px,' + Math.sin(ang) * dist + 'px) scale(1) rotate(' + spin + 'deg)', opacity: 0 }
        ];
        ease = 'cubic-bezier(.15,.7,.3,1)';
      } else {
        var vx = rand(-75, 75), vy = -rand(95, 160), g = rand(160, 230);
        frames = [];
        for (var s = 0; s <= 8; s++) {
          var t = s / 8;
          frames.push({
            transform: 'translate(' + (vx * t).toFixed(1) + 'px,' + (vy * t + g * t * t).toFixed(1) + 'px) scale(' + (0.4 + 0.6 * Math.min(1, t * 4)).toFixed(2) + ') rotate(' + (spin * t).toFixed(0) + 'deg)',
            opacity: t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1,
            offset: t
          });
        }
        ease = 'linear';
      }
      animatePiece(p, frames, { duration: dur, easing: ease, fill: 'forwards' });
    }
  }
  var BLOCK = 'a,button,input,textarea,label,select,video,.card,.case,.cert,.panel,.timeline li,.info-card,form,figure,nav,.lightbox,.chips,.tags,.foot-inner,.foot-bottom,.photo';
  if (!reduce) {
    document.addEventListener('click', function (e) {
      if (e.target.closest(BLOCK)) { return; }
      var x = e.clientX, y = e.clientY, hit = null;
      var items = layer.querySelectorAll('.fl');
      for (var j = 0; j < items.length; j++) {
        var r = items[j].getBoundingClientRect();
        if (x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 8 && y <= r.bottom + 8) { hit = items[j]; break; }
      }
      if (hit) {
        var b = hit.getBoundingClientRect();
        burst(b.left + b.width / 2 + window.pageXOffset, b.top + b.height / 2 + window.pageYOffset, 9);
        hit.remove();
      } else {
        burst(x + window.pageXOffset, y + window.pageYOffset, 6);
      }
    });
  }

  // Random timing, paused while the tab is hidden
  function every(fn, min, max) {
    (function tick() {
      setTimeout(function () { if (!document.hidden) { fn(); } tick(); }, rand(min, max));
    })();
  }
  var i;
  for (i = 0; i < START_FALL; i++) { fall(true); }
  for (i = 0; i < START_RISE; i++) { rise(true); }
  every(fall, FALL_EVERY[0], FALL_EVERY[1]);
  every(rise, RISE_EVERY[0], RISE_EVERY[1]);
  every(cull, 2500, 3500);
  every(zip, 7000, 14000);
  setTimeout(zip, 2500);
})();

// Menu: highlight the section you are viewing
(function () {
  var links = document.querySelectorAll('nav ul a[href^="#"]');
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var secs = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if (!('IntersectionObserver' in window) || !secs.length) { return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) { return; }
      links.forEach(function (a) { a.classList.remove('active'); a.removeAttribute('aria-current'); });
      var cur = map[e.target.id];
      cur.classList.add('active');
      cur.setAttribute('aria-current', 'location');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(function (s) { io.observe(s); });
})();

// About timeline: the pink line follows your scroll (down and up)
(function () {
  var tl = document.querySelector('.timeline');
  if (!tl) { return; }
  var items = tl.querySelectorAll('li');
  var ticking = false;
  function update() {
    ticking = false;
    var rect = tl.getBoundingClientRect();
    var trigger = window.innerHeight * 0.6;
    var h = Math.max(0, Math.min(rect.height, trigger - rect.top));
    tl.style.setProperty('--h', h + 'px');
    items.forEach(function (li) {
      var dotY = li.offsetTop + 28;
      li.classList.toggle('reached', h >= dotY);
    });
  }
  function request() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  window.addEventListener('load', request);
  update();
})();

// Embedded PDF downloads: the PDFs are also stored inside this file,
// so the Download buttons work even if the docs folder is missing.
var PDFS = {"resume.pdf": "JVBERi0xLjcKJYCAgIAKCjEgMCBvYmoKPDwvVHlwZS9QYWdlcy9Db3VudCAxL0tpZHNbOTMgMCBSXT4+CmVuZG9iagoyIDAgb2JqCjw8L1R5cGUvT3V0bGluZXM+PgplbmRvYmoKMyAwIG9iago8PC9UeXBlL1N0cnVjdFRyZWVSb290L1JvbGVNYXA8PC9EYXRldGltZS9TcGFuL1Rlcm1zL1BhcnQvVGl0bGUvUC9TdHJvbmcvU3Bhbi9FbS9TcGFuPj4vS1s4NCAwIFJdL1BhcmVudFRyZWU8PC9OdW1zWzAgNCAwIFJdPj4vUGFyZW50VHJlZU5leHRLZXkgMT4+CmVuZG9iago0IDAgb2JqCls5IDAgUiAyNCAwIFIgMjUgMCBSIDI3IDAgUiAyNiAwIFIgMzAgMCBSIDI5IDAgUiAzNCAwIFIgMzMgMCBSIDM4IDAgUiAzNyAwIFIgNDIgMCBSIDQxIDAgUiAyOCAwIFIgNDcgMCBSIDQ2IDAgUiA1MCAwIFIgNDkgMCBSIDU0IDAgUiA1MyAwIFIgNTggMCBSIDU3IDAgUiA0OCAwIFIgODAgMCBSIDgyIDAgUiA3OCAwIFIgNzcgMCBSIDc5IDAgUiA3NiAwIFIgNzQgMCBSIDc1IDAgUiA4MSAwIFIgNjIgMCBSIDYzIDAgUiA2NCAwIFIgNjUgMCBSIDY2IDAgUiA2NyAwIFIgNjggMCBSIDY5IDAgUiAxMiAwIFIgMTEgMCBSIDE0IDAgUiAxNSAwIFIgMTYgMCBSIDE3IDAgUiAxOCAwIFIgMTkgMCBSIDIwIDAgUiAyMSAwIFIgMjIgMCBSIDIzIDAgUiA3MCAwIFIgNzEgMCBSIDcyIDAgUiA3MyAwIFIgMTAgMCBSIDEzIDAgUiA3IDAgUiA1IDAgUiA4IDAgUiA2IDAgUl0KZW5kb2JqCjUgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvUC9QIDgzIDAgUi9LWzU5XS9QZyA5MyAwIFI+PgplbmRvYmoKNiAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNjFdL1BnIDkzIDAgUj4+CmVuZG9iago3IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0ZpZ3VyZS9QIDgzIDAgUi9BbHQoICkvQVs8PC9PL0xheW91dC9QbGFjZW1lbnQvQmxvY2svQkJveFsyNS43MjQxMjcgNzQ0LjE4OTMzIDU2OS41NTE0NSA3NDcuMTg5MzNdPj5dL0tbNThdL1BnIDkzIDAgUj4+CmVuZG9iago4IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1s2MF0vUGcgOTMgMCBSPj4KZW5kb2JqCjkgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvRmlndXJlL1AgODMgMCBSL0FsdCggKS9BWzw8L08vTGF5b3V0L1BsYWNlbWVudC9CbG9jay9CQm94WzI5LjA3NTAxOCA2ODQuMDc0MzQgNTY5LjkwMjM0IDcwNy4wMTQzNF0+Pl0vS1swXS9QZyA5MyAwIFI+PgplbmRvYmoKMTAgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvUC9QIDgzIDAgUi9LWzU2XS9QZyA5MyAwIFI+PgplbmRvYmoKMTEgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvUC9QIDgzIDAgUi9LWzQxXS9QZyA5MyAwIFI+PgplbmRvYmoKMTIgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvRmlndXJlL1AgODMgMCBSL0FsdCggKS9BWzw8L08vTGF5b3V0L1BsYWNlbWVudC9CbG9jay9CQm94WzI5LjA3NTAxOCA2MDMuMTg0MyA1NjkuOTAyMzQgNjI2LjEyNDNdPj5dL0tbNDBdL1BnIDkzIDAgUj4+CmVuZG9iagoxMyAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNTddL1BnIDkzIDAgUj4+CmVuZG9iagoxNCAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNDJdL1BnIDkzIDAgUj4+CmVuZG9iagoxNSAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNDNdL1BnIDkzIDAgUj4+CmVuZG9iagoxNiAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNDRdL1BnIDkzIDAgUj4+CmVuZG9iagoxNyAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNDVdL1BnIDkzIDAgUj4+CmVuZG9iagoxOCAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNDZdL1BnIDkzIDAgUj4+CmVuZG9iagoxOSAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNDddL1BnIDkzIDAgUj4+CmVuZG9iagoyMCAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNDhdL1BnIDkzIDAgUj4+CmVuZG9iagoyMSAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNDldL1BnIDkzIDAgUj4+CmVuZG9iagoyMiAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNTBdL1BnIDkzIDAgUj4+CmVuZG9iagoyMyAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNTFdL1BnIDkzIDAgUj4+CmVuZG9iagoyNCAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9GaWd1cmUvUCA4MyAwIFIvQWx0KCApL0FbPDwvTy9MYXlvdXQvUGxhY2VtZW50L0Jsb2NrL0JCb3hbMjkuMDc1MDE4IDQ5Ni44NjQzIDU2OS45MDIzNCA1MTkuODA0M10+Pl0vS1sxXS9QZyA5MyAwIFI+PgplbmRvYmoKMjUgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvUC9QIDgzIDAgUi9LWzJdL1BnIDkzIDAgUj4+CmVuZG9iagoyNiAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNF0vUGcgOTMgMCBSPj4KZW5kb2JqCjI3IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1szXS9QZyA5MyAwIFI+PgplbmRvYmoKMjggMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvUC9QIDgzIDAgUi9LWzEzXS9QZyA5MyAwIFI+PgplbmRvYmoKMjkgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvTGJsL1AgMzIgMCBSL0tbNl0vUGcgOTMgMCBSPj4KZW5kb2JqCjMwIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCAzMSAwIFIvS1s1XS9QZyA5MyAwIFI+PgplbmRvYmoKMzEgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvTEJvZHkvUCAzMiAwIFIvS1szMCAwIFJdPj4KZW5kb2JqCjMyIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0xJL1AgNDUgMCBSL0tbMjkgMCBSIDMxIDAgUl0+PgplbmRvYmoKMzMgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvTGJsL1AgMzYgMCBSL0tbOF0vUGcgOTMgMCBSPj4KZW5kb2JqCjM0IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCAzNSAwIFIvS1s3XS9QZyA5MyAwIFI+PgplbmRvYmoKMzUgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvTEJvZHkvUCAzNiAwIFIvS1szNCAwIFJdPj4KZW5kb2JqCjM2IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0xJL1AgNDUgMCBSL0tbMzMgMCBSIDM1IDAgUl0+PgplbmRvYmoKMzcgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvTGJsL1AgNDAgMCBSL0tbMTBdL1BnIDkzIDAgUj4+CmVuZG9iagozOCAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgMzkgMCBSL0tbOV0vUGcgOTMgMCBSPj4KZW5kb2JqCjM5IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0xCb2R5L1AgNDAgMCBSL0tbMzggMCBSXT4+CmVuZG9iago0MCAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9MSS9QIDQ1IDAgUi9LWzM3IDAgUiAzOSAwIFJdPj4KZW5kb2JqCjQxIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0xibC9QIDQ0IDAgUi9LWzEyXS9QZyA5MyAwIFI+PgplbmRvYmoKNDIgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvUC9QIDQzIDAgUi9LWzExXS9QZyA5MyAwIFI+PgplbmRvYmoKNDMgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvTEJvZHkvUCA0NCAwIFIvS1s0MiAwIFJdPj4KZW5kb2JqCjQ0IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0xJL1AgNDUgMCBSL0tbNDEgMCBSIDQzIDAgUl0+PgplbmRvYmoKNDUgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvTC9QIDgzIDAgUi9BWzw8L08vTGlzdC9MaXN0TnVtYmVyaW5nL0Rpc2M+Pl0vS1szMiAwIFIgMzYgMCBSIDQwIDAgUiA0NCAwIFJdPj4KZW5kb2JqCjQ2IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1sxNV0vUGcgOTMgMCBSPj4KZW5kb2JqCjQ3IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1sxNF0vUGcgOTMgMCBSPj4KZW5kb2JqCjQ4IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1syMl0vUGcgOTMgMCBSPj4KZW5kb2JqCjQ5IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0xibC9QIDUyIDAgUi9LWzE3XS9QZyA5MyAwIFI+PgplbmRvYmoKNTAgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvUC9QIDUxIDAgUi9LWzE2XS9QZyA5MyAwIFI+PgplbmRvYmoKNTEgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvTEJvZHkvUCA1MiAwIFIvS1s1MCAwIFJdPj4KZW5kb2JqCjUyIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0xJL1AgNjEgMCBSL0tbNDkgMCBSIDUxIDAgUl0+PgplbmRvYmoKNTMgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvTGJsL1AgNTYgMCBSL0tbMTldL1BnIDkzIDAgUj4+CmVuZG9iago1NCAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgNTUgMCBSL0tbMThdL1BnIDkzIDAgUj4+CmVuZG9iago1NSAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9MQm9keS9QIDU2IDAgUi9LWzU0IDAgUl0+PgplbmRvYmoKNTYgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvTEkvUCA2MSAwIFIvS1s1MyAwIFIgNTUgMCBSXT4+CmVuZG9iago1NyAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9MYmwvUCA2MCAwIFIvS1syMV0vUGcgOTMgMCBSPj4KZW5kb2JqCjU4IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA1OSAwIFIvS1syMF0vUGcgOTMgMCBSPj4KZW5kb2JqCjU5IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0xCb2R5L1AgNjAgMCBSL0tbNTggMCBSXT4+CmVuZG9iago2MCAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9MSS9QIDYxIDAgUi9LWzU3IDAgUiA1OSAwIFJdPj4KZW5kb2JqCjYxIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0wvUCA4MyAwIFIvQVs8PC9PL0xpc3QvTGlzdE51bWJlcmluZy9EaXNjPj5dL0tbNTIgMCBSIDU2IDAgUiA2MCAwIFJdPj4KZW5kb2JqCjYyIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0ZpZ3VyZS9QIDgzIDAgUi9BbHQoICkvQVs8PC9PL0xheW91dC9QbGFjZW1lbnQvQmxvY2svQkJveFsyNy4yMjQxMjcgMjk5LjkzMDM2IDU2OC4wNTE0NSAzMjAuNzIwNF0+Pl0vS1szMl0vUGcgOTMgMCBSPj4KZW5kb2JqCjYzIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1szM10vUGcgOTMgMCBSPj4KZW5kb2JqCjY0IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1szNF0vUGcgOTMgMCBSPj4KZW5kb2JqCjY1IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1szNV0vUGcgOTMgMCBSPj4KZW5kb2JqCjY2IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1szNl0vUGcgOTMgMCBSPj4KZW5kb2JqCjY3IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1szN10vUGcgOTMgMCBSPj4KZW5kb2JqCjY4IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1szOF0vUGcgOTMgMCBSPj4KZW5kb2JqCjY5IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1szOV0vUGcgOTMgMCBSPj4KZW5kb2JqCjcwIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL0ZpZ3VyZS9QIDgzIDAgUi9BbHQoICkvQVs8PC9PL0xheW91dC9QbGFjZW1lbnQvQmxvY2svQkJveFsyNy4yMjQxMjcgMTQ0LjgxMjM4IDU2OC4wNTE0NSAxNjUuNjAyMzZdPj5dL0tbNTJdL1BnIDkzIDAgUj4+CmVuZG9iago3MSAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNTNdL1BnIDkzIDAgUj4+CmVuZG9iago3MiAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNTRdL1BnIDkzIDAgUj4+CmVuZG9iago3MyAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9QL1AgODMgMCBSL0tbNTVdL1BnIDkzIDAgUj4+CmVuZG9iago3NCAwIG9iago8PC9UeXBlL1N0cnVjdEVsZW0vUy9GaWd1cmUvUCA4MyAwIFIvQWx0KCApL0FbPDwvTy9MYXlvdXQvUGxhY2VtZW50L0Jsb2NrL0JCb3hbMjUuMjM2NzE3IDkyLjI2ODQzIDU2Ni4wNjQgMTE1LjIwODQzNV0+Pl0vS1syOV0vUGcgOTMgMCBSPj4KZW5kb2JqCjc1IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1szMF0vUGcgOTMgMCBSPj4KZW5kb2JqCjc2IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1syOF0vUGcgOTMgMCBSPj4KZW5kb2JqCjc3IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1syNl0vUGcgOTMgMCBSPj4KZW5kb2JqCjc4IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1syNV0vUGcgOTMgMCBSPj4KZW5kb2JqCjc5IDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1syN10vUGcgOTMgMCBSPj4KZW5kb2JqCjgwIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1syM10vUGcgOTMgMCBSPj4KZW5kb2JqCjgxIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1szMV0vUGcgOTMgMCBSPj4KZW5kb2JqCjgyIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1AvUCA4MyAwIFIvS1syNF0vUGcgOTMgMCBSPj4KZW5kb2JqCjgzIDAgb2JqCjw8L1R5cGUvU3RydWN0RWxlbS9TL1BhcnQvUCA4NCAwIFIvS1s1IDAgUiA2IDAgUiA3IDAgUiA4IDAgUiA5IDAgUiAxMCAwIFIgMTEgMCBSIDEyIDAgUiAxMyAwIFIgMTQgMCBSIDE1IDAgUiAxNiAwIFIgMTcgMCBSIDE4IDAgUiAxOSAwIFIgMjAgMCBSIDIxIDAgUiAyMiAwIFIgMjMgMCBSIDI0IDAgUiAyNSAwIFIgMjYgMCBSIDI3IDAgUiAyOCAwIFIgNDUgMCBSIDQ2IDAgUiA0NyAwIFIgNDggMCBSIDYxIDAgUiA2MiAwIFIgNjMgMCBSIDY0IDAgUiA2NSAwIFIgNjYgMCBSIDY3IDAgUiA2OCAwIFIgNjkgMCBSIDcwIDAgUiA3MSAwIFIgNzIgMCBSIDczIDAgUiA3NCAwIFIgNzUgMCBSIDc2IDAgUiA3NyAwIFIgNzggMCBSIDc5IDAgUiA4MCAwIFIgODEgMCBSIDgyIDAgUl0+PgplbmRvYmoKODQgMCBvYmoKPDwvVHlwZS9TdHJ1Y3RFbGVtL1MvRG9jdW1lbnQvUCAzIDAgUi9LWzgzIDAgUl0+PgplbmRvYmoKODUgMCBvYmoKWy9JQ0NCYXNlZCAxMDEgMCBSXQplbmRvYmoKODYgMCBvYmoKPDwvUHJvY1NldFsvUERGL1RleHQvSW1hZ2VDL0ltYWdlQl0vQ29sb3JTcGFjZTw8L2MwIDg1IDAgUj4+L0ZvbnQ8PC9mMCA4NyAwIFIvZjEgOTAgMCBSPj4+PgplbmRvYmoKODcgMCBvYmoKPDwvVHlwZS9Gb250L1N1YnR5cGUvVHlwZTAvQmFzZUZvbnQvSVZHUFlXK0RNU2Fucy1Cb2xkL0VuY29kaW5nL0lkZW50aXR5LUgvRGVzY2VuZGFudEZvbnRzWzg4IDAgUl0vVG9Vbmljb2RlIDk1IDAgUj4+CmVuZG9iago4OCAwIG9iago8PC9UeXBlL0ZvbnQvU3VidHlwZS9DSURGb250VHlwZTIvQmFzZUZvbnQvSVZHUFlXK0RNU2Fucy1Cb2xkL0NJRFN5c3RlbUluZm88PC9SZWdpc3RyeShBZG9iZSkvT3JkZXJpbmcoSWRlbnRpdHkpL1N1cHBsZW1lbnQgMD4+L0ZvbnREZXNjcmlwdG9yIDg5IDAgUi9EVyAwL0NJRFRvR0lETWFwL0lkZW50aXR5L1dbMCAwIDUzNyAxIDEgMTAxMCAyIDIgNzkxIDMgMyA2MjMgNCA0IDY0MCA1IDUgMjM4IDYgNiA1NzggNyA3IDY1OSA4IDggNjA3IDkgOSAyNjQgMTAgMTAgNzIxIDExIDExIDczNyAxMiAxMiA1NzEgMTMgMTMgNzEwIDE0IDE0IDY0MSAxNSAxNSA1MjcgMTYgMTYgNjM0IDE3IDE3IDU5NyAxOCAxOCA0MjEgMTkgMTkgNjA4IDIwIDIwIDY1MiAyMSAyMSA1OTggMjIgMjIgNjA4IDIzIDIzIDcwMSAyNCAyNCA1MjUgMjUgMjUgMjY3IDI2IDI2IDU3NyAyNyAyNyAzOTYgMjggMjggNTUzIDI5IDI5IDU5MSAzMCAzMCA2MDYgMzEgMzEgNzA2IDMyIDMyIDkzNyAzMyAzMyA2MDAgMzQgMzQgMjU5IDM1IDM1IDY0OCAzNiAzNiA2MzEgMzcgMzcgNjA4IDM4IDM4IDM1OSAzOSAzOSA1NjkgNDAgNDAgNTk3IDQxIDQxIDcxMSA0MiA0MiA2ODEgNDMgNDMgNTMyIDQ0IDQ0IDc3MiA0NSA0NSA3NzMgNDYgNDcgNjUyIDQ4IDQ4IDU2OCA0OSA0OSA0MjEgNTAgNTAgMjY4IDUxIDUxIDg2OCA1MiA1MiA1NTEgNTMgNTMgNjk5IDU0IDU0IDg4MyA1NSA1NSAyNDAgNTYgNTYgNjI1IDU3IDU3IDU1MV0+PgplbmRvYmoKODkgMCBvYmoKPDwvVHlwZS9Gb250RGVzY3JpcHRvci9Gb250TmFtZS9JVkdQWVcrRE1TYW5zLUJvbGQvRmxhZ3MgMTMxMDc2L0ZvbnRCQm94Wy0yOSAtMjMyIDk4NSA3NzddL0l0YWxpY0FuZ2xlIDAvQXNjZW50IDk5Mi9EZXNjZW50IC0zMTAvQ2FwSGVpZ2h0IDcwMC9TdGVtViAxNjguNi9DSURTZXQgOTQgMCBSL0ZvbnRGaWxlMiA5NiAwIFI+PgplbmRvYmoKOTAgMCBvYmoKPDwvVHlwZS9Gb250L1N1YnR5cGUvVHlwZTAvQmFzZUZvbnQvVEhDV0RaK0RNU2Fucy1SZWd1bGFyL0VuY29kaW5nL0lkZW50aXR5LUgvRGVzY2VuZGFudEZvbnRzWzkxIDAgUl0vVG9Vbmljb2RlIDk4IDAgUj4+CmVuZG9iago5MSAwIG9iago8PC9UeXBlL0ZvbnQvU3VidHlwZS9DSURGb250VHlwZTIvQmFzZUZvbnQvVEhDV0RaK0RNU2Fucy1SZWd1bGFyL0NJRFN5c3RlbUluZm88PC9SZWdpc3RyeShBZG9iZSkvT3JkZXJpbmcoSWRlbnRpdHkpL1N1cHBsZW1lbnQgMD4+L0ZvbnREZXNjcmlwdG9yIDkyIDAgUi9EVyAwL0NJRFRvR0lETWFwL0lkZW50aXR5L1dbMCAwIDU0OSAxIDEgODQ3IDIgMiA1NDEgMyAzIDIzOSA0IDQgNTcyIDUgNSAzODcgNiA2IDU2OSA3IDcgNjI4IDggOCAyNjUgOSA5IDU5MiAxMCAxMCAzNjMgMTEgMTEgNTUyIDEyIDEyIDQ1MiAxMyAxMyA1NzAgMTQgMTQgNTAwIDE1IDE1IDU3MiAxNiAxNiA4OTUgMTcgMTcgMzMzIDE4IDE4IDYyOCAxOSAxOSA1MjEgMjAgMjAgNjI4IDIxIDIxIDIyMiAyMiAyMiA1NTYgMjMgMjMgMTk1IDI0IDI0IDU2MCAyNSAyNSA3NTQgMjYgMjYgMTc4IDI3IDI3IDU3OSAyOCAyOCA1MDQgMjkgMjkgNTcyIDMwIDMwIDUzNCAzMSAzMSA3MjAgMzIgMzIgNjU2IDMzIDMzIDY5NiAzNCAzNCAyNDIgMzUgMzUgNTkzIDM2IDM2IDQ5OCAzNyAzNyA1NzggMzggMzggNjc5IDM5IDM5IDUyNSA0MCA0MCA3MzIgNDEgNDEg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aVZ3KS9BdXRob3IoSm95IENhc3RvcikvQ3JlYXRvcihDYW52YSkvUHJvZHVjZXIoQ2FudmEgKE5QREYpKS9Nb2REYXRlKEQ6MjAyNjExMTUwMTU0NTlaKS9DcmVhdGlvbkRhdGUoRDoyMDI2MTExNTAxNTQ1OVopPj4KZW5kb2JqCjEwMyAwIG9iago8PC9MZW5ndGggMTMyMS9UeXBlL01ldGFkYXRhL1N1YnR5cGUvWE1MPj4Kc3RyZWFtCjw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+PHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0ieG1wLXdyaXRlciI+PHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj48cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iICB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iICB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgIHhtbG5zOnhtcFRQZz0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL3QvcGcvIiAgeG1sbnM6cGRmPSJodHRwOi8vbnMuYWRvYmUuY29tL3BkZi8xLjMvIiAgeG1sbnM6cGRmdWFpZD0iaHR0cDovL3d3dy5haWltLm9yZy9wZGZ1YS9ucy9pZC8iID48ZGM6dGl0bGU+PHJkZjpBbHQ+PHJkZjpsaSB4bWw6bGFuZz0ieC1kZWZhdWx0Ij5DQVNUT1JfSk9ZX0FUU1Jlc3VtZTwvcmRmOmxpPjwvcmRmOkFsdD48L2RjOnRpdGxlPjxwZGY6S2V5d29yZHM+REFIWlRjOWwza2MsQkFGNWN2X0tpVnc8L3BkZjpLZXl3b3Jkcz48ZGM6Y3JlYXRvcj48cmRmOlNlcT48cmRmOmxpPkpveSBDYXN0b3I8L3JkZjpsaT48L3JkZjpTZXE+PC9kYzpjcmVhdG9yPjx4bXA6Q3JlYXRvclRvb2w+Q2FudmE8L3htcDpDcmVhdG9yVG9vbD48cGRmOlByb2R1Y2VyPkNhbnZhIChOUERGKTwvcGRmOlByb2R1Y2VyPjxkYzpsYW5ndWFnZT48cmRmOkJhZz48cmRmOmxpPmVuPC9yZGY6bGk+PC9yZGY6QmFnPjwvZGM6bGFuZ3VhZ2U+PHhtcDpNb2RpZnlEYXRlPjIwMjYtMTEtMTVUMDE6NTQ6NTlaPC94bXA6TW9kaWZ5RGF0ZT48eG1wOkNyZWF0ZURhdGU+MjAyNi0xMS0xNVQwMTo1NDo1OVo8L3htcDpDcmVhdGVEYXRlPjxwZGZ1YWlkOnBhcnQ+MTwvcGRmdWFpZDpwYXJ0Pjx4bXBUUGc6TlBhZ2VzPjE8L3htcFRQZzpOUGFnZXM+PGRjOmZvcm1hdD5hcHBsaWNhdGlvbi9wZGY8L2RjOmZvcm1hdD48eG1wTU06SW5zdGFuY2VJRD4zTDZHS2xUUVZWaEQ1NlVzdm9aS1B3PT08L3htcE1NOkluc3RhbmNlSUQ+PHhtcE1NOkRvY3VtZW50SUQ+Szd5SUpVVURRZnhucDlzUlROVkxydz09PC94bXBNTTpEb2N1bWVudElEPjx4bXBNTTpSZW5kaXRpb25DbGFzcz5wcm9vZjwveG1wTU06UmVuZGl0aW9uQ2xhc3M+PHBkZjpQREZWZXJzaW9uPjEuNzwvcGRmOlBERlZlcnNpb24+PC9yZGY6RGVzY3JpcHRpb24+PC9yZGY6UkRGPjwveDp4bXBtZXRhPjw/eHBhY2tldCBlbmQ9InIiPz4KZW5kc3RyZWFtCmVuZG9iagoxMDQgMCBvYmoKPDwvVHlwZS9DYXRhbG9nL1BhZ2VzIDEgMCBSL01ldGFkYXRhIDEwMyAwIFIvTGFuZyhlbikvU3RydWN0VHJlZVJvb3QgMyAwIFIvTWFya0luZm88PC9NYXJrZWQgdHJ1ZS9TdXNwZWN0cyBmYWxzZT4+L1ZpZXdlclByZWZlcmVuY2VzPDwvRGlzcGxheURvY1RpdGxlIHRydWU+Pi9PdXRsaW5lcyAyIDAgUj4+CmVuZG9iagp4cmVmCjAgMTA1CjAwMDAwMDAwMDAgNjU1MzUgZg0KMDAwMDAwMDAxNiAwMDAwMCBuDQowMDAwMDAwMDY4IDAwMDAwIG4NCjAwMDAwMDAxMDIgMDAwMDAgbg0KMDAwMDAwMDI2NiAwMDAwMCBuDQowMDAwMDAwNzEyIDAwMDAwIG4NCjAwMDAwMDA3NzcgMDAwMDAgbg0KMDAwMDAwMDg0MiAwMDAwMCBuDQowMDAwMDAwOTk4IDAwMDAwIG4NCjAwMDAwMDEwNjMgMDAwMDAgbg0KMDAwMDAwMTIxOCAwMDAwMCBuDQowMDAwMDAxMjg0IDAwMDAwIG4NCjAwMDAwMDEzNTAgMDAwMDAgbg0KMDAwMDAwMTUwNSAwMDAwMCBuDQowMDAwMDAxNTcxIDAwMDAwIG4NCjAwMDAwMDE2MzcgMDAwMDAgbg0KMDAwMDAwMTcwMyAwMDAwMCBuDQowMDAwMDAxNzY5IDAwMDAwIG4NCjAwMDAwMDE4MzUgMDAwMDAgbg0KMDAwMDAwMTkwMSAwMDAwMCBuDQowMDAwMDAxOTY3IDAwMDAwIG4NCjAwMDAwMDIwMzMgMDAwMDAgbg0KMDAwMDAwMjA5OSAwMDAwMCBuDQowMDAwMDAyMTY1IDAwMDAwIG4NCjAwMDAwMDIyMzEgMDAwMDAgbg0KMDAwMDAwMjM4NSAwMDAwMCBuDQowMDAwMDAyNDUwIDAwMDAwIG4NCjAwMDAwMDI1MTUgMDAwMDAgbg0KMDAwMDAwMjU4MCAwMDAwMCBuDQowMDAwMDAyNjQ2IDAwMDAwIG4NCjAwMDAwMDI3MTMgMDAwMDAgbg0KMDAwMDAwMjc3OCAwMDAwMCBuDQowMDAwMDAyODQyIDAwMDAwIG4NCjAwMDAwMDI5MTAgMDAwMDAgbg0KMDAwMDAwMjk3NyAwMDAwMCBuDQowMDAwMDAzMDQyIDAwMDAwIG4NCjAwMDAwMDMxMDYgMDAwMDAgbg0KMDAwMDAwMzE3NCAwMDAwMCBuDQowMDAwMDAzMjQyIDAwMDAwIG4NCjAwMDAwMDMzMDcgMDAwMDAgbg0KMDAwMDAwMzM3MSAwMDAwMCBuDQowMDAwMDAzNDM5IDAwMDAwIG4NCjAwMDAwMDM1MDcgMDAwMDAgbg0KMDAwMDAwMzU3MyAwMDAwMCBuDQowMDAwMDAzNjM3IDAwMDAwIG4NCjAwMDAwMDM3MDUgMDAwMDAgbg0KMDAwMDAwMzgyMCAwMDAwMCBuDQowMDAwMDAzODg2IDAwMDAwIG4NCjAwMDAwMDM5NTIgMDAwMDAgbg0KMDAwMDAwNDAxOCAwMDAwMCBuDQowMDAwMDA0MDg2IDAwMDAwIG4NCjAwMDAwMDQxNTIgMDAwMDAgbg0KMDAwMDAwNDIxNiAwMDAwMCBuDQowMDAwMDA0Mjg0IDAwMDAwIG4NCjAwMDAwMDQzNTIgMDAwMDAgbg0KMDAwMDAwNDQxOCAwMDAwMCBuDQowMDAwMDA0NDgyIDAwMDAwIG4NCjAwMDAwMDQ1NTAgMDAwMDAgbg0KMDAwMDAwNDYxOCAwMDAwMCBuDQowMDAwMDA0Njg0IDAwMDAwIG4NCjAwMDAwMDQ3NDggMDAwMDAgbg0KMDAwMDAwNDgxNiAwMDAwMCBuDQowMDAwMDA0OTI0IDAwMDAwIG4NCjAwMDAwMDUwODAgMDAwMDAgbg0KMDAwMDAwNTE0NiAwMDAwMCBuDQowMDAwMDA1MjEyIDAwMDAwIG4NCjAwMDAwMDUyNzggMDAwMDAgbg0KMDAwMDAwNTM0NCAwMDAwMCBuDQowMDAwMDA1NDEwIDAwMDAwIG4NCjAwMDAwMDU0NzYgMDAwMDAgbg0KMDAwMDAwNTU0MiAwMDAwMCBuDQowMDAwMDA1Njk5IDAwMDAwIG4NCjAwMDAwMDU3NjUgMDAwMDAgbg0KMDAwMDAwNTgzMSAwMDAwMCBuDQowMDAwMDA1ODk3IDAwMDAwIG4NCjAwMDAwMDYwNTIgMDAwMDAgbg0KMDAwMDAwNjExOCAwMDAwMCBuDQowMDAwMDA2MTg0IDAwMDAwIG4NCjAwMDAwMDYyNTAgMDAwMDAgbg0KMDAwMDAwNjMxNiAwMDAwMCBuDQowMDAwMDA2MzgyIDAwMDAwIG4NCjAwMDAwMDY0NDggMDAwMDAgbg0KMDAwMDAwNjUxNCAwMDAwMCBuDQowMDAwMDA2NTgwIDAwMDAwIG4NCjAwMDAwMDY5ODEgMDAwMDAgbg0KMDAwMDAwNzA0NyAwMDAwMCBuDQowMDAwMDA3MDgzIDAwMDAwIG4NCjAwMDAwMDcxOTEgMDAwMDAgbg0KMDAwMDAwNzMyNSAwMDAwMCBuDQowMDAwMDA4MDczIDAwMDAwIG4NCjAwMDAwMDgyNzcgMDAwMDAgbg0KMDAwMDAwODQxNCAwMDAwMCBuDQowMDAwMDA5MTk1IDAwMDAwIG4NCjAwMDAwMDk0MDEgMDAwMDAgbg0KMDAwMDAwOTUzNCAwMDAwMCBuDQowMDAwMDA5NjE1IDAwMDAwIG4NCjAwMDAwMTAzMDEgMDAwMDAgbg0KMDAwMDAxODExNSAwMDAwMCBuDQowMDAwMDE4MTk2IDAwMDAwIG4NCjAwMDAwMTg4OTQgMDAwMDAgbg0KMDAwMDAyNzMzMyAwMDAwMCBuDQowMDAwMDMxOTIzIDAwMDAwIG4NCjAwMDAwMzIzMzAgMDAwMDAgbg0KMDAwMDAzMjUzMCAwMDAwMCBuDQowMDAwMDMzOTI5IDAwMDAwIG4NCnRyYWlsZXIKPDwvU2l6ZSAxMDUvUm9vdCAxMDQgMCBSL0luZm8gMTAyIDAgUi9JRFsoSzd5SUpVVURRZnhucDlzUlROVkxydz09KSgzTDZHS2xUUVZWaEQ1NlVzdm9aS1B3PT0pXT4+CnN0YXJ0eHJlZgozNDEyMQolJUVPRg==", "cover-letter.pdf": "JVBERi0xLjQKJZOMi54gUmVwb3J0TGFiIEdlbmVyYXRlZCBQREYgZG9jdW1lbnQgKG9wZW5zb3VyY2UpCjEgMCBvYmoKPDwKL0YxIDIgMCBSIC9GMiAzIDAgUgo+PgplbmRvYmoKMiAwIG9iago8PAovQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyAvTmFtZSAvRjEgL1N1YnR5cGUgL1R5cGUxIC9UeXBlIC9Gb250Cj4+CmVuZG9iagozIDAgb2JqCjw8Ci9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgL05hbWUgL0YyIC9TdWJ0eXBlIC9UeXBlMSAvVHlwZSAvRm9udAo+PgplbmRvYmoKNCAwIG9iago8PAovQ29udGVudHMgOCAwIFIgL01lZGlhQm94IFsgMCAwIDU5NS4yNzU2IDg0MS44ODk4IF0gL1BhcmVudCA3IDAgUiAvUmVzb3VyY2VzIDw8Ci9Gb250IDEgMCBSIC9Qcm9jU2V0IFsgL1BERiAvVGV4dCAvSW1hZ2VCIC9JbWFnZUMgL0ltYWdlSSBdCj4+IC9Sb3RhdGUgMCAvVHJhbnMgPDwKCj4+IAogIC9UeXBlIC9QYWdlCj4+CmVuZG9iago1IDAgb2JqCjw8Ci9QYWdlTW9kZSAvVXNlTm9uZSAvUGFnZXMgNyAwIFIgL1R5cGUgL0NhdGFsb2cKPj4KZW5kb2JqCjYgMCBvYmoKPDwKL0F1dGhvciAoSm95IENhc3RvcikgL0NyZWF0aW9uRGF0ZSAoRDoyMDI2MTExNTAyMDI0OSswMCcwMCcpIC9DcmVhdG9yIChcKHVuc3BlY2lmaWVkXCkpIC9LZXl3b3JkcyAoKSAvTW9kRGF0ZSAoRDoyMDI2MTExNTAyMDI0OSswMCcwMCcpIC9Qcm9kdWNlciAoUmVwb3J0TGFiIFBERiBMaWJyYXJ5IC0gXChvcGVuc291cmNlXCkpIAogIC9TdWJqZWN0IChcKHVuc3BlY2lmaWVkXCkpIC9UaXRsZSAoQ292ZXItTGV0dGVyKSAvVHJhcHBlZCAvRmFsc2UKPj4KZW5kb2JqCjcgMCBvYmoKPDwKL0NvdW50IDEgL0tpZHMgWyA0IDAgUiBdIC9UeXBlIC9QYWdlcwo+PgplbmRvYmoKOCAwIG9iago8PAovRmlsdGVyIFsgL0FTQ0lJODVEZWNvZGUgL0ZsYXRlRGVjb2RlIF0gL0xlbmd0aCAxMTgyCj4+CnN0cmVhbQpHYXNhbmdNWiUwJjpNbCtiYkpCJVdvXFRiUlxYNj1NWyRlMTwic2FrLiwmLHNFRSYqWTxyTWs5ZF1yLUMjNCowdUNtMUIxUjU3ZjsnPjNvLj00VGU2Im9bcD5WZ00rVVFMXTtaVnJCWjNWNz8/YS1AYXBgPiVbKl4xOCEkMU9fOVU6QzVJIjZjNS0hbi1XQS83WDMiaGFWSk1SRTxtcTVfaCRtIT0hdCs+RDVhWUhgTlg0KkpYP1pSWmpfb0lUSFJjYy1uSnI+dDwuI2MySiZnanBsdGdZSzQlaGcxbmMpLDdqVzU1XC06dWxHaVAnN2FLYipQJGJGYHNjY21Gcl0/VTgrQDhuIW1LNTY8R0FfIys/KUItZVByV2gkUltINSdFSFBUKnVMPkwpZl9HZEZgLClcUCNOOjU9V0JSKy9VYi5JWDgoOF9dcC01MlprVjk2WHNMWG5LU2ZUXGdJPkgmaUtRIyY7Zk4zODlCaTBnVk1dWS5YLUZqWm42OTA0Xm1mNDVxaFQ4WmYnblowXUpKZyFxOjxWRiZESVpKZihiNS4lLlFBSistaTJQTzY0KlwlQ1MlM0MiJl5jT2dUQSdjXDFMXmQ+Y11SMUFnTC5ZPHFjO0VlbStxbWBtXUBTSC9HWWZAayJyMU1nN0dZPTdVVzh0IV08K0JIJio2NGM7KyFvXzlLZmlwSGV1LXBaSE1XPDlKPUZwSTZKL1wkUnI8cll1LCQrTVtcPGk/Z3FJNCczPi1rRz46X1FWMm9MamFWKU9zLVtJaG5yZzRqRmhKVGAjXCVaXHRkZ3FuU0lEXSovRTNkPmhLOG8oJ1FgdDB0OXVWWjAyZ21GalY3ZFNvVlBYJW8zQ2whLmw0LlxRXWZOW2dVVEtNY1dRSCFCVk0iOV81OiI5X0tFN0NyLyhna2JlZ04/SiRGTmc1KVEySVxeZmgsQ19fQCVcJEs2cUoqRmhzVFIqbiUrQDFfPVBDNHRDRmVuZDQoQGQyNl4wXFhMMUIyaGpRWC5ebFdZP1ZGNFZdYV0hJ2FQdHU8J1gtLDFqaSEsImAhN19PZEBuXFFlQC0raUBwIUprXHVMQDsxM2wiM3NibE9ZSzRuN1xbbi9wZyQzQlsmRF4nQ0ZSIU9gPVtyK1A3aDk0Ni9dR2klNjNCPVxpbjVhRkZLIkQjOT8zWDVKYzghK2BxNU5YamhBI2FEKEhxciNsPnRCQz5WUExcXmAkJ1ZrMFpnMDFsRjVgYytUIlE3NGsqZlM8XHReSixdaHBIR046J2JDTD05W3NgK1hbMCYwPTU2MzhiMk5jKmtcczQlJDxwbXJxbzRBNnMiL3U9TmpmYCo/Y1tjKykiTUxzLitZO0FgTFdlbUk/IW8kTjlXNWFDT0xhR0hBc2wkblYuO2ZuVktwY00hLmFJXz5mTyI7bzE7Qi91V2tyOEs9J0dDby1pXVpfbi1yZydrdS9wZ1RaTG9RKHUiXicqc0liJ2k2bHFJXWJjZXNTcW5gPmxpOy8+MUIoPilKRzBkTSM8bTheSFkuRD1lXV9IOlgrPlshRjliYUMiTllWNDdKYjEhUCxSfj5lbmRzdHJlYW0KZW5kb2JqCnhyZWYKMCA5CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDA2MSAwMDAwMCBuIAowMDAwMDAwMTAyIDAwMDAwIG4gCjAwMDAwMDAyMDkgMDAwMDAgbiAKMDAwMDAwMDMyMSAwMDAwMCBuIAowMDAwMDAwNTI0IDAwMDAwIG4gCjAwMDAwMDA1OTIgMDAwMDAgbiAKMDAwMDAwMDg2OCAwMDAwMCBuIAowMDAwMDAwOTI3IDAwMDAwIG4gCnRyYWlsZXIKPDwKL0lEIApbPGNiMTYzYWMzYTk1NmNlODFiYjBiNWZkNmEyMTZjNmIyPjxjYjE2M2FjM2E5NTZjZTgxYmIwYjVmZDZhMjE2YzZiMj5dCiUgUmVwb3J0TGFiIGdlbmVyYXRlZCBQREYgZG9jdW1lbnQgLS0gZGlnZXN0IChvcGVuc291cmNlKQoKL0luZm8gNiAwIFIKL1Jvb3QgNSAwIFIKL1NpemUgOQo+PgpzdGFydHhyZWYKMjIwMAolJUVPRgo=", "developer-guide.pdf": "JVBERi0xLjQKJZOMi54gUmVwb3J0TGFiIEdlbmVyYXRlZCBQREYgZG9jdW1lbnQgKG9wZW5zb3VyY2UpCjEgMCBvYmoKPDwKL0YxIDIgMCBSIC9GMiAzIDAgUgo+PgplbmRvYmoKMiAwIG9iago8PAovQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyAvTmFtZSAvRjEgL1N1YnR5cGUgL1R5cGUxIC9UeXBlIC9Gb250Cj4+CmVuZG9iagozIDAgb2JqCjw8Ci9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgL05hbWUgL0YyIC9TdWJ0eXBlIC9UeXBlMSAvVHlwZSAvRm9udAo+PgplbmRvYmoKNCAwIG9iago8PAovQ29udGVudHMgOCAwIFIgL01lZGlhQm94IFsgMCAwIDU5NS4yNzU2IDg0MS44ODk4IF0gL1BhcmVudCA3IDAgUiAvUmVzb3VyY2VzIDw8Ci9Gb250IDEgMCBSIC9Qcm9jU2V0IFsgL1BERiAvVGV4dCAvSW1hZ2VCIC9JbWFnZUMgL0ltYWdlSSBdCj4+IC9Sb3RhdGUgMCAvVHJhbnMgPDwKCj4+IAogIC9UeXBlIC9QYWdlCj4+CmVuZG9iago1IDAgb2JqCjw8Ci9QYWdlTW9kZSAvVXNlTm9uZSAvUGFnZXMgNyAwIFIgL1R5cGUgL0NhdGFsb2cKPj4KZW5kb2JqCjYgMCBvYmoKPDwKL0F1dGhvciAoSm95IENhc3RvcikgL0NyZWF0aW9uRGF0ZSAoRDoyMDI2MTEyNTEyMjA0OCswMCcwMCcpIC9DcmVhdG9yIChcKHVuc3BlY2lmaWVkXCkpIC9LZXl3b3JkcyAoKSAvTW9kRGF0ZSAoRDoyMDI2MTEyNTEyMjA0OCswMCcwMCcpIC9Qcm9kdWNlciAoUmVwb3J0TGFiIFBERiBMaWJyYXJ5IC0gXChvcGVuc291cmNlXCkpIAogIC9TdWJqZWN0IChcKHVuc3BlY2lmaWVkXCkpIC9UaXRsZSAoU3RhbmRhcmQgT3BlcmF0aW5nIFByb2NlZHVyZSkgL1RyYXBwZWQgL0ZhbHNlCj4+CmVuZG9iago3IDAgb2JqCjw8Ci9Db3VudCAxIC9LaWRzIFsgNCAwIFIgXSAvVHlwZSAvUGFnZXMKPj4KZW5kb2JqCjggMCBvYmoKPDwKL0ZpbHRlciBbIC9BU0NJSTg1RGVjb2RlIC9GbGF0ZURlY29kZSBdIC9MZW5ndGggMjIwNQo+PgpzdHJlYW0KR2F1MERnTiklLCY6TWwrbSVgIWs8RG4mJlhgYSM7LT4/XlhCaldYRUpdTysxKGFOMmBaRCwsJiFbJnBBTC5iXj1ObE4mRDVWLW0iP0khRXMmY0tdOjI5PmlJPmYkMEQwdVFGXUQnMGwxYGlzYiIybGVuO11TWGdzWlptJDdWWGssPC00Ql1nNi1tcylLPzg/TSU6S2dtVTwuY21LMkZiIiU0QGVpaFUlUi5EMiVdLGFNSk1KV080Rj1tL0ZccEA8cCFwJDZLWFRiamJOMm1aXkMhaCdtXlpYIlVeUmM1dHNVcT9uPFMqIkFlPDVwSCdwYkJCWXNVcUdJI2cmPXNIaEJFc0BtV05CXnAiIlJLPkQsKTtiWE1wbGlAZUdPRFJwZjdEUEhfIiUkZloyPWZOXTZtblI8LSdXLyl1XVE6TSQpPEouRnIkRHFuYypXVjVyPzBTYmtiV3BNRjFZbEg9YSRnLClGTltpOFUqV1MqKEVBVmRHQUA5LzRrJCcsISYtZDtFXDJDZipAc0s2TEhAPzI5WTQmQCVkVW46YFpQVG9hSWA/XCxmPmhVcE9MXyNEOUI7Rm8pb0YrXFcrXSs7aUVXSzQoK2crcGJzcDczT1gqMFRsb2dPPygxLC5qOENiMnRYPDAiY20xTzBgJ1NiSCY+cjY+RWFuLT8ybCRkT0QlQCwnPyg+OHBuRE9EbHR1LFI5UFpLPT5zPU8xW1A0U1dvXU5caCY7XUFpJjZNTFExdXNIQVZCSSldakVlaUwvQm9mRGdLaSFlT1BqYTolZlclYStZNkomXTc9NXRrKmpLKyYnUidBWEhoUlY8OyxAUzwxLD9RaXBsOyosJ1VUXl0xWHNUUkBAUSxDRkhzYkU6KGJwRUMhJz03SSQ6N2s7QnQsVjlaPUBUZ3VqNlQsOVNXUW5KTGY/Q3QlQlUjbk80UTJINSokL1IrZG9wWUhcaiQoLjBuby5TakRyPUxdTW5ucTcsQlZtWTFjdUdjR2ltP2xbXERCWEUqYTtacHIlMUA7XGlyPiY6ak5RQDtFIllfMztuPkw8ImZUNERHbSFmaDBEbkpMO0htL3Q8aVJvUilpJ1g9VjNTaT49ZmUyW1YhLFFGUmA4Oi1IWj1BX2o3OmAvR01dYkQ3JUQmXyIrKygsN2FJKWxQSDwlRCkyOHEoJTxjX2hPTlI8YD5BXlU5WU1sO3I2VWItMS5oWU9FMHQ8KFA2W00pLCdWSS1LST85VyFxU1FLUEkqNUByOldbUDAtKCI1LzNwPz5GJUxIZ1lcUz9lbkZiWkw3TWBgZzhETmJscUYxdGZHVjAoZSQqZCw0Ji9kISNiRjlHJjQrbzw0SiE0by0yLmoyLDwnMTphV0U4OVBxJVdvJFtqKjsuOyUiWkdgTytTMzBpOyVYRVZaVD5FN2ZCPy1qJ0FgQTouY01AYmNZJGY4ZWtBVSUhU25TVkhSIVVtKCYmNUFxaUNfIUxvJGh1cl4uQ2ltS0YzT011TzlKYyxeb0VhYSo0VFZfTnRBKCJvPWArX2wvSkJEUWtMam5SMTEicmRxSiksJ2BzTFxJU1dkRCZzKkNJMlhlRkxFNG8wV0YhRDFhKmd0L0IsRWg4S2lLZSVbRSgyPW4lLGlrQyxqRzhgJVxATzkvP3VWSCZoZyRVXFEtNiVEcWAzPGUmIzhYQE9ZZzM2a1o1MDhhNCdiYjsyY2FRQStNN0gqbkpdRTY2OjY+SXNvX0NFXVtPUSI0NVxQP15RUE0tK1dBXlohJyxKLm9TJ3AoQF9LJyVBZlVcdCRnI24tdCFKUGJPTVpadDElNy1QcmU7PVkkJiwkV1ZoVVpgRmQ/ZmkrZCI+QThcV246KVsqX11MPztIWVNaXSdWOGM0KCJQMyowSGl0P29caTUmLyc4TFVSQkZyQjRbMl5lY1dnMmAyKCZDLWVdOl1EWERhRHI4NitgLWkwIiZdUSl1L05tYClHP01gU0RhQypALy4tMCxfRz1rZVMxKF5DYV00M0dKOlxYSG4/UVM6KUg/dUZdbiMzTz0zV19wKkInUXA/T2YyWmZfalpYS0RWKUZbWGgrdExHSl9hX1RcUkgrby8maFckbis9YENfMFdAZmJhJTs9ZFNzcThTW1BHO25SWyZsOVonPXFxdD1zJjtqL0M7b01SQVtOZk4uOzVlY180ZGw4QHA0aWhbaFJxOG1sMHBCKy0nVTsqYjE4WFxpRFAlSkUjMFhBM15nLHVUW0E0YVFJTEgicFJkXTY0aXNTOk8qND5YbFw1aTNERVskajJdW2lzPzwrU0BwVVg1IXJnXUVEWFZPQk9TXENaXzMsVi9cbUM0NCtDJDBudUFtbHJBbG1WZCJCcmNKMj4tJ2FeWVBqdV5mKClIak0zRFRtN2lsMS0qYCoucURnY0JtdClAPUUyYlBWWGYlcF1dXFg+Ym89IUAzcmg+Vmo5RmtCZEQ7MjVMbEIzPDNWUGxxMkNzWlVEcnNRO0RAZUQjOldfUWRkWT5uTyovXk1KbTdeQT9kWl8hYWpVYDI7SGAoYVVULS9aSVpKXlAqW0gmRD5sUCo+ZHVWUTtdWUs4NDlmSCdbM2FHTCJjaDk0UzdrZGdXPSlyKU5LZiVVOlBxcydWQ3FfUEF1YT4wL3RVOzQsZG4mbmYiIj8jYDBvKF8yaHFoU3FQZ110NCYjP1A4XCkhbyclcF0tMjlTcEBQTGZLODQ6ZEd1KUVYOHItPEBHXjUmcy4tTDFRTWVaKCpZJUckJUQtWXJwXmpVLi5eZ2IwcjZlbyZHOCUqXjlIOEA5OmZFWWZzSClPaC5iWVQlOzhEKFc3LDFGLHVgW0ZmPFsmcDMuSTdGUXVQYztQcCYicUUlOUBaSjs4L2BKOidMUVVCcWJvdC9QRUghTkxZPE5wMmk7Y0BAJkFsNmhQXlZwPzRyIU9rNGg2SX4+ZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgOQowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwNjEgMDAwMDAgbiAKMDAwMDAwMDEwMiAwMDAwMCBuIAowMDAwMDAwMjA5IDAwMDAwIG4gCjAwMDAwMDAzMjEgMDAwMDAgbiAKMDAwMDAwMDUyNCAwMDAwMCBuIAowMDAwMDAwNTkyIDAwMDAwIG4gCjAwMDAwMDA4ODQgMDAwMDAgbiAKMDAwMDAwMDk0MyAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9JRCAKWzxjODNlNzhkMDJlZjMxZTU0ZTE2M2Q3OTEzY2RhZmZkYj48YzgzZTc4ZDAyZWYzMWU1NGUxNjNkNzkxM2NkYWZmZGI+XQolIFJlcG9ydExhYiBnZW5lcmF0ZWQgUERGIGRvY3VtZW50IC0tIGRpZ2VzdCAob3BlbnNvdXJjZSkKCi9JbmZvIDYgMCBSCi9Sb290IDUgMCBSCi9TaXplIDkKPj4Kc3RhcnR4cmVmCjMyMzkKJSVFT0YK"};
document.querySelectorAll('a[download]').forEach(function (a) {
  var name = a.getAttribute('href').split('/').pop();
  if (PDFS[name]) {
    a.href = 'data:application/pdf;base64,' + PDFS[name];
    a.download = name;
  }
});

// ===== Motion upgrade =====
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.__rv = true;
  // Makes the reveal work even if index.html is the older file without the small <head> script
  document.documentElement.classList.add('js');

  // Scroll progress bar + nav shadow
  var bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var nav = document.querySelector('nav');
  var tick = false;
  function onScroll() {
    tick = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max) : 0);
    if (nav) { nav.classList.toggle('scrolled', window.scrollY > 10); }
  }
  window.addEventListener('scroll', function () {
    if (!tick) { tick = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Count-up numbers in the certificate stats
  function countUp(el) {
    var end = parseInt(el.textContent, 10);
    if (isNaN(end) || reduce) { return; }
    var t0 = null;
    el.textContent = '0';
    function step(t) {
      if (t0 === null) { t0 = t; }
      var k = Math.min(1, (t - t0) / 900);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) { requestAnimationFrame(step); }
    }
    requestAnimationFrame(step);
  }

  // Scroll reveal: every block on the page uses the same fade-up, speed and stagger
  if (!reduce && 'IntersectionObserver' in window) {
    var SEL = [
      'section:not(.hero)>h2', 'section:not(.hero)>.sub', '.legend', '.cert-filters', '.tabs',
      '.matrix .card', '.case', '.panel', '.cert-stats li', '.cert', '.group-title', '.issuer-name',
      '.about-photo', '.about-text>p', '.about-text>.about-sub', '.about-text .chips',
      '.contact-info>h3', '.contact-info>p', '.info-card', '.contact-grid form',
      '.foot-inner', '.foot-bottom'
    ].join(',');
    var DUR = 700, STEP = 0.08, MAXSTEP = 4;
    var els = document.querySelectorAll(SEL);
    var pending = [];
    function show(el) {
      if (el.__shown) { return; }
      el.__shown = true;
      io.unobserve(el);
      el.classList.add('in');
      var b = el.matches('.cert-stats li') ? el.querySelector('b') : null;
      if (b) { countUp(b); }
      // give control back to the normal hover transitions only AFTER the reveal has fully finished
      var wait = (parseFloat(el.style.getPropertyValue('--d')) || 0) * 1000 + DUR + 200;
      setTimeout(function () {
        if (el.matches('h2')) { return; }
        el.classList.remove('rv', 'in');
        el.style.removeProperty('--d');
      }, wait);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { show(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentNode.children, function (n) { return n.matches(SEL); });
      el.style.setProperty('--d', (Math.min(sibs.indexOf(el), MAXSTEP) * STEP).toFixed(2) + 's');
      el.classList.add('rv');
      pending.push(el);
      io.observe(el);
    });
    // Items at the very bottom of the page (footer) can never pass the 8% margin, so reveal them when you reach the end
    window.addEventListener('scroll', function () {
      if (window.innerHeight + window.pageYOffset < document.documentElement.scrollHeight - 6) { return; }
      pending.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) { show(el); }
      });
    }, { passive: true });
  }

  // Fade content in again after a filter or tab changes
  function replay(list, cls) {
    list.forEach(function (n) { n.classList.remove(cls); });
    void document.body.offsetWidth;
    list.forEach(function (n) { n.classList.add(cls); });
  }
  var matrix = document.querySelector('.matrix');
  document.querySelectorAll('.legend .lvl').forEach(function (b) {
    b.addEventListener('click', function () { if (matrix) { replay([matrix], 'refresh'); } });
  });
  document.querySelectorAll('.filter').forEach(function (b) {
    b.addEventListener('click', function () { replay(Array.prototype.slice.call(document.querySelectorAll('.cert-group')), 'refresh'); });
  });

  // Tabs: arrow keys, Home/End, and proper tabindex
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  function syncTabIndex() { tabs.forEach(function (t) { t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1; }); }
  syncTabIndex();
  tabs.forEach(function (t, i) {
    t.addEventListener('click', syncTabIndex);
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') { n = tabs[(i + 1) % tabs.length]; }
      else if (e.key === 'ArrowLeft') { n = tabs[(i - 1 + tabs.length) % tabs.length]; }
      else if (e.key === 'Home') { n = tabs[0]; }
      else if (e.key === 'End') { n = tabs[tabs.length - 1]; }
      if (n) { e.preventDefault(); n.focus(); n.click(); }
    });
  });

  // Modals: focus the close button on open, return focus to the trigger on close
  var last = null;
  document.addEventListener('click', function (e) {
    var t = e.target.closest('.cert-img,.gallery figure,[data-video]');
    if (t) { last = t; }
  }, true);
  ['lightbox', 'videoModal'].forEach(function (id) {
    var m = document.getElementById(id);
    if (!m) { return; }
    new MutationObserver(function () {
      if (!m.hidden) { var c = m.querySelector('.close'); if (c) { c.focus(); } }
      else if (last) { last.focus(); last = null; }
    }).observe(m, { attributes: true, attributeFilter: ['hidden'] });
  });
})();