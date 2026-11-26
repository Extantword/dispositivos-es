(function(){
  'use strict';
  var stage = document.getElementById('stage');
  var viewport = document.getElementById('viewport');
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var slider = document.getElementById('slider');
  var fill = document.getElementById('fill');
  var ticks = document.getElementById('ticks');
  var countEl = document.getElementById('count');
  var labelEl = document.getElementById('label');

  /* ---------- partir el texto en unidades animables ---------- */
  function splitUnits(root, perChar){
    var i = 0;
    (function walk(node){
      var kids = Array.prototype.slice.call(node.childNodes);
      for (var k = 0; k < kids.length; k++){
        var n = kids[k];
        if (n.nodeType === 3){
          var text = n.nodeValue;
          if (!text) continue;
          if (!text.replace(/\s/g,'').length) continue;
          var frag = document.createDocumentFragment();
          var parts = text.split(/(\s+)/);
          for (var p = 0; p < parts.length; p++){
            var part = parts[p];
            if (part === '') continue;
            if (/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(part)); continue; }
            if (perChar){
              var w = document.createElement('span');
              w.className = 'w';
              var chars = Array.from(part);
              for (var c = 0; c < chars.length; c++){
                var s = document.createElement('span');
                s.className = 'u';
                s.style.setProperty('--i', i++);
                s.textContent = chars[c];
                w.appendChild(s);
              }
              frag.appendChild(w);
            } else {
              var sw = document.createElement('span');
              sw.className = 'u';
              sw.style.setProperty('--i', i++);
              sw.textContent = part;
              frag.appendChild(sw);
            }
          }
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('u') && n.tagName !== 'BR' && !(n instanceof SVGElement)){
          walk(n);
        }
      }
    })(root);
    return i;
  }

  Array.prototype.forEach.call(document.querySelectorAll('.el.m-write, .el.m-fade'), function(el){
    var perChar = el.classList.contains('m-write');
    var total = splitUnits(el, perChar);
    if (!total) return;
    var base = perChar ? 46 : 40;
    var budget = perChar ? 1500 : 1250;
    var st = total > 1 ? Math.max(4, Math.min(base, budget / total)) : base;
    el.style.setProperty('--st', st.toFixed(1) + 'ms');
  });

  /* ---------- la línea de tiempo de pasos ---------- */
  var beats = [];
  slides.forEach(function(sl, si){
    var map = {};
    Array.prototype.forEach.call(sl.querySelectorAll('[data-b]'), function(el){
      var b = parseInt(el.dataset.b, 10);
      (map[b] = map[b] || []).push(el);
    });
    Object.keys(map).map(Number).sort(function(a,b){return a-b;}).forEach(function(k){
      beats.push({ slide: si, els: map[k] });
    });
  });

  slider.max = String(Math.max(1, beats.length - 1));

  (function(){
    var html = '';
    for (var i = 1; i < beats.length; i++){
      if (beats[i].slide !== beats[i-1].slide){
        html += '<i style="left:' + (i / (beats.length - 1) * 100).toFixed(3) + '%"></i>';
      }
    }
    ticks.innerHTML = html;
  })();

  /* ---------- estado de cada elemento ---------- */
  var timers = new WeakMap();
  function clearTimer(el){
    var t = timers.get(el);
    if (t){ clearTimeout(t); timers.delete(el); }
  }
  function setEl(el, on, animate){
    var isOn = el.classList.contains('on');
    if (on){
      if (isOn) return;
      clearTimer(el);
      el.classList.remove('leaving');
      el.classList.toggle('instant', !animate);
      el.classList.add('on');
      return;
    }
    if (!isOn){
      if (!animate) el.classList.remove('leaving');
      return;
    }
    clearTimer(el);
    el.classList.remove('on', 'instant');
    if (animate){
      el.classList.add('leaving');
      timers.set(el, setTimeout(function(){ el.classList.remove('leaving'); timers.delete(el); }, 340));
    } else {
      el.classList.remove('leaving');
    }
  }

  var idx = 0, started = false;

  function setIndex(n, animate){
    if (n < 0) n = 0;
    if (n > beats.length - 1) n = beats.length - 1;
    var prev = idx;
    idx = n;
    var si = beats[n].slide;
    var slideChanged = beats[prev].slide !== si || !started;
    var anim = animate !== false && Math.abs(n - prev) <= 2 && started;
    started = true;

    slides.forEach(function(sl, i){ sl.classList.toggle('active', i === si); });

    var deferred = [];
    beats.forEach(function(bt, i){
      var on = bt.slide === si && i <= n;
      var a = anim && bt.slide === si && (i === n || (i === prev && !slideChanged));
      if (a && i === n && on && slideChanged){
        /* lo marcado .sigue continúa de la lámina anterior: aparece ya, sin esperar */
        var desdeAnterior = beats[prev].slide === si - 1;
        bt.els.forEach(function(el){ setEl(el, desdeAnterior && el.classList.contains('sigue'), false); });
        deferred.push(bt);
        return;
      }
      bt.els.forEach(function(el){ setEl(el, on, a); });
    });
    if (deferred.length){
      setTimeout(function(){
        if (idx !== n) return;
        deferred.forEach(function(bt){ bt.els.forEach(function(el){ setEl(el, true, true); }); });
      }, 170);
    }

    slider.value = String(n);
    var pct = beats.length > 1 ? n / (beats.length - 1) * 100 : 0;
    fill.style.width = pct + '%';
    countEl.textContent = (n + 1) + ' / ' + beats.length;
    labelEl.textContent = slides[si].dataset.label || '';
    try { history.replaceState(null, '', '#' + n); } catch (err) {}
  }

  /* ---------- controles ---------- */
  slider.addEventListener('input', function(){ setIndex(parseInt(slider.value, 10), true); });
  document.getElementById('prev').addEventListener('click', function(){ setIndex(idx - 1, true); });
  document.getElementById('next').addEventListener('click', function(){ setIndex(idx + 1, true); });
  document.getElementById('full').addEventListener('click', toggleFull);
  document.getElementById('lado-izq').addEventListener('click', function(e){ e.stopPropagation(); setIndex(idx - 1, true); });
  document.getElementById('lado-der').addEventListener('click', function(e){ e.stopPropagation(); setIndex(idx + 1, true); });
  /* deslizar el dedo a los lados también cambia de paso (no sobre lo interactivo) */
  var toque = null;
  viewport.addEventListener('touchstart', function(e){
    if (e.touches.length !== 1) { toque = null; return; }
    var t = e.touches[0], el = e.target;
    if (el.closest && el.closest('a, input, button, select, textarea, .interactivo, .pizarra')) { toque = null; return; }
    toque = [t.clientX, t.clientY];
  }, {passive: true});
  viewport.addEventListener('touchend', function(e){
    if (!toque) return;
    var t = e.changedTouches[0], dx = t.clientX - toque[0], dy = t.clientY - toque[1];
    toque = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)){ e.preventDefault(); setIndex(idx + (dx < 0 ? 1 : -1), true); }
  });

  function toggleFull(){
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
  }

  var barTimer = null;
  document.addEventListener('fullscreenchange', function(){
    document.body.classList.toggle('fs', !!document.fullscreenElement);
    document.body.classList.remove('bar-show');
    fit();
  });
  document.addEventListener('mousemove', function(e){
    if (!document.body.classList.contains('fs')) return;
    var cerca = e.clientY > window.innerHeight - 30;   /* la barra aparece solo con el mouse muy abajo */
    document.body.classList.toggle('bar-show', cerca);
    if (cerca){
      clearTimeout(barTimer);
      barTimer = setTimeout(function(){ document.body.classList.remove('bar-show'); }, 2600);
    }
  });

  document.addEventListener('keydown', function(e){
    if (e.target === slider && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
    if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
    switch (e.key){
      case 'ArrowRight': case 'ArrowDown': case ' ': case 'PageDown': case 'Enter':
        e.preventDefault(); setIndex(idx + 1, true); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace':
        e.preventDefault(); setIndex(idx - 1, true); break;
      case 'Home': e.preventDefault(); setIndex(0, false); break;
      case 'End': e.preventDefault(); setIndex(beats.length - 1, false); break;
      case 'f': case 'F': e.preventDefault(); toggleFull(); break;
    }
  });

  viewport.addEventListener('click', function(e){
    if (e.defaultPrevented) return;
    var ruta = e.composedPath ? e.composedPath() : [e.target];
    if (ruta.some(function(n){ return n.matches && n.matches('a, input, button, select, textarea, .interactivo, [contenteditable]'); })) return;
    if (e.clientX > window.innerWidth * 0.5) setIndex(idx + 1, true);
    else setIndex(idx - 1, true);
  });

  /* ---------- ajustar el escenario a la ventana ---------- */
  function fit(){
    var s = Math.min(viewport.clientWidth / 1600, viewport.clientHeight / 900);
    stage.style.transform = 'scale(' + s + ')';
  }
  window.addEventListener('resize', fit);
  fit();

  function fromHash(){
    var h = parseInt((location.hash || '').replace('#', ''), 10);
    return isNaN(h) ? 0 : h;
  }
  window.addEventListener('hashchange', function(){
    var h = fromHash();
    if (h !== idx) setIndex(h, false);
  });

  setIndex(fromHash(), false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
