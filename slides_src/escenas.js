/* ── Escenas de «Dispositivos de E/S» ──
   Azul = bloque, magenta = carácter. Cada escena se dibuja en unidades de la lámina (1600 × 900). */
(function(){
'use strict';
var C = Esc.C, S = Esc.suave, SERIF = Esc.SERIF;
var MONO = "'LM Mono', 'Latin Modern Mono', ui-monospace, Menlo, monospace";
var AZUL_L = '#e6eefb', MAG = C.magenta, NAR_L = '#fde6d2';
var POOL = 'aQ7%k#3xLm@9zR2&eT5?wP8!';

/* segundos desde el paso k; si se llegó saltando, un tiempo grande (las entradas ya terminaron y los bucles siguen) */
function tiempo(t, k){ var s = t(k); if (s < 0) return -1; return isFinite(s) ? s : 1000 + performance.now() / 1000; }
function lerp(a, b, k){ return a + (b - a) * k; }
function c01(k){ return k < 0 ? 0 : k > 1 ? 1 : k; }
function mod(a, n){ return ((a % n) + n) % n; }
function hash(n){ n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16; return n >>> 0; }

function rr(c, x, y, w, h, r){
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function caja(c, x, y, w, h, r, relleno, borde, grosor, alfa){
  if (!(alfa > .003)) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); rr(c, x, y, w, h, r);
  if (relleno){ c.fillStyle = relleno; c.fill(); }
  if (borde){ c.strokeStyle = borde; c.lineWidth = grosor || 3; c.stroke(); }
  c.restore();
}
/* un bloque: rectángulo azul con unas líneas de «datos»; op.escala lo agranda desde su centro */
function bloque(c, x, y, w, h, alfa, op){
  if (!(alfa > .003)) return;
  op = op || {};
  var e = op.escala == null ? 1 : op.escala, borde = op.borde || C.azul;
  c.save(); c.globalAlpha = Math.min(1, alfa);
  c.translate(x + w / 2, y + h / 2); c.scale(e, e); c.translate(-w / 2, -h / 2);
  rr(c, 0, 0, w, h, Math.min(12, w * .1)); c.fillStyle = op.relleno || AZUL_L; c.fill();
  if (op.tinte > .003){ c.save(); c.globalAlpha *= op.tinte; c.fillStyle = op.colorTinte || NAR_L; c.fill(); c.restore(); }
  c.lineWidth = op.grosor || 3; c.strokeStyle = borde; c.stroke();
  if (op.lineas !== false){
    var d = op.desde == null ? .3 : op.desde, sem = op.semilla || 0, n = 3;
    c.globalAlpha *= .32; c.lineWidth = Math.max(2.5, h * .05); c.lineCap = 'round';
    for (var i = 0; i < n; i++){
      var yy = lerp(h * d, h * .8, i / (n - 1)), largo = .45 + .35 * ((hash(sem * 7 + i) % 100) / 100);
      c.beginPath(); c.moveTo(w * .16, yy); c.lineTo(w * (.16 + .68 * largo), yy); c.stroke();
    }
  }
  c.restore();
}
function car(c, ch, x, y, tam, color, alfa, peso){
  if (!(alfa > .003)) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); c.fillStyle = color; c.font = (peso || '') + ' ' + tam + 'px ' + MONO;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x, y); c.restore();
}
/* cuánto se ve un carácter de un flujo cerca de los extremos [x0, x1] */
function borde(x, x0, x1, m){ return c01((x - x0) / m) * c01((x1 - x) / m); }
/* la entrada de una pieza: k de 0 a 1 tras un retraso */
function entrada(s, retraso, dur){ return s < 0 ? 0 : S((s - retraso) / (dur || .6)); }


/* ════════ 1 · Dos categorías ════════ */
Esc.crear('esc-dos', function(c, t){
  var a = tiempo(t, 0), b = tiempo(t, 1), d = tiempo(t, 2);
  var IZ = 440, DE = 1160;
  if (a >= 0){
    var k = entrada(a, 0, .6);
    caja(c, 590, 200, 420, 96, 16, '#fff', C.tinta, 3, k);
    Esc.texto(c, 'Dispositivos de E/S', 800, 250, 40, C.tinta, k);
    var k2 = entrada(a, .4, .7);
    if (k2 > .01){
      Esc.flecha(c, 700, 304, lerp(700, IZ + 30, k2), lerp(304, 410, k2), C.grisc, 4, 1);
      Esc.flecha(c, 900, 304, lerp(900, DE - 30, k2), lerp(304, 410, k2), C.grisc, 4, 1);
    }
  }
  /* bloque: una rejilla 4 × 3 */
  if (b >= 0){
    var tam = 68, gap = 14, x0 = IZ - (4 * tam + 3 * gap) / 2, y0 = 442;
    for (var j = 0; j < 3; j++) for (var i = 0; i < 4; i++){
      var q = entrada(b, (j * 4 + i) * .05, .45);
      bloque(c, x0 + i * (tam + gap), y0 + j * (tam + gap), tam, tam, q, {escala: .6 + .4 * q, semilla: j * 4 + i});
    }
    Esc.texto(c, 'de bloque', IZ, 740, 42, C.azul, entrada(b, .5, .6));
  }
  /* carácter: un flujo que corre */
  if (d >= 0){
    var X0 = DE - 190, W = 380, N = 9, g = W / N, v = 120, y = 558, kd = entrada(d, 0, .6);
    c.save(); c.globalAlpha = .5 * kd; c.strokeStyle = '#f3c3ea'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(X0, y - 46); c.lineTo(X0 + W, y - 46); c.moveTo(X0, y + 46); c.lineTo(X0 + W, y + 46); c.stroke(); c.restore();
    for (var n = 0; n < N; n++){
      var p = n * g - v * d, cyc = Math.floor(p / W), x = X0 + p - cyc * W;
      car(c, POOL[mod(n - cyc * N, POOL.length)], x, y, 50, MAG, kd * borde(x, X0, X0 + W, 60));
    }
    Esc.texto(c, 'de carácter', DE, 740, 42, MAG, entrada(d, .4, .6));
  }
});


/* ════════ 2 · Bloques de tamaño fijo, con dirección ════════ */
Esc.crear('esc-bloques', function(c, t){
  var a = tiempo(t, 0), b = tiempo(t, 1);
  if (a < 0) return;
  var W = 130, G = 22, x0 = 800 - (8 * W + 7 * G) / 2, Y = [300, 482];
  function pos(i){ return [x0 + (i % 8) * (W + G), Y[Math.floor(i / 8)]]; }
  for (var i = 0; i < 16; i++){
    var q = entrada(a, i * .045, .5), p = pos(i);
    bloque(c, p[0], p[1] - 30 * (1 - q), W, W, q, {semilla: i, desde: .5});
    if (b >= 0){
      var qb = entrada(b, .1 + i * .06, .45);
      car(c, String(i), p[0] + W / 2, p[1] + W * .3 + 8 * (1 - qb), 40, C.azul, qb);
    }
  }
  /* la medida del primer bloque */
  var km = entrada(a, .9, .5), p0 = pos(0), ym = p0[1] - 26;
  if (km > .003){
    c.save(); c.globalAlpha = km; c.strokeStyle = C.gris; c.lineWidth = 2;
    c.beginPath(); c.moveTo(p0[0], ym - 9); c.lineTo(p0[0], ym + 9); c.moveTo(p0[0] + W, ym - 9); c.lineTo(p0[0] + W, ym + 9);
    c.moveTo(p0[0] + 4, ym); c.lineTo(p0[0] + W - 4, ym); c.stroke(); c.restore();
    Esc.texto(c, '512 B', p0[0] + W / 2, ym - 26, 28, C.gris, km);
  }
  /* la misma medida recorre todos los bloques: todos son iguales */
  var g = (a - 1.5) / .26;
  if (g > 0){
    var idx = Math.min(15, Math.floor(g)), f = idx >= 15 ? 0 : S(g - idx), pa = pos(idx), pb = pos(Math.min(15, idx + 1));
    var al = g < 15 ? 1 : 1 - c01((g - 15) / 1.5);
    if (al > .003){
      var gx = lerp(pa[0], pb[0], f), gy = lerp(pa[1], pb[1], f);
      c.save(); c.globalAlpha = al; c.setLineDash([10, 8]); c.strokeStyle = C.naranja; c.lineWidth = 4;
      rr(c, gx - 7, gy - 7, W + 14, W + 14, 14); c.stroke(); c.restore();
    }
  }
  /* la dirección */
  if (b >= 0){
    var kb = entrada(b, 1.2, .6), pd = pos(13), xd = pd[0] + W / 2;
    Esc.flecha(c, xd, 712, xd, lerp(712, pd[1] + W + 14, kb), C.tinta, 3.5, kb);
    Esc.texto(c, 'dirección', xd, 742, 36, C.tinta, kb);
  }
});


/* ════════ 3 · Cada bloque se lee o escribe por separado ════════ */
Esc.crear('esc-acceso', function(c, t){
  var a = tiempo(t, 0);
  if (a < 0) return;
  var CO = 8, FI = 4, W = 118, H = 84, G = 14, x0 = 800 - (CO * W + (CO - 1) * G) / 2, y0 = 222;
  var SEQ = [13, 2, 27, 8, 19, 30, 5, 22, 11, 0, 25, 16], OPS = 'LELELLELELLE', P = 1.8, S0 = 1.1;
  var DEST = [800, 668];
  function pos(i){ return [x0 + (i % CO) * (W + G), y0 + Math.floor(i / CO) * (H + G)]; }
  function centro(i){ var p = pos(i); return [p[0] + W / 2, p[1] + H / 2]; }
  var u = a - S0, n = u >= 0 ? Math.floor(u / P) : -1, ph = u - n * P;

  /* lo recién escrito queda naranja un rato */
  var tinte = {};
  for (var m = n; m >= 0 && m > n - 6; m--){
    var L = SEQ.length, blk = SEQ[m % L];
    if (OPS[m % L] !== 'E') continue;
    var desde = u - (m * P + .45 + .6);
    if (desde >= 0) tinte[blk] = Math.max(tinte[blk] || 0, 1 - desde / 6);
  }
  for (var i = 0; i < CO * FI; i++){
    var q = entrada(a, (i % CO + Math.floor(i / CO)) * .05, .5), p = pos(i);
    bloque(c, p[0], p[1], W, H, q, {semilla: i, desde: .55, escala: .8 + .2 * q, tinte: tinte[i] || 0, borde: tinte[i] > .05 ? C.naranja : C.azul});
    Esc.texto(c, String(i), p[0] + 16, p[1] + 22, 20, C.gris, q * .9, 'left');
  }
  if (n < 0) return;

  var L2 = SEQ.length, cur = SEQ[n % L2], ant = n === 0 ? cur : SEQ[(n - 1) % L2], op = OPS[n % L2];
  var pc = pos(cur), pa = pos(ant), km = S(ph / .45);
  /* el cabezal salta directo al bloque: no recorre los de en medio */
  var hx = lerp(pa[0], pc[0], km), hy = lerp(pa[1], pc[1], km) - 46 * Math.sin(Math.PI * km) * (ant !== cur ? 1 : 0);
  caja(c, hx - 8, hy - 8, W + 16, H + 16, 14, null, C.naranja, 5, n === 0 ? c01(ph / .3) : 1);

  var e = (ph - .45) / 1.0, cc = centro(cur);
  var lectura = op === 'L', color = lectura ? C.azul : C.naranja;
  if (e > 0 && e < 1){
    if (lectura) caja(c, pc[0], pc[1], W, H, 12, 'rgba(47,111,208,.28)', null, 0, 1 - e);
    var kp = S(c01(e / .7)), de = lectura ? cc : DEST, a2 = lectura ? DEST : cc;
    var px = lerp(de[0], a2[0], kp), py = lerp(de[1], a2[1], kp);
    caja(c, px - 16, py - 11, 32, 22, 5, color, null, 0, 1 - c01((e - .7) / .3));
  }
  var kl = c01((ph - .3) / .25) * (1 - c01((ph - P + .25) / .25));
  Esc.texto(c, (lectura ? 'leer  #' : 'escribir  #') + cur, 800, 722, 38, color, kl);
});


