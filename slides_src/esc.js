/* ── Herramientas comunes para las escenas en canvas ──
   Esc.crear(id, dibujar): cada cuadro llama dibujar(c, t, api) con el lienzo en unidades de la lámina (1600 × 900).
   t(k): segundos desde que empezó el paso k de la lámina (−1 si no ha llegado; Infinity si se llegó saltando, o sea ya terminado).
   api.vivo(k): el paso k se está viendo en vivo (para los sonidos). */
var Esc = (function(){
  var SERIF = "'LM Roman', 'Latin Modern Roman', 'Computer Modern', Georgia, serif";
  var C = {tinta:'#1b1b1b', gris:'#7a7a7a', grisc:'#b4b4b4', linea:'#e4e4e4', azul:'#2f6fd0', magenta:'#e01fbf',
           oro:'#c27a12', naranja:'#e2701b', rojo:'#d33f33', verde:'#3d9a3a'};
  function azar(seed){ return function(){ seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function normal(r){ return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); }
  function gauss(x, m, s){ var z = (x - m) / s; return Math.exp(-.5 * z * z) / (s * 2.5066282746); }
  function suave(k){ if (!(k > 0)) return 0; if (k >= 1) return 1; return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function lineal(k){ return k > 0 ? Math.min(1, k) : 0; }

  function crear(id, dibujar){
    var cv = document.getElementById(id);
    if (!cv) return null;
    var c = cv.getContext('2d'), sl = cv.closest('.slide');
    var pasos = Array.prototype.slice.call(sl.querySelectorAll('[data-b]'));
    var maxB = 0; pasos.forEach(function(el){ maxB = Math.max(maxB, +el.dataset.b); });
    var paso = -1, inicio = [];
    function leer(){ var b = -1; pasos.forEach(function(el){ if (el.classList.contains('on')) b = Math.max(b, +el.dataset.b); }); return b; }
    function actualizar(){
      var b = leer(), ahora = performance.now();
      if (b === paso) return;
      for (var k = 0; k <= maxB; k++){
        if (k > b) inicio[k] = undefined;
        else if (k === b && b === paso + 1 && sl.classList.contains('active')) inicio[k] = ahora;
        else if (inicio[k] === undefined || k === b) inicio[k] = -Infinity;
      }
      paso = b;
      arrancar();
    }
    function t(k){ return inicio[k] === undefined ? -1 : (performance.now() - inicio[k]) / 1000; }
    var api = {cv: cv, sl: sl, vivo: function(k){ return inicio[k] !== undefined && isFinite(inicio[k]); }};
    function pintar(){
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.clearRect(0, 0, 1600, 900);
      c.lineCap = 'round'; c.lineJoin = 'round';
      dibujar(c, t, api);
    }
    var corriendo = false;
    function cuadro(){ if (!sl.classList.contains('active')){ corriendo = false; return; } pintar(); requestAnimationFrame(cuadro); }
    function arrancar(){ pintar(); if (!corriendo && sl.classList.contains('active')){ corriendo = true; requestAnimationFrame(cuadro); } }
    var mo = new MutationObserver(actualizar);
    pasos.forEach(function(el){ mo.observe(el, {attributes: true, attributeFilter: ['class']}); });
    new MutationObserver(arrancar).observe(sl, {attributes: true, attributeFilter: ['class']});
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(pintar);
    actualizar();
    return api;
  }

  function texto(c, s, x, y, tam, color, alfa, al, estilo){
    if (!(alfa > .003)) return;
    c.save(); c.globalAlpha = Math.min(1, alfa); c.fillStyle = color; c.font = (estilo ? estilo + ' ' : '') + tam + 'px ' + SERIF;
    c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); c.restore();
  }
  function flecha(c, x0, y0, x1, y1, color, ancho, alfa, punta){
    if (!(alfa > .003)) return;
    var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 1) return;
    var ux = dx / L, uy = dy / L, p = punta || Math.max(9, ancho * 3.4);
    c.save(); c.globalAlpha = Math.min(1, alfa); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = ancho; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - ux * p * .7, y1 - uy * p * .7); c.stroke();
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - ux * p - uy * p * .5, y1 - uy * p + ux * p * .5);
    c.lineTo(x1 - ux * p + uy * p * .5, y1 - uy * p - ux * p * .5); c.closePath(); c.fill();
    c.restore();
  }
  function equis(c, x, y, r, color, ancho, alfa){
    if (!(alfa > .003)) return;
    c.save(); c.globalAlpha = Math.min(1, alfa); c.strokeStyle = color; c.lineWidth = ancho;
    c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); c.restore();
  }
  function punto(c, x, y, r, relleno, borde, alfa){
    if (!(alfa > .003)) return;
    c.save(); c.globalAlpha = Math.min(1, alfa); c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI);
    if (relleno){ c.fillStyle = relleno; c.fill(); }
    if (borde){ c.strokeStyle = borde; c.lineWidth = 1.6; c.stroke(); }
    c.restore();
  }
  /* un brillo verde alrededor del estado actual (como en las figuras de Betancourt) */
  function brillo(c, x, y, r, alfa){
    if (!(alfa > .003)) return;
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(40,220,40,.85)'); g.addColorStop(.35, 'rgba(40,220,40,.45)'); g.addColorStop(1, 'rgba(40,220,40,0)');
    c.save(); c.globalAlpha = Math.min(1, alfa); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fill(); c.restore();
  }

  /* una banda (el conjunto típico) alrededor de la curva r = R(φ), con grosor s: log π = −(r − R(φ))² / 2s² */
  function banda(a, b, p, s, ond){
    function R(f){ var cc = Math.abs(Math.cos(f) / a), d = Math.abs(Math.sin(f) / b);
      return Math.pow(Math.pow(cc, p) + Math.pow(d, p), -1 / p) * (1 + (ond || 0) * Math.sin(3 * f + .7)); }
    function logp(x, y){ var r = Math.hypot(x, y), f = Math.atan2(y, x), d = r - R(f); return -d * d / (2 * s * s); }
    return {R: R, logp: logp, s: s};
  }
  /* la banda pintada en una imagen: cx, cy, S llevan unidades a la lámina (y hacia arriba); [x0, y0, w, h] es el rectángulo a cubrir */
  function imagenBanda(B, cx, cy, S, x0, y0, w, h, rgb, alfaMax){
    var cv = document.createElement('canvas'), k = 2; cv.width = w * k; cv.height = h * k;
    var c = cv.getContext('2d'), img = c.createImageData(cv.width, cv.height), d = img.data;
    for (var j = 0; j < cv.height; j++) for (var i = 0; i < cv.width; i++){
      /* bordes nítidos: la banda es |distancia| ≤ 1.5 s, rellena suave y con un borde de ~1.4 px; el borde se suaviza solo un píxel */
      var X = (x0 + i / k - cx) / S, Y = (cy - (y0 + j / k)) / S, o = 4 * (j * cv.width + i);
      var dist = Math.sqrt(Math.max(0, -2 * B.s * B.s * B.logp(X, Y))) * S * k, W = 1.5 * B.s * S * k, LB = 2.8;
      var dentro = Math.max(0, Math.min(1, W - dist + .5)), borde = Math.max(0, Math.min(1, LB - Math.abs(W - LB / 2 - dist) + .5));
      var al = Math.max(dentro * .38, borde) * Math.min(1, alfaMax / .75);
      d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = Math.round(255 * al);
    }
    c.putImageData(img, 0, 0);
    return cv;
  }
  /* Metropolis con propuesta gaussiana; guarda también las propuestas */
  function metropolis(logp, x0, y0, paso, M, seed){
    var r = azar(seed), x = x0, y = y0, lp = logp(x, y), out = [];
    for (var k = 0; k < M; k++){
      var nx = x + paso * normal(r), ny = y + paso * normal(r), nl = logp(nx, ny), ok = Math.log(r()) < nl - lp;
      out.push({x: x, y: y, px: nx, py: ny, ok: ok});
      if (ok){ x = nx; y = ny; lp = nl; }
    }
    out.push({x: x, y: y});
    return out;
  }

  /* ── sonido de monedas (Web Audio, sin archivos). El navegador solo deja sonar después de una tecla o un clic. ── */
  var ctx = null;
  function despertar(){
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) {}
  }
  ['keydown', 'pointerdown', 'touchstart'].forEach(function(ev){ document.addEventListener(ev, despertar, true); });
  /* tipo 0: una monedita (un clic agudo y corto: muchas seguidas suenan «trrrr») · 1: una moneda grande · 2: una moneda normal */
  function moneda(tipo){
    if (!ctx || ctx.state !== 'running') return;
    var t0 = ctx.currentTime, notas, dur, vol, sep;
    if (tipo === 0){ notas = [1700 + Math.random() * 1100]; dur = .04; vol = .035; sep = 0; }
    else if (tipo === 1){ notas = [988, 1319, 1976]; dur = .55; vol = .11; sep = .085; }
    else { notas = [988 * (1 + .03 * (Math.random() - .5)), 1319]; dur = .2; vol = .06; sep = .06; }
    notas.forEach(function(f, i){
      var o = ctx.createOscillator(), g = ctx.createGain(), ti = t0 + i * sep;
      o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0, ti); g.gain.linearRampToValueAtTime(vol, ti + .004); g.gain.exponentialRampToValueAtTime(.0001, ti + dur);
      o.connect(g); g.connect(ctx.destination); o.start(ti); o.stop(ti + dur + .03);
    });
  }

  /* la moneda en pixel art (14 × 14), para dibujarla en cualquier escena */
  var SPRITE = ['....kkkkkk....', '..kkwlllllkk..', '.kwllyyyyyyok.', '.klyyyyyyyyok.', 'kwyyyyloyyyyok', 'klyyyyloyyyyok', 'klyyyyloyyyyok',
                'klyyyyloyyyyok', 'klyyyyloyyyyok', 'klyyyyloyyyook', '.kyyyyyyyyook.', '.kyyyyyyyoook.', '..kkooooookk..', '....kkkkkk....'];
  var PAL = {k: '#4a2a00', o: '#c27a12', y: '#f5b800', l: '#ffdf5e', w: '#fff6c8'}, hoja = null;
  function spriteMoneda(c, x, y, R, alfa){
    if (!hoja){ hoja = document.createElement('canvas'); hoja.width = hoja.height = 14; var g = hoja.getContext('2d');
      SPRITE.forEach(function(fila, j){ for (var i = 0; i < 14; i++){ var ch = fila[i]; if (PAL[ch]){ g.fillStyle = PAL[ch]; g.fillRect(i, j, 1, 1); } } }); }
    if (!(alfa > .003) || R <= 0) return;
    c.save(); c.globalAlpha = Math.min(1, alfa); c.imageSmoothingEnabled = false; c.drawImage(hoja, x - R, y - R, 2 * R, 2 * R); c.restore();
  }

  return {C: C, SERIF: SERIF, azar: azar, normal: normal, gauss: gauss, suave: suave, lineal: lineal, crear: crear,
          texto: texto, flecha: flecha, equis: equis, punto: punto, brillo: brillo, banda: banda, imagenBanda: imagenBanda,
          metropolis: metropolis, moneda: moneda, spriteMoneda: spriteMoneda};
})();
