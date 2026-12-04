# Lyrixa Listen

**by lenstedreal**

Sözünü yaz, türünü seç, sahnedeki grup söylesin. Sunucu yok: ses, beat ve 9:16 video tamamen kullanıcının tarayıcısında üretilir. Hesap yok, derleme adımı yok.

Canlı: **https://lyrixalisten.vercel.app** · Sürüm notları: [CHANGELOG.md](CHANGELOG.md)

## Özellikler

- **11 tür:** Pop, Rap, Trap, Arabesk (hicaz), Fasıl (9/8), 90'lar Pop, Halay, Rock, Ninni (3/4), Doğum günü, Korku
- **Ses:** Erkek, Kadın, Çocuk, Robot; vibrato ve koro armonisi; vokal, beat ve koro ayrı ayrı açılıp kapanır
- **Sahne:** 10 karakter, yüz fotoğrafı, neon 9:16 sahne, hece hece karaoke, ithaf ve @ad filigranı
- **Paylaşım:** 9:16 video kaydı, paylaş menüsü, şarkı linki
- **Dil:** TR / EN

## Yayın (Vercel)

Statik site; derleme gerekmez.

- Framework Preset: **Other**
- Build Command: boş
- Output Directory: boş (kök klasör)

`vercel.json` güvenlik başlıklarını ve önbellek ayarlarını içerir. Her `git push` sonrası Vercel yeni sürümü kendiliğinden yayınlar.

## Güncelleme göndermek (Termux)

```bash
cd ~/lyrixa-listen
git add -A
git commit -m "kısa açıklama"
git push
```

Yeni bir sürüm çıkarırken `CHANGELOG.md` dosyasına not ekle ve GitHub'da sürüm oluştur:

```bash
gh release create v1.0.1 --title "Lyrixa Listen 1.0.1" --notes "değişiklikler"
```

## Dosyalar

```
index.html            sayfa
css/style.css         neon tasarım
js/data.js            türler, paletler, karakterler, metinler, durum
js/text.js            sayıları yazıya çevirme, heceleme, ses eşleme
js/composer.js        ritim ve melodi
js/voice.js           şarkı söyleyen ses motoru (formant sentezi)
js/instruments.js     davul seti, bas, kanun, zurna, gitar ve altyapı
js/mix.js             reverb, beat kısma, limiter
js/stage.js           9:16 neon sahne, karakterler, karaoke, filigran
js/app.js             arayüz, çalma, video kaydı, paylaşım
manifest.webmanifest  ana ekrana ekleme
icon.svg, icon-*.png  simgeler
vercel.json           Vercel ayarları
og.png                paylaşım önizleme görseli
robots.txt, sitemap.xml  arama motorları
LICENSE               lisans (tüm hakları saklıdır)
CHANGELOG.md          sürüm notları
```

## Yol haritası

1. Nöral Türkçe ses (tarayıcıda çalışan model) ve heceleri notaya çeken PSOLA
2. Kare kare MP4 üretimi (WebCodecs)
3. Şarkı başına paylaşım önizlemesi
4. SEO sayfaları: şarkı fikirleri, söz yazma rehberi

Tüm hakları saklıdır © 2026 lenstedreal. Ayrıntılar: [LICENSE](LICENSE).