/* ════════ 4 · Ejemplos de dispositivos de bloque ════════ */
Esc.crear('esc-ejbloque', function(c, t){
  var a = tiempo(t, 0);
  if (a < 0) return;
  var CX = [330, 800, 1270], CY = 470, NOM = ['disco duro', 'CD-ROM', 'memoria USB'];
  function pistas(cx, cy, radios, ancho, nsec, rot, luz, colorLuz){
    c.lineCap = 'butt'; c.lineWidth = ancho;
    var D = 2 * Math.PI / nsec;
    radios.forEach(function(r, j){
      for (var s = 0; s < nsec; s++){
        var a0 = rot + s * D + .05, encendido = luz && luz(j, s);
        c.strokeStyle = encendido ? (colorLuz || C.azul) : '#cddaf3';
        c.beginPath(); c.arc(cx, cy, r, a0, a0 + D - .1); c.stroke();
      }
    });
    c.lineCap = 'round';
  }
  for (var d = 0; d < 3; d++){
    var k = entrada(a, d * .45, .6), cx = CX[d];
    if (k < .003) continue;
    c.save(); c.globalAlpha = k; c.translate(cx, CY); c.scale(.9 + .1 * k, .9 + .1 * k); c.translate(-cx, -CY);
    if (d === 0){
      /* disco duro: la caja, el plato que gira con sus sectores y el brazo fijo; se ilumina el sector que pasa bajo la cabeza */
      rr(c, cx - 150, CY - 128, 300, 256, 18); c.fillStyle = '#f4f5f7'; c.fill(); c.strokeStyle = '#9a9a9a'; c.lineWidth = 3; c.stroke();
      var pcx = cx - 28, R = 108, rot = a * 1.1, th = -.42, D = 2 * Math.PI / 12;
      c.beginPath(); c.arc(pcx, CY, R, 0, 2 * Math.PI); c.fillStyle = '#eceff4'; c.fill(); c.strokeStyle = '#b4b4b4'; c.lineWidth = 2; c.stroke();
      var bajo = Math.floor(mod(th - rot, 2 * Math.PI) / D);
      pistas(pcx, CY, [46, 69, 92], 17, 12, rot, function(j, s){ return j === 1 && s === bajo; });
      c.beginPath(); c.arc(pcx, CY, 12, 0, 2 * Math.PI); c.fillStyle = '#9a9a9a'; c.fill();
      var tx = pcx + 69 * Math.cos(th), ty = CY + 69 * Math.sin(th), bx = cx + 116, by = CY + 96;
      c.strokeStyle = '#6f6f6f'; c.lineWidth = 9; c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, ty); c.stroke();
      c.beginPath(); c.arc(bx, by, 15, 0, 2 * Math.PI); c.fillStyle = '#8a8a8a'; c.fill();
      c.beginPath(); c.arc(tx, ty, 7, 0, 2 * Math.PI); c.fillStyle = C.naranja; c.fill();
    } else if (d === 1){
      /* CD-ROM: el disco con su brillo, pistas de sectores; el láser lee un sector y avanza de pista */
      var R2 = 122, rot2 = a * 2.2;
      c.beginPath(); c.arc(cx, CY, R2, 0, 2 * Math.PI); c.fillStyle = '#f2f3f6'; c.fill();
      if (c.createConicGradient){
        var g = c.createConicGradient(rot2 * .3, cx, CY);
        ['#cfe3ff', '#f7d6f0', '#fff1c4', '#d4f5dc', '#cfe3ff'].forEach(function(col, i){ g.addColorStop(i / 4, col); });
        c.save(); c.globalAlpha *= .7; c.fillStyle = g; c.beginPath(); c.arc(cx, CY, R2, 0, 2 * Math.PI); c.fill(); c.restore();
      }
      var pista = Math.floor(a * .9) % 6, D2 = 2 * Math.PI / 16, la = -Math.PI / 2;
      var bajo2 = Math.floor(mod(la - rot2, 2 * Math.PI) / D2);
      pistas(cx, CY, [48, 59, 70, 81, 92, 103], 7, 16, rot2, function(j, s){ return j === pista && s === bajo2; });
      c.strokeStyle = '#a9a9a9'; c.lineWidth = 2; c.beginPath(); c.arc(cx, CY, R2, 0, 2 * Math.PI); c.stroke();
      c.beginPath(); c.arc(cx, CY, 34, 0, 2 * Math.PI); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#c4c4c4'; c.stroke();
      c.beginPath(); c.arc(cx, CY, 15, 0, 2 * Math.PI); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#a9a9a9'; c.stroke();
      var lr = 48 + pista * 11, lx = cx, ly = CY - lr;
      c.beginPath(); c.arc(lx, ly, 6, 0, 2 * Math.PI); c.fillStyle = C.rojo; c.fill();
    } else {
      /* memoria USB: una rejilla de celdas; se ilumina la que se lee */
      rr(c, cx - 150, CY - 64, 232, 128, 20); c.fillStyle = '#f4f5f7'; c.fill(); c.strokeStyle = '#9a9a9a'; c.lineWidth = 3; c.stroke();
      rr(c, cx + 82, CY - 40, 74, 80, 4); c.fillStyle = '#e4e6ea'; c.fill(); c.stroke();
      c.fillStyle = '#9a9a9a'; c.fillRect(cx + 104, CY - 20, 14, 12); c.fillRect(cx + 104, CY + 8, 14, 12);
      var paso = Math.floor(a * 2.4), cel = hash(paso) % 18;
      for (var j = 0; j < 3; j++) for (var i = 0; i < 6; i++){
        var on = j * 6 + i === cel;
        rr(c, cx - 132 + i * 33, CY - 44 + j * 31, 27, 25, 4);
        c.fillStyle = on ? C.azul : AZUL_L; c.fill(); c.strokeStyle = on ? C.azul : '#b9cbee'; c.lineWidth = 2; c.stroke();
      }
      var led = (a * 2.4) % 1 < .5;
      c.beginPath(); c.arc(cx - 137, CY - 52, 5, 0, 2 * Math.PI); c.fillStyle = led ? C.verde : '#cfcfcf'; c.fill();
    }
    c.restore();
    Esc.texto(c, NOM[d], cx, 690, 38, C.tinta, entrada(a, d * .45 + .3, .5));
  }
});


/* ════════ 5 · El otro tipo: los bloques se deshacen en un flujo de caracteres ════════ */
Esc.crear('esc-morph', function(c, t){
  var a = tiempo(t, 0);
  if (a < 0) return;
  var TXT = 'un flujo de caracteres, uno tras otro, sin bloques y sin direcciones · ';
  var CO = 4, FI = 3, B = 96, G = 16, x0 = 800 - (CO * B + (CO - 1) * G) / 2, y0 = 300;
  var N = 36, X0 = 200, gap = 1200 / N, W = N * gap, Y = 470, T0 = 1.5, VUELO = .9, PAUSA = .035, TD = T0 + N * PAUSA + VUELO + .2, V = 80;
  var kb = 1 - c01((a - T0) / .8);
  for (var b = 0; b < CO * FI; b++){
    var q = entrada(a, b * .05, .5);
    bloque(c, x0 + (b % CO) * (B + G), y0 + Math.floor(b / CO) * (B + G), B, B, q * kb, {lineas: false, escala: .8 + .2 * q});
  }
  Esc.texto(c, 'bloque', 800, 680, 38, C.azul, entrada(a, .4, .5) * kb);

  var off = a > TD ? V * (a - TD) : 0, ke = S((a - TD) / 1.2);
  for (var i = 0; i < N; i++){
    var bi = Math.floor(i / 3), sx = x0 + (bi % CO) * (B + G) + B / 2 + (i % 3 - 1) * 26, sy = y0 + Math.floor(bi / CO) * (B + G) + B / 2;
    var f = S((a - T0 - i * PAUSA) / VUELO);
    if (a < TD){
      var tx = X0 + i * gap, x = lerp(sx, tx, f), y = lerp(sy, Y, f) - 120 * Math.sin(Math.PI * f) * (i % 2 ? .6 : 1);
      var tam = lerp(30, 42, f), q2 = entrada(a, bi * .05 + .2, .5);
      car(c, TXT[i], x, y, tam, C.azul, q2 * (1 - f));
      car(c, TXT[i], x, y, tam, MAG, q2 * f);
    } else {
      var p = i * gap - off, cyc = Math.floor(p / W), xm = X0 + p - cyc * W;
      car(c, TXT[mod(i - cyc * N, TXT.length)], xm, Y, 42, MAG, lerp(1, borde(xm, X0, X0 + W, 90), ke));
    }
  }
  Esc.texto(c, 'carácter', 800, 580, 38, MAG, S((a - TD + .4) / .6));
});


/* ════════ 6 · Envía o acepta un flujo de caracteres ════════ */
Esc.crear('esc-flujo', function(c, t){
  var a = tiempo(t, 0), b = tiempo(t, 1);
  if (a < 0) return;
  var k = entrada(a, 0, .6), XA = 386, XB = 1214, V = 250, DT = .3;
  caja(c, 120, 352, 250, 236, 20, '#fff', C.tinta, 3, k);
  caja(c, 1230, 352, 250, 236, 20, '#fff', C.tinta, 3, k);
  Esc.texto(c, 'dispositivo', 245, 470, 34, C.tinta, k);
  Esc.texto(c, 'proceso', 1355, 470, 34, C.tinta, k);
  function carril(s, y, derecha, sem){
    var n1 = Math.floor(s / DT), n0 = Math.max(0, n1 - Math.ceil((XB - XA) / V / DT) - 1);
    for (var n = n0; n <= n1; n++){
      var d = (s - n * DT) * V; if (d < 0 || d > XB - XA) continue;
      var x = derecha ? XA + d : XB - d;
      car(c, POOL[hash(n * 31 + sem) % POOL.length], x, y, 40, MAG, borde(x, XA, XB, 40));
    }
  }
  if (a > .4){
    var s1 = a - .4;
    carril(s1, 432, true, 1);
    Esc.flecha(c, XA + 20, 466, XB - 20, 466, '#f3c3ea', 3, entrada(a, .2, .5), 14);
    Esc.texto(c, 'envía', 800, 392, 30, C.gris, entrada(a, .6, .5));
  }
  if (b >= 0){
    carril(b, 528, false, 7);
    Esc.flecha(c, XB - 20, 562, XA + 20, 562, '#f3c3ea', 3, entrada(b, 0, .5), 14);
    Esc.texto(c, 'acepta', 800, 608, 30, C.gris, entrada(b, .3, .5));
  }
});


