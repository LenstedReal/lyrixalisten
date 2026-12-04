/* Lyrixa Listen — 9:16 neon sahne (canvas, 1080×1920) */
(function (SS) {
  'use strict';
  const { GEN, PAL, S, P, CHCOL } = SS;
  const W = 1080, H = 1920, HZ = 1180; // HZ: zemin ufku
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  const OPEN = { a: 1, e: 0.75, ı: 0.5, i: 0.45, o: 0.85, ö: 0.65, u: 0.55, ü: 0.5 }, ROUND = { o: 1, ö: 1, u: 1, ü: 1 };

  // O an söylenen hecenin ağız açıklığı ve ünlüsü
  function mouthAt(t) {
    const s = P.song;
    if (!s || !P.playing) return [0, 'a'];
    for (const ln of s.lines) {
      if (t < ln.t0 - 0.2 || t > ln.t1 + 0.2) continue;
      for (const x of ln.s) {
        if (t >= x.t - 0.03 && t < x.t + x.d * 0.92) {
          const p = (t - x.t) / Math.max(0.05, x.d);
          return [(OPEN[x.v] || 0.6) * Math.min(1, Math.max(0, (t - x.t + 0.03) / 0.06)) * (1 - 0.35 * Math.max(0, p)), x.v];
        }
      }
    }
    return [0, 'a'];
  }
  // Son davul vuruşuna göre nabız (0..1)
  function pulseAt(t) {
    const k = P.song && P.playing ? P.song.kicks : null;
    if (!k || !k.length) return 0.18 + 0.12 * Math.sin(t * 2.4);
    let lo = 0, hi = k.length - 1, j = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (k[m] <= t) { j = m; lo = m + 1; } else hi = m - 1; }
    return j < 0 ? 0 : Math.exp(-(t - k[j]) * 7);
  }

  /* ---------- karakter ---------- */
  function person(c, x, y, s, kind, col, m, v, face, t, bob, glow) {
    c.save(); c.translate(x, y + bob); c.scale(s, s);
    c.fillStyle = kind === 'gospel' ? '#1f6f78' : col; rr(c, -150, 120, 300, 360, 100); c.fill();
    if (glow) { c.strokeStyle = hexA(glow, 0.85); c.lineWidth = 5; c.stroke(); }
    if (kind === 'gospel') { c.fillStyle = '#f5c26b'; rr(c, -24, 120, 48, 360, 20); c.fill(); }
    const skin = kind === 'robot' ? '#c9d3dd' : kind === 'cat' ? '#f4b860' : '#f3c7a3';
    if (kind === 'cat') { c.fillStyle = skin; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 140, -110); c.lineTo(sx * 95, -215); c.lineTo(sx * 40, -150); c.fill(); } }
    c.fillStyle = skin;
    if (kind === 'robot') {
      rr(c, -150, -175, 300, 290, 56); c.fill();
      c.strokeStyle = '#8a97a5'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, -175); c.lineTo(0, -235); c.stroke();
      c.fillStyle = glow || '#ff2bd6'; c.beginPath(); c.arc(0, -245, 18, 0, 7); c.fill();
    } else { c.beginPath(); c.arc(0, -30, 150, 0, 7); c.fill(); }
    if (glow) { // neon kafa çerçevesi
      c.save(); c.shadowColor = glow; c.shadowBlur = 30; c.strokeStyle = glow; c.lineWidth = 7;
      if (kind === 'robot') rr(c, -150, -175, 300, 290, 56); else { c.beginPath(); c.arc(0, -30, 150, 0, 7); }
      c.stroke(); c.restore();
    }
    if (face) { // kullanıcı fotoğrafı: çene sesle açılır
      const r = 150; c.save(); c.beginPath(); c.arc(0, -30, r, 0, 7); c.clip();
      const sc = Math.max(2 * r / face.width, 2 * r / face.height), w = face.width * sc, h = face.height * sc, x0 = -w / 2, y0 = -30 - h / 2, cut = 0.64, drop = m * 28;
      c.drawImage(face, 0, 0, face.width, face.height * cut, x0, y0, w, h * cut);
      c.fillStyle = '#3a0a12'; c.beginPath(); c.ellipse(0, y0 + h * cut + drop / 2, r * 0.32, drop / 2 + 2, 0, 0, 7); c.fill();
      c.drawImage(face, 0, face.height * cut, face.width, face.height * (1 - cut), x0, y0 + h * cut + drop, w, h * (1 - cut));
      c.restore();
    } else {
      const blink = (t + x * 0.01) % 3.7 < 0.12;
      if (kind === 'robot') {
        c.fillStyle = '#16222e'; rr(c, -110, -120, 220, 80, 24); c.fill();
        c.fillStyle = '#3ee0d0'; for (const ex of [-55, 55]) { rr(c, ex - 28, -100, 56, blink ? 6 : 40, 8); c.fill(); }
        c.fillStyle = '#16222e'; rr(c, -80, 10, 160, 56, 16); c.fill();
        c.fillStyle = '#3ee0d0'; for (let b = 0; b < 6; b++) { const hh = 8 + m * 40 * Math.abs(Math.sin(b * 1.7 + t * 20)); rr(c, -70 + b * 25, 38 - hh / 2, 16, hh, 4); c.fill(); }
      } else {
        c.fillStyle = '#1d1215'; for (const ex of [-55, 55]) { c.beginPath(); c.ellipse(ex, -55, 16, blink ? 3 : 22, 0, 0, 7); c.fill(); }
        c.fillStyle = '#ffffff'; for (const ex of [-50, 60]) { c.beginPath(); c.arc(ex, -64, 5, 0, 7); c.fill(); }
        c.fillStyle = '#e8826d'; c.globalAlpha = 0.35; for (const ex of [-85, 85]) { c.beginPath(); c.arc(ex, 5, 24, 0, 7); c.fill(); }
        c.globalAlpha = 1; c.fillStyle = '#5a1020'; c.beginPath(); c.ellipse(0, 45, ROUND[v] ? 30 : 46, 5 + m * 46, 0, 0, 7); c.fill();
      }
    }
    c.lineCap = 'round';
    if (kind === 'dj') {
      c.strokeStyle = '#1d1215'; c.lineWidth = 24; c.beginPath(); c.arc(0, -30, 168, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
      c.fillStyle = '#1d1215'; rr(c, -192, -80, 52, 110, 22); c.fill(); rr(c, 140, -80, 52, 110, 22); c.fill();
      c.fillStyle = glow || '#19f0ff'; rr(c, -182, -50, 14, 50, 6); c.fill(); rr(c, 168, -50, 14, 50, 6); c.fill();
    }
    if (kind === 'rapper') {
      c.fillStyle = '#1d1215'; c.beginPath(); c.arc(0, -70, 158, Math.PI, 0); c.fill(); rr(c, -10, -80, 210, 34, 16); c.fill();
      c.strokeStyle = '#ffc531'; c.lineWidth = 12; c.beginPath(); c.arc(0, 150, 90, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    }
    if (kind === 'fez') {
      c.fillStyle = '#c8102e'; c.beginPath(); c.moveTo(-82, -165); c.lineTo(82, -165); c.lineTo(66, -268); c.lineTo(-66, -268); c.closePath(); c.fill();
      c.strokeStyle = '#1d1215'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -268); c.quadraticCurveTo(60, -250, 72, -190); c.stroke();
    }
    if (kind === 'cat') {
      c.strokeStyle = '#1d1215'; c.lineWidth = 5;
      for (const sx of [-1, 1]) for (const dy of [-8, 12]) { c.beginPath(); c.moveTo(sx * 60, 15 + dy); c.lineTo(sx * 140, 5 + dy * 1.6); c.stroke(); }
      c.fillStyle = '#e8526d'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.lineTo(0, 16); c.fill();
    }
    if (kind === 'prof') {
      c.strokeStyle = '#1d1215'; c.lineWidth = 8; for (const ex of [-55, 55]) { c.beginPath(); c.arc(ex, -55, 40, 0, 7); c.stroke(); }
      c.beginPath(); c.moveTo(-15, -58); c.lineTo(15, -58); c.stroke();
      c.fillStyle = '#6b4a2f'; c.beginPath(); c.ellipse(-30, 18, 34, 12, 0.2, 0, 7); c.ellipse(30, 18, 34, 12, -0.2, 0, 7); c.fill();
      c.fillStyle = '#c8102e'; c.beginPath(); c.moveTo(0, 135); c.lineTo(-50, 110); c.lineTo(-50, 160); c.closePath(); c.moveTo(0, 135); c.lineTo(50, 110); c.lineTo(50, 160); c.closePath(); c.fill();
    }
    if (kind === 'band') {
      c.fillStyle = '#1d1215'; c.beginPath(); c.moveTo(-150, -80);
      for (let i = 0; i <= 8; i++) c.lineTo(-150 + i * 37.5, i % 2 ? -250 : -150);
      c.lineTo(150, -80); c.fill();
    }
    c.restore();
  }

  /* ---------- zemin: gece, neon güneş, ışık huzmeleri, synthwave ızgara ---------- */
  function bg(c, t, pal, pu, bpm) {
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, pal[0]); gr.addColorStop(0.6, pal[1]); gr.addColorStop(1, pal[0]);
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 42; i++) { // yıldızlar
      const s = 2 + (i * 7) % 3;
      c.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 1.3));
      c.fillStyle = '#ffffff'; c.fillRect((i * 251) % W, (i * 157) % 1040, s, s);
    }
    c.globalAlpha = 1;
    // çizgili neon güneş
    const cx = 540, cy = 900, r = 310 * (1 + 0.025 * pu);
    c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip();
    const sg = c.createLinearGradient(0, cy - r, 0, cy + r);
    sg.addColorStop(0, hexA(pal[3], 0.9)); sg.addColorStop(1, hexA(pal[2], 0.8));
    c.globalAlpha = 0.5; c.fillStyle = sg; c.fillRect(cx - r, cy - r, 2 * r, 2 * r); c.globalAlpha = 1;
    c.fillStyle = gr; for (let i = 0; i < 7; i++) c.fillRect(cx - r, cy + r * 0.05 + i * i * 6.5 + i * 16, 2 * r, 3 + i * 2.4);
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter';
    const hg = c.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 1.7);
    hg.addColorStop(0, hexA(pal[2], 0.2 + 0.18 * pu)); hg.addColorStop(1, hexA(pal[2], 0));
    c.fillStyle = hg; c.fillRect(0, cy - r * 1.7, W, r * 3.4);
    for (let i = 0; i < 3; i++) { // huzmeler
      const x = W * (0.18 + 0.32 * i), sw = Math.sin(t * 0.7 + i * 2) * 200, lg = c.createLinearGradient(0, 0, 0, 1250);
      lg.addColorStop(0, hexA(pal[3], 0.14 + 0.22 * pu)); lg.addColorStop(1, hexA(pal[3], 0));
      c.fillStyle = lg; c.beginPath(); c.moveTo(x - 22, 0); c.lineTo(x + 22, 0); c.lineTo(x + sw + 220, 1250); c.lineTo(x + sw - 220, 1250); c.closePath(); c.fill();
    }
    c.restore();
    // ızgara zemin: tempoyla izleyiciye doğru akar
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, HZ, W, H - HZ);
    c.save(); c.globalCompositeOperation = 'lighter';
    const sp = (t * (bpm / 60) * 0.5) % 1;
    for (let pass = 0; pass < 2; pass++) {
      c.strokeStyle = hexA(pal[2], pass ? 0.85 : 0.2); c.lineWidth = pass ? 2.5 : 9;
      c.beginPath(); for (let i = -11; i <= 11; i++) { c.moveTo(540 + i * 10, HZ); c.lineTo(540 + i * 170, H); } c.stroke();
      for (let k = 1; k < 16; k++) {
        const d = k - sp; if (d <= 0.15) continue;
        const y = HZ + 260 / d; if (y > H) continue;
        c.globalAlpha = Math.min(1, 1.4 / d); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
      }
      c.globalAlpha = 1;
    }
    c.shadowColor = pal[3]; c.shadowBlur = 20; c.strokeStyle = hexA(pal[3], 0.95); c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, HZ); c.lineTo(W, HZ); c.stroke();
    c.restore();
  }

  function extras(c, t, pal) {
    if (S.genre === 'birthday' || S.genre === 'pop90') { // konfeti
      const cols = [pal[2], pal[3], '#ffffff', '#b6ff3b'];
      for (let i = 0; i < 28; i++) {
        const px = (i * 197 + t * 40 * (1 + i % 3)) % W, py = (i * 311 + t * (90 + i * 7)) % 1350;
        c.save(); c.translate(px, py); c.rotate(t * 2 + i); c.fillStyle = cols[i % 4]; c.fillRect(-10, -5, 20, 10); c.restore();
      }
    }
    if (S.genre === 'horror') { // sis
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const fx = (i * 300 + t * 30 * (i % 2 ? 1 : -1)) % (W + 600) - 300;
        const fg = c.createRadialGradient(fx, 1150, 0, fx, 1150, 420);
        fg.addColorStop(0, hexA(pal[2], 0.1)); fg.addColorStop(1, hexA(pal[2], 0));
        c.fillStyle = fg; c.fillRect(fx - 420, 730, 840, 840);
      }
      c.restore();
    }
  }

  function eq(c, t, pal, pu) { // ekolayzır çubukları
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(0, 1230, 0, 1400);
    g.addColorStop(0, hexA(pal[3], 0.9)); g.addColorStop(1, hexA(pal[2], 0.45));
    c.fillStyle = g;
    for (let i = 0; i < 18; i++) { const hh = 16 + 150 * pu * (0.4 + 0.6 * Math.abs(Math.sin(i * 1.9 + t * 3))); rr(c, 70 + i * 54, 1400 - hh, 34, hh, 10); c.fill(); }
    c.restore();
  }

  function sign(c, pal, bpm) { // tür tabelası
    const lab = GEN[S.genre].n[S.ui === 'tr' ? 0 : 1];
    c.save(); c.textBaseline = 'alphabetic'; c.font = '400 66px "Tilt Neon", Rubik, system-ui, sans-serif';
    c.shadowColor = pal[2]; c.shadowBlur = 28; c.lineWidth = 3; c.strokeStyle = pal[2]; c.strokeText(lab, 64, 122);
    c.shadowBlur = 12; c.fillStyle = '#ffffff'; c.fillText(lab, 64, 122);
    c.shadowBlur = 0; c.font = '500 30px Rubik, system-ui, sans-serif'; c.fillStyle = hexA(pal[3], 0.9);
    c.fillText(Math.round(bpm) + ' bpm', 68, 170);
    c.restore();
  }

  function dedication(c, pal) {
    const to = SS.$('#to').value.trim(), fr = SS.$('#from').value.trim();
    if (!to) return;
    const tr = S.ui === 'tr';
    c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.font = '400 74px "Tilt Neon", Rubik, system-ui, sans-serif'; c.shadowColor = pal[3]; c.shadowBlur = 26; c.fillStyle = '#ffffff';
    c.fillText(tr ? `${to} için` : `For ${to}`, 540, 300);
    if (fr) { c.shadowBlur = 10; c.font = '500 38px Rubik, system-ui, sans-serif'; c.fillStyle = hexA(pal[3], 0.95); c.fillText(tr ? `Sevgilerle, ${fr}` : `With love, ${fr}`, 540, 360); }
    c.restore();
  }

  /* ---------- karaoke ---------- */
  const idle = { k: '', L: [] };
  function idleLines() {
    const txt = SS.lyricsText(), k = txt + S.lang;
    if (idle.k !== k) {
      idle.k = k;
      idle.L = SS.parse(txt, S.lang).slice(0, 2).map((l) => ({ t0: 1e9, t1: 1e9, s: l.flatMap((w) => w.s.map((x, j) => ({ x, ws: j === 0, t: 1e9, d: 0 }))) }));
    }
    return idle.L;
  }
  function lyrics(c, t, pal) {
    const play = P.playing && P.song, L = play ? P.song.lines : idleLines();
    if (!L.length) return;
    let ci = 0;
    if (play) for (let i = 0; i < L.length; i++) if (L[i].t0 - 0.4 <= t) ci = i;
    const ln = L[ci], nx = L[ci + 1];
    c.save();
    c.fillStyle = 'rgba(8,5,18,.66)'; rr(c, 50, 1440, 980, 340, 42); c.fill();
    c.shadowColor = pal[2]; c.shadowBlur = 22; c.strokeStyle = hexA(pal[2], 0.9); c.lineWidth = 3; c.stroke();
    c.shadowBlur = 0; c.textBaseline = 'middle'; c.font = '800 70px Rubik, system-ui, sans-serif';
    const sp = 22, wW = (w) => w.reduce((a, s) => a + c.measureText(s.x).width, 0), rows = [[]];
    let wd = 0, word = [];
    const flush = () => {
      if (!word.length) return;
      const w = wW(word);
      if (wd + w > 900 && rows[rows.length - 1].length) { rows.push([]); wd = 0; }
      rows[rows.length - 1].push(word); wd += w + sp; word = [];
    };
    ln.s.forEach((s, i) => { if (s.ws && i) flush(); word.push(s); }); flush();
    const y0 = 1610 - (rows.length - 1) * 44 - (nx ? 36 : 0);
    rows.forEach((row, ri) => {
      const tw = row.reduce((a, w) => a + wW(w) + sp, -sp), y = y0 + ri * 88;
      let x = 540 - tw / 2;
      row.forEach((w) => {
        w.forEach((s) => {
          const cur = play && t >= s.t && t < s.t + s.d, sung = play && t >= s.t + s.d;
          c.save(); c.translate(x, y);
          if (cur) { c.scale(1.08, 1.08); c.shadowColor = pal[2]; c.shadowBlur = 26; c.fillStyle = '#ffffff'; }
          else if (sung) { c.shadowColor = pal[3]; c.shadowBlur = 16; c.fillStyle = pal[3]; }
          else c.fillStyle = 'rgba(255,255,255,.88)';
          c.fillText(s.x, 0, 0); c.restore();
          x += c.measureText(s.x).width;
        });
        x += sp;
      });
    });
    if (nx) {
      c.font = '600 42px Rubik, system-ui, sans-serif'; c.fillStyle = 'rgba(255,255,255,.55)'; c.textAlign = 'center';
      const tx = nx.s.map((s, i) => (s.ws && i ? ' ' : '') + s.x).join('');
      c.fillText(tx.length > 34 ? tx.slice(0, 33) + '…' : tx, 540, y0 + rows.length * 88 + 8);
    }
    c.restore();
  }

  function mark(c) { // filigran: solda kullanıcının @adı, sağda marka
    const nm = SS.$('#name').value.trim().replace(/^@/, '');
    c.save(); c.textBaseline = 'alphabetic';
    if (nm) { c.font = '600 34px Rubik, system-ui, sans-serif'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('@' + nm, 56, 1866); }
    c.textAlign = 'right';
    c.font = '400 42px "Tilt Neon", Rubik, system-ui, sans-serif'; c.shadowColor = '#ff2bd6'; c.shadowBlur = 16; c.fillStyle = '#ffffff';
    c.fillText('Lyrixa Listen', 1030, 1848);
    c.shadowBlur = 0; c.font = '500 24px Rubik, system-ui, sans-serif'; c.fillStyle = 'rgba(255,255,255,.72)';
    c.fillText('by lenstedreal', 1030, 1884);
    c.restore();
  }

  SS.draw = function (c, t) {
    const pal = PAL[S.genre] || PAL.pop, pu = pulseAt(t), [m, v] = mouthAt(t);
    const bpm = P.playing && P.song ? P.song.bpm : GEN[S.genre].bpm * (S.tempo === 'slow' ? 0.82 : S.tempo === 'fast' ? 1.22 : 1);
    bg(c, t, pal, pu, bpm);
    extras(c, t, pal);
    eq(c, t, pal, pu);
    const bob = -pu * 18, lead = S.ch === 'trio' ? 'fez' : S.ch;
    if (S.ch === 'trio' || S.ch === 'gospel' || S.ch === 'band') {
      const k = S.ch === 'trio' ? 'fez' : S.ch, m2 = m > 0 ? m * 0.7 : 0;
      person(c, 230, 1040, 0.62, k, '#2a1840', m2, v, null, t, bob * 0.6, pal[3]);
      person(c, 850, 1040, 0.62, k, '#2a1840', m2, v, null, t + 1.1, bob * 0.6, pal[3]);
    }
    person(c, 540, 1000, 0.95, lead, CHCOL[S.ch], m, v, S.face, t, bob, pal[2]);
    sign(c, pal, bpm);
    dedication(c, pal);
    lyrics(c, t, pal);
    mark(c);
  };

  // Karakter seçici için küçük avatar
  SS.avatar = function (cv, kind) {
    const c = cv.getContext('2d'), w = cv.width;
    c.clearRect(0, 0, w, w); c.save(); c.translate(w / 2, w * 0.66);
    const k = w / 420; c.scale(k, k);
    person(c, 0, 0, 1, kind === 'trio' ? 'fez' : kind, SS.CHCOL[kind], 0.25, 'a', null, 1.5, 0, null);
    c.restore();
  };
})(window.SS);
