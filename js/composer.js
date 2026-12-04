/* Lyrixa Listen — besteci: heceleri ritme ve melodiye yerleştirir */
(function (SS) {
  'use strict';
  const { GEN, VOX, S, deg } = SS;

  SS.compose = function () {
    const g = GEN[S.genre], vx = VOX[S.voice];
    const tm = S.tempo === 'slow' ? 0.82 : S.tempo === 'fast' ? 1.22 : 1;
    const bpm = g.bpm * tm, barDur = (g.m / 4) * 60 / bpm, st = barDur / g.m;
    const key = vx.root + (S.tempo === 'slow' ? -2 : S.tempo === 'fast' ? 2 : 0) + (g.sc === 'hicaz' ? 2 : 0);
    const txt = SS.lyricsText(), seed = SS.hash(txt + S.genre + S.voice + S.tempo), rnd = SS.rng(seed);

    let lines = SS.parse(txt, S.lang);
    if (!lines.length) lines = SS.parse(SS.IDEAS[S.lang][0], S.lang);
    if (lines.length <= 2) lines = lines.concat(lines); // kısa sözler iki kez söylenir

    const intro = g.soft ? 2 : 1;
    let bar = intro;
    const notes = [], L = [], cont = {};

    lines.forEach((ln, li) => {
      const sy = [];
      ln.forEach((w) => w.s.forEach((x, j) => sy.push({ x, ws: j === 0 })));
      const n = sy.length;

      // Ritim: sekizlik (rap/trap'te onaltılık) ızgara; satır 1 ya da 2 ölçü
      let grid = g.rap ? 1 : 2, spb = g.m / grid, bars = n <= spb - 1 ? 1 : 2;
      if (n > 2 * spb - 1) { grid = 1; spb = g.m; bars = n <= spb - 1 ? 1 : 2; }
      const avail = bars * spb - 1; // son adım nefes
      let du;
      if (n * 2 <= avail && !g.rap) { du = Array(n).fill(2); du[n - 1] = avail - 2 * (n - 1); }
      else { du = Array(n).fill(1); du[n - 1] = Math.max(1, avail - (n - 1)); }
      for (let i = 0; i + 1 < n - 1; i += 2) if (du[i] === 2 && du[i + 1] === 2 && rnd() < 0.35) { du[i] = 3; du[i + 1] = 1; }

      // Melodi: A satırları (1,3) aynı kontur, B satırları (2,4) aynı kontur; B satırı tonikte biter
      const end = li % 2 ? 0 : (rnd() < 0.5 ? 2 : 4), ck = (li % 2) + ':' + n;
      if (!cont[ck]) {
        const a = []; let d = [0, 2, 4][Math.floor(rnd() * 3)];
        for (let i = 0; i < n; i++) {
          a.push(d);
          const r = rnd(); d += r < 0.34 ? 1 : r < 0.68 ? -1 : r < 0.82 ? 2 : -2;
          d = Math.max(-3, Math.min(7, d));
        }
        cont[ck] = a;
      }
      const dg = cont[ck].slice();
      dg[n - 1] = end;
      if (n > 1 && Math.abs(dg[n - 2] - end) > 2) dg[n - 2] = end + (dg[n - 2] > end ? 1 : -1);
      if (g.rap) for (let i = 0; i < n; i++) dg[i] = i === n - 1 ? 0 : (i % 4 === 3 ? 1 : 0);

      const t0 = bar * barDur; let pos = 0; const ls = [];
      sy.forEach((s, i) => {
        const t = t0 + pos * grid * st, d = du[i] * grid * st;
        const b = Math.floor(pos * grid / g.m), cd = g.pr[(bar + b) % g.pr.length];
        let dd = dg[i];
        if (i === 0 || du[i] >= 3) { // güçlü notaları akor sesine oturt
          let best = dd, bd = 99;
          for (const c0 of [cd, cd + 2, cd + 4]) for (const o of [-7, 0, 7]) {
            const c = c0 + o;
            if (Math.abs(c - dd) < bd) { bd = Math.abs(c - dd); best = c; }
          }
          dd = best;
        }
        const p = SS.phon(s.x, S.lang);
        notes.push({ t, d, m: key + deg(g.sc, dd), h: key + deg(g.sc, dd + 2), p, li });
        ls.push({ x: s.x, ws: s.ws, t, d, v: p.v });
        pos += du[i];
      });
      L.push({ t0, t1: t0 + bars * barDur, s: ls });
      bar += bars;
    });

    const nb = bar + 1; // son ölçü: kapanış akoru
    return { g, vx, bpm, barDur, st, key, seed, notes, lines: L, nb, intro, dur: nb * barDur + 2.4, kicks: [] };
  };
})(window.SS);
