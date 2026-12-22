/* ------------------------------------------------------------------
   NEWDAY FILMWORKS: sitenin bütün içeriği bu dosyada.
   Metinler { tr: "...", en: "..." } şeklinde iki dilli yazılır.
------------------------------------------------------------------- */

const SITE = {
  /* true  : eksik künye, kare ve iletişim bilgileri "yer tutucu" olarak görünür.
     false : eksik olan her şey gizlenir. YAYINA ALIRKEN false YAP. */
  draft: true,

  /* Ana sayfa showreel'i. Vimeo adresindeki sayı: vimeo.com/123456789 -> "123456789"
     "000000000" kaldığı sürece açılışta aşağıdaki kareler oynar. */
  showreel: "000000000",
  reelStills: ["nox-balikci", "nox-kedi", "sahin-sucuklari", "nox-hamsi", "kofteci-yusuf", "ozdilek-ruya-gibi-kahramanlar"],

  /* İletişim. Mevcut sitede bu bilgiler yoktu, o yüzden boş bırakıldı. */
  email: "",            // "info@..."
  phone: "",            // "+90 212 000 00 00"
  address: { tr: "", en: "" },   // "Mahalle, Sokak No, 34000 İlçe / İstanbul"

  /* Form: boşsa ziyaretçinin e-posta uygulamasını açar.
     Formspree gibi bir servisin adresini yazarsan form doğrudan oraya gider. */
  formEndpoint: "",

  instagram: "https://www.instagram.com/mbyapim/",
  vimeo: "https://vimeo.com/newdayfilmworks"
};

/* Müşteriler. Logo dosyan varsa assets/clients/ içine koy ve logo alanına adını yaz
   (tek renk beyaz SVG en iyi durur). Logo boşsa isim yazıyla görünür. */
const CLIENTS = [
  { name: "Opet", logo: "" },
  { name: "Digiturk", logo: "" },
  { name: "Daikin", logo: "" },
  { name: "Aksa", logo: "" },
  { name: "Özdilek", logo: "" },
  { name: "Biletall", logo: "" },
  { name: "Nox", logo: "" },
  { name: "Kaytur", logo: "" }
];

/* ------------------------------------------------------------------
   NEWDAY ORIGINALS: kendi işleriniz. Yeni iş eklemek için bir { ... } bloğu kopyala.
   title : boş bırakılırsa tür ve sıra adıyla görünür ("Anime 1")
   vimeo : ID yazarsan site kendi dosyası yerine Vimeo'yu oynatır (tam kalite için önerilir)
   files : siteyle gelen web sürümleri (assets/originals/)
   cuts  : film şeridi. at: saniye, img: o anın karesi
   ratio : film 16:9 değilse en-boy oranı, örneğin 4/3
   wall  : ana sayfadaki Originals duvarında dönecek kareler
------------------------------------------------------------------- */
const ORIGINALS = [
  { slug: "anime-1", title: "", type: { tr: "Anime", en: "Anime" }, length: { tr: "45 saniye", en: "45 seconds" }, vimeo: "",
    poster: "anime-1.jpg",
    files: [
      { src: "anime-1.av1.mp4", type: 'video/mp4; codecs="av01.0.08M.10, mp4a.40.2"' },
      { src: "anime-1.hevc.mp4", type: 'video/mp4; codecs="hvc1.1.6.L93.B0, mp4a.40.2"' },
      { src: "anime-1.h264.mp4", type: "video/mp4" }
    ],
    cuts: [
      { at: 2, img: "anime-1-01.jpg" }, { at: 5.2, img: "anime-1-02.jpg" }, { at: 6, img: "anime-1-03.jpg" }, { at: 12, img: "anime-1-04.jpg" },
      { at: 14.2, img: "anime-1-05.jpg" }, { at: 18.8, img: "anime-1-06.jpg" }, { at: 23, img: "anime-1-07.jpg" }, { at: 26, img: "anime-1-08.jpg" },
      { at: 30, img: "anime-1-09.jpg" }, { at: 31.6, img: "anime-1-10.jpg" }, { at: 34, img: "anime-1-11.jpg" }, { at: 35, img: "anime-1-12.jpg" }
    ],
    wall: ["anime-1.jpg", "anime-1-06.jpg", "anime-1-05.jpg"] },
  { slug: "hangar", title: "Hangar", type: { tr: "Fashion", en: "Fashion" }, length: { tr: "44 saniye", en: "44 seconds" }, vimeo: "", ratio: 4 / 3,
    poster: "hangar.jpg",
    files: [
      { src: "hangar.av1.mp4", type: 'video/mp4; codecs="av01.0.05M.10, mp4a.40.2"' },
      { src: "hangar.hevc.mp4", type: 'video/mp4; codecs="hvc1.1.6.L93.B0, mp4a.40.2"' },
      { src: "hangar.h264.mp4", type: "video/mp4" }
    ],
    cuts: [
      { at: 0.6, img: "hangar-01.jpg" }, { at: 4, img: "hangar-02.jpg" }, { at: 8, img: "hangar-03.jpg" }, { at: 10.5, img: "hangar-04.jpg" },
      { at: 11, img: "hangar-05.jpg" }, { at: 11.4, img: "hangar-06.jpg" }, { at: 13.6, img: "hangar-07.jpg" }, { at: 20, img: "hangar-08.jpg" },
      { at: 25.6, img: "hangar-09.jpg" }, { at: 26.2, img: "hangar-10.jpg" }, { at: 27, img: "hangar-11.jpg" }, { at: 27.9, img: "hangar-12.jpg" }
    ],
    wall: ["hangar-09.jpg", "hangar-11.jpg", "hangar-04.jpg"] }
];
/* Originals'ın türleri. İlk işi eklenen tür "yakında" yazısından kurtulur. */
const ORIGINAL_TYPES = [
  { tr: "Anime", en: "Anime" },
  { tr: "Müzik klibi", en: "Music video" },
  { tr: "Fashion", en: "Fashion" }
];

