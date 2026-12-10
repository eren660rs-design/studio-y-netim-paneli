# Rota Studio · Yönetici Paneli

Müzik stüdyosu için React + Vite yönetim paneli.

## Çalıştırma

```bash
npm install
npm run dev
```

## Yönetici girişi

| Alan | Değer |
|---|---|
| Kullanıcı adı | `admin` |
| Şifre | `Rota2026!` |

- **Beni hatırla** işaretlenirse oturum 30 gün açık kalır ve kullanıcı adı formda hazır gelir. İşaretlenmezse tarayıcı sekmesi kapanınca oturum kapanır.
- Şifreyi değiştirmek için yeni şifrenin SHA-256 özetini alıp `src/auth.js` içindeki `PASSWORD_SHA256` değerine yaz:

  ```bash
  printf 'YeniSifre' | shasum -a 256
  ```

> Not: Bu giriş yalnızca ön yüzde çalışır (sunucu yok). Panel internete açılacaksa giriş bir sunucuda doğrulanmalıdır.

## Özellikler

- **Genel Bakış:** özet kartlar, gelir ve haftalık seans grafikleri, salonlar, kayan enstrüman şeridi, günün programı
- **Salonlar:** salona tıklayınca öğretmenler, öğrenciler ve enstrümanlar; yeni öğretmen/öğrenci ekleme ve silme
- **Seanslar:** seans ekleme (isteğe bağlı otomatik ödeme kaydı), CSV indir
- **Öğrenci & Öğretmen:** arama, ekleme, salon değiştirme, aktif/pasif, CSV indir
- **Enstrümanlar:** türe göre filtre, ekleme, Hazır/Bakımda durumu, CSV indir
- **Kazançlar & Fatura:** grafikler, ödeme ekleme, fatura görüntüleme ve yazdırma / PDF kaydetme, CSV indir

Veriler tarayıcıda (`localStorage`) saklanır. Kenar çubuğundaki ↺ butonu örnek verilere döndürür.
Fatura üzerindeki stüdyo adresi ve vergi bilgileri `src/data/stuidoData.js` dosyasındaki `studio` nesnesinden gelir.

## Proje bilgileri

- Hazırlayan: Eren Gazi Dikilitaş
- Ders: BPR215 İnternet Programcılığı
- Kullanıcı: Stüdyo Yöneticisi

### Salonlar

- Salon 1: vokal ses kayıt
- Salon 2: mix master
- Salon 3: full sistem

### Panelin amacı

Randevu oluşturmak, salon kullanımını ve saatleri tutmak, ödemeleri kaydetmek ve günlük kazancı görmek.

### Teknik bilgiler

- Node.js: v26.13.1 | npm: 12.2.3
- react: 19.2.9 | react-dom: 19.2.9
- vite: 8.3.6 | @vitejs/plugin-react: 6.3.0
- Dil ve stil: JavaScript, JSX, CSS
- Branch'ler: main, developer
