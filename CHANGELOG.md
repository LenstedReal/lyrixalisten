# Sürüm notları

Lyrixa Listen by lenstedreal. Tüm önemli değişiklikler bu dosyada tutulur. Sürümler [Semantic Versioning](https://semver.org/lang/tr/) düzenini izler.

## [1.0.0] - 2026-12-05

İlk yayın sürümü.

### Eklenenler
- Sözleri hece hece notalara oturtan şarkı motoru: Türkçe ve İngilizce sözler, sayıları yazıya çevirme.
- Tarayıcıda çalışan ses motoru: Erkek, Kadın, Çocuk ve Robot sesleri, uzun notalarda vibrato, ikinci satırdan itibaren koro armonisi.
- 11 tür: Pop, Rap, Trap, Arabesk (hicaz), Fasıl (9/8), 90'lar Pop, Halay, Rock, Ninni (3/4), Doğum günü, Korku. Slowed / Normal / Speed up tempo.
- Örneksiz sentezlenen altyapı (davul, darbuka, davul-zurna, kanun, gitar, yaylılar, 808), reverb, vokal girince beat kısma ve limiter.
- 9:16 neon sahne: 10 karakter, yüz fotoğrafı (çene sesle açılır), hece hece karaoke, "Kime / Kimden" ithafı, videoda @ad ve marka filigranı.
- 9:16 video kaydı (MP4 ya da WebM), telefonun paylaş menüsü, sözleri linkin içinde taşıyan şarkı linki.
- TR / EN arayüz, ana ekrana ekleme (manifest ve simgeler).

### Değişenler
- Arayüz neon tasarıma geçti; marka "Lyrixa Listen by lenstedreal" oldu.
- Kod tek dosyadan modüllere ayrıldı (`js/` altında 8 dosya).
- Yayın GitHub Pages'ten Vercel'e taşındı (https://lyrixalisten.vercel.app); `lenstedreal.github.io` altındaki yayın kapatıldı. Repo adı `lyrixalisten` oldu.

### Kaldırılanlar
- GitHub Pages'e özel `.nojekyll` dosyası.

### Eklenen yapılandırma
- `vercel.json`: güvenlik başlıkları ve önbellek ayarları.
- `.gitignore`.
- Paylaşım önizlemesi: Open Graph ve Twitter etiketleri, `og.png` (1200×630).
- `robots.txt`, `sitemap.xml`, `LICENSE` (tüm hakları saklıdır).
- me.lenstedreal.info projeler bölümüne Lyrixa Listen kartı.
