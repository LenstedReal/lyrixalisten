# Lyrixa Listen

**by lenstedreal**

Sözünü yaz, türünü seç, sahnedeki grup söylesin. Sunucu yok: ses, beat ve 9:16 video tamamen kullanıcının tarayıcısında üretilir. Hesap yok, kurulum yok, derleme adımı yok.

## Özellikler

- **11 tür:** Pop, Rap, Trap, Arabesk (hicaz), Fasıl (9/8), 90'lar Pop, Halay (davul zurna), Rock, Ninni (3/4), Doğum günü, Korku
- **Tempo:** Slowed / Normal / Speed up; vokal, beat ve koro ayrı ayrı açılıp kapanır
- **Ses:** Erkek, Kadın, Çocuk ve Robot; her hece notasına oturur, uzun notalarda vibrato, ikinci satırdan itibaren koro armonisi
- **Sahne:** 10 karakter, yüz fotoğrafı (çene sesle açılır), neon sahne, hece hece karaoke, "Kime / Kimden" ithafı, videoda @ad ve marka filigranı
- **Paylaşım:** 9:16 video kaydı (MP4 ya da WebM), telefonun paylaş menüsü, şarkı linki (sözler linkin içinde taşınır)
- **Dil:** TR / EN arayüz, TR / EN sözler

## Termux'tan GitHub'a yükleme

```bash
pkg update && pkg install git gh unzip
termux-setup-storage                 # bir kez: indirilenler klasörüne erişim
cd ~/storage/downloads
unzip lyrixa-listen.zip
cd lyrixa-listen

git config --global user.name "lenstedreal"
git config --global user.email "mail@adresin.com"
gh auth login                         # GitHub.com > HTTPS > Login with a web browser

git init -b main
git add .
git commit -m "Lyrixa Listen ilk sürüm"
gh repo create lyrixa-listen --public --source=. --push
```

Repoyu GitHub'da elle açtıysan son satır yerine:

```bash
git remote add origin https://github.com/KULLANICI/lyrixa-listen.git
git push -u origin main
```

## Ücretsiz yayına alma (GitHub Pages)

Repoda **Settings → Pages → Build and deployment** bölümünde kaynak olarak **Deploy from a branch**, dal olarak **main** ve klasör olarak **/(root)** seç, sonra **Save**'e bas. Birkaç dakika sonra site şu adreste açılır:

`https://KULLANICI.github.io/lyrixa-listen/`

Aynısını Termux'tan da yapabilirsin:

```bash
gh api -X POST repos/KULLANICI/lyrixa-listen/pages -f "source[branch]=main" -f "source[path]=/"
```

`KULLANICI` yerine GitHub kullanıcı adını yaz.

## Güncelleme göndermek

Dosyaları değiştirdikten sonra:

```bash
cd ~/storage/downloads/lyrixa-listen
git add .
git commit -m "güncelleme"
git push
```

GitHub Pages yeni sürümü bir iki dakika içinde yayına alır.

## Telefonda yerel deneme

`index.html` dosyasını tarayıcıda açman yeterli. İstersen Termux'ta küçük bir yerel sunucu da açabilirsin:

```bash
pkg install python
python -m http.server 8080            # sonra tarayıcıda http://localhost:8080
```

Video indirme ve paylaşım düğmeleri, site gerçek bir adreste (GitHub Pages gibi) açıldığında tam çalışır.

## Dosyalar

```
index.html            sayfa
css/style.css         neon tasarım
js/data.js            türler, paletler, karakterler, metinler, durum
js/text.js            sayıları yazıya çevirme, heceleme, ses eşleme
js/composer.js        ritim ve melodi (satırlar A-B-A-B tekrar eder)
js/voice.js           şarkı söyleyen ses motoru (formant sentezi)
js/instruments.js     davul seti, bas, kanun, zurna, gitar ve altyapı
js/mix.js             reverb, vokal girince beat kısma, limiter
js/stage.js           9:16 neon sahne, karakterler, karaoke, filigran
js/app.js             arayüz, çalma, video kaydı, paylaşım
manifest.webmanifest  ana ekrana ekleme
icon.svg, icon-*.png  uygulama simgeleri
```

## Nasıl çalışır

1. Sözler satırlara ve hecelere ayrılır; sayılar yazıya çevrilir.
2. Besteci her heceyi seçilen türün ritmine ve akorlarına göre bir notaya yerleştirir.
3. Ses motoru her heceyi gırtlak ve ağız modeliyle söyletir: ünsüzler vuruştan önce, ünlü vuruşta başlar.
4. Altyapı tamamen sentezlenir (kayıt dosyası yok); vokal, koro ve beat miks edilip limiter'dan geçer.
5. Şarkı önce bir kerede hesaplanır, sonra takılmadan çalınır. Video, sahne ve ses birlikte kaydedilerek üretilir.

## Yol haritası

1. **Nöral Türkçe ses:** [zerre-tts](https://huggingface.co/erkint/zerre-tts) (Apache-2.0, 8,5 MB) ve onnxruntime-web dosyalarını `models/` ve `vendor/` klasörlerine koyup sesi bu modelle üretmek, sonra her heceyi PSOLA ile notasına çekmek.
2. **Kare kare MP4:** WebCodecs ile kaydı gerçek zamandan bağımsız, takılmasız yapmak.
3. **Şarkı başına WhatsApp önizlemesi:** küçük bir Cloudflare Worker (isteğe bağlı).
4. **SEO sayfaları:** şarkı fikirleri, söz yazma rehberi, özel gün sayfaları.

Yazı tipleri Google Fonts'tan gelir; internet yoksa sistem yazı tipi kullanılır. Repoya henüz bir lisans dosyası eklenmedi; açık kaynak yapmak istersen bir `LICENSE` dosyası ekleyebilirsin.
