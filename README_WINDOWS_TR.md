# BLOOM Windows Desktop – ayrı sürüm v1.1.0

Bu kaynak paket, kullanıcının gönderdiği GitHub **main** mobil kaynak kodlarından kopyalanarak hazırlanmıştır. Main dalı değiştirilmemiştir.

## Eski kurulumdan farkı
- Ayrı NSIS kimliği: `com.bloom.focuscanvas.windows.rebuilt`
- Kurulum adı: `BLOOM Focus Canvas Desktop`, masaüstü kısayolu `BLOOM Desktop`
- Expo web `dist` dosyaları `127.0.0.1` üzerinde *yalnızca bu bilgisayarda* servis edilir: `file://` kaynaklı siyah ekran için çözüm denemesi
- Yerel sunucunun JavaScript, görsel ve ses dosyası yüklemesini test eden otomatik test
- Açılış sorunlarını kaydetmek için `bloom-desktop.log` (Windows `%APPDATA%/bloom-focus-canvas-desktop/` benzeri Electron userData konumunda)

## Windows bilgisayarında
1. ZIP'i yeni bir klasöre çıkar (`C:\BLOOM_WINDOWS_REBUILT` gibi).
2. VS Code terminali aç. `npm install` yaz. İnternet gereklidir.
3. `npm run test:desktop` ile otomatik testleri çalıştır.
4. `npm run export:web` ile `dist` oluştur.
5. **Windows Smart App Control Electron'u engelliyorsa güvenliği kapatma ve `npm run desktop` komutunu kullanma.**
6. `windows-desktop-rebuilt` adlı *yeni branch* oluştur ve kaynakları oraya push et; `main` ve eski `windows-desktop` dalını değiştirme.
7. GitHub Actions → **Build BLOOM Windows Desktop (Rebuilt)** → Run workflow → branch `windows-desktop-rebuilt`.
8. Artifacts → `BLOOM-Windows-Rebuilt-v1.1.0` → ZIP indir → kurulum EXE'sini çalıştır.
9. Eski BLOOM'u kaldırmana gerek olmadan **ayrı uygulama** olarak kurulur.

## Dürüst doğrulama durumu
Kaynak dosyalar oluşturuldu, yerel sunucu otomatik test edildi. Bu Linux ortamında Windows Electron EXE uygulaması oluşturulamadı; GitHub Actions derlemesi ve gerçek Windows ekranı ayrıca doğrulanmalıdır. `main` mobil kaynakları korunmuştur.
