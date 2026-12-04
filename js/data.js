/* Lyrixa Listen — ortak veri, durum ve yardımcılar */
(function (SS) {
  'use strict';

  SS.SR = 44100; // render örnekleme hızı
  SS.$ = (s) => document.querySelector(s);

  /* ---------- yardımcılar ---------- */
  SS.rng = function (seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  SS.hash = function (s) {
    let h = 2166136261;
    for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  SS.mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------- diziler (makam / gam) ---------- */
  SS.SC = {
    maj: [0, 2, 4, 5, 7, 9, 11],
    min: [0, 2, 3, 5, 7, 8, 10],
    hicaz: [0, 1, 4, 5, 7, 8, 10],
    phr: [0, 1, 3, 5, 7, 8, 10]
  };
  SS.deg = (sc, d) => {
    const s = SS.SC[sc], o = Math.floor(d / 7);
    return s[((d % 7) + 7) % 7] + 12 * o;
  };

  /* ---------- türler ----------
     m: 16'lık adım sayısı / ölçü (16 = 4/4, 12 = 3/4, 18 = 9/8)
     pr: akor ilerleyişi (gam derecesi)
     K kick, S snare, C clap, H hi-hat/zil, D dum, T tek, B bas */
  SS.GEN = {
    pop: { n: ['Pop', 'Pop'], d: ['Parlak, tam grup', 'Bright, full band'], bpm: 104, m: 16, sc: 'maj', pr: [0, 4, 5, 3], K: 'x.......x.x.....', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.', B: 'x..x..x.x..x..x.', ins: 'keys' },
    rap: { n: ['Rap', 'Rap'], d: ['Boom bap', 'Boom bap'], bpm: 90, m: 16, sc: 'min', pr: [0, 5, 3, 4], K: 'x......x..x.....', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.', B: 'x......x..x.....', ins: 'keys', rap: 1 },
    trap: { n: ['Trap', 'Trap'], d: ['808 ve hi-hat', '808s, hi-hats'], bpm: 140, m: 16, sc: 'min', pr: [0, 5, 3, 4], K: 'x.......x.....x.', S: '........x.......', H: 'x.x.x.x.x.x.xxxx', B: 'x.......x.....x.', ins: 'bell', rap: 1, b808: 1 },
    arabesk: { n: ['Arabesk', 'Arabesk'], d: ['Hicaz, yaylılar', 'Hicaz, strings'], bpm: 86, m: 16, sc: 'hicaz', pr: [0, 6, 3, 0], D: 'x.....x.x.......', T: '...x.x....x.x.x.', B: 'x.....x.x.......', ins: 'strings' },
    fasil: { n: ['Fasıl', 'Fasıl'], d: ['Kanun, 9/8', 'Kanun, 9/8'], bpm: 112, m: 18, sc: 'hicaz', pr: [0, 3, 6, 0], D: 'x...........x.....', T: '....x...x.....x.x.', H: 'x.x.x.x.x.x.x.x.x.', B: 'x...........x.....', ins: 'kanun' },
    pop90: { n: ["90'lar Pop", '90s Pop'], d: ['Darbuka, synth', 'Darbuka, synths'], bpm: 118, m: 16, sc: 'min', pr: [0, 3, 4, 0], K: 'x...x...x...x...', C: '....x.......x...', T: '..x...x.x.x...x.', B: 'x..x..x.x..x..x.', ins: 'strings' },
    halay: { n: ['Halay', 'Halay'], d: ['Davul zurna', 'Davul, zurna'], bpm: 116, m: 16, sc: 'hicaz', pr: [0, 6, 0, 6], D: 'x..x..x.x..x..x.', T: '..x...x...x...x.', B: 'x..x..x.x..x..x.', ins: 'zurna' },
    rock: { n: ['Rock', 'Rock'], d: ['Distorsiyonlu gitar', 'Distorted guitar'], bpm: 128, m: 16, sc: 'maj', pr: [0, 3, 4, 0], K: 'x.....x.x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.', B: 'x.x.x.x.x.x.x.x.', ins: 'guitar' },
    lullaby: { n: ['Ninni', 'Lullaby'], d: ['Müzik kutusu, 3/4', 'Music box, 3/4'], bpm: 70, m: 12, sc: 'maj', pr: [0, 3, 4, 0], B: 'x...........', ins: 'box', soft: 1 },
    birthday: { n: ['Doğum günü', 'Birthday'], d: ['Parti, konfeti', 'Party, confetti'], bpm: 122, m: 16, sc: 'maj', pr: [0, 3, 4, 0], K: 'x...x...x...x...', C: '....x.......x...', H: '..x...x...x...x.', B: 'x.x.x.x.x.x.x.x.', ins: 'keys' },
    horror: { n: ['Korku', 'Horror'], d: ['Karanlık, ürpertici', 'Dark and eerie'], bpm: 68, m: 16, sc: 'phr', pr: [0, 1, 0, 1], K: 'x..x............', B: 'x...............', ins: 'box', dark: 1 }
  };

  /* ---------- sahne paletleri: [üst zemin, alt zemin, neon A, neon B] ---------- */
  SS.PAL = {
    pop: ['#12041f', '#2a0638', '#ff2bd6', '#19f0ff'],
    rap: ['#0b0b10', '#1f1606', '#ffb020', '#ff2bd6'],
    trap: ['#03080c', '#06222a', '#19f0ff', '#b6ff3b'],
    arabesk: ['#14020a', '#3a0718', '#ff3d6e', '#ffb020'],
    fasil: ['#120902', '#2e1604', '#ffb020', '#ff6b2b'],
    pop90: ['#020d1a', '#0a2240', '#ff2bd6', '#ffe14d'],
    halay: ['#160303', '#3d0808', '#ff4d2e', '#ffd23f'],
    rock: ['#070707', '#1f0909', '#ff3b30', '#ffb020'],
    lullaby: ['#040818', '#0c1a3d', '#8fb8ff', '#ffe9a8'],
    birthday: ['#1a0414', '#3a0a2c', '#ff5ccf', '#ffd23f'],
    horror: ['#020302', '#0d1408', '#9fe870', '#ff3b30']
  };

  /* ---------- ses tipleri ---------- */
  SS.VOX = {
    male: { root: 48, fs: 1, bw: 1, oq: 0.5 },
    female: { root: 57, fs: 1.17, bw: 1.15, oq: 0.62 },
    child: { root: 62, fs: 1.3, bw: 1.25, oq: 0.66 },
    robot: { root: 50, fs: 1.05, bw: 0.85, oq: 0.5, robot: 1 }
  };

  /* ---------- karakterler ---------- */
  SS.CHARS = [
    ['plain', 'Sade', 'Plain'], ['dj', 'DJ', 'DJ'], ['rapper', 'Rapçi', 'Rapper'], ['fez', 'Fesli', 'Fez'],
    ['cat', 'Kedi', 'Cat'], ['prof', 'Profesör', 'Professor'], ['robot', 'Robot', 'Robot'],
    ['trio', 'Fasıl Trio', 'Fasıl trio'], ['gospel', 'Gospel Trio', 'Gospel trio'], ['band', 'Rock Grubu', 'Rock band']
  ];
  SS.CHCOL = { plain: '#2f6df6', dj: '#1d1424', rapper: '#ff2bd6', fez: '#1f7a4a', cat: '#ff8fb1', prof: '#6b4a2f', robot: '#8a97a5', trio: '#c8102e', gospel: '#1f6f78', band: '#1d1424' };

  /* ---------- formant tabloları (Türkçe sesler) ---------- */
  SS.VF = {
    a: [730, 1200, 2550, 3500], e: [520, 1850, 2500, 3500], ı: [380, 1450, 2400, 3400], i: [290, 2250, 3000, 3700],
    o: [490, 860, 2500, 3400], ö: [410, 1550, 2250, 3300], u: [330, 800, 2250, 3300], ü: [290, 1650, 2150, 3300]
  };
  // t: s=ötümsüz patlamalı, vs=ötümlü patlamalı, f=sürtünmeli, vf=ötümlü sürtünmeli, h, n=genizsi, l=akıcı, r=çarpmalı
  SS.CN = {
    p: { t: 's', f: 1000, len: 0.08 }, t: { t: 's', f: 4200, len: 0.08 }, k: { t: 's', f: 2200, len: 0.085 }, ç: { t: 'f', f: 3000, q: 1.5, a: 0.6, len: 0.1 },
    b: { t: 'vs', f: 900, len: 0.06 }, d: { t: 'vs', f: 3600, len: 0.06 }, g: { t: 'vs', f: 2100, len: 0.065 }, c: { t: 'vf', f: 3000, q: 1.6, a: 0.4, len: 0.08 },
    s: { t: 'f', f: 6200, q: 1.3, a: 0.55, len: 0.11 }, ş: { t: 'f', f: 2900, q: 1.6, a: 0.6, len: 0.11 }, f: { t: 'f', f: 4200, q: 0.7, a: 0.28, len: 0.09 }, h: { t: 'h', len: 0.07 },
    z: { t: 'vf', f: 5600, q: 1.3, a: 0.3, len: 0.09 }, j: { t: 'vf', f: 2900, q: 1.6, a: 0.3, len: 0.09 }, v: { t: 'vf', f: 1800, q: 0.6, a: 0.12, len: 0.06, F: [300, 1100, 2300, 3300] },
    m: { t: 'n', F: [260, 1000, 2200, 3300], len: 0.075 }, n: { t: 'n', F: [260, 1500, 2500, 3400], len: 0.065 }, l: { t: 'l', F: [360, 1150, 2700, 3500], len: 0.055 },
    r: { t: 'r', F: [420, 1300, 1700, 3300], len: 0.05 }, y: { t: 'l', F: [280, 2150, 2900, 3600], len: 0.05 }
  };

  /* ---------- arayüz metinleri ---------- */
  SS.TX = {
    tr: {
      words: 'Sözler', ideas: 'Fikir ver', clear: 'Temizle', ph: 'Söylenecek sözleri yaz… Her satır bir dize olur.',
      genre: 'Tür', tempo: 'Tempo', layers: 'Katmanlar', voice: 'Ses', char: 'Karakter', personal: 'Kişiselleştir',
      to: 'Kime', from: 'Kimden', name: '@adın videoda görünsün', photo: 'Yüzünü ekle', rmphoto: 'Kaldır',
      sing: 'Söylet', stop: 'Durdur', rec: 'Video', link: 'Şarkı linkini kopyala',
      prep: 'Robot grubu şarkıyı hazırlıyor…', ready: 'Hazır', playing: 'Çalıyor', recording: 'Kayıtta. Şarkı bitince video hazır olacak.',
      copied: 'Link kopyalandı', linkhost: 'Şarkı linki, siteyi kendi adresinde yayınlayınca çalışır.',
      vocal: 'Vokal', beat: 'Beat', choir: 'Koro', slow: 'Slowed', normal: 'Normal', fast: 'Speed up',
      male: 'Erkek', female: 'Kadın', child: 'Çocuk', robot: 'Robot',
      vready: 'Videon hazır', dl: 'İndir', share: 'Paylaş', saved: 'Video kaydedildi', declined: 'İndirme iptal edildi',
      dlna: 'Bu görünümde indirme yok; videoyu uzun basarak kaydedebilirsin.', norec: 'Bu tarayıcı video kaydını desteklemiyor.',
      prev: 'Önceki', next: 'Sonraki', close: 'Kapat',
      note: 'Ses, beat ve video tamamen cihazında üretilir. Sözlerin hiçbir sunucuya gitmez.'
    },
    en: {
      words: 'Lyrics', ideas: 'Give me an idea', clear: 'Clear', ph: 'Type the words to sing… Each line becomes a line of the song.',
      genre: 'Genre', tempo: 'Tempo', layers: 'Layers', voice: 'Voice', char: 'Character', personal: 'Personalise',
      to: 'To', from: 'From', name: '@your name on the video', photo: 'Add your face', rmphoto: 'Remove',
      sing: 'Sing it', stop: 'Stop', rec: 'Video', link: 'Copy song link',
      prep: 'The robot band is getting ready…', ready: 'Ready', playing: 'Playing', recording: 'Recording. The video is ready when the song ends.',
      copied: 'Link copied', linkhost: 'Song links work once the site runs on your own address.',
      vocal: 'Vocal', beat: 'Beat', choir: 'Choir', slow: 'Slowed', normal: 'Normal', fast: 'Speed up',
      male: 'Man', female: 'Woman', child: 'Child', robot: 'Robot',
      vready: 'Your video is ready', dl: 'Download', share: 'Share', saved: 'Video saved', declined: 'Download cancelled',
      dlna: 'Downloads are off in this view; long-press the video to save it.', norec: 'This browser cannot record video.',
      prev: 'Previous', next: 'Next', close: 'Close',
      note: 'Voice, beat and video are made on your device. Your words go to no server.'
    }
  };

  /* ---------- hazır sözler (bu site için yazıldı) ---------- */
  SS.IDEAS = {
    tr: [
      'Bugün senin günün, pasta hazır\nMumları üfle, bir dilek tut\nGülüşün güneş gibi parlıyor\nİyi ki doğdun, iyi ki varsın',
      'Sabah kalktım, kahvem yine soğuk\nOtobüs kaçtı, şansım yine yok\nSen arayınca düzeldi her şey\nBu şarkı senin, hadi söyle',
      'Annem benim, en güzel annem\nSensiz geçmez bir günüm bile\nEllerin sıcak, sesin ninni\nİyi ki varsın, seni seviyorum',
      'Hocam hocam, sabrın taş gibi\nTahtada yazı, kalpte iz gibi\nÖğrettiğin her şey yanımda\nTeşekkürler, iyi ki varsın',
      'Kanka kanka, nerdesin sen\nÇay demlendi, gel hadi gel\nDertler bitsin, gülelim biraz\nSensiz bu masa hiç olmaz',
      'Gözlerin deniz, ben küçük bir kayık\nSana doğru yüzerim her gece\nGülünce sen, açar bütün çiçekler\nSeninle güzel her mevsim, her hece'
    ],
    en: [
      'Happy birthday, it is your day\nBlow the candles, make a wish today\nEveryone is dancing in the room\nYou are shining brighter than the moon',
      'Monday morning, coffee in my hand\nRunning late but I am in the band\nWhen you call me everything is fine\nThis little song is yours and mine',
      'Hey my friend, where did you go\nPizza is here and the night is slow\nCall me back and we will sing\nYou and me, we are the king',
      'Mom, you are my brightest star\nAlways near, no matter how far\nThank you for the songs you sing\nYou are my everything'
    ]
  };

  /* ---------- durum ---------- */
  SS.S = { ui: 'tr', lang: 'tr', genre: 'pop', tempo: 'normal', voice: 'female', ch: 'dj', layers: { vocal: true, beat: true, choir: true }, face: null };
  SS.P = { song: null, buf: null, ac: null, src: null, t0: 0, playing: false };
  SS.lyricsText = () => SS.$('#lyr').value.trim() || SS.IDEAS[SS.S.lang][0];
})(window.SS = window.SS || {});
