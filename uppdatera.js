// Dra-ner-för-att-uppdatera för familjesidan.
// iOS hemskärmsappar saknar uppdatera-knapp, så här görs en full omladdning:
// sidan och dess filer hämtas om från servern (förbi cachen) innan sidan laddas om.
// Inkludera med <script src="uppdatera.js" defer></script> (eller ../../uppdatera.js).
// data-zon="topp" på script-taggen = dragningen måste börja högst upp (för spel).
(function(){
  var me = document.currentScript;
  var topOnly = me && me.getAttribute('data-zon') === 'topp';
  var ZONE = 110, LIMIT = 90, MAX = 130;

  var ind = document.createElement('div');
  ind.setAttribute('aria-hidden', 'true');
  ind.style.cssText = 'position:fixed;left:50%;top:0;z-index:99999;width:44px;height:44px;margin-left:-22px;' +
    'border-radius:50%;background:#fff;color:#14202b;box-shadow:0 4px 14px rgba(0,0,0,.35);' +
    'display:grid;place-items:center;font:700 22px system-ui,sans-serif;transform:translateY(-60px);' +
    'opacity:0;pointer-events:none;transition:none';
  ind.textContent = '↻';
  var label = document.createElement('div');
  label.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;text-align:center;' +
    'font:600 13px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6);' +
    'transform:translateY(-40px);opacity:0;pointer-events:none';

  function mount(){ document.body.appendChild(ind); document.body.appendChild(label); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  var y0 = null, x0 = 0, dy = 0, busy = false;
  function atTop(){ return (window.scrollY || document.documentElement.scrollTop || 0) <= 0; }
  function show(d){
    var p = Math.min(d, MAX);
    ind.style.transform = 'translateY(' + (p - 50) + 'px) rotate(' + (p * 3) + 'deg)';
    ind.style.opacity = Math.min(1, p / 50);
    label.style.transform = 'translateY(' + (p - 2) + 'px)';
    label.style.opacity = d >= LIMIT ? 1 : 0;
    label.textContent = 'Släpp för att uppdatera';
  }
  function hide(){
    ind.style.transition = label.style.transition = 'transform .2s, opacity .2s';
    ind.style.transform = 'translateY(-60px)'; ind.style.opacity = 0;
    label.style.opacity = 0;
    setTimeout(function(){ ind.style.transition = label.style.transition = 'none'; }, 220);
  }

  document.addEventListener('touchstart', function(e){
    if (busy || e.touches.length !== 1) { y0 = null; return; }
    var t = e.touches[0];
    if (!atTop() || (topOnly && t.clientY > ZONE)) { y0 = null; return; }
    y0 = t.clientY; x0 = t.clientX; dy = 0;
  }, { passive: true });

  document.addEventListener('touchmove', function(e){
    if (y0 === null) return;
    var t = e.touches[0];
    dy = t.clientY - y0;
    if (dy <= 0 || Math.abs(t.clientX - x0) > dy) { if (dy < -10) y0 = null; show(0); return; }
    if (e.cancelable) e.preventDefault();
    show(dy * 0.6);
  }, { passive: false });

  function end(){
    if (y0 === null) return;
    var go = dy * 0.6 >= LIMIT;
    y0 = null;
    if (go) hardReload(); else hide();
  }
  document.addEventListener('touchend', end);
  document.addEventListener('touchcancel', function(){ y0 = null; hide(); });

  function hardReload(){
    busy = true;
    ind.style.transform = 'translateY(30px)'; ind.style.opacity = 1;
    label.textContent = 'Hämtar senaste versionen…';
    label.style.transform = 'translateY(80px)'; label.style.opacity = 1;
    var spin = 0, timer = setInterval(function(){ spin += 20; ind.style.transform = 'translateY(30px) rotate(' + spin + 'deg)'; }, 30);
    var urls = [location.href.split('#')[0]];
    document.querySelectorAll('script[src],link[rel=stylesheet][href],link[rel=icon][href]').forEach(function(n){
      var u = n.src || n.href;
      try { if (new URL(u).origin === location.origin) urls.push(u); } catch(err){}
    });
    var jobs = urls.map(function(u){ return fetch(u, { cache: 'reload' }).catch(function(){}); });
    if (window.caches && caches.keys) jobs.push(caches.keys().then(function(k){ return Promise.all(k.map(function(n){ return caches.delete(n); })); }).catch(function(){}));
    var done = false;
    function reload(){ if (done) return; done = true; clearInterval(timer); location.reload(); }
    Promise.all(jobs).then(reload);
    setTimeout(reload, 4000);
  }
})();
