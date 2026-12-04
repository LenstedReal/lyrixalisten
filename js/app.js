/* Lyrixa Listen — arayüz, çalma, video kaydı, paylaşım */
(function (SS) {
  'use strict';
  const { $, S, P, TX, GEN, PAL, CHARS, IDEAS, SR, VOX } = SS;
  const tx = (k) => TX[S.ui][k];
  const cv = $('#cv'), ctx = cv.getContext('2d');
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>'
  };
  let toastT = 0, mr = null, chunks = [], lastBlob = null, lastURL = '', lastExt = 'mp4', dl = null;

  // Claude önizlemesinde indirme yeteneği gelir; kendi sitende null kalır ve normal indirme kullanılır
  (async () => {
    try { if (window.claude && typeof window.claude.use === 'function') dl = await window.claude.use('downloads'); } catch (e) { dl = null; }
  })();

  function status(s, keep) {
    const el = $('#status'); el.textContent = s || ''; clearTimeout(toastT);
    if (s && !keep) toastT = setTimeout(() => { if (el.textContent === s) el.textContent = ''; }, 4500);
  }
  function setSing() {
    $('#sing').innerHTML = (P.playing ? ICON.stop : ICON.play) + '<span>' + tx(P.playing ? 'stop' : 'sing') + '</span>';
    $('#bigplay').classList.toggle('hide', P.playing);
    $('#rec').classList.toggle('on', !!(mr && mr.state === 'recording'));
  }

  /* ---------- şarkıyı hazırla ve çal ---------- */
  const key = () => JSON.stringify([SS.lyricsText(), S.lang, S.genre, S.tempo, S.voice, S.ch, S.layers]);
  async function ensure() {
    P.ac = P.ac || new (window.AudioContext || window.webkitAudioContext)();
    try { await P.ac.resume(); } catch (e) { /* bazı tarayıcılar */ }
    const k = key();
    if (P.song && P.song.key === k && P.buf) return;
    $('#busy').hidden = false;
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 40)));
    try {
      const s = SS.compose(), o = SS.renderSong(s);
      s.key = k;
      const b = P.ac.createBuffer(2, o.L.length, SR);
      b.getChannelData(0).set(o.L); b.getChannelData(1).set(o.R);
      P.buf = b; P.song = s;
    } finally { $('#busy').hidden = true; }
  }
  function stop() {
    if (P.src) { P.src.onended = null; try { P.src.stop(); } catch (e) { /* zaten durdu */ } }
    P.src = null; P.playing = false;
    if (mr && mr.state === 'recording') mr.stop();
    setSing(); status(tx('ready'));
  }
  async function play(rec) {
    if (P.playing) { stop(); return; }
    await ensure();
    const ac = P.ac, src = ac.createBufferSource();
    src.buffer = P.buf; src.connect(ac.destination);
    if (rec) {
      if (!P.dest) P.dest = ac.createMediaStreamDestination();
      src.connect(P.dest);
      const st = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...P.dest.stream.getAudioTracks()]);
      const mt = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || '';
      chunks = [];
      mr = new MediaRecorder(st, mt ? { mimeType: mt, videoBitsPerSecond: 8e6 } : undefined);
      mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = () => {
        const mp4 = (mr.mimeType || mt).includes('mp4');
        lastExt = mp4 ? 'mp4' : 'webm';
        lastBlob = new Blob(chunks, { type: mp4 ? 'video/mp4' : 'video/webm' });
        if (lastURL) URL.revokeObjectURL(lastURL);
        lastURL = URL.createObjectURL(lastBlob);
        setSing(); openSheet();
      };
      mr.start(250);
    }
    P.t0 = ac.currentTime + 0.08; src.start(P.t0); P.src = src; P.playing = true;
    setSing(); status(rec ? tx('recording') : tx('playing'), true);
    src.onended = () => {
      P.playing = false; P.src = null; setSing();
      if (mr && mr.state === 'recording') setTimeout(() => mr.stop(), 300); else status(tx('ready'));
    };
  }

  /* ---------- video paneli ---------- */
  function openSheet() {
    $('#vid').src = lastURL;
    let canShare = false;
    try { canShare = !dl && !!navigator.canShare && navigator.canShare({ files: [new File([lastBlob], 'sarki.' + lastExt, { type: lastBlob.type })] }); } catch (e) { canShare = false; }
    $('#share').hidden = !canShare;
    $('#sheetNote').textContent = '';
    $('#sheet').classList.add('on'); $('#sheet').setAttribute('aria-hidden', 'false');
    status(tx('vready'));
    $('#sheetClose').focus();
  }
  function closeSheet() {
    $('#vid').pause(); $('#sheet').classList.remove('on'); $('#sheet').setAttribute('aria-hidden', 'true');
  }
  $('#sheetClose').onclick = closeSheet;
  $('#sheet').onclick = (e) => { if (e.target === $('#sheet')) closeSheet(); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  $('#dl').onclick = async () => {
    if (!lastBlob) return;
    const fn = 'lyrixa-listen-' + S.genre + '.' + lastExt;
    if (dl) {
      try { await dl.save({ filename: fn, data: lastBlob }); $('#sheetNote').textContent = tx('saved'); }
      catch (e) { $('#sheetNote').textContent = e && e.code === 'declined' ? tx('declined') : tx('dlna'); }
      return;
    }
    const a = document.createElement('a'); a.href = lastURL; a.download = fn; document.body.appendChild(a); a.click(); a.remove();
  };
  $('#share').onclick = async () => {
    try { await navigator.share({ files: [new File([lastBlob], 'lyrixa-listen.' + lastExt, { type: lastBlob.type })], title: 'Lyrixa Listen' }); } catch (e) { /* vazgeçildi */ }
  };

  /* ---------- arayüz ---------- */
  function seg(sel, items, cur) {
    $(sel).innerHTML = items.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join('');
  }
  function counter() {
    const n = $('#lyr').value.length;
    $('#cnt').textContent = n + '/400';
    $('#cntbar').style.width = (n / 4) + '%';
  }
  function ui() {
    const i = S.ui === 'tr' ? 0 : 1;
    document.documentElement.lang = S.ui;
    $('#uiLang').textContent = S.ui === 'tr' ? 'EN' : 'TR';
    document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = tx(e.dataset.t); });
    document.querySelectorAll('[data-tp]').forEach((e) => { e.placeholder = tx(e.dataset.tp); });
    document.querySelectorAll('[data-ta]').forEach((e) => { e.setAttribute('aria-label', tx(e.dataset.ta)); });
    $('#genres').innerHTML = Object.entries(GEN).map(([k, g]) =>
      `<button type="button" class="tile" data-v="${k}" style="--g:${PAL[k][2]}" aria-pressed="${k === S.genre}"><b>${g.n[i]}</b><small>${g.d[i]}</small></button>`).join('');
    seg('#tempo', [['slow', tx('slow')], ['normal', tx('normal')], ['fast', tx('fast')]], S.tempo);
    seg('#voices', ['male', 'female', 'child', 'robot'].map((k) => [k, tx(k)]), S.voice);
    seg('#lyrLang', [['tr', 'TR'], ['en', 'EN']], S.lang);
    $('#layers').innerHTML = ['vocal', 'beat', 'choir'].map((k) => `<button type="button" class="tog" data-v="${k}" aria-pressed="${S.layers[k]}">${tx(k)}</button>`).join('');
    document.querySelectorAll('.char').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.v === S.ch);
      b.querySelector('span').textContent = CHARS.find((x) => x[0] === b.dataset.v)[i + 1];
    });
    $('#rmphoto').hidden = !S.face; $('#facePrev').hidden = !S.face; $('#faceIc').style.display = S.face ? 'none' : '';
    setSing(); counter();
  }
  const pick = (sel, fn) => { $(sel).addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { fn(b.dataset.v); ui(); } }); };
  pick('#genres', (v) => { S.genre = v; });
  pick('#tempo', (v) => { S.tempo = v; });
  pick('#voices', (v) => { S.voice = v; });
  pick('#lyrLang', (v) => { S.lang = v; });
  pick('#layers', (v) => { S.layers[v] = !S.layers[v]; });
  pick('#chars', (v) => { S.ch = v; if (v === 'robot') S.voice = 'robot'; });

  // karakter kartları ve avatarlar (bir kez çizilir)
  $('#chars').innerHTML = CHARS.map(([k]) => `<button type="button" class="char" data-v="${k}" aria-pressed="false"><canvas width="152" height="152" aria-hidden="true"></canvas><span></span></button>`).join('');
  document.querySelectorAll('.char').forEach((b) => SS.avatar(b.querySelector('canvas'), b.dataset.v));
  const scrollChars = (d) => $('#chars').scrollBy({ left: d * 216, behavior: 'smooth' });
  $('#cprev').onclick = () => scrollChars(-1);
  $('#cnext').onclick = () => scrollChars(1);
  $('#chars').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') scrollChars(1); if (e.key === 'ArrowLeft') scrollChars(-1); });

  $('#uiLang').onclick = () => { S.ui = S.ui === 'tr' ? 'en' : 'tr'; ui(); };
  let ii = 0;
  $('#idea').onclick = () => { const a = IDEAS[S.lang]; $('#lyr').value = a[ii++ % a.length]; counter(); };
  $('#clr').onclick = () => { $('#lyr').value = ''; counter(); $('#lyr').focus(); };
  $('#lyr').addEventListener('input', counter);
  $('#photo').onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(), u = URL.createObjectURL(f);
    img.onload = () => { S.face = img; $('#facePrev').src = u; ui(); };
    img.src = u;
  };
  $('#rmphoto').onclick = () => { S.face = null; $('#photo').value = ''; ui(); };

  const go = (rec) => play(rec).catch((e) => { $('#busy').hidden = true; status(String(e && e.message || e)); });
  $('#sing').onclick = () => go(false);
  $('#bigplay').onclick = () => go(false);
  $('#rec').onclick = () => {
    if (!window.MediaRecorder || !cv.captureStream) { status(tx('norec')); return; }
    if (P.playing) stop();
    go(true);
  };

  // Şarkı linki: sözler ve seçimler adresin içinde taşınır (sunucu yok)
  const b64 = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  $('#link').onclick = () => {
    if (dl) { status(tx('linkhost')); return; }
    const u = location.href.split('#')[0] + '#s=' + b64({ w: $('#lyr').value, l: S.lang, g: S.genre, t: S.tempo, v: S.voice, c: S.ch, n: $('#name').value, to: $('#to').value, fr: $('#from').value });
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject(new Error('no clipboard'))).then(() => status(tx('copied')), () => status(u, true));
  };
  try {
    const h = location.hash;
    if (h.startsWith('#s=')) {
      const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.slice(3).replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0))));
      $('#lyr').value = String(o.w || '').slice(0, 400);
      S.lang = o.l === 'en' ? 'en' : 'tr';
      if (GEN[o.g]) S.genre = o.g;
      if (['slow', 'normal', 'fast'].includes(o.t)) S.tempo = o.t;
      if (VOX[o.v]) S.voice = o.v;
      if (CHARS.some((x) => x[0] === o.c)) S.ch = o.c;
      $('#name').value = String(o.n || '').slice(0, 20); $('#to').value = String(o.to || '').slice(0, 24); $('#from').value = String(o.fr || '').slice(0, 24);
    }
  } catch (e) { /* bozuk link: varsayılanlarla aç */ }
  if (!$('#lyr').value) $('#lyr').value = IDEAS.tr[0];

  function loop() {
    const t = P.playing && P.ac ? P.ac.currentTime - P.t0 : performance.now() / 1000;
    SS.draw(ctx, t);
    $('#progbar').style.width = P.playing && P.song ? Math.min(100, Math.max(0, t / (P.song.dur - 2) * 100)) + '%' : '0%';
    requestAnimationFrame(loop);
  }
  ui(); loop();
})(window.SS);