/* ════════ 7 · Sin dirección ni búsqueda ════════ */
Esc.crear('esc-sinbusqueda', function(c, t){
  var a = tiempo(t, 0), b = tiempo(t, 1), d = tiempo(t, 2);
  if (a < 0) return;
  var XC = 800, Y = 480, GAP = 54, V = 60, k = entrada(a, 0, .6), off = V * a;
  var n0 = Math.ceil((150 - XC + off) / GAP), n1 = Math.floor((1450 - XC + off) / GAP);
  for (var n = n0; n <= n1; n++){
    var x = XC + n * GAP - off, ch = POOL[hash(n * 13 + 5) % POOL.length], dx = x - XC, al, col = MAG, peso = '';
    if (Math.abs(dx) < GAP / 2){ al = 1; col = C.tinta; peso = 'bold'; }
    else if (dx > 0) { al = .32; col = C.gris; }          /* lo que todavía no llega */
    else al = Math.exp(dx / 70);                          /* lo que ya pasó se pierde */
    car(c, ch, x, Y, 46, col, al * k * borde(x, 150, 1450, 80), peso);
  }
  caja(c, XC - 34, Y - 48, 68, 96, 12, null, C.naranja, 4, k);
  Esc.texto(c, 'ahora', XC, Y + 82, 26, C.naranja, k);

  function salto(s, x1, txt, txtNo){
    if (s < 0) return;
    var kk = S(s / .9), x0 = XC, y0 = Y - 56, yc = Y - 260, M = 40, y1 = Y - 40;
    c.save(); c.setLineDash([12, 10]); c.strokeStyle = C.tinta; c.lineWidth = 3; c.beginPath();
    for (var i = 0; i <= M * kk; i++){
      var u = i / M, px = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * ((x0 + x1) / 2) + u * u * x1,
          py = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * yc + u * u * y1;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke(); c.restore();
    Esc.texto(c, txt, (x0 + x1) / 2, .25 * y0 + .5 * yc + .25 * y1 - 40, 30, C.tinta, entrada(s, .1, .5));
    var kx = entrada(s, .9, .35);
    Esc.equis(c, x1, Y, 30 * (.6 + .4 * kx), C.rojo, 7, kx);
    Esc.texto(c, txtNo, x1, Y + 82, 32, C.rojo, entrada(s, 1.1, .5));
  }
  salto(b, 430, '¿ir a la dirección 42?', 'sin dirección');
  salto(d, 1170, '¿buscar 30 adelante?', 'sin búsqueda');
});


/* ════════ 8 · Ejemplos de dispositivos de carácter ════════ */
Esc.crear('esc-ejcaracter', function(c, t){
  var a = tiempo(t, 0);
  if (a < 0) return;
  var CX = [330, 800, 1270], CY = 490, NOM = ['impresora', 'interfaz de red', 'ratón'];
  for (var d = 0; d < 3; d++){
    var k = entrada(a, d * .45, .6), cx = CX[d], s = a - d * .45;
    if (k < .003) continue;
    c.save(); c.globalAlpha = k;
    if (d === 0){
      /* impresora: el papel sale mientras se imprime carácter por carácter */
      var LIN = ['hola mundo', 'esto llega', 'de a un', 'carácter', 'a la vez,', 'en orden', 'y sin volver'];
      var LT = 1.0, ciclo = LIN.length * LT + 1.2, u = mod(Math.max(0, s), ciclo), Lc = Math.min(LIN.length - 1, Math.floor(u / LT));
      var prog = c01((u - Lc * LT) / (LT * .8)), fin = u > LIN.length * LT;
      var nchar = fin ? LIN[Lc].length : Math.floor(prog * LIN[Lc].length);
      var slot = CY - 20, alto = 30 + Lc * 24 + (fin ? 24 * S((u - LIN.length * LT) / .4) : 0);
      var subida = fin ? S((u - LIN.length * LT - .5) / .6) : 0;
      c.save(); c.beginPath(); c.rect(cx - 140, 120, 280, slot - 120); c.clip();
      c.translate(0, -subida * 260);
      rr(c, cx - 92, slot - alto, 184, alto + 20, 3); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#c9c9c9'; c.lineWidth = 2; c.stroke();
      for (var j = 0; j <= Lc; j++){
        var txt = j < Lc ? LIN[j] : LIN[j].slice(0, nchar);
        c.fillStyle = C.tinta; c.font = '19px ' + MONO; c.textAlign = 'left'; c.textBaseline = 'middle';
        c.fillText(txt, cx - 78, slot - 16 - (Lc - j) * 24 - (fin ? 24 * S((u - LIN.length * LT) / .4) : 0));
      }
      c.restore();
      rr(c, cx - 135, slot, 270, 112, 16); c.fillStyle = '#f4f5f7'; c.fill(); c.strokeStyle = '#9a9a9a'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = '#6f6f6f'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx - 98, slot); c.lineTo(cx + 98, slot); c.stroke();
      var hx = cx - 74 + nchar * 11.4;
      c.fillStyle = MAG; c.fillRect(hx - 7, slot - 4, 14, 10);
      rr(c, cx - 100, slot + 112, 200, 14, 4); c.fillStyle = '#e4e6ea'; c.fill(); c.strokeStyle = '#9a9a9a'; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.arc(cx + 104, slot + 30, 6, 0, 2 * Math.PI); c.fillStyle = fin ? '#cfcfcf' : C.verde; c.fill();
    } else if (d === 1){
      /* interfaz de red: la tarjeta, el cable y la red; los bits van y vienen */
      rr(c, cx - 175, CY - 70, 100, 140, 10); c.fillStyle = '#eef6ee'; c.fill(); c.strokeStyle = C.verde; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#9fc89d'; c.fillRect(cx - 160, CY - 50, 36, 36); c.fillRect(cx - 160, CY + 4, 22, 14); c.fillRect(cx - 132, CY + 4, 22, 14);
      rr(c, cx - 98, CY - 18, 30, 36, 4); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#6f6f6f'; c.lineWidth = 2; c.stroke();
      var gx = cx + 150, R = 44;
      c.beginPath(); c.arc(gx, CY, R, 0, 2 * Math.PI); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#6f6f6f'; c.lineWidth = 3; c.stroke();
      c.lineWidth = 2; c.beginPath(); c.ellipse(gx, CY, R * .45, R, 0, 0, 2 * Math.PI); c.moveTo(gx - R, CY); c.lineTo(gx + R, CY);
      c.moveTo(gx - R * .87, CY - R * .5); c.lineTo(gx + R * .87, CY - R * .5); c.moveTo(gx - R * .87, CY + R * .5); c.lineTo(gx + R * .87, CY + R * .5); c.stroke();
      var XA = cx - 68, XB = gx - R;
      c.strokeStyle = '#6f6f6f'; c.lineWidth = 5; c.beginPath(); c.moveTo(XA, CY); c.lineTo(XB, CY); c.stroke();
      var V = 110, DT = .2;
      [[1, CY - 24], [0, CY + 26]].forEach(function(cfg){
        var n1 = Math.floor(Math.max(0, s) / DT);
        for (var n = Math.max(0, n1 - 12); n <= n1; n++){
          var dd = (s - n * DT) * V; if (dd < 0 || dd > XB - XA) continue;
          var x = cfg[0] ? XA + dd : XB - dd;
          car(c, String(hash(n * 17 + cfg[0]) % 2), x, cfg[1], 24, MAG, borde(x, XA, XB, 18));
        }
      });
    } else {
      /* ratón: se mueve en un ocho y cada movimiento sale como un carácter (una flecha) */
      var w = 1.3, mx = cx + 60 * Math.sin(w * s), my = CY - 60 + 34 * Math.sin(2 * w * s);
      c.save(); c.strokeStyle = '#d9d9d9'; c.lineWidth = 3; c.beginPath();
      for (var i = 0; i <= 30; i++){ var ts = s - i * .04; var x2 = cx + 60 * Math.sin(w * ts), y2 = CY - 60 + 34 * Math.sin(2 * w * ts);
        if (i === 0) c.moveTo(x2, y2); else c.lineTo(x2, y2); }
      c.stroke(); c.restore();
      c.beginPath(); c.ellipse(mx, my, 30, 44, 0, 0, 2 * Math.PI); c.fillStyle = '#f4f5f7'; c.fill(); c.strokeStyle = '#6f6f6f'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(mx - 30, my - 8); c.lineTo(mx + 30, my - 8); c.moveTo(mx, my - 44); c.lineTo(mx, my - 8); c.lineWidth = 2; c.stroke();
      var FL = ['→', '↗', '↑', '↖', '←', '↙', '↓', '↘'], XA2 = cx - 150, XB2 = cx + 150, Y2 = CY + 76, V2 = 90, DT2 = .45;
      c.strokeStyle = '#f3c3ea'; c.lineWidth = 2; c.beginPath(); c.moveTo(XA2, Y2 + 24); c.lineTo(XB2, Y2 + 24); c.stroke();
      var n12 = Math.floor(Math.max(0, s) / DT2);
      for (var n2 = Math.max(0, n12 - 12); n2 <= n12; n2++){
        var te = n2 * DT2, dd2 = (s - te) * V2; if (dd2 < 0 || dd2 > XB2 - XA2) continue;
        var vx = Math.cos(w * te), vy = 2 * 34 / 60 * Math.cos(2 * w * te), ang = Math.atan2(-vy, vx);
        var sym = FL[mod(Math.round(ang / (Math.PI / 4)), 8)], x3 = XB2 - dd2;
        Esc.texto(c, sym, x3, Y2, 34, MAG, borde(x3, XA2, XB2, 30));
      }
    }
    c.restore();
    Esc.texto(c, NOM[d], cx, 690, 38, C.tinta, entrada(a, d * .45 + .3, .5));
  }
});

})();

/* ════════════════════════ INTERRUPCIONES ════════════════════════
   Naranja = la señal de interrupción. La tarjeta principal es la misma en varias láminas. */
