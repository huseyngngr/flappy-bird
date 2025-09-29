# Flappy (Basit HTML/JS)

Statik bir HTML/JS Flappy Bird klonu. GitHub Pages üzerinde sorunsuz çalışır.

## Yerel Çalıştırma
- `index.html` dosyasını tarayıcıda açmanız yeterli.

## Kontroller
- Klavye: `Space` veya `Yukarı Ok`
- Fare: Tıkla
- Dokunmatik: Dokun
- Oyun biterse aynı kontrollerle yeniden başlar.

## Skor
- Anlık skor sol üstte, `En iyi` skor tarayıcı `localStorage` ile tutulur.

## GitHub Pages'a Yükleme
1. Bu klasörü bir Git deposu yapın:
   ```bash
   git init
   git add .
   git commit -m "flappy: initial"
   ```
2. GitHub'da boş bir repo oluşturun ve uzak adresi ekleyin:
   ```bash
   git remote add origin https://github.com/<kullanici>/<repo>.git
   git branch -M main
   git push -u origin main
   ```
3. GitHub repo ayarlarından `Pages` bölümüne gidin:
   - Source: `Deploy from a branch`
   - Branch: `main` ve `/ (root)`
   - Kaydedin; sayfa adresi birkaç dakika içinde aktif olur.

Adres açıldığında oyun otomatik çalışır. Sorun olursa tarayıcı konsolunu kontrol edin.
