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

## NewDay Originals

Seri `js/data.js` içindeki `ORIGINALS` listesinden gelir. Yeni iş için bir `{ ... }` bloğunu kopyala.
İlk filmin adı boş: `title: "..."` yaz. Vimeo'ya yüklersen `vimeo` alanına ID'yi gir, site o sürümü oynatır.
`cuts` film şerididir: `at` saniye, `img` o anın karesi. `wall` ana sayfadaki duvarda dönen kareler, `ratio` 16:9 olmayan filmin en-boy oranı.

## Marka sunumu

`brand.html` bir sunumla açılır. Kaydırarak, sağ ve sol ok tuşlarıyla ya da "Sunumu oynat" ile ilerler.

## CSS ya da JS değiştirince

HTML dosyalarındaki `?v=3` sayısını artır; ziyaretçiler eski dosyayı görmez.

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

Logodaki D'nin ve sitenin vurgu rengi İstanbul'da güneşin o anki yüksekliğinden hesaplanır.
Başka bir saati görmek için adresin sonuna `?saat=08:35` ekle.

Yazı tipi: Archivo, SIL Open Font License 1.1.
