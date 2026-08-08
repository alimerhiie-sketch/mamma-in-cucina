/* ═══════════════════════════════════════════════════════════════════════
   HERO — "Il Passaggio"

   Drives one number: p, how far through the sticky runway you have
   scrolled (0 → 1). Everything else is CSS reading --p, except the
   clip-path, which is set here because it needs pixel maths.

   Nothing in here animates layout. clip-path, transform and opacity only.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
"use strict";

var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── preloader: leave as soon as the hero photograph is actually ready ── */
var pre = document.querySelector('.pre');
if (pre) {
  var leave = function () { pre.classList.add('gone'); };
  /* the CSS animation already fades it out at 1.15s; this only cleans up */
  pre.addEventListener('animationend', function (e) {
    if (e.animationName === 'preOut') leave();
  });
  setTimeout(leave, 2600);            /* belt and braces */
}

var hero  = document.querySelector('.hero');
var runway = document.querySelector('.hero__runway');
var frame = document.querySelector('.hero__frame');
var shot  = frame && frame.querySelector('img');
var panel = document.querySelector('.hero__panel');
if (!hero || !runway || !frame || reduce) return;

/* the window you start with, before it opens */
function startBox() {
  var vw = window.innerWidth, vh = window.innerHeight;
  var w, h;
  if (vw < 820) { w = Math.min(vw * 0.62, 300); h = Math.min(w * 1.32, vh * 0.42); }
  else          { w = Math.min(Math.max(vw * 0.19, 230), 360); h = w * 1.34; }
  return {x: (vw - w) / 2, y: (vh - h) / 2};
}

var lerp = function (a, b, t) { return a + (b - a) * t; };
/* slow at both ends so the opening feels weighted rather than linear */
var easeInOut = function (t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

var box = startBox(), ticking = false, lastP = -1;

function render() {
  var top = runway.getBoundingClientRect().top;
  var travel = runway.offsetHeight - window.innerHeight;
  var p = clamp01(-top / (travel || 1));
  if (Math.abs(p - lastP) < 0.0005) return;
  lastP = p;

  var e = easeInOut(clamp01(p / 0.78));      /* the window is fully open at 78% */

  /* the reveal itself */
  var x = lerp(box.x, 0, e), y = lerp(box.y, 0, e), r = lerp(4, 0, e);
  frame.style.clipPath = 'inset(' + y + 'px ' + x + 'px ' + y + 'px ' + x + 'px round ' + r + 'px)';
  if (shot) shot.style.transform = 'scale(' + lerp(1.18, 1, e) + ')';

  hero.style.setProperty('--p', e.toFixed(4));
  /* fade the wordmark out while it is still fully on screen — left to slide
     on its own it gets chopped by the viewport edge, which reads as a bug
     rather than as an exit */
  hero.style.setProperty('--to', clamp01(1 - (p - 0.16) * 2.6).toFixed(3));

  /* the copy lands only once the photograph has finished opening */
  var panelP = clamp01((p - 0.66) / 0.24);
  hero.style.setProperty('--panel', panelP.toFixed(3));
  if (panel) panel.classList.toggle('live', panelP > 0.6);
}

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(function () { render(); ticking = false; });
}

window.addEventListener('scroll', onScroll, {passive: true});
window.addEventListener('resize', function () {
  box = startBox(); lastP = -1; render();
}, {passive: true});

/* orientation changes report the old viewport for a frame or two */
window.addEventListener('orientationchange', function () {
  setTimeout(function () { box = startBox(); lastP = -1; render(); }, 220);
});

render();
})();