(function(){
'use strict';
var C = Esc.C, S = Esc.suave, SERIF = Esc.SERIF;
var MONO = "'LM Mono', 'Latin Modern Mono', ui-monospace, Menlo, monospace";
var NAR = C.naranja;
function tiempo(t, k){ var s = t(k); if (s < 0) return -1; return isFinite(s) ? s : 1000 + performance.now() / 1000; }
function lerp(a, b, k){ return a + (b - a) * k; }
function c01(k){ return k < 0 ? 0 : k > 1 ? 1 : k; }
function entrada(s, r, d){ return s < 0 ? 0 : S((s - r) / (d || .6)); }
function rr(c, x, y, w, h, r){
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function brilloNar(c, x, y, r, alfa){
  if (!(alfa > .003)) return;
  var g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(226,112,27,.9)'); g.addColorStop(.35, 'rgba(226,112,27,.4)'); g.addColorStop(1, 'rgba(226,112,27,0)');
  c.save(); c.globalAlpha = Math.min(1, alfa); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fill(); c.restore();
}
/* un trozo de una poligonal: de 0 a la fracción f de su largo; devuelve el punto final */
function poli(c, P, f){
  var L = 0, i; for (i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i-1][0], P[i][1] - P[i-1][1]);
  var falta = L * c01(f), fin = P[0];
  c.beginPath(); c.moveTo(P[0][0], P[0][1]);
  for (i = 1; i < P.length && falta > 0; i++){
    var l = Math.hypot(P[i][0] - P[i-1][0], P[i][1] - P[i-1][1]), k = Math.min(1, falta / l);
    fin = [lerp(P[i-1][0], P[i][0], k), lerp(P[i-1][1], P[i][1], k)]; c.lineTo(fin[0], fin[1]); falta -= l;
  }
  return fin;
}
function chip(c, x, y, w, h, alfa, brillo){
  if (!(alfa > .003)) return;
  c.save(); c.globalAlpha = Math.min(1, alfa);
  c.fillStyle = '#8d9096';
  for (var i = 0; i < 6; i++){ var px = x + 18 + i * (w - 36) / 5 - 5; c.fillRect(px, y - 12, 10, 12); c.fillRect(px, y + h, 10, 12); }
  rr(c, x, y, w, h, 10); c.fillStyle = '#33363b'; c.fill();
  if (brillo > .003){ c.lineWidth = 6; c.strokeStyle = 'rgba(226,112,27,' + Math.min(1, brillo) + ')'; c.stroke(); }
  c.restore();
}

/* ── la tarjeta principal ── */
var LIN = [360, 420, 480, 540], LX0 = 400, CHIP = [1080, 320, 190, 280], CPU = [1352, 392, 150, 140];
var DEV = [{n: 'disco', y: 280, irq: 2, xs: 412}, {n: 'teclado', y: 450, irq: 1, xs: 432}, {n: 'impresora', y: 620, irq: 3, xs: 452}];
function ruta(d){ return [[370, d.y], [d.xs, d.y], [d.xs, LIN[d.irq]], [CHIP[0], LIN[d.irq]]]; }
/* st: arma (0–1 por pieza: placa, lineas, devs, chip, cpu, flecha), suLinea (azul), senal (0–1 la señal del disco), alto (la línea queda arriba),
   chipBrillo, cpuBrillo, flecha (0–1 la flecha controlador → CPU, en naranja si st.flechaNar), badge (el «!» del disco) */
function placa(c, st){
  var A = st.arma || {};
  function a(k){ return A[k] == null ? 1 : A[k]; }
  /* la placa */
  if (a('placa') > .003){
    c.save(); c.globalAlpha = a('placa'); rr(c, 392, 236, 1138, 468, 22); c.fillStyle = '#f1f6ef'; c.fill();
    c.strokeStyle = '#c9dcc4'; c.lineWidth = 2; c.stroke(); c.restore();
    Esc.texto(c, 'tarjeta principal', 1512, 682, 24, '#7fa178', a('placa'), 'right', 'italic');
  }
  /* las líneas del bus */
  var kl = a('lineas');
  if (kl > .003){
    c.save(); c.strokeStyle = '#a9b3a6'; c.lineWidth = 4;
    LIN.forEach(function(y, i){ var k = c01(kl * 1.3 - i * .1); if (k <= 0) return; c.beginPath(); c.moveTo(LX0, y); c.lineTo(lerp(LX0, CHIP[0], k), y); c.stroke(); });
    c.restore();
  }
  /* los dispositivos, con su cable a su línea */
  DEV.forEach(function(d, i){
    var k = c01(a('devs') * 1.4 - i * .2);
    if (k <= .003) return;
    c.save(); c.globalAlpha = k; rr(c, 130, d.y - 48, 240, 96, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.tinta; c.lineWidth = 3; c.stroke(); c.restore();
    Esc.texto(c, d.n, 250, d.y, 32, C.tinta, k);
    c.save(); c.strokeStyle = '#a9b3a6'; c.lineWidth = 4; poli(c, ruta(d).slice(0, 3), c01(k * 1.2 - .2)); c.stroke();
    if (k > .9){ c.beginPath(); c.arc(d.xs, LIN[d.irq], 7, 0, 2 * Math.PI); c.fillStyle = '#a9b3a6'; c.fill(); }
    c.restore();
  });
  /* su línea (la del disco) en azul */
  if (st.suLinea > .003){
    c.save(); c.globalAlpha = st.suLinea; c.strokeStyle = C.azul; c.lineWidth = 7; poli(c, ruta(DEV[0]), 1); c.stroke(); c.restore();
  }
  /* la señal: la línea sube y se pinta de naranja hasta el frente */
  if (st.senal > 0){
    c.save(); c.strokeStyle = NAR; c.lineWidth = 8; c.shadowColor = 'rgba(226,112,27,.6)'; c.shadowBlur = 14;
    var fin = poli(c, ruta(DEV[0]), st.senal); c.stroke(); c.restore();
    if (st.senal < 1) brilloNar(c, fin[0], fin[1], 34, 1);
  }
  /* el controlador */
  var kc = a('chip');
  chip(c, CHIP[0], CHIP[1], CHIP[2], CHIP[3], kc, st.chipBrillo || 0);
  LIN.forEach(function(y, i){
    var on = i === 2 && st.pin > .003;
    Esc.texto(c, 'IRQ' + i, CHIP[0] + 18, y, 20, on ? '#ffb27a' : '#c9ccd2', kc, 'left');
    if (on) brilloNar(c, CHIP[0], y, 30 * st.pin, st.pin);
  });
  Esc.texto(c, 'controlador de', CHIP[0] + CHIP[2] / 2, CHIP[1] + CHIP[3] + 38, 26, C.tinta, kc);
  Esc.texto(c, 'interrupciones', CHIP[0] + CHIP[2] / 2, CHIP[1] + CHIP[3] + 68, 26, C.tinta, kc);
  /* la CPU */
  var kp = a('cpu');
  chip(c, CPU[0], CPU[1], CPU[2], CPU[3], kp, st.cpuBrillo || 0);
  Esc.texto(c, 'CPU', CPU[0] + CPU[2] / 2, CPU[1] + CPU[3] / 2, 38, '#fff', kp);
  var kf = st.flecha == null ? a('flecha') : st.flecha;
  if (kf > .003){
    var y = CPU[1] + CPU[3] / 2;
    Esc.flecha(c, CHIP[0] + CHIP[2] + 6, y, lerp(CHIP[0] + CHIP[2] + 6, CPU[0] - 8, kf), y, st.flechaNar ? NAR : '#8d9096', st.flechaNar ? 6 : 4, 1);
  }
  /* el «!» del disco */
  if (st.badge > .003){
    var bx = 360, by = DEV[0].y - 46;
    c.save(); c.globalAlpha = Math.min(1, st.badge); c.beginPath(); c.arc(bx, by, 20, 0, 2 * Math.PI); c.fillStyle = NAR; c.fill(); c.restore();
    Esc.texto(c, '!', bx, by + 1, 28, '#fff', st.badge, 'center', 'bold');
  }
}

/* ════════ 1 · A nivel de hardware ════════ */
Esc.crear('esc-int-hw', function(c, t){
  var a = tiempo(t, 0);
  if (a < 0) return;
  placa(c, {arma: {placa: entrada(a, 0, .6), lineas: c01((a - .4) / 1.1), devs: c01((a - 1.1) / 1.2), chip: entrada(a, 1.9, .6),
                   cpu: entrada(a, 2.3, .6), flecha: entrada(a, 2.7, .6)}});
});

/* ════════ 2 · Al terminar, el dispositivo produce una interrupción (si el SO las habilitó) ════════ */
var habil = true, palanca = 0;
(function(){
  var b = document.getElementById('int-interruptor');
  if (b) b.addEventListener('click', function(e){ e.stopPropagation(); habil = !habil; b.setAttribute('aria-pressed', String(habil)); });
})();
Esc.crear('esc-int-fin', function(c, t){
  var a = tiempo(t, 0), b = tiempo(t, 1);
  if (a < 0) return;
  var k = entrada(a, 0, .6), DX = 180, DY = 330, DW = 340, DH = 240, WY = 450, SX = 870, SX2 = 950, FX = 1400;
  palanca += ((habil ? 0 : 1) - palanca) * .18;

  /* el trabajo: una barra que se llena; luego ✓ */
  var prog, pulso = -1, P = 4.2;
  if (b < 0) prog = c01((a - .5) / 2.4);
  else {
    var ph = b % P;
    prog = ph < 1.9 ? 1 : c01((ph - 1.9) / 2.0);
    pulso = ph < 1.5 ? ph / 1.3 : -1;
  }
  var gira = prog < 1 ? a * 5 : 0;
  c.save(); c.globalAlpha = k; rr(c, DX, DY, DW, DH, 20); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.tinta; c.lineWidth = 3; c.stroke();
  var pcx = DX + DW / 2, pcy = DY + 92;
  c.beginPath(); c.arc(pcx, pcy, 60, 0, 2 * Math.PI); c.fillStyle = '#eceff4'; c.fill(); c.strokeStyle = '#b4b4b4'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = '#9aa7c2'; c.lineWidth = 4; c.beginPath(); c.moveTo(pcx, pcy); c.lineTo(pcx + 52 * Math.cos(gira), pcy + 52 * Math.sin(gira)); c.stroke();
  c.beginPath(); c.arc(pcx, pcy, 9, 0, 2 * Math.PI); c.fillStyle = '#9a9a9a'; c.fill();
  rr(c, DX + 40, DY + 186, DW - 80, 20, 10); c.fillStyle = '#e6e6e6'; c.fill();
  if (prog > 0){ rr(c, DX + 40, DY + 186, (DW - 80) * prog, 20, 10); c.fillStyle = prog < 1 ? C.azul : C.verde; c.fill(); }
  c.restore();
  Esc.texto(c, 'disco', pcx, DY - 34, 32, C.tinta, k);
  if (prog >= 1) Esc.texto(c, '✓', DX + DW + 30, DY + 196, 40, C.verde, 1);

  if (b < 0) return;
  var kb = entrada(b, 0, .6);
  /* el cable con el interruptor del SO */
  c.save(); c.globalAlpha = kb; c.strokeStyle = '#a9b3a6'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(DX + DW, WY); c.lineTo(SX, WY); c.moveTo(SX2, WY); c.lineTo(FX, WY); c.stroke();
  var ang = -.55 * palanca;
  c.strokeStyle = habil ? C.verde : C.rojo; c.lineWidth = 7;
  c.beginPath(); c.moveTo(SX, WY); c.lineTo(SX + (SX2 - SX) * Math.cos(ang), WY + (SX2 - SX) * Math.sin(ang)); c.stroke();
  [SX, SX2].forEach(function(x){ c.beginPath(); c.arc(x, WY, 8, 0, 2 * Math.PI); c.fillStyle = C.tinta; c.fill(); });
  c.restore();
  Esc.flecha(c, FX - 30, WY, FX + 40, WY, '#a9b3a6', 4, kb);
  Esc.texto(c, 'SO', (SX + SX2) / 2, WY - 92, 34, C.tinta, kb);
  Esc.texto(c, habil ? 'habilitadas' : 'deshabilitadas', (SX + SX2) / 2, WY + 58, 28, habil ? C.verde : C.rojo, kb);
  Esc.texto(c, '(clic para cambiar)', (SX + SX2) / 2, WY + 92, 20, C.grisc, kb);

  /* la interrupción viaja por el cable; si están deshabilitadas, se queda en el interruptor */
  if (pulso >= 0){
    var x = lerp(DX + DW, FX, c01(pulso)), alfa = 1;
    if (!habil && x > SX - 14){ x = SX - 14; alfa = Math.max(0, 1 - (pulso - (SX - 14 - DX - DW) / (FX - DX - DW)) * 2.2); }
    brilloNar(c, DX + DW, WY, 70 * c01(pulso * 4), 1 - c01(pulso * 4));
    brilloNar(c, x, WY, 40, alfa);
    Esc.punto(c, x, WY, 9, NAR, null, alfa);
  }
  var ph2 = b % P;
  if (habil) Esc.texto(c, 'interrupción', FX + 4, WY - 52, 38, NAR, c01((ph2 - 1.2) / .25) * (1 - c01((ph2 - 2.6) / .5)));
});

/* ════════ 3 · Impone una señal en su línea del bus ════════ */
Esc.crear('esc-int-linea', function(c, t){
  var a = tiempo(t, 0), b = tiempo(t, 1);
  if (a < 0) return;
  var azul = b < 0 ? entrada(a, .2, .5) * (.55 + .45 * Math.sin(a * 4) * Math.sin(a * 4)) : 1 - entrada(b, 0, .4);
  placa(c, {suLinea: azul, senal: b < 0 ? 0 : c01(b / 1.6), badge: b < 0 ? 0 : entrada(b, 0, .3)});
  Esc.texto(c, 'su línea: IRQ 2', 760, LIN[2] + 26, 24, C.azul, b < 0 ? entrada(a, .4, .5) : 1 - entrada(b, 0, .4));
  if (b >= 0) Esc.texto(c, 'señal', 760, LIN[2] + 26, 26, NAR, entrada(b, .6, .5));
});

/* ════════ 4 · El controlador la detecta y decide ════════ */
Esc.crear('esc-int-ctrl', function(c, t){
  var a = tiempo(t, 0), b = tiempo(t, 1);
  if (a < 0) return;
  var llega = c01((a - .2) / .9), det = entrada(a, 1.1, .4);
  var st = {senal: 1, badge: 1, pin: det * (.7 + .3 * Math.sin(a * 5)), chipBrillo: det * (.5 + .5 * Math.abs(Math.sin(a * 3)))};
  placa(c, st);
  /* un pulso más recorre la línea y entra al controlador */
  if (llega < 1){
    var P = ruta(DEV[0]); c.save(); var fin = poli(c, P, llega); c.restore();
    brilloNar(c, fin[0], fin[1], 40, 1);
  }
  /* ondas de «detectado» */
  for (var i = 0; i < 2; i++){
    var u = (a - 1.1 - i * .5) % 1.6;
    if (a > 1.1 + i * .5 && u < 1){ c.save(); c.globalAlpha = (1 - u) * .7; c.strokeStyle = NAR; c.lineWidth = 3;
      c.beginPath(); c.arc(CHIP[0], LIN[2], 20 + 60 * u, 0, 2 * Math.PI); c.stroke(); c.restore(); }
  }
  Esc.texto(c, 'detecta', CHIP[0] + CHIP[2] / 2, CHIP[1] - 46, 32, NAR, det * (b < 0 ? 1 : 1 - entrada(b, 0, .4)));

  if (b < 0) return;
  /* decide: piensa (…) y avisa a la CPU */
  var cx = CHIP[0] + CHIP[2] / 2, dx = CHIP[0] + 150, dy = CHIP[1] + CHIP[3] / 2, apaga = 1 - entrada(b, 1.6, .4);
  for (var j = 0; j < 3; j++) Esc.punto(c, dx, dy - 30 + j * 30, 8, '#fff', null, apaga * (.3 + .7 * Math.max(0, Math.sin(b * 6 - j * .9))));
  Esc.texto(c, 'decide', cx, CHIP[1] - 46, 32, C.tinta, entrada(b, .2, .5));
  var kf = entrada(b, 1.6, .5);
  if (kf > .003){
    var y = CPU[1] + CPU[3] / 2;
    Esc.flecha(c, CHIP[0] + CHIP[2] + 6, y, lerp(CHIP[0] + CHIP[2] + 6, CPU[0] - 8, kf), y, NAR, 7, 1);
    c.save(); rr(c, CPU[0], CPU[1], CPU[2], CPU[3], 10); c.lineWidth = 6;
    c.strokeStyle = 'rgba(226,112,27,' + (entrada(b, 2.0, .3) * (.55 + .45 * Math.abs(Math.sin(b * 3)))) + ')'; c.stroke(); c.restore();
    Esc.texto(c, '¡interrupción 2!', CPU[0] + CPU[2] / 2, CPU[1] - 40, 28, NAR, entrada(b, 2.1, .4));
  }
});
})();

/* ════════════════════════ MÓDULO DE E/S ════════════════════════
   Azul = interfaz interna, naranja = lógica, verde = interfaz externa. El mismo diagrama en todas las láminas;
   cada una resalta su parte (las demás quedan tenues). */
(function(){
'use strict';
var C = Esc.C, S = Esc.suave;
var MONO = "'LM Mono', 'Latin Modern Mono', ui-monospace, Menlo, monospace";
var AZ_L = '#e6eefb', NA_L = '#fdf0e4', VE_L = '#e8f4e7';
function tiempo(t, k){ var s = t(k); if (s < 0) return -1; return isFinite(s) ? s : 1000 + performance.now() / 1000; }
function lerp(a, b, k){ return a + (b - a) * k; }
function c01(k){ return k < 0 ? 0 : k > 1 ? 1 : k; }
function entrada(s, r, d){ return s < 0 ? 0 : S((s - r) / (d || .6)); }
function rr(c, x, y, w, h, r){
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function caja(c, x, y, w, h, r, rel, bor, gr, alfa){
  if (!(alfa > .003)) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); rr(c, x, y, w, h, r);
  if (rel){ c.fillStyle = rel; c.fill(); } if (bor){ c.strokeStyle = bor; c.lineWidth = gr || 3; c.stroke(); } c.restore();
}
function linea(c, P, color, ancho, alfa){
  if (!(alfa > .003)) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); c.strokeStyle = color; c.lineWidth = ancho; c.beginPath(); c.moveTo(P[0][0], P[0][1]);
  for (var i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.stroke(); c.restore();
}
function enPoli(P, f){
  var L = [], tot = 0, i; for (i = 1; i < P.length; i++){ var l = Math.hypot(P[i][0] - P[i-1][0], P[i][1] - P[i-1][1]); L.push(l); tot += l; }
  var d = c01(f) * tot;
  for (i = 0; i < L.length; i++){ if (d <= L[i] || i === L.length - 1){ var k = c01(d / L[i]); return [lerp(P[i][0], P[i+1][0], k), lerp(P[i][1], P[i+1][1], k)]; } d -= L[i]; }
}
function paquete(c, x, y, color, alfa){ caja(c, x - 15, y - 10, 30, 20, 5, color, null, 0, alfa); }
function engrane(c, x, y, r, rot, color, alfa){
  if (!(alfa > .003)) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); c.translate(x, y); c.rotate(rot); c.beginPath();
  var n = 10;
  for (var i = 0; i < n * 2; i++){
    var a0 = i * Math.PI / n, ro = i % 2 ? r * .78 : r;
    c.lineTo(ro * Math.cos(a0 - .12), ro * Math.sin(a0 - .12)); c.lineTo(ro * Math.cos(a0 + .12 + Math.PI / n * 0), ro * Math.sin(a0 + .12));
  }
  c.closePath(); c.fillStyle = color; c.fill();
  c.beginPath(); c.arc(0, 0, r * .3, 0, 2 * Math.PI); c.fillStyle = '#fff'; c.fill(); c.restore();
}
/* el puerto de la interfaz externa, según el periférico */
function puerto(c, tipo, x, y, alfa){
  if (!(alfa > .003)) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); c.fillStyle = '#33363b'; c.strokeStyle = '#33363b'; c.lineWidth = 3;
  if (tipo === 'ps2'){ c.beginPath(); c.arc(x, y, 19, 0, 2 * Math.PI); c.fill(); c.fillStyle = '#c9ccd2';
    [[-8, -4], [8, -4], [-10, 6], [10, 6], [0, 9], [0, -10]].forEach(function(p){ c.beginPath(); c.arc(x + p[0], y + p[1], 2.6, 0, 2 * Math.PI); c.fill(); }); }
  else if (tipo === 'sata'){ c.fillRect(x - 24, y - 8, 48, 16); c.fillRect(x + 18, y - 8, 8, 24); c.fillStyle = '#c9ccd2'; c.fillRect(x - 18, y - 2, 34, 4); }
  else if (tipo === 'paralelo'){ c.beginPath(); c.moveTo(x - 30, y - 12); c.lineTo(x + 30, y - 12); c.lineTo(x + 24, y + 12); c.lineTo(x - 24, y + 12); c.closePath(); c.fill();
    c.fillStyle = '#c9ccd2'; for (var i = 0; i < 7; i++){ c.beginPath(); c.arc(x - 21 + i * 7, y - 4, 1.8, 0, 2 * Math.PI); c.fill(); } for (i = 0; i < 6; i++){ c.beginPath(); c.arc(x - 17.5 + i * 7, y + 5, 1.8, 0, 2 * Math.PI); c.fill(); } }
  else { rr(c, x - 22, y - 11, 44, 22, 3); c.fill(); c.fillStyle = '#c9ccd2'; c.fillRect(x - 16, y - 5, 32, 5); }
  c.restore();
}
function periferico(c, tipo, alfa){
  if (!(alfa > .003)) return;
  var x = 1410, y = 465;
  caja(c, 1295, 385, 230, 160, 18, '#fff', C.tinta, 3, alfa);
  c.save(); c.globalAlpha = Math.min(1, alfa); c.strokeStyle = '#6f6f6f'; c.fillStyle = '#e9ebef'; c.lineWidth = 3;
  if (tipo === 'teclado'){ rr(c, x - 80, y - 32, 160, 64, 8); c.fill(); c.stroke(); c.fillStyle = '#9aa0a8';
    for (var j = 0; j < 3; j++) for (var i = 0; i < 8; i++) c.fillRect(x - 72 + i * 18.5, y - 24 + j * 17, 13, 11); }
  else if (tipo === 'disco'){ rr(c, x - 60, y - 52, 120, 104, 10); c.fill(); c.stroke(); c.beginPath(); c.arc(x - 6, y, 36, 0, 2 * Math.PI); c.fillStyle = '#fff'; c.fill(); c.stroke();
    c.beginPath(); c.arc(x - 6, y, 6, 0, 2 * Math.PI); c.fillStyle = '#6f6f6f'; c.fill(); }
  else { c.fillStyle = '#fff'; c.fillRect(x - 44, y - 58, 88, 40); c.strokeRect(x - 44, y - 58, 88, 40); c.fillStyle = '#e9ebef';
    rr(c, x - 74, y - 22, 148, 62, 10); c.fill(); c.stroke(); c.beginPath(); c.arc(x + 54, y - 4, 5, 0, 2 * Math.PI); c.fillStyle = C.verde; c.fill(); }
  c.restore();
  Esc.texto(c, tipo, x, 578, 30, C.tinta, alfa);
}

/* las piezas y dónde están */
var BUS = [290, 305, 320], REG = [{n: 'datos', y: 350}, {n: 'estado', y: 440}, {n: 'control', y: 530}];
var PUERTO = [1062, 465], GEAR = [775, 470];
/* st.foco: {resto, bus, interna, logica, externa, cable} entre 0 y 1 (1 = a todo color); st.arma: 0–1 cómo se arma;
   st.valores: los tres registros; st.regLuz: [i, alfa]; st.tipo: el periférico; st.tipoAlfa; st.enchufe: 0 suelto, 1 puesto;
   st.rot: el giro del engrane */
function modulo(c, st){
  var F = st.foco || {}, A = st.arma == null ? 1 : st.arma;
  function f(k){ var v = F[k] == null ? (F.resto == null ? 1 : F.resto) : F[k]; return .22 + .78 * v; }
  function arm(r){ return c01((A - r) / .25); }
  /* CPU, memoria y el bus de sistema */
  var kb = arm(0) * f('bus');
  caja(c, 60, 255, 170, 96, 14, '#fff', C.tinta, 3, kb); Esc.texto(c, 'CPU', 145, 303, 32, C.tinta, kb);
  caja(c, 60, 565, 170, 96, 14, '#fff', C.tinta, 3, kb); Esc.texto(c, 'memoria', 145, 613, 32, C.tinta, kb);
  BUS.forEach(function(x){ linea(c, [[x, 220], [x, 720]], '#8d9096', 4, kb); });
  linea(c, [[230, 303], [290, 303]], '#8d9096', 4, kb); linea(c, [[230, 613], [290, 613]], '#8d9096', 4, kb);
  Esc.texto(c, 'bus de sistema', 305, 752, 26, C.gris, kb);
  [420, 465, 510].forEach(function(y, i){ linea(c, [[BUS[i], y], [462, y]], C.azul, 4, arm(.3) * f('interna') * (F.interna == null && F.resto != null ? 1 : 1)); });
  /* el módulo */
  var km = arm(.2);
  caja(c, 440, 250, 670, 430, 22, '#fafafa', C.tinta, 3, km);
  Esc.texto(c, 'módulo de E/S', 775, 222, 30, C.tinta, km);
  /* interfaz interna: el banco de registros */
  var ki = arm(.4) * f('interna');
  caja(c, 462, 274, 226, 384, 14, AZ_L, C.azul, 2.5, ki);
  Esc.texto(c, 'interfaz interna', 575, 302, 24, C.azul, ki);
  REG.forEach(function(r, i){
    var luz = st.regLuz && st.regLuz[0] === i ? st.regLuz[1] : 0;
    caja(c, 484, r.y, 182, 66, 8, '#fff', C.azul, 2, ki);
    if (luz > .003) caja(c, 484, r.y, 182, 66, 8, 'rgba(47,111,208,.25)', C.azul, 4, ki * luz);
    Esc.texto(c, r.n, 498, r.y + 33, 22, C.gris, ki, 'left');
    var v = st.valores ? st.valores[i] : ['00', '00', '00'][i];
    c.save(); c.globalAlpha = ki; c.fillStyle = C.azul; c.font = '26px ' + MONO; c.textAlign = 'right'; c.textBaseline = 'middle';
    c.fillText(v, 652, r.y + 34); c.restore();
  });
  /* lógica */
  var kl = arm(.55) * f('logica');
  caja(c, 708, 274, 134, 384, 14, NA_L, C.naranja, 2.5, kl);
  Esc.texto(c, 'lógica', 775, 302, 24, C.naranja, kl);
  engrane(c, GEAR[0], GEAR[1], 44, st.rot || 0, C.naranja, kl);
  /* interfaz externa */
  var ke = arm(.7) * f('externa');
  caja(c, 862, 274, 226, 384, 14, VE_L, C.verde, 2.5, ke);
  Esc.texto(c, 'interfaz externa', 975, 302, 24, C.verde, ke);
  puerto(c, st.tipoPuerto || 'usb', PUERTO[0], PUERTO[1], ke * (st.tipoAlfa == null ? 1 : st.tipoAlfa));
  /* cable y periférico */
  var kc = arm(.85) * f('cable'), en = st.enchufe == null ? 1 : st.enchufe, px = lerp(1200, 1094, en);
  linea(c, [[1295, 465], [px + 18, 465]], '#6f6f6f', 6, kc);
  caja(c, px - 6, 451, 30, 28, 4, '#6f6f6f', null, 0, kc);
  periferico(c, st.tipo || 'impresora', arm(.85) * f('perif') * (st.tipoAlfa == null ? 1 : st.tipoAlfa));
}

/* ════════ 1 · Interfaz interna ════════ */
Esc.crear('esc-mod-interna', function(c, t){
  var a = tiempo(t, 0), b = tiempo(t, 1);
  if (a < 0) return;
  var foco = entrada(a, 2.0, .6), st = {arma: c01(a / 1.8), foco: {resto: 1 - foco, interna: 1, bus: 1}};
  st.valores = ['00', '01', '00'];
  if (b >= 0){
    /* el bus escribe y lee registros: cada 1.5 s un paquete sube por el bus y entra a un registro */
    var P = 1.5, n = Math.floor(b / P), ph = b - n * P, reg = [2, 0, 1, 0][n % 4], ys = [420, 465, 510];
    var VAL = [['3F', 'A2', '7C', '15'], ['01', '80', '01', '81'], ['04', '06', '04', '02']];
    st.valores = [VAL[0][Math.floor((n + 2) / 4) % 4], VAL[1][Math.floor((n + 1) / 4) % 4], VAL[2][Math.floor(n / 4) % 4]];
    var ruta = [[145, 351], [145, 380], [BUS[reg], 380], [BUS[reg], ys[reg]], [484, ys[reg]], [600, REG[reg].y + 33]];
    var k = c01(ph / 1.0), p = enPoli(ruta, k);
    paquete(c, p[0], p[1], C.azul, 1 - c01((ph - 1.0) / .3));
    st.regLuz = [reg, c01((ph - .8) / .2) * (1 - c01((ph - 1.3) / .2))];
  }
  modulo(c, st);
  if (b >= 0){
    var P2 = 1.5, n2 = Math.floor(b / P2), ph2 = b - n2 * P2, reg2 = [2, 0, 1, 0][n2 % 4], ys2 = [420, 465, 510];
    var p2 = enPoli([[145, 351], [145, 380], [BUS[reg2], 380], [BUS[reg2], ys2[reg2]], [484, ys2[reg2]], [600, REG[reg2].y + 33]], c01(ph2 / 1.0));
    paquete(c, p2[0], p2[1], C.azul, 1 - c01((ph2 - 1.0) / .3));
  }
});

/* ════════ 2 · Interfaz externa, específica para su periférico ════════ */
Esc.crear('esc-mod-externa', function(c, t){
  var a = tiempo(t, 0);
  if (a < 0) return;
  var TIP = [['impresora', 'paralelo'], ['teclado', 'ps2'], ['disco', 'sata']], P = 2.8;
  var n = Math.floor(a / P), ph = a - n * P, al = c01(ph / .35) * (1 - c01((ph - P + .35) / .35));
  modulo(c, {foco: {resto: 0, externa: 1, perif: 1, cable: 1}, tipo: TIP[n % 3][0], tipoPuerto: TIP[n % 3][1], tipoAlfa: al, enchufe: 1});
});

/* ════════ 3 · La conexión: un sistema de interconexión normalizado ════════ */
Esc.crear('esc-mod-norma', function(c, t){
  var a = tiempo(t, 0);
  if (a < 0) return;
  var en = S((a - .5) / .9), luz = c01((a - 1.4) / .3);
  modulo(c, {foco: {resto: 0, cable: 1, perif: 1, externa: .6}, enchufe: en});
  if (luz > 0 && a < 1.4 + .8) Esc.brillo(c, 1094, 465, 50 * luz, 1 - c01((a - 1.6) / .6));
  var NOR = ['USB', 'SATA', 'PCIe', 'SCSI'], P = 1.8, u = a - 1.5;
  if (u > 0){
    var n = Math.floor(u / P), ph = u - n * P, al = c01(ph / .3) * (1 - c01((ph - P + .3) / .3));
    Esc.texto(c, NOR[n % NOR.length], 1195, 418, 34, C.verde, al);
    Esc.texto(c, 'normalizada', 1195, 520, 26, C.gris, entrada(u, 0, .5));
  }
});

/* ════════ 4 · La lógica que gestiona el módulo ════════ */
Esc.crear('esc-mod-logica', function(c, t){
  var a = tiempo(t, 0);
  if (a < 0) return;
  modulo(c, {foco: {resto: 0, logica: 1}, rot: a * 1.4});
  /* órdenes de control de la lógica a cada lado */
  var k = entrada(a, .4, .6);
  [[REG[0].y + 33, -1], [REG[1].y + 33, -1], [REG[2].y + 33, -1], [465, 1]].forEach(function(o, i){
    var x0 = o[1] < 0 ? 708 : 842, x1 = o[1] < 0 ? 666 : PUERTO[0] - 30;
    c.save(); c.globalAlpha = .9 * k; c.setLineDash([8, 8]); c.lineDashOffset = -a * 30 * o[1]; c.strokeStyle = C.naranja; c.lineWidth = 3;
    c.beginPath(); c.moveTo(GEAR[0] + o[1] * 48, GEAR[1]); c.lineTo(x0, o[0]); c.lineTo(x1, o[0]); c.stroke(); c.restore();
  });
});

/* ════════ 5 · El paso de información entre la interfaz interna y la externa ════════ */
Esc.crear('esc-mod-paso', function(c, t){
  var a = tiempo(t, 0), b = tiempo(t, 1);
  if (a < 0) return;
  modulo(c, {foco: {resto: 0, logica: 1, interna: .7, externa: .7, cable: .7, perif: .7}, rot: a * 1.4, regLuz: [0, .6]});
  var IDA = [[640, REG[0].y + 33], [GEAR[0], REG[0].y + 33], [GEAR[0], GEAR[1]], [PUERTO[0], 465], [1300, 465]];
  function flujo(s, ruta, col0, col1, dy){
    var N = 4, D = 2.4;
    for (var i = 0; i < N; i++){
      var f = ((s / D) + i / N) % 1, p = enPoli(ruta, f), col = f < .45 ? col0 : col1;
      paquete(c, p[0], p[1] + dy, col, c01(f * 12) * c01((1 - f) * 12) * entrada(s, 0, .4));
    }
  }
  flujo(a, IDA, C.azul, C.verde, -12);
  if (b >= 0) flujo(b, IDA.slice().reverse(), C.verde, C.azul, 12);
  Esc.texto(c, 'interna → externa', 775, 715, 28, C.tinta, entrada(a, .6, .5));
  if (b >= 0) Esc.texto(c, 'externa → interna', 775, 752, 28, C.tinta, entrada(b, .3, .5));
});
})();