const CATEGORIES = {
  commercials: { tr: "Reklam filmi", en: "Commercial",  filterTr: "Reklam filmleri", filterEn: "Commercials" },
  music:       { tr: "Müzik videosu", en: "Music video", filterTr: "Müzik videoları", filterEn: "Music videos" },
  ai:          { tr: "Yapay zekâ ve 3D", en: "AI & 3D",  filterTr: "Yapay zekâ ve 3D", filterEn: "AI & 3D" },
  photos:      { tr: "Fotoğraf", en: "Photography",      filterTr: "Fotoğraflar", filterEn: "Photos" }
};

/* Projede künye yazılmadıysa taslakta bu roller boş görünür. */
const DEFAULT_CREDITS = [
  { role: { tr: "Yönetmen", en: "Director" }, name: "" },
  { role: { tr: "Görüntü yönetmeni", en: "Director of photography" }, name: "" },
  { role: { tr: "Kurgu", en: "Editor" }, name: "" },
  { role: { tr: "Renk", en: "Colourist" }, name: "" },
  { role: { tr: "VFX", en: "VFX" }, name: "" },
  { role: { tr: "Müzik", en: "Music" }, name: "" },
  { role: { tr: "Ajans", en: "Agency" }, name: "" }
];

/* ------------------------------------------------------------------
   PROJELER. Sıra, sitedeki sıradır.
   slug     : adres çubuğundaki ad ve kapak karesinin dosya adı
              -> assets/stills/<slug>.jpg  (dosya yoksa yer tutucu görünür)
   vimeo    : Vimeo ID
   featured : true ise ana sayfada görünür
   focus    : kare kırpılırken korunacak nokta (isteğe bağlı)
   stills   : detay sayfasındaki ek kareler, assets/stills/ içindeki dosya adları
   text     : { tr, en } kısa açıklama (isteğe bağlı)
   credits  : [{ role:{tr,en}, name:"" }] (isteğe bağlı)
------------------------------------------------------------------- */
const PROJECTS = [
  { slug: "nox-balikci", title: "Nox Balıkçı", client: "Nox", cat: "ai", vimeo: "1203023281", featured: true, focus: "50% 62%",
    stills: ["nox-balikci-2.jpg", "nox-balikci-3.jpg"] },
  { slug: "opet-ultramarket", title: "Opet Yenileniyor – Ultramarket", client: "Opet", cat: "commercials", vimeo: "349186538", featured: true, focus: "50% 20%",
    stills: ["opet-ultramarket-2.jpg", "opet-ultramarket-3.jpg"] },
  { slug: "ozdilek-ruya-gibi-kahramanlar", title: "Özdilek – Rüya Gibi Kahramanlar (TVC)", client: "Özdilek", cat: "commercials", vimeo: "685883971", featured: true, focus: "80% 30%",
    stills: ["ozdilek-ruya-gibi-kahramanlar-2.jpg", "ozdilek-ruya-gibi-kahramanlar-3.jpg"] },
  { slug: "digiturk-artisi-cok-net", title: "Digiturk İnternet – Artısı Çok Net", client: "Digiturk", cat: "ai", vimeo: "1203023473", featured: true, focus: "45% 55%",
    stills: ["digiturk-artisi-cok-net-2.jpg", "digiturk-artisi-cok-net-3.jpg"] },
  { slug: "daikin", title: "Daikin", client: "Daikin", cat: "ai", vimeo: "1149834930", featured: true, focus: "60% 35%",
    stills: ["daikin-2.jpg", "daikin-3.jpg"] },
  { slug: "kaytur-manti", title: "Kaytur – Mantı", client: "Kaytur", cat: "commercials", vimeo: "262570119", featured: true, focus: "50% 60%",
    stills: ["kaytur-manti-2.jpg", "kaytur-manti-3.jpg"] },
  { slug: "aksa-akkim-19-mayis", title: "Aksa – Akkim / 19 Mayıs", client: "Aksa", cat: "commercials", vimeo: "1203027152", featured: true,
    stills: ["aksa-akkim-19-mayis-2.jpg", "aksa-akkim-19-mayis-3.jpg"] },
  { slug: "new-life-efa-one", title: "New Life – Efa One (TVC)", client: "New Life", cat: "commercials", vimeo: "685883708", featured: true,
    stills: ["new-life-efa-one-2.jpg", "new-life-efa-one-3.jpg"] },

  { slug: "nox-kedi", title: "Nox Kedi", client: "Nox", cat: "ai", vimeo: "1203023283", focus: "50% 40%", stills: ["nox-kedi-2.jpg", "nox-kedi-3.jpg"] },
  { slug: "sahin-sucuklari", title: "Şahin Sucukları – Tam Tadında Lezzet “Mantı” (TVC)", client: "Şahin Sucukları", cat: "commercials", vimeo: "499550046", focus: "70% 60%", stills: ["sahin-sucuklari-2.jpg", "sahin-sucuklari-3.jpg"] },
  { slug: "gece-kalbe-kordugum", title: "Gece – Kalbe Kördüğüm", client: "Gece", cat: "music", vimeo: "177138812", stills: ["gece-kalbe-kordugum-2.jpg", "gece-kalbe-kordugum-3.jpg"] },
  { slug: "biletall-ucak", title: "Biletall – Bu Kolaylığı Seviyorum “Uçak” (TVC)", client: "Biletall", cat: "commercials", vimeo: "396048754", focus: "50% 35%", stills: ["biletall-ucak-2.jpg", "biletall-ucak-3.jpg"] },
  { slug: "nox-hamsi", title: "Nox Hamsi", client: "Nox", cat: "ai", vimeo: "1203023282", focus: "50% 45%", stills: ["nox-hamsi-2.jpg", "nox-hamsi-3.jpg"] },
  { slug: "kofteci-yusuf", title: "Trendyol Yemek – Köfteci Yusuf (TVC)", client: "Trendyol Yemek", cat: "commercials", vimeo: "685884936", focus: "50% 60%", stills: ["kofteci-yusuf-2.jpg", "kofteci-yusuf-3.jpg"] },
  { slug: "aeroplane-we-cant-fly", title: "Aeroplane – We Can’t Fly", client: "Aeroplane", cat: "music", vimeo: "133676486", stills: ["aeroplane-we-cant-fly-2.jpg", "aeroplane-we-cant-fly-3.jpg"] },
  { slug: "bingo", title: "Bingo", client: "Bingo", cat: "ai", vimeo: "1127839128", focus: "60% 50%", stills: ["bingo-2.jpg", "bingo-3.jpg"] },
  { slug: "ancora-karadut", title: "Ancora – Karadut (TVC)", client: "Ancora", cat: "commercials", vimeo: "685880399", focus: "35% 60%", stills: ["ancora-karadut-2.jpg", "ancora-karadut-3.jpg"] },
  { slug: "biletall-com", title: "Biletall.com", client: "Biletall", cat: "commercials", vimeo: "338729240", focus: "50% 70%", stills: ["biletall-com-2.jpg", "biletall-com-3.jpg"] },
  { slug: "turku-akbayram-hicbiri", title: "Türkü Akbayram – Hiçbiri", client: "Türkü Akbayram", cat: "music", vimeo: "287981304", stills: ["turku-akbayram-hicbiri-2.jpg", "turku-akbayram-hicbiri-3.jpg"] },
  { slug: "kaytur-nevzine", title: "Kaytur – Nevzine", client: "Kaytur", cat: "commercials", vimeo: "262571161", focus: "50% 60%", stills: ["kaytur-nevzine-2.jpg", "kaytur-nevzine-3.jpg"] },

  /* Fotoğraf serileri: adları ve dosyaları senin gireceğin yer tutucular. Vimeo boşsa detayda kapak karesi görünür. */
  { slug: "foto-seri-1", title: { tr: "Fotoğraf serisi 1", en: "Photo series 1" }, client: "", cat: "photos", vimeo: "", placeholder: true, stills: ["foto-seri-1-2.jpg", "foto-seri-1-3.jpg"] },
  { slug: "foto-seri-2", title: { tr: "Fotoğraf serisi 2", en: "Photo series 2" }, client: "", cat: "photos", vimeo: "", placeholder: true, stills: ["foto-seri-2-2.jpg", "foto-seri-2-3.jpg"] },
  { slug: "foto-seri-3", title: { tr: "Fotoğraf serisi 3", en: "Photo series 3" }, client: "", cat: "photos", vimeo: "", placeholder: true, stills: ["foto-seri-3-2.jpg", "foto-seri-3-3.jpg"] }
];
