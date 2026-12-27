(function () {
  'use strict';
  const D = window.DATOS;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const cuerpo = document.body, mesa = $('#mesa');
  const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const vertical = matchMedia('(orientation:portrait)');
  const p = D.precio, total = p.trimestre.reduce((a, b) => a + b, 0);
  const textos = {
    casa: D.casa, lugar: D.lugar, titulo: D.titulo, firma: D.firma, vistoBueno: D.vistoBueno, pieCasos: D.pieCasos, incluye: p.incluye,
    mes: miles(p.mes) + ' €', almes: 'al mes + ' + p.impuesto,
    trimestre: miles(total) + ' €', masIva: '+ ' + p.impuesto, desglose: p.trimestre.map(miles).join(' + ')
  };
  $$('[data-t]').forEach(e => { e.textContent = textos[e.dataset.t] || ''; });
  document.title = D.casa;
  if (!p.verTrimestre) { $('.trimestre').remove(); $('#z8').removeAttribute('data-pasos'); }
  (function () {
    const n = 220, c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d'), im = x.createImageData(n, n);
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const b = 55, base = Array.from({ length: b * b }, r);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = i * b / n, v = j * b / n, a = u | 0, d = v | 0, fu = u - a, fv = v - d;
      const q = (k, l) => base[(l % b) * b + (k % b)];
      const suave = (q(a, d) * (1 - fu) + q(a + 1, d) * fu) * (1 - fv) + (q(a, d + 1) * (1 - fu) + q(a + 1, d + 1) * fu) * fv;
      const m = suave * .62 + r() * .38;
      im.data[(j * n + i) * 4 + 3] = m < .27 ? 70 : m < .36 ? 170 : 255;
    }
    x.putImageData(im, 0, 0);
    document.documentElement.style.setProperty('--grano', 'url(' + c.toDataURL() + ')');
    document.documentElement.style.setProperty('--grano-t', '110px');
  })();
  const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const f2 = n => n.toFixed(2);
  function suave(P) {
    let d = 'M' + f2(P[0][0]) + ' ' + f2(P[0][1]);
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c;
      d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(f2).join(' ');
    }
    return d;
  }
  function circulo(w, h, semilla) {
    const r = azar(semilla), a0 = -2.35 + r() * .6, vuelta = Math.PI * 2 * (1.07 + r() * .07), n = 30, P = [], g = r() * 6, q = r() * 6;
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = a0 + vuelta * t, k = .95 + .03 * Math.sin(2 * a + g) + .017 * Math.sin(3 * a + q) + (t - .5) * .085;
      P.push([w / 2 * (1 + k * Math.cos(a)), h / 2 * (1 + k * Math.sin(a))]);
    }
    return suave(P);
  }
  function linea(w, h, semilla) {
    const r = azar(semilla), n = Math.max(5, Math.round(w / 7)), P = [];
    for (let i = 0; i <= n; i++) P.push([w * i / n, h / 2 + (r() - .5) * h * .9]);
    return suave(P);
  }
  function flecha(w, h) {
    return [suave([[0, h * .56], [w * .3, h * .44], [w * .62, h * .42], [w, h * .5]]), suave([[w * .72, h * .06], [w * .88, h * .26], [w, h * .5], [w * .85, h * .7], [w * .7, h * .92]])];
  }
  const curva = P => suave(P);
  const numero = n => n === '1'
    ? [curva([[.7, 1.5], [1.6, .9], [2.2, .2], [2.1, 1.8], [2, 3.4], [2, 5.1]])]
    : [curva([[.4, 1.4], [.9, .5], [1.9, .3], [2.6, 1], [2.3, 2.2], [1.3, 3.6], [.3, 4.9], [1.3, 4.7], [2.2, 4.8], [3.1, 4.7]])];
  function lapiz(donde, trazos, o) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const g = .7;
    s.setAttribute('viewBox', [-g, -g, o.w + 2 * g, o.h + 2 * g].join(' '));
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('class', 'lapiz' + (o.clara ? ' clara' : ''));
    s.style.cssText = 'left:calc(' + (o.l - g) + '*var(--u));top:calc(' + (o.t - g) + '*var(--u));width:calc(' + (o.w + 2 * g) + '*var(--u));height:calc(' + (o.h + 2 * g) + '*var(--u));--espera:' + (o.espera || 0) + 's;--dura:' + (o.dura || .62) + 's';
    trazos.forEach(d => {
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      t.setAttribute('d', d); t.setAttribute('pathLength', '1'); s.appendChild(t);
    });
    donde.appendChild(s); return s;
  }
  const doble = (fn, w, h, s) => [fn(w, h, s), fn(w, h, s + 90)];
  const pinta = (s, ya) => { if (!s) return; if (ya) { s.style.setProperty('--dura', '.01s'); s.style.setProperty('--espera', '0s'); } s.getBoundingClientRect(); s.classList.add('hecha'); };
  const borra = s => s && s.classList.remove('hecha');
  function foto(src, o) {
    o = o || {};
    const f = document.createElement('div'); f.className = 'fot';
    if (o.n) f.dataset.n = o.n;
    const i = new Image(); i.alt = o.alt || ''; i.src = 'img/' + src; if (o.op) i.style.setProperty('--op', o.op);
    f.appendChild(i); return f;
  }
  const llena = (id, L) => { const t = $(id); L.forEach(x => t.appendChild(foto(x[0], { n: x[1], op: x[2], alt: x[3] }))); };
  llena('#tira-portada', [['r21.jpg'], ['r16.jpg'], ['r24.jpg'], ['r13.jpg'], ['r03.jpg'], ['aceite.jpg', '', '50% 70%'], ['r22.jpg'], ['olivar.jpg'], ['r11.jpg'], ['casa_frontal.jpg']]);
  llena('#tira-normal', [['r18.jpg', '26 jul', '', 'Portada de un reel de la piscina']]);
  const largo = [['tira_a0.jpg', '0:01', '50% 45%'], ['tira_b0.jpg', '0:03'], ['tira_a2.jpg', '0:08'], ['tira_a3.jpg', '0:10'], ['tira_b2.jpg', '0:12'], ['tira_a4.jpg', '0:16', '50% 40%'],
    ['tira_a5.jpg', '0:18', '50% 40%'], ['tira_b3.jpg', '0:22', '50% 60%'], ['tira_a6.jpg', '0:26', '50% 40%'], ['tira_a7.jpg', '0:28', '50% 60%'], ['tira_b7.jpg', '0:30', '50% 60%'], ['tira_b5.jpg', '0:39']];
  function ponLargo() {
    const v = vertical.matches; $('#tira-largo').innerHTML = $('#tira-sigue').innerHTML = ''; $('#tira-sigue').hidden = !v;
    llena('#tira-largo', v ? largo.slice(0, 6) : largo); if (v) llena('#tira-sigue', largo.slice(6));
  }
  ponLargo();
  llena('#tira-dia', [['bea_olivar.jpg', '10 h', '50% 30%', 'El olivar'], ['manos_plato.jpg', '11 h', '50% 62%', 'La cocina'], ['aceite.jpg', '12 h', '50% 70%', 'El aceite'], ['terraza.jpg', '13 h', '50% 55%', 'La terraza'], ['eq_recepcion.jpg', '14 h', '50% 45%', 'Una charla en el jardín']]);
  const fechas = ['9 dic', '19 oct', '14 oct', '4 oct', '2 oct', '29 sept', '28 sept', '20 sept', '16 sept', '27 ago', '21 ago', '16 ago', '14 ago', '6 ago', '4 ago', '2 ago', '30 jul', '26 jul', '24 jul', '22 jul', '17 jul', '14 jul', '12 jul', '5 jul', '29 jun', '4 jun', '6 may', '1 may', '29 abr', '14 abr', '7 abr', '23 ene'];
  const hablan = { 22: ['eq_recepcion.jpg', '50% 45%'], 17: ['bea_olivar.jpg', '50% 30%'], 15: ['agosto1.jpg', '50% 45%', '2'], 8: ['hola_soy.jpg', '50% 55%', '1'] };
  let marcas3 = [];
  function contactos() {
    const c = $('#contactos'); c.innerHTML = ''; marcas3 = [];
    const v = vertical.matches, porTira = v ? 7 : 11, h = v ? 8.9 : 9.55, desvio = v ? [0, .7, .2, .9, .4] : [0, 1.1, .35];
    c.style.setProperty('--h', h); c.style.setProperty('--ph', h);
    let tira, orden = 0;
    for (let k = 0; k < 32; k++) {
      const n = 32 - k;
      if (k % porTira === 0) { tira = document.createElement('div'); tira.className = 'tira'; tira.style.marginLeft = 'calc(' + desvio[(k / porTira) % desvio.length] + '*var(--u))'; tira.style.setProperty('--h', h); tira.style.setProperty('--ph', h); c.appendChild(tira); }
      const f = foto('r' + String(n).padStart(2, '0') + '.jpg', { n: fechas[n - 1], alt: 'Portada del reel del ' + fechas[n - 1] });
      if (hablan[n]) {
        const espera = .35 + orden * .28; orden++;
        f.classList.add('habla'); f.style.setProperty('--espera', espera + 's');
        const q = new Image(); q.className = 'quien'; q.alt = ''; q.src = 'img/' + hablan[n][0]; q.style.setProperty('--op', hablan[n][1]); f.appendChild(q);
        const w = h * .75 + 1.7, a = h + 1.9;
        marcas3.push(lapiz(f, doble(circulo, w, a, 11 + n * 7), { l: -.85, t: -.95, w: w, h: a, clara: true, espera: espera + .25 }));
        f.style.zIndex = 2;
        if (hablan[n][2]) marcas3.push(lapiz(f, numero(hablan[n][2]), { l: h * .75 + 1.7, t: h * .2, w: 3.4, h: 5.4, clara: true, dura: .4, espera: espera + .8 }));
      }
      tira.appendChild(f);
    }
  }
  contactos();
  const casos = D.casos.filter(c => c.ver), caja = $('#casos');
  function ponCasos() {
    caja.innerHTML = '';
    const v = vertical.matches, otros = casos.filter(c => !c.propia), propias = casos.filter(c => c.propia), n = casos.length;
    otros.concat(propias).forEach((c, i) => {
      const f = document.createElement('figure'); f.className = (c.propia ? 'marco' : 'placa') + ' caso'; f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar ' + c.nombre);
      const im = new Image(); im.src = 'img/' + c.foto; im.alt = c.nombre;
      if (c.propia) { const w = document.createElement('span'); w.className = 'ventana'; w.appendChild(im); const q = document.createElement('figcaption'); q.className = 'pluma'; q.textContent = c.detalle; f.append(w, q); } else f.appendChild(im);
      const d = document.createElement('div'); d.className = 'dato';
      const giro = [-1, .7, -.5, 1, -.8][i % 5], baja = [0, 1.5, .4, 1.2, .9][i % 5];
      let l, t, w, pie;
      if (!v) {
        const hueco = (propias.length ? 88 : 91) / n; w = Math.min(17.6, hueco - 3.4); l = 6 + i * hueco + (c.propia ? 1.4 : 0); t = 11.6 + baja; pie = 44.4;
        if (c.propia) { w = Math.min(20.6, hueco); t = 12.4; }
      } else {
        w = n > 4 ? 10 : 15.4; l = 5 + (i % 2) * 24.2; const fila = Math.floor(i / 2), base = (n > 4 ? 14 : 14.6) + fila * (n > 4 ? 26.6 : 38.6);
        t = base + baja * .4; pie = base + (n > 4 ? 16.6 : 26); if (c.propia) w += 2.6;
      }
      f.style.cssText = '--l:' + l + ';--t:' + t + ';--pl:' + l + ';--pt:' + t + ';--w:' + w + ';--pw:' + w + ';--r:' + giro + 'deg';
      d.style.cssText = '--l:' + (l + .4) + ';--t:' + pie + ';--pl:' + (l + .4) + ';--pt:' + pie;
      d.innerHTML = '<p class="mano"></p><p class="cifras"></p><p class="que"></p>';
      d.children[0].textContent = c.nombre; d.children[2].textContent = c.que;
      cifras(d.children[1], c, 2.7, 1.4);
      f.addEventListener('click', e => { e.stopPropagation(); amplia(c, f); });
      caja.append(f, d);
      if (c.video) prueba(c);
    });
  }
  function cifras(donde, c, w, h) {
    donde.innerHTML = '';
    if (c.antes !== '') {
      const a = document.createElement('span'); a.textContent = c.antes;
      const g = document.createElement('span'); g.className = 'flecha'; g.setAttribute('aria-label', 'a');
      donde.append(a, g); const s = lapiz(g, flecha(w, h), { l: 0, t: 0, w: w, h: h }); s.classList.add('hecha');
    }
    const b = document.createElement('b'); b.textContent = c.ahora; donde.appendChild(b);
  }
  function prueba(c) {
    if (c.hayVideo !== undefined) return; c.hayVideo = false;
    const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true;
    v.onloadedmetadata = () => { c.hayVideo = true; }; v.src = 'videos/' + c.video;
  }
  ponCasos();
  const mes = $('#mes'); let marcas7 = [];
  function ponMes() {
    mes.innerHTML = ''; marcas7.forEach(m => m.remove()); marcas7 = [];
    const v = vertical.matches, campo = $('#z7 .campo'), dia = 12;
    mes.style.gridTemplateColumns = 'repeat(' + (v ? 10 : 30) + ',1fr)';
    for (let d = 1; d <= 30; d++) { const s = document.createElement('span'); s.textContent = d; if (d === dia) s.className = 'dia'; mes.appendChild(s); }
    if (!v) {
      const paso = 88 / 30, x = 6 + (dia - .5) * paso;
      marcas7.push(lapiz(campo, doble(circulo, 3.7, 3.9, 23), { l: x - 1.85, t: 43.05, w: 3.7, h: 3.9, espera: .75 }));
      marcas7.push(lapiz(campo, [curva([[1.2, 9.6], [.2, 6.6], [1.6, 3.4], [5.2, .8]]), curva([[2.4, .5], [5.2, .8], [4.2, 3.4]])], { l: x - 1.4, t: 31.4, w: 6, h: 11, espera: 1.25, dura: .5 }));
      marcas7.push(lapiz(campo, [linea(94 - x - 3.4, .8, 5), linea(94 - x - 4.4, .8, 31)], { l: x + 3, t: 47.9, w: 94 - x - 3.4, h: .8, espera: 1.7, dura: .9 }));
    } else {
      const alto = 5.1, y = 57 + alto * 1.5;
      marcas7.push(lapiz(campo, doble(circulo, 5, 4.8, 23), { l: 4 + 1.5 * 4.8 - 2.5, t: y - 2.4, w: 5, h: 4.8, espera: .75 }));
      marcas7.push(lapiz(campo, [curva([[.6, 11], [.2, 7.4], [3, 3.6], [9.4, 1.6]]), curva([[6.4, .3], [9.4, 1.6], [7.8, 4.4]])], { l: 12, t: 45.4, w: 10, h: 12, espera: 1.2, dura: .5 }));
      marcas7.push(lapiz(campo, [linea(37, .7, 5)], { l: 14.4, t: y + 1.75, w: 37, h: .7, espera: 1.6, dura: .5 }));
      marcas7.push(lapiz(campo, [linea(46, .7, 8)], { l: 5, t: y + alto + 1.75, w: 46, h: .7, espera: 2, dura: .6 }));
    }
  }
  ponMes();
  let marca8 = null;
  function ponPrecio() {
    const u = $('.trimestre u'); if (!u) return;
    u.innerHTML = ''; const w = vertical.matches ? 29 : 24;
    marca8 = lapiz(u, [linea(w, .9, 3), linea(w * .8, .9, 12)], { l: 0, t: 0, w: w, h: .9, espera: 1.3 });
  }
  ponPrecio();
  const NM = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const ND = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  (function () {
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    let y = hoy.getFullYear(), m = hoy.getMonth();
    if (new Date(y, m + 1, 0).getDate() - hoy.getDate() < 10) { m++; if (m > 11) { m = 0; y++; } }
    const cal = $('#calendario'); let marca = null, antes = null;
    for (let k = 0; k < 2; k++) {
      const yy = m + k > 11 ? y + 1 : y, mm = (m + k) % 12;
      const b = document.createElement('div'); b.className = 'mes';
      const h = document.createElement('h3'); h.textContent = NM[mm].charAt(0).toUpperCase() + NM[mm].slice(1) + ' ' + yy; b.appendChild(h);
      const o = document.createElement('ol'); 'L M X J V S D'.split(' ').forEach(x => { const li = document.createElement('li'); li.className = 'sem'; li.textContent = x; o.appendChild(li); });
      const hueco = (new Date(yy, mm, 1).getDay() + 6) % 7; for (let i = 0; i < hueco; i++) o.appendChild(document.createElement('li'));
      const ult = new Date(yy, mm + 1, 0).getDate();
      for (let d = 1; d <= ult; d++) {
        const f = new Date(yy, mm, d), li = document.createElement('li'), bt = document.createElement('button');
        bt.type = 'button'; bt.textContent = d; bt.disabled = f <= hoy; bt.setAttribute('aria-label', d + ' de ' + NM[mm]);
        bt.addEventListener('click', e => {
          e.stopPropagation(); if (antes) antes.classList.remove('elegido'); if (marca) marca.remove();
          if (antes === bt) { antes = marca = null; $('#cuando').textContent = '¿Qué día empezamos?'; return; }
          antes = bt; bt.classList.add('elegido'); marca = lapiz(li, doble(circulo, 5, 4.6, 40 + d), { l: 0, t: 0, w: 5, h: 4.6 });
          marca.style.left = 'calc(50% - 3.2*var(--u))'; marca.style.top = 'calc(50% - 3*var(--u))'; pinta(marca);
          $('#cuando').textContent = 'Nos vemos el ' + ND[f.getDay()] + ' ' + d + ' de ' + NM[mm] + '.';
        });
        li.appendChild(bt); o.appendChild(li);
      }
      b.appendChild(o); cal.appendChild(b);
    }
  })();
  const SITIO = [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1], [0, 2], [1, 2], [2, 2]];
  const zonas = $$('.zona'); let aqui = 0;
  zonas.forEach((z, i) => { z.style.setProperty('--x', SITIO[i][0]); z.style.setProperty('--y', SITIO[i][1]); });
  const paso = z => z.classList.contains('paso-1') ? 1 : 0;
  function marcasDe(i, ya) {
    const z = zonas[i];
    if (i === 2) marcas3.forEach(m => paso(z) ? pinta(m, ya) : borra(m));
    if (i === 6) marcas7.forEach(m => pinta(m, ya));
    if (i === 7) paso(z) ? pinta(marca8, ya) : borra(marca8);
  }
  function ve(i, quieto) {
    aqui = Math.max(0, Math.min(zonas.length - 1, i)); cuerpo.classList.remove('entera');
    if (quieto) { cuerpo.classList.add('quieto'); setTimeout(() => cuerpo.classList.remove('quieto'), 60); }
    mesa.style.setProperty('--cx', SITIO[aqui][0]); mesa.style.setProperty('--cy', SITIO[aqui][1]);
    zonas.forEach((z, k) => { z.inert = k !== aqui; }); zonas[aqui].classList.add('vista');
    $$('#indice button[data-i]').forEach(b => b.setAttribute('aria-current', String(+b.dataset.i === aqui)));
    marcasDe(aqui, quieto);
  }
  function avanza() {
    if (cuerpo.classList.contains('entera')) return ve(aqui);
    const z = zonas[aqui];
    if (z.dataset.pasos && !paso(z)) { z.classList.add('paso-1'); marcasDe(aqui); return; }
    if (aqui < zonas.length - 1) ve(aqui + 1);
  }
  function vuelve() {
    if (cuerpo.classList.contains('entera')) return ve(aqui);
    const z = zonas[aqui];
    if (z.dataset.pasos && paso(z)) { z.classList.remove('paso-1'); marcasDe(aqui); return; }
    if (aqui > 0) ve(aqui - 1);
  }
  function entera() {
    if (cuerpo.classList.toggle('entera')) { zonas.forEach(z => { z.inert = false; }); marcas7.forEach(m => pinta(m, true)); } else ve(aqui);
  }
  const nav = $('#indice');
  zonas.forEach((z, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.textContent = i + 1; b.title = z.getAttribute('aria-label'); b.setAttribute('aria-label', (i + 1) + ', ' + z.getAttribute('aria-label')); b.onclick = e => { e.stopPropagation(); ve(i); b.blur(); }; nav.appendChild(b); });
  { const b = document.createElement('button'); b.type = 'button'; b.className = 'todo'; b.textContent = 'Ver toda la mesa'; b.onclick = e => { e.stopPropagation(); entera(); b.blur(); }; nav.appendChild(b); }
  function enciende(ya) {
    if (!cuerpo.classList.contains('a-oscuras')) return;
    cuerpo.classList.remove('a-oscuras');
    if (!ya) { cuerpo.classList.add('encendiendo'); setTimeout(() => cuerpo.classList.remove('encendiendo'), 1000); }
    marcasDe(aqui);
  }
  const apaga = () => cuerpo.classList.add('a-oscuras');
  $('#interruptor').onclick = e => { e.stopPropagation(); enciende(); e.currentTarget.blur(); };
  $('#noche').onclick = e => { e.stopPropagation(); enciende(); };
  const lupa = $('#lupa'); let origen = null;
  function amplia(c, f) {
    lupa.innerHTML = ''; origen = f; const caja = f.getBoundingClientRect();
    const pl = document.createElement('figure'); pl.className = 'placa';
    if (c.hayVideo) { const v = document.createElement('video'); v.src = 'videos/' + c.video; v.poster = 'img/' + c.foto; v.controls = true; v.playsInline = true; v.autoplay = true; v.onclick = e => e.stopPropagation(); pl.appendChild(v); }
    else { const i = new Image(); i.src = 'img/' + c.foto; i.alt = c.nombre; pl.appendChild(i); }
    const t = document.createElement('div'); t.className = 'ficha';
    t.innerHTML = '<p class="mano"></p><div class="cifras"></div><p class="que"></p><p class="nota"></p>';
    t.children[0].textContent = c.nombre; t.children[2].textContent = c.que; t.children[3].textContent = c.detalle; cifras(t.children[1], c, 4, 2);
    lupa.append(pl, t); lupa.hidden = false;
    const r = pl.getBoundingClientRect(), k = caja.width / r.width;
    if (pl.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      pl.animate([{ transform: 'translate(' + (caja.left + caja.width / 2 - r.left - r.width / 2) + 'px,' + (caja.top + caja.height / 2 - r.top - r.height / 2) + 'px) scale(' + k + ')' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.05,.2,1)' });
      lupa.animate([{ backgroundColor: 'rgba(240,243,241,0)' }, { backgroundColor: 'rgba(240,243,241,.975)' }], 380); t.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], 620);
    }
  }
  function cierra() { if (lupa.hidden) return false; lupa.hidden = true; lupa.innerHTML = ''; if (origen) origen.focus({ preventScroll: true }); return true; }
  lupa.onclick = cierra;
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (cuerpo.classList.contains('a-oscuras')) { if (k === 'f') pantalla(); else if (k.length === 1 || /Arrow|Page|Enter|Space/.test(k)) { e.preventDefault(); enciende(); } return; }
    if (!lupa.hidden) { if (k === 'Escape' || /Arrow|Page/.test(k)) { e.preventDefault(); cierra(); } return; }
    const activo = document.activeElement, enBoton = activo && activo !== cuerpo && activo.matches('button,[role=button]');
    if (enBoton && (k === 'Enter' || k === ' ')) { if (activo.matches('[role=button]')) { e.preventDefault(); activo.click(); } return; }
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); avanza(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); vuelve(); }
    else if (k === 'm' || k === 'M' || k === 'Escape') entera();
    else if (k === 'l' || k === 'L') apaga();
    else if (k === 'f' || k === 'F') pantalla();
    else if (/^[1-9]$/.test(k)) ve(+k - 1);
  });
  function pantalla() { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); }
  let x0 = null, y0 = 0, arrastre = false;
  addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; arrastre = false; });
  addEventListener('pointercancel', () => { x0 = null; });
  addEventListener('pointerup', e => {
    if (x0 === null || !lupa.hidden || cuerpo.classList.contains('a-oscuras')) { x0 = null; return; }
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (e.pointerType !== 'mouse' && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { arrastre = true; dx < 0 ? avanza() : vuelve(); }
  });
  mesa.addEventListener('click', e => {
    if (arrastre) { arrastre = false; return; }
    if (cuerpo.classList.contains('entera')) { const z = e.target.closest('.zona'); return ve(z ? zonas.indexOf(z) : aqui); }
    if (e.target.closest('button,[role=button],a,#calendario')) return;
    avanza();
  });
  let reloj; addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; cuerpo.classList.add('mueve'); clearTimeout(reloj); reloj = setTimeout(() => cuerpo.classList.remove('mueve'), 2200); });
  vertical.addEventListener('change', () => { contactos(); ponLargo(); ponCasos(); ponMes(); ponPrecio(); zonas.forEach((z, i) => { if (i === aqui || paso(z)) marcasDe(i, true); }); });
  addEventListener('beforeprint', () => { zonas.forEach((z, i) => { z.inert = false; if (z.dataset.pasos) z.classList.add('paso-1'); marcasDe(i, true); }); });
  const h = location.hash.slice(1), m = h.match(/^(\d)(\.1)?$/), raiz = document.documentElement;
  raiz.classList.add('ya'); setTimeout(() => raiz.classList.remove('ya'), 500);
  if (m) { cuerpo.classList.remove('a-oscuras'); const i = +m[1] - 1; if (m[2] && zonas[i].dataset.pasos) zonas[i].classList.add('paso-1'); ve(i, true); }
  else if (h === 'mesa') { cuerpo.classList.remove('a-oscuras'); ve(0, true); zonas.forEach((z, i) => { z.classList.add('vista'); if (z.dataset.pasos) z.classList.add('paso-1'); marcasDe(i, true); }); entera(); }
  else ve(0, true);
})();
