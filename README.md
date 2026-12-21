# NewDay Filmworks web sitesi

Açmak için `index.html` dosyasına çift tıkla. Kurulum ya da derleme yok.
Yayına almak için bu klasörün içindekileri sunucuya olduğu gibi yükle.

## İçeriği değiştirmek

Bütün içerik tek dosyada: `js/data.js`

| Ne | Nerede |
|---|---|
| Showreel | `SITE.showreel` satırına Vimeo ID |
| E-posta, telefon, adres | `SITE.email`, `SITE.phone`, `SITE.address` |
| Proje videosu | projenin `vimeo` alanı |
| Künye | projeye `credits: [{ role: { tr: "Yönetmen", en: "Director" }, name: "..." }]` ekle |
| Ana sayfada gösterilecek işler | `featured: true` |
| Müşteri logoları | dosyayı `assets/clients/` içine koy, adını `CLIENTS` listesine yaz |

## Kareleri eklemek

Yer tutucunun üstünde yazan ada sahip JPG dosyasını `assets/stills/` içine koy; kendiliğinden görünür.
Örnek: `assets/stills/aksa-akkim-19-mayis.jpg` (önerilen genişlik 2400 px).

## Sayfalardaki metinler

Türkçe metin HTML'in içinde, İngilizcesi aynı etiketin `data-en` alanında durur. İkisini birlikte değiştir.

## Form

`SITE.email` doluysa form, ziyaretçinin e-posta uygulamasında hazır bir taslak açar.
Doğrudan göndermesi için Formspree gibi bir servisin adresini `SITE.formEndpoint` alanına yaz.

## Yayına almadan önce

1. İletişim bilgilerini, showreel'i ve künyeleri gir.
2. `js/data.js` içinde `draft: true` değerini `draft: false` yap. Eksik kalan yer tutucular gizlenir.
   Kapak karesi olmayan projelerde yazısız gün doğumu görseli kalır.

## Işık rengi

Sitenin vurgu rengi İstanbul'da güneşin o anki yüksekliğinden hesaplanır.
Başka bir saati görmek için adresin sonuna `?saat=08:35` ekle.

Yazı tipi: Archivo, SIL Open Font License 1.1.