/* ════════════════════════ INTERCONEXIÓN Y CONTROLADORES DE DISPOSITIVOS ════════════════════════ */
(function(){
'use strict';
var C = Esc.C, S = Esc.suave;
var MONO = "'LM Mono', 'Latin Modern Mono', ui-monospace, Menlo, monospace";
function tiempo(t, k){ var s = t(k); if (s < 0) return -1; return isFinite(s) ? s : 1000 + performance.now() / 1000; }
function lerp(a, b, k){ return a + (b - a) * k; }
function c01(k){ return k < 0 ? 0 : k > 1 ? 1 : k; }
function entrada(s, r, d){ return s < 0 ? 0 : S((s - r) / (d || .6)); }
function rr(c, x, y, w, h, r){
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function caja(c, x, y, w, h, r, rel, bor, gr, alfa){
  if (!(alfa > .003)) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); rr(c, x, y, w, h, r);
  if (rel){ c.fillStyle = rel; c.fill(); } if (bor){ c.strokeStyle = bor; c.lineWidth = gr || 3; c.stroke(); } c.restore();
}
function linea(c, P, color, ancho, alfa){
  if (!(alfa > .003)) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); c.strokeStyle = color; c.lineWidth = ancho; c.beginPath(); c.moveTo(P[0][0], P[0][1]);
  for (var i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.stroke(); c.restore();
}
function enPoli(P, f){
  var L = [], tot = 0, i; for (i = 1; i < P.length; i++){ var l = Math.hypot(P[i][0] - P[i-1][0], P[i][1] - P[i-1][1]); L.push(l); tot += l; }
  var d = c01(f) * tot;
  for (i = 0; i < L.length; i++){ if (d <= L[i] || i === L.length - 1){ var k = c01(d / L[i]); return [lerp(P[i][0], P[i+1][0], k), lerp(P[i][1], P[i+1][1], k)]; } d -= L[i]; }
}
function paquete(c, x, y, color, alfa){ caja(c, x - 14, y - 9, 28, 18, 5, color, null, 0, alfa); }
function engrane(c, x, y, r, rot, color, alfa){
  if (!(alfa > .003)) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); c.translate(x, y); c.rotate(rot); c.beginPath();
  for (var i = 0; i < 20; i++){ var a0 = i * Math.PI / 10, ro = i % 2 ? r * .78 : r;
    c.lineTo(ro * Math.cos(a0 - .12), ro * Math.sin(a0 - .12)); c.lineTo(ro * Math.cos(a0 + .12), ro * Math.sin(a0 + .12)); }
  c.closePath(); c.fillStyle = color; c.fill(); c.beginPath(); c.arc(0, 0, r * .3, 0, 2 * Math.PI); c.fillStyle = '#fff'; c.fill(); c.restore();
}
function mono(c, s, x, y, tam, color, alfa, al){
  if (!(alfa > .003)) return;
  c.save(); c.globalAlpha = Math.min(1, alfa); c.fillStyle = color; c.font = tam + 'px ' + MONO; c.textAlign = al || 'left'; c.textBaseline = 'middle';
  c.fillText(s, x, y); c.restore();
}

/* ════════ Dos sistemas de interconexión: el bus del sistema (adentro) y los buses de E/S (afuera) ════════ */
Esc.crear('esc-interconexion', function(c, t){
  var a = tiempo(t, 0), b = tiempo(t, 1), d = tiempo(t, 2);
  if (a < 0) return;
  var k = entrada(a, 0, .6), BY = 560;
  var fi = b < 0 ? 1 : .35 + .65 * (d < 0 ? 1 : .35), fe = b < 0 ? 1 : (d < 0 ? .3 : 1);
  if (d >= 0) fi = .35;
  /* la computadora */
  caja(c, 130, 220, 940, 480, 26, '#fafafa', C.tinta, 3, k);
  Esc.texto(c, 'computadora', 1050, 678, 24, C.gris, k, 'right', 'italic');
  var PZ = [['procesador', 230], ['memoria', 500], ['sistema de E/S', 770]];
  PZ.forEach(function(p, i){
    var ki = entrada(a, .2 + i * .15, .5), esIO = i === 2;
    caja(c, p[1], 290, 220, 120, 16, '#fff', C.tinta, 3, ki * (esIO ? 1 : fi));
    Esc.texto(c, p[0], p[1] + 110, 350, 30, C.tinta, ki * (esIO ? 1 : fi));
    linea(c, [[p[1] + 110, 410], [p[1] + 110, BY]], C.azul, 5, entrada(a, .6, .5) * fi);
  });
  linea(c, [[200, BY], [1000, BY]], C.azul, 8, entrada(a, .6, .6) * fi);
  Esc.texto(c, 'bus del sistema', 600, BY + 46, 34, C.azul, entrada(a, .9, .5) * fi);
  /* los periféricos, afuera */
  var PER = [['impresora', 270], ['teclado', 410], ['disco', 550]], XO = 1150;
  linea(c, [[990, 350], [XO, 350]], C.verde, 6, entrada(a, 1.0, .5) * fe);
  linea(c, [[XO, 270], [XO, 550]], C.verde, 6, entrada(a, 1.1, .5) * fe);
  PER.forEach(function(p, i){
    var kp = entrada(a, 1.2 + i * .15, .5) * fe;
    linea(c, [[XO, p[1]], [1270, p[1]]], C.verde, 6, kp);
    caja(c, 1270, p[1] - 44, 230, 88, 16, '#fff', C.tinta, 3, kp);
    Esc.texto(c, p[0], 1385, p[1], 30, C.tinta, kp);
  });
  Esc.texto(c, 'buses de E/S', 1210, 640, 34, C.verde, entrada(a, 1.5, .5) * fe);
  /* 1: por el bus del sistema van y vienen datos entre procesador, memoria y E/S */
  if (b >= 0 && d < 0){
    var R = [[340, 410], [340, BY], [610, BY], [610, 410]], R2 = [[610, 410], [610, BY], [880, BY], [880, 410]], R3 = [[880, 410], [880, BY], [340, BY], [340, 410]];
    [R, R2, R3].forEach(function(ru, i){ var f = ((b * .5) + i / 3) % 1, p = enPoli(ru, f); paquete(c, p[0], p[1], C.azul, c01(f * 10) * c01((1 - f) * 10) * entrada(b, 0, .4)); });
    Esc.texto(c, 'interno', 475, 470, 30, C.azul, entrada(b, .2, .5));
  }
  /* 2: por los buses de E/S, entre el sistema de E/S y los periféricos */
  if (d >= 0){
    PER.forEach(function(p, i){
      var ru = [[990, 350], [XO, 350], [XO, p[1]], [1270, p[1]]], f = ((d * .45) + i / 3) % 1, ida = i !== 1;
      var q = enPoli(ida ? ru : ru.slice().reverse(), f);
      paquete(c, q[0], q[1], C.verde, c01(f * 10) * c01((1 - f) * 10) * entrada(d, 0, .4));
    });
    Esc.texto(c, 'externo', XO, 200, 30, C.verde, entrada(d, .2, .5));
  }
});

/* ════════ Controlador de dispositivos: sus funciones ════════ */
Esc.crear('esc-drv-funciones', function(c, t){
  var a = tiempo(t, 0), b1 = tiempo(t, 1), b2 = tiempo(t, 2), b3 = tiempo(t, 3);
  if (a < 0) return;
  var CAP = [['software independiente', 'del dispositivo', 240, '#fff', C.tinta], ['controlador de', 'dispositivo', 410, '#fdf0e4', C.naranja], ['dispositivo', '', 580, '#fff', C.tinta]];
  var X = 140, W = 420, H = 100;
  CAP.forEach(function(p, i){
    var k = entrada(a, i * .2, .5);
    caja(c, X, p[2], W, H, 16, p[3], p[4], i === 1 ? 4 : 3, k);
    Esc.texto(c, p[0], X + W / 2, p[2] + (p[1] ? 36 : 50), 30, i === 1 ? C.naranja : C.tinta, k);
    if (p[1]) Esc.texto(c, p[1], X + W / 2, p[2] + 70, 30, i === 1 ? C.naranja : C.tinta, k);
  });
  /* la solicitud abstracta baja, el dispositivo trabaja y los datos suben */
  var P = 3.6, u = a - .8;
  if (u > 0){
    var ph = u % P, xq = X + W / 2 - 90, xr = X + W / 2 + 90;
    Esc.flecha(c, xq, 344, xq, 404, C.grisc, 3, entrada(a, .6, .4)); Esc.flecha(c, xq, 514, xq, 574, C.grisc, 3, entrada(a, .6, .4));
    Esc.flecha(c, xr, 574, xr, 514, C.grisc, 3, entrada(a, .6, .4)); Esc.flecha(c, xr, 404, xr, 344, C.grisc, 3, entrada(a, .6, .4));
    if (ph < 1.6){ var y = lerp(340, 580, S(ph / 1.6)); caja(c, xq - 70, y - 16, 140, 32, 8, '#fff', C.azul, 2.5, c01(ph * 6) * c01((1.6 - ph) * 6));
      mono(c, 'leer(b7)', xq, y, 20, C.azul, c01(ph * 6) * c01((1.6 - ph) * 6), 'center'); }
    if (ph > 1.9 && ph < 3.5){ var e = (ph - 1.9) / 1.6, y2 = lerp(580, 340, S(e)); caja(c, xr - 40, y2 - 16, 80, 32, 8, C.verde, null, 0, c01(e * 6) * c01((1 - e) * 6));
      Esc.texto(c, '✓', xr, y2, 24, '#fff', c01(e * 6) * c01((1 - e) * 6)); }
  }
  /* las demás funciones, a la derecha */
  var FX = 720, FW = 760;
  function tarjeta(s, y, titulo){
    var k = entrada(s, 0, .5);
    caja(c, FX, y, FW, 130, 16, '#fff', '#d8d8d8', 2, k);
    Esc.texto(c, titulo, FX + 30, y + 65, 32, C.tinta, k, 'left');
    linea(c, [[X + W + 8, 460], [FX - 10, y + 65]], '#f2c9a6', 3, k * .9);
    return k;
  }
  if (b1 >= 0){
    /* energía: una batería que baja; el dispositivo se duerme y despierta */
    var k1 = tarjeta(b1, 220, 'energía'), nivel = .25 + .7 * (.5 + .5 * Math.cos(b1 * .9)), bx = FX + 420;
    caja(c, bx, 255, 150, 60, 8, null, C.tinta, 3, k1); caja(c, bx + 150, 272, 10, 26, 3, C.tinta, null, 0, k1);
    caja(c, bx + 6, 261, 138 * nivel, 48, 5, nivel < .4 ? C.rojo : C.verde, null, 0, k1);
    Esc.texto(c, nivel < .4 ? 'en reposo' : 'activo', bx + 250, 285, 26, nivel < .4 ? C.gris : C.verde, k1);
  }
  if (b2 >= 0){
    /* registro de sucesos: líneas que se van anotando */
    var k2 = tarjeta(b2, 385, 'registro de sucesos'), EV = ['lectura b7: ok', 'escritura b2: ok', 'error: reintento', 'lectura b9: ok', 'reposo'];
    var n = Math.floor(b2 / 1.1);
    for (var i = 0; i < 3; i++){ var j = n - i; if (j < 0) continue;
      var jm = j % 600; mono(c, '[' + (8 + Math.floor(jm / 60)) + ':' + ('0' + (jm * 7 % 60)).slice(-2) + '] ' + EV[j % EV.length], FX + 360, 420 + i * 30, 20, i === 0 ? C.tinta : C.gris, k2 * (i === 0 ? c01((b2 - n * 1.1) * 4) : 1 - i * .3)); }
  }
  if (b3 >= 0){
    /* valores iniciales: los registros del dispositivo pasan de ?? a su valor */
    var k3 = tarjeta(b3, 550, 'valores iniciales'), V = ['01', '00', '3C', '80'];
    for (var r = 0; r < 4; r++){
      var ok = b3 > .5 + r * .4, rx = FX + 420 + r * 82;
      caja(c, rx, 588, 66, 54, 8, ok ? '#e8f4e7' : '#f4f4f4', ok ? C.verde : '#c4c4c4', 2, k3);
      mono(c, ok ? V[r] : '??', rx + 33, 615, 24, ok ? C.verde : C.gris, k3, 'center');
    }
  }
});

/* ════════ La sucesión de comandos depende de la tarea ════════ */
Esc.crear('esc-drv-comandos', function(c, t){
  var a = tiempo(t, 0), b = tiempo(t, 1);
  if (a < 0) return;
  var LEER = ['encender motor', 'mover brazo a pista 3', 'esperar sector 7', 'leer sector', 'entregar datos'];
  var ESCR = ['encender motor', 'mover brazo a pista 1', 'esperar sector 2', 'escribir sector', 'verificar'];
  var esc = b >= 0, s = esc ? b : a, L = esc ? ESCR : LEER, tarea = esc ? 'escribir bloque 2' : 'leer bloque 7';
  var cambio = esc ? entrada(b, 0, .4) : 1;
  /* la tarea */
  caja(c, 120, 240, 400, 90, 16, '#fff', C.azul, 3, entrada(a, 0, .5));
  Esc.texto(c, 'tarea', 150, 270, 24, C.gris, entrada(a, 0, .5), 'left');
  mono(c, tarea, 150, 302, 26, C.azul, entrada(a, 0, .5) * cambio, 'left');
  Esc.flecha(c, 320, 336, 320, 412, C.grisc, 3, entrada(a, .3, .4));
  /* el controlador */
  var kd = entrada(a, .2, .5);
  caja(c, 120, 420, 400, 170, 16, '#fdf0e4', C.naranja, 4, kd);
  Esc.texto(c, 'controlador de', 260, 482, 30, C.naranja, kd); Esc.texto(c, 'dispositivo', 260, 520, 30, C.naranja, kd);
  engrane(c, 440, 505, 40, s * 1.6, C.naranja, kd);
  /* el dispositivo */
  caja(c, 1290, 420, 210, 170, 16, '#fff', C.tinta, 3, kd);
  Esc.texto(c, 'disco', 1395, 505, 32, C.tinta, kd);
  /* la sucesión de comandos: aparece uno por uno y cada uno viaja al dispositivo */
  Esc.texto(c, 'comandos', 880, 230, 28, C.gris, kd);
  for (var i = 0; i < L.length; i++){
    var ti = .8 + i * .75, k = entrada(s, ti, .35) * cambio, y = 280 + i * 74, distinto = esc && L[i] !== LEER[i];
    caja(c, 640, y, 480, 56, 10, '#fff', distinto ? C.naranja : '#cfcfcf', distinto ? 3 : 2, k);
    mono(c, (i + 1) + '.', 662, y + 28, 22, C.gris, k);
    mono(c, L[i], 700, y + 28, 23, distinto ? C.naranja : C.tinta, k);
    var f = c01((s - ti - .3) / .5);
    if (f > 0 && f < 1){ var px = lerp(1124, 1286, S(f)), py = lerp(y + 28, 505, S(f)); caja(c, px - 10, py - 10, 20, 20, 5, C.naranja, null, 0, 1); }
    if (i === 0) linea(c, [[520, 505], [636, y + 28]], '#f2c9a6', 3, k);
  }
  var luz = 0; for (var j = 0; j < L.length; j++){ var g = s - (.8 + j * .75 + .8); if (g > 0 && g < .4) luz = 1 - g / .4; }
  if (luz > 0) caja(c, 1290, 420, 210, 170, 16, null, C.naranja, 5, luz);
});
})();

