(function(){
"use strict";
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── year ─────────────────────────────────────────────────────────── */
document.getElementById('yr').textContent = new Date().getFullYear();

/* ── highlight today's hours ──────────────────────────────────────── */
var today = new Date().getDay();
var todayRow = document.querySelector('.hours tr[data-day="'+today+'"]');
if (todayRow) todayRow.classList.add('today');

/* ── nav background + mobile call bar ─────────────────────────────── */
var nav = document.getElementById('nav'), bar = document.getElementById('callbar');
var heroEl = document.querySelector('.hero');
document.body.classList.add('has-bar');
function onScroll(){
  var y = window.scrollY;
  /* the hero is a 300vh runway — keep the nav transparent over the
     photograph and only let it go solid once the reveal is finished */
  var after = heroEl ? heroEl.offsetHeight - window.innerHeight * 0.55 : 60;
  nav.classList.toggle('solid', y > after);
  bar.classList.toggle('up', y > after);
}
window.addEventListener('scroll', onScroll, {passive:true});
onScroll();

/* ── reveal on scroll ─────────────────────────────────────────────── */
var rvs = document.querySelectorAll('.rv');
if (reduce || !('IntersectionObserver' in window)) {
  rvs.forEach(function(el){ el.classList.add('in'); });
} else {
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e, i){
      if (e.isIntersecting) {
        setTimeout(function(){ e.target.classList.add('in'); }, Math.min(i * 70, 280));
        io.unobserve(e.target);
      }
    });
  }, {rootMargin:'0px 0px -12% 0px', threshold:.12});
  rvs.forEach(function(el){ io.observe(el); });
}

/* ── menu tabs (roving tabindex + arrow keys) ─────────────────────── */
var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
function selectTab(tab){
  tabs.forEach(function(t){
    var on = t === tab;
    t.setAttribute('aria-selected', on ? 'true' : 'false');
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
}
tabs.forEach(function(tab, i){
  tab.tabIndex = i === 0 ? 0 : -1;
  tab.addEventListener('click', function(){ selectTab(tab); });
  tab.addEventListener('keydown', function(e){
    var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    var rtl = document.documentElement.dir === 'rtl';
    var next = tabs[(i + (rtl ? -dir : dir) + tabs.length) % tabs.length];
    next.focus(); selectTab(next);
  });
});

/* ── EN / AR ──────────────────────────────────────────────────────── */
var lang = 'en', btn = document.getElementById('lang');
btn.addEventListener('click', function(){
  lang = lang === 'en' ? 'ar' : 'en';
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-en]').forEach(function(el){
    var v = el.getAttribute('data-' + lang);
    if (v !== null) el.textContent = v;
  });
  btn.textContent = lang === 'en' ? 'عربي' : 'EN';
  btn.setAttribute('aria-label', lang === 'en' ? 'Switch language to Arabic' : 'Switch language to English');
});

/* ══════════════════════════════════════════════════════════════════
   MOTION LAYER — vanilla ports of the 21st.dev patterns.
   ══════════════════════════════════════════════════════════════════ */

/* ── 1 · word-by-word blur reveal on the big headings ─────────────── */
/* the hero lede is deliberately excluded — it lives inside the sticky
   pin, where its opacity is already driven by the scroll runway */
var splitTargets = '.sec-head h2, .story__copy h2, .visit h2';
function splitWords(){
  document.querySelectorAll(splitTargets).forEach(function(el){
    if (el.dataset.split === el.textContent) return;      /* already done for this text */
    var words = el.textContent.split(/(\s+)/);
    el.textContent = '';
    var n = 0;
    words.forEach(function(w){
      if (!w.trim()) { el.appendChild(document.createTextNode(w)); return; }
      var s = document.createElement('span');
      s.className = 'w'; s.style.setProperty('--i', n++); s.textContent = w;
      el.appendChild(s);
    });
    el.classList.add('rw');
    el.dataset.split = el.textContent;
  });
}
if (!reduce) {
  splitWords();
  if ('IntersectionObserver' in window) {
    var wio = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add('in'); wio.unobserve(e.target); }
      });
    }, {rootMargin:'0px 0px -14% 0px', threshold:.2});
    document.querySelectorAll('.rw').forEach(function(el){ wio.observe(el); });
  } else {
    document.querySelectorAll('.rw').forEach(function(el){ el.classList.add('in'); });
  }
}

/* ── 2 · seamless marquee: duplicate the track once ───────────────── */
var ribbon = document.getElementById('ribbon');
if (ribbon) ribbon.innerHTML += ribbon.innerHTML;

/* ── 4 · pointer spotlight on the dish cards ──────────────────────── */
if (!reduce && window.matchMedia('(pointer:fine)').matches) {
  document.querySelectorAll('.card').forEach(function(card){
    var glow = document.createElement('span');
    glow.className = 'card__glow';
    card.querySelector('.card__img').appendChild(glow);
    card.addEventListener('pointermove', function(e){
      var r = card.getBoundingClientRect();
      var mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height;
      glow.style.setProperty('--mx', (mx * 100) + '%');
      glow.style.setProperty('--my', (my * 100) + '%');
      card.style.transform = 'perspective(800px) translateY(-5px) rotateY(' +
        ((mx - .5) * 5) + 'deg) rotateX(' + ((.5 - my) * 5) + 'deg)';
    });
    card.addEventListener('pointerleave', function(){ card.style.transform = ''; });
  });
}

/* ── 5 · count up the review numbers when they scroll in ──────────── */
(function(){
  var host = document.querySelector('.hero__proof strong');
  if (!host || reduce) return;
  var target = 4.8, t0 = null, done = false;
  host.classList.add('tick');

  /* the markup already says 4.8 — never leave it showing anything else.
     rAF is paused in background tabs, so a half-finished count would
     otherwise sit there reading "1.3 from 1,831 reviews". */
  function settle(){ done = true; host.textContent = target.toFixed(1); }

  function step(ts){
    if (done) return;
    if (t0 === null) t0 = ts;
    var p = Math.min((ts - t0) / 1100, 1);
    host.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(1);
    if (p < 1) requestAnimationFrame(step); else done = true;
  }

  document.addEventListener('visibilitychange', function(){
    if (document.hidden) settle();
  });

  /* only start once the tab is genuinely visible, and always snap to the
     real number if the animation has not finished in time */
  if (document.visibilityState === 'visible') {
    setTimeout(function(){ requestAnimationFrame(step); }, 500);
    setTimeout(settle, 2200);
  }
})();

/* ── 6 · highlight the section you are actually looking at ────────── */
(function(){
  var links = [].slice.call(document.querySelectorAll('.nav__links a'));
  var secs = links.map(function(a){ return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if (!secs.length || !('IntersectionObserver' in window)) return;
  var sio = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (!e.isIntersecting) return;
      links.forEach(function(a){ a.classList.toggle('here', a.getAttribute('href') === '#' + e.target.id); });
    });
  }, {rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(function(s){ sio.observe(s); });
})();

/* the language toggle rewrites textContent, which wipes the word spans —
   rebuild them and mark them revealed so nothing flashes back in */
btn.addEventListener('click', function(){
  if (reduce) return;
  document.querySelectorAll('.rw').forEach(function(el){ delete el.dataset.split; });
  splitWords();
  document.querySelectorAll('.rw').forEach(function(el){ el.classList.add('in'); });
});

})();