/* ════════════════════════ EJEMPLO FINAL: escribir «Gracias» ════════════════════════
   Cada tecla sale del teclado como un código (scancode), recorre la cadena de entrada, el controlador del teclado
   la traduce a una letra y la letra aparece en la pantalla. */
(function(){
'use strict';
var C = Esc.C, S = Esc.suave, SERIF = Esc.SERIF;
var MONO = "'LM Mono', 'Latin Modern Mono', ui-monospace, Menlo, monospace";
function tiempo(t, k){ var s = t(k); if (s < 0) return -1; return isFinite(s) ? s : 1000 + performance.now() / 1000; }
function lerp(a, b, k){ return a + (b - a) * k; }
function c01(k){ return k < 0 ? 0 : k > 1 ? 1 : k; }
function rr(c, x, y, w, h, r){
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

var PAL = 'Gracias', COD = ['0x22', '0x13', '0x1E', '0x2E', '0x17', '0x1E', '0x1F'];
var ETAPAS = ['teclado', 'interrupción (IRQ 1)', 'controlador de interrupciones', 'CPU', 'controlador del teclado', 'SO → programa', 'pantalla'];
var BX = 1010, BW = 500, BH = 62, BY0 = 190, DY = 88, DRIVER = 4;
var T0 = 1.0, DT = .95, D0 = .4, DS = .24, DF = .5, TECLA = [585, 584], SCR_Y = 372, FUENTE = 76;
function centro(i){ return [BX + BW - 60, BY0 + i * DY + BH / 2]; }
function duracion(){ return D0 + (ETAPAS.length - 1) * DS + DF; }

Esc.crear('esc-gracias', function(c, t){
  var a = tiempo(t, 0);
  if (a < 0) return;
  var aparece = S(a / .7);

  /* el ancho de cada letra en la pantalla */
  c.save(); c.font = FUENTE + 'px ' + SERIF;
  var anchos = PAL.split('').map(function(ch){ return c.measureText(ch).width; }), total = anchos.reduce(function(s, w){ return s + w; }, 0);
  c.restore();
  var x0 = 650 - total / 2, xs = []; anchos.reduce(function(acc, w, i){ xs[i] = acc + w / 2; return acc + w; }, x0);

  /* dónde va cada letra: tramo 0 teclado → etapa 0, luego etapa a etapa, al final a la pantalla */
  var luz = ETAPAS.map(function(){ return 0; }), fichas = [], escritas = 0, ultima = -1;
  for (var i = 0; i < PAL.length; i++){
    var u = a - (T0 + i * DT);
    if (u < 0) continue;
    if (u >= duracion()){ escritas = i + 1; continue; }
    var p, etapa;
    if (u < D0){ var k = S(u / D0), c0 = centro(0); p = [lerp(TECLA[0], c0[0], k), lerp(TECLA[1], c0[1], k) - 120 * Math.sin(Math.PI * k)]; etapa = k > .85 ? 0 : -1; }
    else if (u < D0 + (ETAPAS.length - 1) * DS){
      var v = (u - D0) / DS, j = Math.floor(v), f = S(v - j), ca = centro(j), cb = centro(j + 1);
      p = [ca[0], lerp(ca[1], cb[1], f)]; etapa = f < .5 ? j : j + 1;
    } else {
      var kf = S((u - D0 - (ETAPAS.length - 1) * DS) / DF), cu = centro(ETAPAS.length - 1);
      p = [lerp(cu[0], xs[i], kf), lerp(cu[1], SCR_Y, kf) - 90 * Math.sin(Math.PI * kf)]; etapa = kf < .2 ? ETAPAS.length - 1 : -1;
    }
    if (etapa >= 0) luz[etapa] = 1;
    fichas.push({p: p, i: i, letra: etapa >= DRIVER || etapa === -1 && u > D0});
    ultima = i;
  }

  /* las guías punteadas, detrás de todo */
  c.save(); c.globalAlpha = aparece * .8; c.setLineDash([8, 8]); c.strokeStyle = '#d6d6d6'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(TECLA[0] + 60, TECLA[1] - 20); c.quadraticCurveTo(880, 180, BX - 8, BY0 + BH / 2); c.stroke();
  c.beginPath(); c.moveTo(BX - 8, BY0 + 6 * DY + BH / 2); c.quadraticCurveTo(900, 560, 830, 430); c.stroke(); c.restore();
  /* ── la persona, el escritorio y el computador ── */
  c.save(); c.globalAlpha = aparece;
  var CU = '#3a4250';
  /* silla */
  c.strokeStyle = '#9aa0a8'; c.lineWidth = 10; c.lineCap = 'round';
  c.beginPath(); c.moveTo(205, 470); c.lineTo(225, 662); c.lineTo(345, 662); c.moveTo(285, 662); c.lineTo(285, 760);
  c.moveTo(225, 790); c.lineTo(345, 790); c.moveTo(285, 760); c.lineTo(285, 790); c.stroke();
  /* escritorio */
  c.fillStyle = '#c9a57a'; c.fillRect(140, 600, 760, 16); c.fillStyle = '#b08b60'; c.fillRect(170, 616, 14, 190); c.fillRect(856, 616, 14, 190);
  /* monitor */
  c.fillStyle = '#5b616b'; c.fillRect(640, 480, 20, 112); c.beginPath(); c.ellipse(650, 596, 62, 8, 0, 0, 2 * Math.PI); c.fill();
  rr(c, 460, 244, 380, 244, 16); c.fillStyle = '#4a4f57'; c.fill();
  rr(c, 476, 260, 348, 212, 8); c.fillStyle = '#1e232b'; c.fill();
  /* teclado */
  rr(c, 455, 582, 250, 16, 5); c.fillStyle = '#8d9096'; c.fill();
  /* la persona: piernas, tronco, cabeza y brazos (las manos bajan con cada tecla) */
  c.strokeStyle = CU; c.lineWidth = 30;
  c.beginPath(); c.moveTo(290, 640); c.lineTo(420, 645); c.lineTo(425, 790); c.stroke();
  c.beginPath(); c.moveTo(290, 640); c.lineTo(325, 480); c.stroke();
  c.beginPath(); c.arc(352, 420, 40, 0, 2 * Math.PI); c.fillStyle = CU; c.fill();
  c.lineWidth = 20;
  for (var m = 0; m < 2; m++){
    var baja = 0;
    for (var q = 0; q < PAL.length; q++){ var d = a - (T0 + q * DT); if (q % 2 === m && d > -.12 && d < .14) baja = 1 - Math.abs(d) / .14; }
    var hx = 510 + m * 70, hy = 566 + 12 * baja;
    c.beginPath(); c.moveTo(330, 495); c.lineTo(405 + m * 25, 565); c.lineTo(hx, hy); c.stroke();
  }
  c.restore();
  /* la tecla que se presiona se enciende */
  for (var q2 = 0; q2 < PAL.length; q2++){ var d2 = a - (T0 + q2 * DT); if (d2 > -.05 && d2 < .25){ c.save(); c.globalAlpha = 1 - d2 / .25;
    c.fillStyle = C.naranja; c.fillRect(530 + (q2 % 2) * 70, 580, 34, 8); c.restore(); } }

  /* la pantalla: las letras ya escritas y el cursor */
  c.save(); c.font = FUENTE + 'px ' + SERIF; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
  for (var e = 0; e < escritas; e++) c.fillText(PAL[e], xs[e], SCR_Y);
  c.restore();
  var fin = escritas === PAL.length, xc = escritas ? xs[escritas - 1] + anchos[escritas - 1] / 2 + 8 : x0;
  if (Math.floor(a * 2) % 2 === 0 && aparece > .9){ c.fillStyle = '#9fb3d6'; c.fillRect(xc, SCR_Y - 34, 4, 68); }
  if (fin){
    var g = c01((a - (T0 + (PAL.length - 1) * DT + duracion())) / .8);
    c.save(); c.globalAlpha = g * .35; c.shadowColor = '#ffd27a'; c.shadowBlur = 40; c.font = FUENTE + 'px ' + SERIF;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffd27a'; c.fillText(PAL, 650, SCR_Y); c.restore();
  }

  ETAPAS.forEach(function(n, i){
    var y = BY0 + i * DY, k = c01((a - .2 - i * .08) / .5), l = luz[i];
    c.save(); c.globalAlpha = k; rr(c, BX, y, BW, BH, 12);
    c.fillStyle = l > 0 ? '#fdf0e4' : '#fff'; c.fill(); c.strokeStyle = l > 0 ? C.naranja : (i === DRIVER ? '#e8b98f' : '#cfcfcf'); c.lineWidth = l > 0 ? 4 : 2.5; c.stroke(); c.restore();
    Esc.texto(c, n, BX + 24, y + BH / 2, 28, i === DRIVER ? C.naranja : C.tinta, k, 'left');
    if (i < ETAPAS.length - 1) Esc.flecha(c, BX + BW - 40, y + BH + 3, BX + BW - 40, y + DY - 3, '#c4c4c4', 3, k, 9);
  });
  Esc.texto(c, 'código → letra', BX - 16, BY0 + DRIVER * DY + BH / 2, 22, C.gris, c01((a - 1) / .5), 'right', 'italic');

  /* las fichas que viajan: primero el código, después de pasar por el controlador del teclado, la letra */
  fichas.forEach(function(fc){
    var x = fc.p[0], y = fc.p[1], txt = fc.letra ? PAL[fc.i] : COD[fc.i], w = fc.letra ? 46 : 78;
    c.save(); rr(c, x - w / 2, y - 20, w, 40, 9); c.fillStyle = fc.letra ? C.naranja : '#33363b'; c.fill(); c.restore();
    c.save(); c.fillStyle = '#fff'; c.font = (fc.letra ? '30px ' + SERIF : '20px ' + MONO); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + 1); c.restore();
  });
});
})();
