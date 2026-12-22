/* NEWDAY FILMWORKS: davranış. İçerik için js/data.js dosyasını düzenle. */
(function () {
  "use strict";
  var root = document.documentElement;
  var page = document.body.dataset.page;
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = matchMedia("(hover: hover)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var query = new URLSearchParams(location.search);
  /* Sayfalar arası taşınması gereken parametre: depolama kapalıysa dil adreste gider */
  var lang = query.get("lang") || store.get("nd-lang") || "tr";
  if (lang !== "en") lang = "tr";
  var t = function (v) { return v == null ? "" : typeof v === "string" ? v : (v[lang] || v.tr || ""); };
  var L = function (tr, en) { return lang === "en" ? en : tr; };

  /* ---------------- Işık: İstanbul'da güneşin yüksekliğinden Kelvin ---------------- */
  function sunHeight(date) {
    var rad = Math.PI / 180, lat = 41.0082, lon = 28.9784;
    var n = date.getTime() / 864e5 + 2440587.5 - 2451545;
    var g = (357.529 + 0.98560028 * n) * rad, q = 280.459 + 0.98564736 * n;
    var l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, e = 23.439 * rad;
    var ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dec = Math.asin(Math.sin(e) * Math.sin(l));
    var gmst = (18.697374558 + 24.06570982441908 * n) % 24;
    var h = (gmst * 15 + lon) * rad - ra;
    return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(h)) / rad;
  }
  function kelvinAt(alt) {
    var p = [[-90, 10000], [-7, 10000], [-4, 8200], [-1.6, 2000], [1, 2000], [8, 3200], [24, 5000], [38, 5600], [90, 5600]];
    for (var i = 1; i < p.length; i++) if (alt <= p[i][0]) {
      var a = p[i - 1], b = p[i], f = (alt - a[0]) / (b[0] - a[0]);
      return Math.round((a[1] + (b[1] - a[1]) * f) / 100) * 100;
    }
    return 5600;
  }
  function kelvinRGB(k) {
    k /= 100;
    var c = function (v) { return Math.max(0, Math.min(255, Math.round(v))); };
    return [
      c(k <= 66 ? 255 : 329.698727446 * Math.pow(k - 60, -0.1332047592)),
      c(k <= 66 ? 99.4708025861 * Math.log(k) - 161.1195681661 : 288.1221695283 * Math.pow(k - 60, -0.0755148492)),
      c(k >= 66 ? 255 : 138.5177312231 * Math.log(k - 10) - 305.0447927307)
    ];
  }
  /* Türkiye yıl boyu UTC+3 */
  function istanbul(date) { var d = new Date(date.getTime() + 108e5); return ("0" + d.getUTCHours()).slice(-2) + ":" + ("0" + d.getUTCMinutes()).slice(-2); }
  function atClock(hhmm) {
    var p = hhmm.split(":"), d = new Date(Date.now() + 108e5);
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), +p[0] - 3, +p[1] || 0));
  }
  var held = /^\d\d?:\d\d$/.test(query.get("saat") || "") ? atClock(query.get("saat")) : null; /* ?saat=07:45 ile dene */
  var light = { clock: "", kelvin: 0 };
  function setLight(date) {
    var d = date || held || new Date(), k = kelvinAt(sunHeight(d));
    light = { clock: istanbul(d), kelvin: k };
    root.style.setProperty("--light", "rgb(" + kelvinRGB(k).join(",") + ")");
    $$("[data-mood]").forEach(function (e) { e.textContent = mood(d); });
    $$("[data-clock]").forEach(function (e) { e.textContent = light.clock; });
    $$("[data-kelvin]").forEach(function (e) { e.textContent = k.toLocaleString(lang === "en" ? "en-GB" : "tr-TR", { useGrouping: "always" }) + " K"; });
  }
  function mood(d) {
    var a = sunHeight(d), rising = sunHeight(new Date(d.getTime() + 6e5)) > a;
    return a < -7 ? L("Gece", "Night") : a < -1.6 ? L("Mavi saat", "Blue hour") : a < 1 ? (rising ? L("Gün doğumu", "Sunrise") : L("Gün batımı", "Sunset")) : a < 8 ? L("Altın saat", "Golden hour") : L("Gün ışığı", "Daylight");
  }
  setLight();
  setInterval(function () { if (!root.classList.contains("holding")) setLight(); }, 30000);

  /* ---------------- Ortak parçalar ---------------- */
  var LOGO = function (full) {
    return '<svg viewBox="0 0 ' + (full ? "1211.41" : "508.28") + ' 100" aria-hidden="true"><path fill="currentColor" d="M0 100V0H22.01L45.78 42.91Q46.47 44.18 47.48 46.05Q48.49 47.92 49.49 49.92Q50.48 51.93 51.06 53.6L51.79 53.53Q51.71 50.61 51.71 47.78Q51.71 44.94 51.71 42.91V0H74.19V100H52.23L27.54 55.88Q26.33 53.54 25.15 50.77Q23.98 48 23.05 45.5L22.36 45.57Q22.43 48.06 22.43 50.84Q22.43 53.62 22.43 55.88V100ZM85.19 100V0H151.92V19.68H109.02V39.42H145.98V58.9H109.02V80.32H152.7V100ZM183.59 100 163.7 0H188.36L196.04 49.34Q196.58 52.79 196.97 56.02Q197.35 59.25 197.7 62Q198.04 64.74 198.24 66.76H199.19Q199.36 65.33 199.65 63.05Q199.94 60.78 200.32 58.21Q200.69 55.64 201.05 53.27Q201.41 50.91 201.62 49.34L210.27 0H236.04L244.11 49.34Q244.46 51.48 244.87 54.51Q245.27 57.53 245.69 60.73Q246.11 63.94 246.43 66.76H247.35Q247.47 65.41 247.76 63.2Q248.06 60.98 248.37 58.49Q248.68 55.99 249.05 53.58Q249.42 51.18 249.7 49.34L257.96 0H280.89L260.63 100H234.1L225.16 49.44Q224.7 46.09 224.21 42.75Q223.71 39.41 223.36 36.57Q223.02 33.73 222.81 31.95H221.93Q221.71 33.86 221.24 37.14Q220.77 40.43 220.25 43.77Q219.73 47.11 219.31 49.48L210.25 100ZM340.89 100 368.98 0H399.65L427.81 100H402.59L398.1 81.95H369.67L365.27 100ZM373.93 63.02H393.9L388.25 38.69Q387.92 37.36 387.46 35.26Q386.99 33.15 386.47 30.63Q385.95 28.11 385.42 25.6Q384.9 23.09 384.45 21.05H383.41Q382.94 23.62 382.25 26.88Q381.57 30.14 380.88 33.29Q380.2 36.43 379.61 38.69ZM454.32 100V60.7L423.81 0H449.77L466.23 37.11H467.01L483.76 0H508.28L478.15 60.7V100Z"/><path class="fw" fill="currentColor" d="M542.28 100V0H597.03V9.44H553.02V44.8H592.3V54.26H553.02V100ZM610.03 100V0H620.76V100ZM633.76 100V0H644.5V90.49H683.2V100ZM694.2 100V0H710.37L730.7 68.51Q731.23 70.29 731.9 72.84Q732.57 75.39 733.16 77.89Q733.75 80.39 734.13 82.38H734.89Q735.31 80.43 735.92 77.92Q736.54 75.42 737.18 72.9Q737.82 70.37 738.28 68.52L758.6 0H774.71V100H764.08V35.61Q764.08 33.13 764.16 29.37Q764.24 25.61 764.32 21.69Q764.4 17.76 764.4 15.06H763.56Q763.17 16.99 762.53 19.47Q761.89 21.96 761.23 24.43Q760.57 26.9 759.96 28.78L738.47 100H730.06L708.63 28.8Q708.09 27.16 707.46 24.83Q706.83 22.49 706.23 19.92Q705.63 17.35 705.05 15.06H704.24Q704.32 18.04 704.37 21.99Q704.42 25.93 704.48 29.57Q704.53 33.2 704.53 35.61V100ZM806.64 100 784.71 0H795.82L809.8 66.37Q810.44 69.75 810.96 72.97Q811.49 76.19 811.93 78.94Q812.38 81.68 812.63 83.57H813.52Q813.78 82.15 814.13 79.95Q814.48 77.76 814.92 75.26Q815.36 72.77 815.8 70.4Q816.25 68.04 816.59 66.37L831.03 0H843.44L856.99 66.37Q857.49 68.71 857.98 71.75Q858.47 74.8 858.95 77.91Q859.44 81.02 859.72 83.57H860.59Q860.85 82.17 861.24 80Q861.63 77.83 862.11 75.37Q862.59 72.91 863.04 70.52Q863.49 68.13 863.85 66.37L878.8 0H889.09L865.82 100H853.77L839.91 33.59Q839.38 30.51 838.82 27.24Q838.27 23.97 837.88 21.09Q837.49 18.21 837.22 16.28H836.42Q836.15 18.21 835.59 21.37Q835.04 24.54 834.43 27.85Q833.83 31.15 833.3 33.62L818.78 100ZM933.63 101.75Q921.09 101.75 912.23 96.05Q903.38 90.34 898.74 78.84Q894.09 67.35 894.09 50.01Q894.09 32.62 898.74 21.15Q903.38 9.68 912.23 3.97Q921.09 -1.75 933.63 -1.75Q946.31 -1.75 955.1 3.97Q963.89 9.68 968.52 21.15Q973.15 32.62 973.15 50.01Q973.15 67.35 968.52 78.84Q963.89 90.34 955.1 96.05Q946.31 101.75 933.63 101.75ZM933.63 92.32Q940.22 92.32 945.48 89.97Q950.73 87.61 954.43 82.7Q958.13 77.8 960.1 70.24Q962.06 62.69 962.06 52.22V47.74Q962.06 37.24 960.1 29.68Q958.13 22.12 954.43 17.23Q950.73 12.33 945.48 10Q940.22 7.68 933.63 7.68Q927.06 7.68 921.79 10Q916.51 12.33 912.81 17.23Q909.11 22.12 907.16 29.68Q905.2 37.24 905.2 47.74V52.22Q905.2 62.69 907.16 70.24Q909.11 77.8 912.81 82.7Q916.51 87.61 921.79 89.97Q927.06 92.32 933.63 92.32ZM984.15 100V0H1021.64Q1031.96 0 1038.07 3.68Q1044.18 7.35 1046.86 13.6Q1049.53 19.85 1049.53 27.82Q1049.53 38.59 1045.33 45.8Q1041.12 53.01 1034.31 56.07L1053.68 100H1042.04L1023.88 58.79H994.88V100ZM994.88 49.39H1021.1Q1029.95 49.39 1034.31 43.7Q1038.67 38.01 1038.67 28.25Q1038.67 22.32 1036.94 18.15Q1035.21 13.99 1031.21 11.71Q1027.21 9.44 1020.31 9.44H994.88ZM1066.68 100V0H1077.42V55.76L1119.63 0H1131.93L1101.85 39.77L1133.32 100H1121.1L1094.63 49.22L1077.42 70.57V100ZM1178.96 101.75Q1172.12 101.75 1166.15 100.37Q1160.18 98.99 1155.76 95.61Q1151.34 92.24 1148.83 86.53Q1146.32 80.81 1146.32 72.11Q1146.32 71.36 1146.33 70.73Q1146.34 70.1 1146.38 69.41H1157.13Q1157.08 70.08 1157.05 70.92Q1157.02 71.77 1157.02 72.52Q1157.02 79.38 1159.49 83.77Q1161.96 88.17 1166.79 90.25Q1171.61 92.32 1178.52 92.32Q1181.58 92.32 1184.69 91.75Q1187.8 91.18 1190.63 89.85Q1193.46 88.51 1195.66 86.37Q1197.86 84.23 1199.13 81.05Q1200.4 77.87 1200.4 73.51Q1200.4 68.4 1198.21 64.94Q1196.01 61.47 1192.28 59.17Q1188.55 56.87 1183.92 55.1Q1179.28 53.33 1174.32 51.68Q1169.35 50.04 1164.72 47.96Q1160.09 45.89 1156.35 42.86Q1152.62 39.84 1150.43 35.37Q1148.23 30.9 1148.23 24.44Q1148.23 18.07 1150.35 13.16Q1152.46 8.25 1156.48 4.94Q1160.51 1.63 1166.24 -0.06Q1171.97 -1.75 1179.14 -1.75Q1185.8 -1.75 1191.29 -0.19Q1196.79 1.37 1200.79 4.64Q1204.79 7.92 1206.97 13.1Q1209.16 18.27 1209.16 25.61V27.61H1198.55V24.96Q1198.55 19.51 1196.33 15.66Q1194.12 11.81 1189.91 9.74Q1185.71 7.68 1179.64 7.68Q1173.25 7.68 1168.69 9.35Q1164.12 11.03 1161.66 14.49Q1159.2 17.95 1159.2 23.31Q1159.2 28.23 1161.39 31.54Q1163.59 34.84 1167.34 37.05Q1171.1 39.26 1175.73 40.97Q1180.36 42.69 1185.31 44.33Q1190.25 45.97 1194.88 48.08Q1199.51 50.2 1203.27 53.3Q1207.02 56.41 1209.22 61.04Q1211.41 65.66 1211.41 72.3Q1211.41 82.83 1207.26 89.32Q1203.12 95.8 1195.8 98.78Q1188.47 101.75 1178.96 101.75Z"/><path class="d" d="M287.89 0a50 50 0 0 1 0 100z"/></svg>';
  };
  var ORIG = '<svg viewBox="0 0 508.28 207.19" role="img" aria-label="NewDay Originals"><path fill="currentColor" d="M0 100V0H22.01L45.78 42.91Q46.47 44.18 47.48 46.05Q48.49 47.92 49.49 49.92Q50.48 51.93 51.06 53.6L51.79 53.53Q51.71 50.61 51.71 47.78Q51.71 44.94 51.71 42.91V0H74.19V100H52.23L27.54 55.88Q26.33 53.54 25.15 50.77Q23.98 48 23.05 45.5L22.36 45.57Q22.43 48.06 22.43 50.84Q22.43 53.62 22.43 55.88V100ZM85.19 100V0H151.92V19.68H109.02V39.42H145.98V58.9H109.02V80.32H152.7V100ZM183.59 100 163.7 0H188.36L196.04 49.34Q196.58 52.79 196.97 56.02Q197.35 59.25 197.7 62Q198.04 64.74 198.24 66.76H199.19Q199.36 65.33 199.65 63.05Q199.94 60.78 200.32 58.21Q200.69 55.64 201.05 53.27Q201.41 50.91 201.62 49.34L210.27 0H236.04L244.11 49.34Q244.46 51.48 244.87 54.51Q245.27 57.53 245.69 60.73Q246.11 63.94 246.43 66.76H247.35Q247.47 65.41 247.76 63.2Q248.06 60.98 248.37 58.49Q248.68 55.99 249.05 53.58Q249.42 51.18 249.7 49.34L257.96 0H280.89L260.63 100H234.1L225.16 49.44Q224.7 46.09 224.21 42.75Q223.71 39.41 223.36 36.57Q223.02 33.73 222.81 31.95H221.93Q221.71 33.86 221.24 37.14Q220.77 40.43 220.25 43.77Q219.73 47.11 219.31 49.48L210.25 100ZM340.89 100 368.98 0H399.65L427.81 100H402.59L398.1 81.95H369.67L365.27 100ZM373.93 63.02H393.9L388.25 38.69Q387.92 37.36 387.46 35.26Q386.99 33.15 386.47 30.63Q385.95 28.11 385.42 25.6Q384.9 23.09 384.45 21.05H383.41Q382.94 23.62 382.25 26.88Q381.57 30.14 380.88 33.29Q380.2 36.43 379.61 38.69ZM454.32 100V60.7L423.81 0H449.77L466.23 37.11H467.01L483.76 0H508.28L478.15 60.7V100ZM33.68 208.68Q23 208.68 15.45 203.82Q7.91 198.96 3.95 189.17Q0 179.37 0 164.61Q0 149.79 3.95 140.02Q7.91 130.25 15.45 125.38Q23 120.51 33.68 120.51Q44.48 120.51 51.97 125.38Q59.46 130.25 63.4 140.02Q67.34 149.79 67.34 164.61Q67.34 179.37 63.4 189.17Q59.46 198.96 51.97 203.82Q44.48 208.68 33.68 208.68ZM33.68 200.65Q39.29 200.65 43.77 198.64Q48.25 196.63 51.4 192.45Q54.55 188.27 56.23 181.84Q57.9 175.41 57.9 166.48V162.67Q57.9 153.73 56.23 147.29Q54.55 140.84 51.4 136.67Q48.25 132.51 43.77 130.52Q39.29 128.54 33.68 128.54Q28.09 128.54 23.59 130.52Q19.1 132.51 15.94 136.67Q12.79 140.84 11.13 147.29Q9.46 153.73 9.46 162.67V166.48Q9.46 175.41 11.13 181.84Q12.79 188.27 15.94 192.45Q19.1 196.63 23.59 198.64Q28.09 200.65 33.68 200.65ZM78.42 207.19V122H110.36Q119.15 122 124.36 125.13Q129.56 128.26 131.84 133.59Q134.12 138.91 134.12 145.69Q134.12 154.88 130.53 161.02Q126.95 167.16 121.15 169.77L137.65 207.19H127.73L112.27 172.08H87.56V207.19ZM87.56 164.07H109.9Q117.43 164.07 121.15 159.22Q124.87 154.38 124.87 146.06Q124.87 141.01 123.39 137.46Q121.91 133.91 118.51 131.98Q115.1 130.05 109.22 130.05H87.56ZM148.73 207.19V122H157.87V207.19ZM202.42 208.68Q185.73 208.68 177.34 197.82Q168.95 186.97 168.95 164.61Q168.95 149.82 172.92 140.03Q176.89 130.25 184.63 125.38Q192.36 120.51 203.54 120.51Q210.66 120.51 216.26 122.44Q221.85 124.37 225.75 128.2Q229.64 132.03 231.68 137.79Q233.71 143.55 233.71 151.24H224.68Q224.68 145.4 223.27 141.11Q221.87 136.83 219.13 134.01Q216.4 131.2 212.34 129.87Q208.28 128.54 203.06 128.54Q197.31 128.54 192.75 130.49Q188.19 132.44 184.99 136.59Q181.79 140.73 180.1 147.23Q178.41 153.74 178.41 162.91V166.74Q178.41 178.75 181.25 186.24Q184.08 193.73 189.48 197.19Q194.87 200.65 202.48 200.65Q210.83 200.65 215.69 197.71Q220.55 194.77 222.65 188.77Q224.76 182.78 224.76 173.73V171.13H200.7V163.33H233.56V207.19H227.33L226.18 197.15Q223.81 201.11 220.05 203.69Q216.3 206.26 211.8 207.47Q207.29 208.68 202.42 208.68ZM244.79 207.19V122H253.93V207.19ZM265.01 207.19V122H273.85L306.95 180.2Q307.46 180.95 308.13 182.27Q308.81 183.59 309.5 184.94Q310.2 186.3 310.68 187.36H311.22Q311.19 185.44 311.17 183.36Q311.15 181.29 311.15 179.76V122H320.07V207.19H311.88L278.24 148.01Q277.61 146.89 276.44 144.61Q275.27 142.33 274.37 140.47H273.86Q273.88 142.35 273.91 144.55Q273.93 146.75 273.93 148.45V207.19ZM327.73 207.19 354.19 122H365.43L391.98 207.19H382.34L375.05 183.43H344.15L336.96 207.19ZM346.45 175.44H372.72L364.15 147.08Q363.81 145.85 363.29 144.06Q362.77 142.28 362.18 140.18Q361.59 138.08 361.02 135.99Q360.45 133.89 359.98 132.2H359.27Q358.78 134.22 358.02 136.92Q357.26 139.62 356.48 142.34Q355.7 145.06 355.05 147.08ZM399.65 207.19V122H408.79V199.08H441.76V207.19ZM480.64 208.68Q474.81 208.68 469.73 207.5Q464.65 206.32 460.88 203.45Q457.11 200.58 454.97 195.71Q452.83 190.84 452.83 183.43Q452.83 182.79 452.84 182.25Q452.85 181.72 452.89 181.13H462.04Q462 181.7 461.98 182.42Q461.95 183.14 461.95 183.77Q461.95 189.62 464.05 193.36Q466.16 197.11 470.27 198.88Q474.38 200.65 480.27 200.65Q482.87 200.65 485.52 200.16Q488.17 199.67 490.58 198.54Q492.99 197.4 494.87 195.57Q496.74 193.75 497.82 191.04Q498.91 188.33 498.91 184.62Q498.91 180.27 497.04 177.32Q495.17 174.37 491.99 172.41Q488.81 170.44 484.86 168.94Q480.92 167.43 476.69 166.03Q472.46 164.63 468.51 162.86Q464.56 161.09 461.38 158.51Q458.2 155.94 456.33 152.13Q454.47 148.32 454.47 142.82Q454.47 137.39 456.26 133.21Q458.06 129.03 461.49 126.21Q464.92 123.39 469.8 121.95Q474.68 120.51 480.8 120.51Q486.46 120.51 491.14 121.84Q495.82 123.16 499.23 125.95Q502.64 128.75 504.5 133.16Q506.37 137.57 506.37 143.82V145.52H497.33V143.26Q497.33 138.62 495.44 135.34Q493.55 132.06 489.97 130.3Q486.39 128.54 481.22 128.54Q475.78 128.54 471.89 129.97Q468 131.4 465.9 134.34Q463.81 137.29 463.81 141.86Q463.81 146.05 465.68 148.86Q467.54 151.68 470.74 153.56Q473.94 155.45 477.89 156.91Q481.83 158.36 486.05 159.76Q490.26 161.16 494.2 162.96Q498.15 164.76 501.35 167.41Q504.55 170.05 506.41 173.99Q508.28 177.94 508.28 183.59Q508.28 192.56 504.75 198.09Q501.22 203.61 494.98 206.14Q488.74 208.68 480.64 208.68Z"/><path class="d" d="M287.89 0a50 50 0 0 1 0 100z"/></svg>';
  var todo = function (tr, en) { return SITE.draft ? '<span class="todo">' + L(tr, en) + "</span>" : ""; };
  var reach = function () {
    return {
      email: SITE.email ? '<a href="mailto:' + esc(SITE.email) + '">' + esc(SITE.email) + "</a>" : todo("E-posta eklenecek", "Email to be added"),
      phone: SITE.phone ? '<a href="tel:' + esc(SITE.phone.replace(/[^+\d]/g, "")) + '">' + esc(SITE.phone) + "</a>" : todo("Telefon eklenecek", "Phone to be added"),
      address: t(SITE.address) ? "<span>" + esc(t(SITE.address)) + "</span>" : SITE.draft ? todo("Açık adres eklenecek", "Street address to be added") + L(", İstanbul", ", Istanbul") : "<span>" + L("İstanbul", "Istanbul") + "</span>"
    };
  };

  function buildShell() {
    var cur = function (p) { return page === p ? ' aria-current="page"' : ""; };
    $("#top").innerHTML =
      '<a class="logo" href="index.html" aria-label="NewDay Filmworks">' + LOGO(true) + "</a>" +
      '<a class="lume" href="index.html#isik" aria-label="' + L("Logodaki D’nin rengi: İstanbul’un şu anki ışığı", "The colour of the D: the light in Istanbul right now") + '">İstanbul <span data-clock></span><b data-kelvin></b></a>'.replace("İstanbul", L("İstanbul", "Istanbul")) +
      '<button class="burger" type="button" aria-expanded="false" aria-controls="nav">' + L("Menü", "Menu") + "</button>" +
      '<nav class="nav" id="nav" aria-label="' + L("Ana menü", "Main") + '">' +
      '<a href="work.html"' + cur("work") + ">" + L("İşler", "Work") + "</a>" +
      '<a class="hot" href="originals.html"' + cur("originals") + '><span>Originals</span><span class="tease" aria-hidden="true"><video muted loop playsinline preload="none" data-src="assets/originals/onizleme.mp4"></video></span></a>' +
      '<a href="about.html"' + cur("about") + ">" + L("Hakkımızda", "About") + "</a>" +
      '<a href="contact.html"' + cur("contact") + ">" + L("İletişim", "Contact") + "</a>" +
      '<div class="lang" role="group" aria-label="' + L("Dil", "Language") + '">' +
      '<button type="button" lang="tr" data-lang="tr" aria-pressed="' + (lang === "tr") + '" aria-label="Türkçe">TR</button>' +
      '<button type="button" lang="en" data-lang="en" aria-pressed="' + (lang === "en") + '" aria-label="English">EN</button></div></nav>';
    var r = reach(), li = function (h) { return h ? "<li>" + h + "</li>" : ""; };
    $("#foot").innerHTML =
      '<div class="foot-in"><div><a class="logo" href="index.html" aria-label="NewDay Filmworks">' + LOGO(true) + "</a></div>" +
      "<ul>" + li(r.email) + li(r.phone) + li(r.address) + "</ul>" +
      '<ul><li><a href="work.html">' + L("İşler", "Work") + '</a></li><li><a href="originals.html">Originals</a></li><li><a href="about.html">' + L("Hakkımızda", "About") + '</a></li><li><a href="contact.html">' + L("İletişim", "Contact") + '</a></li><li><a href="brand.html">' + L("Marka rehberi", "Brand guide") + "</a></li></ul>" +
      '<ul><li><a href="' + esc(SITE.vimeo) + '" target="_blank" rel="noopener">Vimeo</a></li><li><a href="' + esc(SITE.instagram) + '" target="_blank" rel="noopener">Instagram</a></li></ul></div>' +
      '<div class="foot-end"><p class="now">' +
      L('İstanbul’da saat <strong data-clock></strong>, gökyüzünün ışığı yaklaşık <strong data-kelvin></strong>. <a href="index.html#isik">D’nin rengi buradan geliyor.</a>',
        'It is <strong data-clock></strong> in Istanbul and the sky is at about <strong data-kelvin></strong>. <a href="index.html#isik">That is where the D gets its colour.</a>') +
      "</p><p>© " + new Date().getFullYear() + " NewDay Filmworks</p></div>";
    setLight(root.classList.contains("holding") ? held : null);
    /* Originals: menüde üzerine gelince filmlerden kareler oynar */
    var hot = $(".hot"), tv = $("video", hot);
    if (canHover && !calm) {
      hot.onpointerenter = function () { if (!tv.src) tv.src = tv.dataset.src; var p = tv.play(); if (p) p.catch(function () {}); };
      hot.onpointerleave = function () { tv.pause(); };
    }
  }

  /* ---------------- Dil: HTML'de Türkçe durur, İngilizcesi data-en içindedir ---------------- */
  function translate() {
    root.lang = lang;
    $$("[data-en]").forEach(function (e) {
      if (e.dataset.tr == null) e.dataset.tr = e.textContent;
      e.textContent = lang === "en" ? e.dataset.en : e.dataset.tr;
    });
    var b = document.body.dataset;
    document.title = L(b.titleTr, b.titleEn);
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-lang]");
    if (!b || b.dataset.lang === lang) return;
    lang = b.dataset.lang; store.set("nd-lang", lang);
    render();
    var again = $('#top [data-lang="' + lang + '"]'); if (again) again.focus({ preventScroll: true });
  });

  /* ---------------- Kareler ---------------- */
  var phCount = 0;
  function still(file, alt, focus, eager) {
    return '<img src="assets/stills/' + esc(file) + '" alt="' + esc(alt) + '"' + (eager ? "" : ' loading="lazy"') + ' decoding="async" data-file="' + esc(file) + '"' + (focus ? ' style="object-position:' + esc(focus) + '"' : "") + ">";
  }
  function placeholder(file) {
    var d = document.createElement("div");
    d.className = "ph k" + (phCount++ % 3);
    if (SITE.draft) d.innerHTML = "<p><strong>" + L("Yer tutucu kare", "Placeholder still") + "</strong>assets/stills/" + esc(file) + "</p>";
    return d;
  }
  document.addEventListener("error", function (ev) {
    var i = ev.target;
    if (!i.dataset || !i.dataset.file) return;
    var f = i.closest(".frame") || i.parentNode;
    if (f.classList.contains("extra") && !SITE.draft) { f.remove(); return; }
    i.replaceWith(placeholder(i.dataset.file));
  }, true);

  var looker = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("seen"); e.target.classList.remove("wait"); looker.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -12% 0px" }) : null;
  function watchFrames(c) {
    if (!looker || calm) return;
    $$(".frame", c).forEach(function (f) { if (!f.dataset.w) { f.dataset.w = 1; f.classList.add("wait"); looker.observe(f); } });
  }

  function vimeoURL(id, bg) {
    return "https://player.vimeo.com/video/" + encodeURIComponent(id) + (bg ? "?background=1&autoplay=1&loop=1&muted=1&dnt=1&quality=540p" : "?autoplay=1&dnt=1&title=0&byline=0&portrait=0&color=ff890e");
  }
  var realID = function (id) { return /^\d+$/.test(id || "") && !/^0+$/.test(id); };
  function cover(box, id, done) {
    var f = document.createElement("iframe");
    f.src = vimeoURL(id, true); f.allow = "autoplay; fullscreen"; f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); f.title = "";
    var w = box.clientWidth, h = box.clientHeight, W = Math.max(w, h * 16 / 9) * 1.02;
    f.style.width = W + "px"; f.style.height = W * 9 / 16 + "px";
    /* Yalnızca video gerçekten oynamaya başlayınca göster */
    var hear = function (ev) {
      if (ev.source !== f.contentWindow) return;
      var m; try { m = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data; } catch (e) { return; }
      if (m.event === "ready") ["timeupdate", "playProgress"].forEach(function (n) { f.contentWindow.postMessage({ method: "addEventListener", value: n }, "https://player.vimeo.com"); });
      if (m.event === "playProgress" || m.event === "timeupdate") { removeEventListener("message", hear); if (done) done(); }
    };
    addEventListener("message", hear);
    box.appendChild(f);
    return function () { removeEventListener("message", hear); f.remove(); };
  }

  function card(p) {
    return '<a class="card" data-cat="' + p.cat + '" data-slug="' + p.slug + '" href="project.html?p=' + p.slug + '"><div class="frame">' +
      still(p.slug + ".jpg", "", p.focus) + '<div class="peek"></div></div><div class="cap"><h3 class="md">' +
      esc(t(p.title)) + "</h3><span>" + t(CATEGORIES[p.cat]) + "</span></div></a>";
  }
  /* Satır düzeni: tam, 7+5, 5+7 */
  function layout(cards) {
    var seq = ["w12", "w7", "w5", "w5", "w7"], n = cards.length, i = 0;
    while (i < n) {
      var s = i % 5, cls = seq[s];
      if ((s === 1 || s === 3) && i === n - 1) cls = "w12";
      cards[i].className = "card " + cls; i++;
    }
  }
  function hoverPreview(c) {
    if (!canHover || calm) return;
    $$(".card", c).forEach(function (a) {
      var p = PROJECTS.filter(function (x) { return x.slug === a.dataset.slug; })[0], box = $(".peek", a), wait, stop;
      if (!p || !realID(p.vimeo)) return;
      a.addEventListener("mouseenter", function () { wait = setTimeout(function () { stop = cover(box, p.vimeo, function () { box.classList.add("on"); }); }, 220); });
      a.addEventListener("mouseleave", function () { clearTimeout(wait); box.classList.remove("on"); if (stop) { var s = stop; stop = null; setTimeout(s, 450); } });
    });
  }
  function visibleProjects() { return PROJECTS.filter(function (p) { return SITE.draft || !p.placeholder; }); }

  /* Gezici lamba: fareyi izleyen yumuşak ışık, görüntüyü asla patlatmaz */
  function lamp(area, box) {
    if (!canHover || calm || !area || !box) return;
    var l = document.createElement("div"), x = 0, y = 0, tx = 0, ty = 0, run = 0;
    l.className = "lamp"; box.appendChild(l);
    var step = function () { x += (tx - x) * .09; y += (ty - y) * .09; l.style.transform = "translate(" + x + "px," + y + "px)"; run = Math.abs(tx - x) + Math.abs(ty - y) > .4 ? requestAnimationFrame(step) : 0; };
    area.addEventListener("pointermove", function (ev) { var r = box.getBoundingClientRect(); tx = ev.clientX - r.left; ty = ev.clientY - r.top; l.classList.add("on"); if (!run) run = requestAnimationFrame(step); });
    area.addEventListener("pointerleave", function () { l.classList.remove("on"); });
  }

  /* Başlık: harflerin genişliği fareye yaklaştıkça açılır (62 ile 125 arası) */
  function wide(h) {
    var text = h.textContent, words = text.split(" ");
    h.setAttribute("aria-label", text);
    if (!canHover || calm) return;
    var put = function (lines) {
      h.innerHTML = lines.map(function (l) { return '<span class="ln" aria-hidden="true">' + l.map(function (w) { return '<span class="wd">' + Array.from(w).map(function (c) { return "<i>" + esc(c) + "</i>"; }).join("") + "</span>"; }).join(" ") + "</span>"; }).join(" ");
    };
    h.innerHTML = words.map(function (w) { return "<span>" + esc(w) + "</span>"; }).join(" ");
    var lines = [], y = null;
    $$("span", h).forEach(function (s, i) { if (y === null || Math.abs(s.offsetTop - y) > 8) { lines.push([]); y = s.offsetTop; } lines[lines.length - 1].push(words[i]); });
    put(lines);
    var ch = $$("i", h).map(function (e) { var r = e.getBoundingClientRect(); return { e: e, x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, v: 68, t: 68 }; });
    var mx = -1e4, my = -1e4, run = 0;
    var step = function () {
      var moving = false, R = innerWidth * .15;
      ch.forEach(function (c) {
        var d = Math.hypot(c.x - mx, (c.y - my) * .8), k = Math.max(0, 1 - d / R);
        c.t = (mx < -1e3 ? 68 : 62) + 40 * k * k * (3 - 2 * k); c.v += (c.t - c.v) * .14;
        if (Math.abs(c.t - c.v) > .15) moving = true;
        c.e.style.fontStretch = c.v.toFixed(1) + "%";
      });
      run = moving ? requestAnimationFrame(step) : 0;
    };
    var area = h.closest("section") || h;
    area.onpointermove = function (ev) { mx = ev.clientX; my = ev.clientY + scrollY; if (!run) run = requestAnimationFrame(step); };
    area.onpointerleave = function () { mx = my = -1e4; if (!run) run = requestAnimationFrame(step); };
  }

  /* Metin, kaydırdıkça kelime kelime aydınlanır */
  var lit = [];
  function light_up() {
    lit = [];
    if (calm) return;
    $$("[data-lit]").forEach(function (p) {
      p.innerHTML = p.textContent.split(" ").map(function (w) { return "<span>" + esc(w) + "</span>"; }).join(" ");
      lit.push({ p: p, w: $$("span", p) });
    });
  }
  function shine() {
    lit.forEach(function (o) {
      var r = o.p.getBoundingClientRect(), h = innerHeight, f = (h * .92 - r.top) / (h * .42 + r.height), n = o.w.length;
      o.w.forEach(function (s, i) { s.style.opacity = Math.max(.2, Math.min(1, .2 + (f * (n + 6) - i) / 6)).toFixed(2); });
    });
  }

  /* ---------------- Gün yayı: bugün İstanbul'da güneşin yolu ---------------- */
  function dayArc() {
    var s = $("#isik"); if (!s) return;
    $("#arc-logo").innerHTML = LOGO(false);
    var stage = $("#arc"), range = $("#arc-range"), dee = $("#arc-d"), glow = $("#arc-glow"), svg = $("#arc-svg");
    var at = function (m) { return atClock(Math.floor(m / 60) + ":" + ("0" + Math.floor(m % 60)).slice(-2)); };
    var alt = [], top_ = -90, noon = 0, rise = 0, set = 0;
    for (var m = 0; m <= 1440; m += 5) { var a = sunHeight(new Date(at(0).getTime() + m * 6e4)); alt.push(a); if (a > top_) { top_ = a; noon = m; } if (m && alt[alt.length - 2] < -.83 && a >= -.83) rise = m; if (m && alt[alt.length - 2] >= -.83 && a < -.83) set = m; }
    var W, H, hor, k, floor, rim = 0;
    var Y = function (a) { return hor - (a > 0 ? a * k : floor * Math.tanh(a * k / floor)); };
    var hm = function (m) { m = Math.round(m); return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + m % 60).slice(-2); };
    function draw() {
      W = stage.clientWidth; H = stage.clientHeight; hor = H * .7; k = (hor - 50) / top_; floor = H * .3 - 34;
      var pts = alt.map(function (a, i) { return (i * 5 / 1440 * W).toFixed(1) + " " + Y(a).toFixed(1); }).join("L"), stops = "";
      for (var h = 0; h <= 48; h++) stops += '<stop offset="' + (h / 48) + '" stop-color="rgb(' + kelvinRGB(kelvinAt(alt[h * 6])).join(",") + ')"/>';
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.innerHTML = '<defs><linearGradient id="ag" gradientUnits="userSpaceOnUse" x1="0" x2="' + W + '" y1="0" y2="0">' + stops + '</linearGradient><clipPath id="up"><path d="M0 0H' + W + "V" + hor + 'H0z"/></clipPath></defs>' +
        '<path d="M' + pts + '" fill="none" stroke="url(#ag)" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round" opacity=".7"/>' +
        '<path d="M' + pts + '" fill="none" stroke="url(#ag)" stroke-width="5" clip-path="url(#up)"/><path d="M0 ' + hor + "H" + W + '" stroke="#FFEFE1" stroke-opacity=".4"/>';
      rim = innerWidth * .5; glow.style.top = -rim + "px"; glow.style.height = hor + rim + "px"; place();
    }
    function place() {
      var v = +range.value, a = alt[Math.round(v / 5)], x = v / 1440 * W, y = Y(a);
      dee.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%,-50%) rotate(" + ((v - noon) / 1440 * 360).toFixed(1) + "deg)";
      glow.style.setProperty("--gx", x + "px"); glow.style.setProperty("--gy", y + rim + "px"); glow.style.opacity = a > -1 ? .55 : Math.max(.16, .55 + (a + 1) * .07);
      range.setAttribute("aria-valuetext", light.clock + ", " + light.kelvin + " K, " + mood(held || new Date()));
    }
    function go(v) { range.value = v; root.classList.add("holding"); held = at(v); setLight(held); place(); }
    function now() { root.classList.remove("holding"); held = null; setLight(); var c = istanbul(new Date()).split(":"); range.value = +c[0] * 60 + +c[1]; place(); }
    range.oninput = function () { go(+range.value); };
    var b = [[L("Gün doğumu", "Sunrise"), rise], [L("Öğlen", "Noon"), noon], [L("Gün batımı", "Sunset"), set], [L("Gece", "Night"), 1380]];
    $("#arc-keys").innerHTML = b.map(function (x) { return '<button type="button" data-v="' + x[1] + '">' + x[0] + " <span>" + hm(x[1]) + "</span></button>"; }).join("") + '<button type="button" data-v="now">' + L("Şu ana dön", "Back to now") + "</button>";
    $("#arc-keys").onclick = function (ev) {
      var e = ev.target.closest("button"); if (!e) return;
      if (e.dataset.v === "now") { now(); return; }
      var from = +range.value, to = +e.dataset.v, t0 = performance.now(); clearTimeout(dayArc.t);
      if (calm) { go(to); return; }
      (function run(t) { var f = Math.min(1, (t - t0) / 1100), q = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2; go(from + (to - from) * q); if (f < 1) requestAnimationFrame(run); })(t0);
    };
    var c = light.clock.split(":"); range.value = +c[0] * 60 + +c[1];
    draw(); window.onresize = draw;
  }

  /* ---------------- Originals ---------------- */
  function origTitle(o, i) {
    var same = ORIGINALS.slice(0, i + 1).filter(function (x) { return x.type.tr === o.type.tr; }).length;
    return t(o.title) || t(o.type) + " " + same;
  }
  function previews() {
    $$("video[data-loop]").forEach(function (v) {
      if (calm || v.dataset.w || !looker) return; v.dataset.w = 1; v.muted = true;
      v.addEventListener("playing", function () { v.classList.add("on"); });
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { if (!v.src) v.src = v.dataset.loop; var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
      }, { rootMargin: "120px" }).observe(v);
    });
  }
  function originalsList() {
    var box = $("#films");
    box.innerHTML = ORIGINALS.map(function (o, i) {
      var title = origTitle(o, i);
      return '<article class="film' + (o.ratio ? " box" : "") + '" data-i="' + i + '"' + (o.ratio ? ' style="--ar:' + o.ratio + '"' : "") + '><div class="screen"><img src="assets/originals/' + esc(o.poster) + '" alt="' + esc(title) + '"><button type="button" class="go" aria-label="' + esc(L("Oynat: ", "Play: ") + title) + '"><span class="play"><span class="dee"></span>' + L("Filmi izleyin", "Watch the film") + "</span></button></div>" +
        '<div class="film-cap"><h2 class="lg">' + esc(title) + "</h2><p>" + t(o.type) + ", " + t(o.length) + (t(o.title) ? "" : "<br>" + todo("Filmin adı eklenecek", "Film title to be added")) + "</p></div>" +
        ((o.cuts || []).length ? '<div class="cuts" role="group" aria-label="' + L("Film şeridi", "Film strip") + '">' + o.cuts.map(function (c, n) { return '<button type="button" data-at="' + c.at + '"' + (n === 9 ? ' class="on"' : "") + ' aria-label="' + L(Math.floor(c.at) + ". saniyeden oynat", "Play from second " + Math.floor(c.at)) + '"><img src="assets/originals/' + esc(c.img) + '" alt="" loading="lazy"></button>'; }).join("") + '</div><p class="hint">' + L("Şeritten bir an seçin, film oradan başlasın.", "Pick a moment on the strip and the film starts there.") + "</p>" : "") + "</article>";
    }).join("");
    $$(".film", box).forEach(function (f) {
      var o = ORIGINALS[+f.dataset.i], screen = $(".screen", f);
      var play = function (at) {
        var v = $("video", screen);
        if (realID(o.vimeo)) { screen.innerHTML = '<iframe src="' + vimeoURL(o.vimeo) + (at ? "#t=" + at + "s" : "") + '" title="' + esc(origTitle(o, +f.dataset.i)) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'; return; }
        if (!v) {
          screen.innerHTML = '<video controls playsinline preload="auto" poster="assets/originals/' + esc(o.poster) + '">' + o.files.map(function (s) { return '<source src="assets/originals/' + esc(s.src) + '" type=\'' + s.type + "'>"; }).join("") + "</video>";
          v = $("video", screen); v.volume = .8;
        }
        var start = function () { v.currentTime = at; var p = v.play(); if (p) p.catch(function () {}); };
        if (v.readyState) start(); else { v.addEventListener("loadedmetadata", start, { once: true }); var p = v.play(); if (p) p.catch(function () {}); }
      };
      $(".go", f).onclick = function () { play(0); };
      var pick = function (b) { $$(".cuts button", f).forEach(function (x) { x.classList.toggle("on", x === b); }); };
      $$(".cuts button", f).forEach(function (b) {
        b.onpointerenter = function (ev) { if (ev.pointerType === "mouse") pick(b); }; b.onfocus = function () { pick(b); };
        b.onclick = function () { play(+b.dataset.at); screen.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); };
      });
    });
    $("#orig-types").innerHTML = ORIGINAL_TYPES.map(function (y) {
      var n = ORIGINALS.filter(function (o) { return o.type.tr === y.tr; }).length;
      return '<li><h3 class="lg">' + t(y) + "</h3><p>" + (n ? n + L(" film", n > 1 ? " films" : " film") : L("Yakında", "Coming soon")) + "</p></li>";
    }).join("");
  }

  /* Originals duvarı: 8 şerit, filmden filme soldan sağa süpürülerek geçer.
     Fare hangi şeridin üstündeyse orada bir sonraki film görünür. */
  function origWall() {
    var w = $("#wall"); if (!w) return;
    var N = innerWidth < 700 ? 5 : 8, pics = [], longest = 0;
    ORIGINALS.forEach(function (o) { longest = Math.max(longest, (o.wall || []).length); });
    for (var i = 0; i < longest; i++) ORIGINALS.forEach(function (o) { if (o.wall && o.wall[i]) pics.push("assets/originals/" + o.wall[i]); });
    if (!pics.length) return;
    w.style.setProperty("--n", N);
    w.innerHTML = Array.apply(null, Array(N)).map(function (_, c) { return '<div class="col" style="--c:' + c + '"><img alt="" src="' + pics[0] + '"><img alt="" class="nx" src="' + (pics[1] || pics[0]) + '"></div>'; }).join("");
    if (calm || pics.length < 2) return;
    pics.forEach(function (p) { var im = new Image(); im.src = p; });
    var cols = $$(".col", w), k = 0, seen = false, sec = w.closest("section");
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }, { threshold: .25 }).observe(w);
    setInterval(function () {
      if (!seen || document.hidden) return;
      k = (k + 1) % pics.length;
      sec.classList.remove("beat"); void sec.offsetWidth; sec.classList.add("beat");
      cols.forEach(function (c, i) {
        setTimeout(function () {
          c.classList.add("go");
          setTimeout(function () {
            var im = $$("img", c), set = function () { c.classList.add("snap"); c.classList.remove("go"); im[1].src = pics[(k + 1) % pics.length]; void c.offsetWidth; setTimeout(function () { c.classList.remove("snap"); }, 40); };
            im[0].src = im[1].src; if (im[0].decode) im[0].decode().then(set, set); else set();
          }, 620);
        }, i * 85);
      });
    }, 3200);
    if (canHover) sec.addEventListener("pointermove", function (ev) {
      var r = w.getBoundingClientRect(), at = Math.floor((ev.clientX - r.left) / r.width * N);
      cols.forEach(function (c, i) { c.classList.toggle("peekin", i === at); c.classList.toggle("near", Math.abs(i - at) === 1); });
    });
    sec.addEventListener("pointerleave", function () { cols.forEach(function (c) { c.classList.remove("peekin", "near"); }); });
  }

  /* ---------------- Sayfalar ---------------- */
  var pages = {
    originals: originalsList,
    home: function () {
      var g = $("#featured");
      g.innerHTML = PROJECTS.filter(function (p) { return p.featured; }).map(card).join("");
      layout($$(".card", g)); hoverPreview(g);
      $("#clients").innerHTML = CLIENTS.map(function (c) {
        return "<li>" + (c.logo ? '<img src="assets/clients/' + esc(c.logo) + '" alt="' + esc(c.name) + '">' : "<span>" + esc(c.name) + "</span>") + "</li>";
      }).join("");
      dayArc();
    },
    work: function () {
      var g = $("#grid"), bar = $("#filters"), all = visibleProjects();
      var key = location.hash.slice(1); if (!CATEGORIES[key]) key = "all";
      var count = function (k) { return k === "all" ? all.length : all.filter(function (p) { return p.cat === k; }).length; };
      g.innerHTML = all.map(card).join(""); hoverPreview(g);
      bar.innerHTML = [["all", L("Tümü", "All")]].concat(Object.keys(CATEGORIES).map(function (k) { return [k, L(CATEGORIES[k].filterTr, CATEGORIES[k].filterEn)]; }))
        .filter(function (x) { return count(x[0]); })
        .map(function (x) { return '<button type="button" data-k="' + x[0] + '">' + x[1] + "<sup>" + count(x[0]) + "</sup></button>"; }).join("");
      var cards = $$(".card", g);
      function apply(k, move) {
        var shown = cards.filter(function (c) { return !c.hidden; }), from = shown.map(function (c) { return c.getBoundingClientRect(); });
        var on = cards.filter(function (c) { c.hidden = !(k === "all" || c.dataset.cat === k); return !c.hidden; });
        layout(on);
        $$("button", bar).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === k); });
        $("#count").textContent = on.length + L(" iş gösteriliyor", " projects shown");
        if (!move || calm) return;
        on.forEach(function (c) {
          var i = shown.indexOf(c), r = c.getBoundingClientRect();
          $(".frame", c).classList.remove("wait");
          if (i < 0) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "ease-out" });
          else c.animate([{ transform: "translate(" + (from[i].left - r.left) + "px," + (from[i].top - r.top) + "px)" }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.7,0,.12,1)" });
        });
      }
      bar.onclick = function (ev) {
        var b = ev.target.closest("button"); if (!b) return;
        try { history.replaceState(null, "", "#" + b.dataset.k); } catch (e) {}
        apply(b.dataset.k, true);
      };
      window.onhashchange = function () { var k = location.hash.slice(1); if (k === "all" || CATEGORIES[k]) apply(k, true); };
      apply(key, false);
    },
    project: function () {
      var list = visibleProjects(), slug = query.get("p") || location.hash.slice(1), i = 0;
      list.forEach(function (p, n) { if (p.slug === slug) i = n; });
      var p = list[i], nx = list[(i + 1) % list.length], title = t(p.title), playable = realID(p.vimeo);
      document.title = title + " | NewDay Filmworks";
      var w = $("#watch");
      w.className = "watch" + (playable ? "" : " empty");
      w.innerHTML = still(p.slug + ".jpg", title, p.focus, true) + (playable ? '<div class="shade"></div><button type="button" aria-label="' + esc(L("Filmi oynat: ", "Play film: ") + title) + '"><span class="play"><span class="dee"></span>' + L("Filmi izleyin", "Watch the film") + "</span></button>" : "");
      var b = $("button", w);
      if (b) b.onclick = function () { w.innerHTML = '<iframe src="' + vimeoURL(p.vimeo) + '" title="' + esc(title) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'; $("iframe", w).focus(); };
      $("#p-title").textContent = title;
      $("#p-text").textContent = t(p.text); $("#p-text").hidden = !t(p.text);
      $("#p-meta").innerHTML =
        (p.client ? "<div><dt>" + (p.cat === "music" ? L("Sanatçı", "Artist") : L("Müşteri", "Client")) + "</dt><dd>" + esc(p.client) + "</dd></div>" : "") +
        "<div><dt>" + L("Tür", "Type") + "</dt><dd>" + t(CATEGORIES[p.cat]) + "</dd></div>";
      var cr = [{ role: { tr: "Yapım", en: "Production" }, name: "NewDay Filmworks" }].concat(p.credits || DEFAULT_CREDITS);
      $("#p-credits").innerHTML = cr.filter(function (c) { return c.name || SITE.draft; }).map(function (c) {
        return "<span><small>" + esc(t(c.role)) + "</small>" + (c.name ? '<b lang="en">' + esc(c.name) + "</b>" : '<b class="todo">' + L("isim eklenecek", "name to be added") + "</b>") + "</span>";
      }).join(" ");
      $("#p-stills").innerHTML = (p.stills || []).map(function (f) { return '<div class="frame extra">' + still(f, title) + "</div>"; }).join("");
      var a = $("#p-next"); a.href = "project.html?p=" + nx.slug;
      a.innerHTML = '<div class="frame">' + still(nx.slug + ".jpg", "", nx.focus) + '</div><div class="t"><p>' + L("Sıradaki iş", "Next project") + '</p><h2 class="lg">' + esc(t(nx.title)) + "</h2></div>";
    },
    contact: function () {
      var r = reach();
      $("#reach").innerHTML = [[L("E-posta", "Email"), r.email], [L("Telefon", "Phone"), r.phone], [L("Adres", "Address"), r.address],
        [L("Takip edin", "Follow"), '<a class="link" href="' + esc(SITE.vimeo) + '" target="_blank" rel="noopener">Vimeo</a> &nbsp; <a class="link" href="' + esc(SITE.instagram) + '" target="_blank" rel="noopener">Instagram</a>']]
        .filter(function (x) { return x[1]; }).map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>"; }).join("");
      $("#send").textContent = SITE.formEndpoint ? L("Mesajı gönder", "Send message") : L("E-postada aç", "Open in email");
    }
  };

  /* ---------------- Ana sayfa filmi ---------------- */
  function startReel() {
    var box = $("#reel"); if (!box) return;
    var list = SITE.reelStills;
    box.innerHTML = list.map(function (s, i) {
      var p = PROJECTS.filter(function (x) { return x.slug === s; })[0] || {};
      return '<img src="assets/stills/' + s + '.jpg" alt=""' + (i ? ' loading="lazy"' : ' class="on" fetchpriority="high"') + (p.focus ? ' style="object-position:' + p.focus + '"' : "") + ">";
    }).join("");
    if (realID(SITE.showreel) && !calm) {
      box.classList.add("cover");
      var v = document.createElement("div"); v.className = "peek cover"; box.appendChild(v);
      cover(v, SITE.showreel, function () { v.classList.add("on"); clearInterval(cut); });
    }
    var im = $$("img", box), n = 0, cut = calm || im.length < 2 ? 0 : setInterval(function () {
      if (document.hidden || scrollY > innerHeight) return;
      var next = (n + 1) % im.length; if (!im[next].complete || !im[next].naturalWidth) { im[next].loading = "eager"; return; }
      im[n].classList.remove("on"); n = next; im[n].classList.add("on");
    }, 4200);
    var dlg = $("#showreel"), inner = $(".box", dlg);
    $("#play-reel").onclick = function () {
      inner.innerHTML = realID(SITE.showreel)
        ? '<iframe src="' + vimeoURL(SITE.showreel) + '" title="Showreel" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'
        : '<p class="say">' + (SITE.draft ? L("Showreel buraya gelecek. js/data.js dosyasındaki showreel satırına Vimeo ID’sini yaz.", "The showreel goes here. Add its Vimeo ID to the showreel line in js/data.js.") : L("Showreel çok yakında.", "Showreel coming soon.")) + "</p>";
      dlg.showModal();
    };
    $(".x", dlg).onclick = function () { dlg.close(); };
    dlg.addEventListener("close", function () { inner.innerHTML = ""; });
  }

  /* ---------------- Kaydırmaya bağlı iki hareket: hero ufka kapanır, güneş doğar ---------------- */
  var wall = $("#wall"), reel = $("#reel"), sun = $(".sun"), disc = $(".sun-disc"), top = $("#top"), last = 0, tick = false;
  function onScroll() {
    tick = false; shine();
    var y = scrollY, h = innerHeight;
    if (!calm) {
      if (reel && y < h) reel.style.clipPath = "inset(" + (y / h * 34).toFixed(2) + "% 0)";
      if (wall) { var wr = wall.getBoundingClientRect(), g = Math.min(1, Math.max(0, (h - wr.top) / (h * .85))); wall.style.clipPath = "inset(" + ((1 - g) * 42).toFixed(2) + "% 0)"; }
      if (sun) {
        var r = sun.getBoundingClientRect(), f = Math.min(1, Math.max(0, (h - r.top) / Math.min(r.height, h * 1.02)));
        disc.style.setProperty("--rise", ((1 - f) * 72).toFixed(2) + "%");
      }
    }
    if (!root.classList.contains("menu")) top.classList.toggle("up", y > last && y > h * .5);
    top.classList.toggle("past", y > (reel || $(".orig") && page === "originals" ? h * .8 : 90));
    last = y;
  }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);

  /* ---------------- Menü ---------------- */
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest(".burger"); if (!b) return;
    var on = root.classList.toggle("menu");
    b.setAttribute("aria-expanded", on); b.textContent = on ? L("Kapat", "Close") : L("Menü", "Menu");
    document.body.style.overflow = on ? "hidden" : "";
  });
  addEventListener("keydown", function (ev) { if (ev.key === "Escape" && root.classList.contains("menu")) $(".burger").click(); });

  /* ---------------- Sayfa geçişi ---------------- */
  function openShutter() {
    root.classList.remove("boot"); root.classList.add("moving");
    void root.offsetWidth; root.classList.remove("closed");
    setTimeout(function () { root.classList.remove("moving"); }, 900);
  }
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest("a[href]");
    if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || a.target || a.hasAttribute("download")) return;
    var h = a.getAttribute("href");
    if (!/^[\w-]+\.html/.test(h)) return;
    ev.preventDefault();
    var u = new URL(a.href);
    if (store.get("nd-lang") !== lang && lang === "en") u.searchParams.set("lang", "en");
    if (query.get("saat")) u.searchParams.set("saat", query.get("saat"));
    if (u.pathname.replace(/\/$/, "/index.html") === location.pathname.replace(/\/$/, "/index.html") && u.search === location.search && u.hash) { var goal = $(u.hash); if (goal) { root.classList.remove("menu"); document.body.style.overflow = ""; goal.scrollIntoView({ behavior: calm ? "auto" : "smooth" }); } return; }
    if (calm) { location.href = u.href; return; }
    root.classList.add("closed");
    setTimeout(function () { location.href = u.href; }, 720);
  });
  addEventListener("pageshow", function (ev) { if (ev.persisted) { root.classList.remove("menu"); document.body.style.overflow = ""; openShutter(); } });

  /* ---------------- Form ---------------- */
  var form = $("#form");
  if (form) form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var ok = true, first;
    $$("[required]", form).forEach(function (f) {
      var bad = !f.value.trim() ? L("Bu alanı doldurun.", "Fill in this field.") : f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value) ? L("E-posta adresini kontrol edin, örneğin ad@marka.com.", "Check the email address, for example name@brand.com.") : "";
      f.setAttribute("aria-invalid", !!bad); $("#" + f.id + "-e").textContent = bad;
      if (bad) { ok = false; first = first || f; }
    });
    if (!ok) { first.focus(); return; }
    var msg = $("#form-msg"), v = function (n) { return form.elements[n].value.trim(); };
    if (SITE.formEndpoint) {
      msg.textContent = L("Gönderiliyor…", "Sending…");
      fetch(SITE.formEndpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw 0; form.reset(); msg.textContent = L("Mesajınız gönderildi.", "Message sent."); })
        .catch(function () { msg.textContent = L("Mesaj gönderilemedi. Bağlantınızı kontrol edip tekrar deneyin.", "The message was not sent. Check your connection and try again."); });
      return;
    }
    if (!SITE.email) { msg.textContent = SITE.draft ? L("Form hazır. Çalışması için js/data.js dosyasına e-posta adresini yaz.", "The form is ready. Add an email address in js/data.js to make it work.") : L("Form şu an kapalı.", "The form is closed right now."); return; }
    var body = [v("name"), v("brand"), v("email"), v("type"), "", v("message")].filter(function (x, i) { return x || i === 4; }).join("\n");
    location.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent(L("Yeni iş: ", "New project: ") + (v("brand") || v("name"))) + "&body=" + encodeURIComponent(body);
    msg.textContent = L("E-posta uygulamanızda bir taslak açıldı. Göndermek için oradan devam edin.", "A draft opened in your email app. Send it from there.");
  });

  /* ---------------- Marka rehberi ---------------- */
  function brand() {
    deck();
    var h = $("#hour"), now = istanbul(held || new Date()).split(":");
    h.value = +now[0] * 60 + +now[1];
    h.oninput = function () {
      root.classList.add("holding");
      held = atClock(Math.floor(h.value / 60) + ":" + ("0" + h.value % 60).slice(-2));
      setLight(held);
      h.setAttribute("aria-valuetext", light.clock + ", " + light.kelvin + " K");
    };
    $("#hour-now").onclick = function () { root.classList.remove("holding"); held = null; setLight(); var n = istanbul(new Date()).split(":"); h.value = +n[0] * 60 + +n[1]; };
    $$(".swatches button").forEach(function (b) {
      b.onclick = function () {
        var out = $("#copied"), hex = b.dataset.hex, say = function () { out.textContent = hex + L(" kopyalandı", " copied"); };
        var old = function () { var i = document.createElement("textarea"); i.value = hex; document.body.appendChild(i); i.select(); try { document.execCommand("copy"); } catch (e) {} i.remove(); b.focus(); say(); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(hex).then(say, old); else old();
      };
    });
  }

  /* ---------------- Marka sunumu: tek plan, başrolde D ----------------
     p = sahne numarası (0 ile 7 arası). Kaydırma, oklar ve oynat düğmesi hep aynı p'yi sürer. */
  function deck() {
    var box = $("#deck"), stage = $("#deck-stage"), $id = function (i) { return $("#dk-" + i); };
    var D = $id("d"), sea = $id("sea"), hor = $id("hor"), l = $id("l"), rr = $id("r"), fw = $id("fw"), film = $id("film"), kel = $id("kel"), strip = $id("strip"), tick = $id("tick"), word = $id("word"), gate = $id("gate"), card = $id("card"), end = $id("end"), av = $id("av"), vid = $("video", film);
    var caps = $$(".dk-cap", box), N = caps.length - 1, dots = $("#dk-dots"), playB = $("#dk-play"), fullB = $("#dk-full");
    var W, H, wide_, U, p = -1, raf = 0;
    /* Zaman çizelgesi: [sahne, değer] noktaları arasında yumuşak geçiş */
    var T = function (q, k) {
      if (q <= k[0][0]) return k[0][1];
      for (var i = 1; i < k.length; i++) if (q <= k[i][0]) { var a = k[i - 1], b = k[i], f = (q - a[0]) / (b[0] - a[0]); f = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2; return a[1] + (b[1] - a[1]) * f; }
      return k[k.length - 1][1];
    };
    var band = function (q, a, b, e) { return Math.min(T(q, [[a - e, 0], [a, 1]]), T(q, [[b, 1], [b + e, 0]])); };
    var mv = function (el, x, y, extra) { el.style.transform = "translate(" + x.toFixed(2) + "px," + y.toFixed(2) + "px)" + (extra || ""); };
    function size() { W = stage.clientWidth; H = stage.clientHeight; wide_ = W > H; U = Math.min(W, H); draw(p < 0 ? 0 : p, true); }
    function draw(q, force) {
      if (q === p && !force) return; p = q;
      var cx = W / 2, cy = H * (wide_ ? .44 : .4), hy = H * (wide_ ? .6 : .52);
      var lw = Math.min(W * .84, H * 1.3), lh = lw * 100 / 508.28, lx = cx - lw / 2, sy = cy - lh * .42, ly = sy - lh / 2;
      var dInLogo = lx + (287.89 + 25) / 508.28 * lw;
      var fwid = Math.min(W * (wide_ ? .7 : .92), H * .74 * 16 / 9), fh = fwid * 9 / 16;
      var ax = wide_ ? W * .868 : W * .74, ay = wide_ ? cy : H * .17, ar = wide_ ? Math.min(H * .15, W * .085) : W * .135;
      var sunH = U * (wide_ ? .74 : .9), kH = H * (wide_ ? .46 : .26), kx = wide_ ? W * .76 : cx, ky = wide_ ? cy : H * .24;
      var last = Math.min(W * .84, H * 1.45), lastH = last * 100 / 508.28, lastX = cx - last / 2 + (287.89 + 25) / 508.28 * last, lastY = H * .46;
      /* yazı sahnesi: kelime ve kadraj birlikte açılır */
      var ws = T(q, [[4.55, 62], [4.95, 62], [5.35, 125]]), won = band(q, 4.75, 5.4, .2);
      word.style.fontStretch = ws + "%"; word.style.fontSize = U * (wide_ ? .3 : .19) + "px";
      var ww = won > 0 ? word.offsetWidth : 0, wx = cx - ww / 2 - (wide_ ? 0 : U * .06), gh = U * (wide_ ? .42 : .34), pad_ = U * .07;
      word.style.visibility = won > 0 ? "visible" : "hidden"; word.style.clipPath = "inset(" + (50 - 75 * won) + "% -10%)"; mv(word, wx, cy - word.offsetHeight / 2);
      gate.style.width = ww + pad_ * 2 + "px"; gate.style.height = gh + "px"; gate.style.opacity = won; mv(gate, wx - pad_, cy - gh / 2);
      var dotH = U * .1, dotX = wx + ww + pad_ + dotH * .6;
      /* D */
      var h = T(q, [[1.15, sunH], [1.8, lh], [2.3, lh], [2.75, U * .24], [3.3, U * .24], [3.75, kH], [4.35, kH], [4.75, dotH], [5.35, dotH], [5.8, ar * 1.15], [6.35, ar * 1.15], [6.85, lastH]]);
      var x = T(q, [[1.15, cx], [1.8, dInLogo], [2.3, dInLogo], [2.75, cx], [3.3, cx], [3.75, kx], [4.35, kx], [4.75, dotX], [5.35, dotX], [5.8, ax], [6.35, ax], [6.85, lastX]]);
      var y = T(q, [[0, hy + sunH * .06], [.75, hy - sunH / 4], [1.15, hy - sunH / 4], [1.8, sy], [2.3, sy], [2.75, cy], [3.3, cy], [3.75, ky], [4.35, ky], [4.75, cy], [5.35, cy], [5.8, ay], [6.35, ay], [6.85, lastY]]);
      var r = T(q, [[1.15, -90], [1.8, 0], [3.7, 0], [4.35, 360]]);
      mv(D, x, y, " translate(-50%,-50%) rotate(" + r.toFixed(2) + "deg) scale(" + (h / 200).toFixed(4) + ")");
      var k = T(q, [[3.6, 2000], [4.4, 10000]]), lit_ = q > 3.45 && q < 5.6 ? "rgb(" + kelvinRGB(q < 4.5 ? k : T(q, [[4.5, 10000], [5.2, 2000]])).join(",") + ")" : "#FF890E";
      D.style.background = q > 5.72 ? "#000" : lit_;
      /* ufuk */
      sea.style.visibility = q < .8 ? "visible" : "hidden"; sea.style.top = hy + "px";
      hor.style.top = hy + "px"; hor.style.transform = "scaleX(" + T(q, [[1.12, 1], [1.42, 0]]) + ")";
      /* logo iki yandan gelir */
      var lo = band(q, 1.85, 2.3, .55), inL = 1 - T(q, [[1.35, 0], [1.85, 1]]) + T(q, [[2.3, 0], [2.7, 1]]);
      [l, rr].forEach(function (e, i) { e.style.width = lw + "px"; e.style.visibility = lo > 0 ? "visible" : "hidden"; mv(e, lx + (i ? 1 : -1) * inL * W * .75, ly); });
      fw.style.width = lw + "px"; mv(fw, lx, ly + lh * 1.22); fw.style.clipPath = "inset(0 " + (100 - 100 * band(q, 2, 2.25, .22)) + "% 0 0)";
      /* oynat: kare ufuktan açılır */
      var fo = band(q, 3, 3.3, .3); film.style.width = fwid + "px"; film.style.height = fh + "px"; mv(film, cx - fwid / 2, cy - fh / 2); film.style.clipPath = "inset(" + (50 - 50 * fo) + "% 0)"; film.style.visibility = fo > 0 ? "visible" : "hidden";
      if (fo > .5 && !calm) { if (!vid.src) vid.src = vid.dataset.src; if (vid.paused) { var pr = vid.play(); if (pr) pr.catch(function () {}); } } else if (!vid.paused) vid.pause();
      /* ışık */
      var ko = band(q, 3.8, 4.35, .22); kel.style.opacity = ko; kel.style.color = lit_; kel.textContent = (Math.round(k / 100) * 100).toLocaleString(lang === "en" ? "en-GB" : "tr-TR", { useGrouping: "always" }) + " K";
      kel.style.fontSize = (wide_ ? Math.min(W * .15, H * .34) : W * .25) + "px"; mv(kel, wide_ ? W * .044 : W * .05, wide_ ? cy - kel.offsetHeight / 2 : H * .42);
      strip.style.top = (wide_ ? H * .72 : H * .6) + "px"; strip.style.transform = "scaleX(" + ko + ")"; tick.style.left = (k - 2000) / 80 + "%"; tick.style.opacity = ko;
      /* kullanım */
      var u = band(q, 5.85, 6.35, .45), cardW = wide_ ? W * .27 : W * .5, endW = wide_ ? Math.min(W * .4, H * .8) : W * .86;
      card.style.width = cardW + "px"; card.style.visibility = end.style.visibility = u > 0 ? "visible" : "hidden";
      mv(card, wide_ ? W * .044 : W * .06, (wide_ ? cy : H * .17) - cardW * 55 / 85 / 2, " perspective(1400px) translateX(" + (1 - u) * -W * .5 + "px) rotateY(" + T(q, [[5.4, 180], [6.05, 0]]) + "deg)");
      end.style.width = endW + "px"; mv(end, wide_ ? W * .55 - endW / 2 : W * .07, (wide_ ? cy : H * .43) - endW * 9 / 32); end.style.clipPath = "inset(" + (50 - 50 * u) + "% 0)";
      /* son: profil dairesi bütün perdeyi aydınlatır */
      var avS = T(q, [[5.45, 0], [5.85, 1], [6.35, 1], [6.8, Math.hypot(W, H) * 1.1 / ar]]);
      av.style.width = av.style.height = ar * 2 + "px"; mv(av, ax, ay, " translate(-50%,-50%) scale(" + avS.toFixed(4) + ")"); av.style.visibility = avS > 0 ? "visible" : "hidden";
      var z = T(q, [[6.6, 1], [6.95, 0]]), z2 = q > 6.5; box.classList.toggle("lit", q > 6.62);
      if (z2) [l, rr].forEach(function (e, i) { e.style.visibility = "visible"; e.style.width = last + "px"; mv(e, cx - last / 2 + (i ? 1 : -1) * z * W * .8, lastY - lastH / 2); });
      caps.forEach(function (c, i) { var o = band(q, i - .22 - (i ? 0 : 1), i + .3 + (i === N ? 1 : 0), .16); c.style.clipPath = "inset(" + (50 - 75 * o) + "% -5%)"; c.style.visibility = o > 0 ? "visible" : "hidden"; });
      var now = Math.max(0, Math.min(N, Math.round(q)));
      $$("button", dots).forEach(function (b, i) { b.setAttribute("aria-current", i === now); b.firstChild.style.transform = "scaleX(" + Math.max(0, Math.min(1, q - i + .5)) + ")"; });
    }
    var topOf = function () { return box.getBoundingClientRect().top + scrollY; }, span = function () { return box.offsetHeight - H; };
    function read() { raf = 0; var q = Math.max(0, Math.min(N, (scrollY - topOf()) / span() * N)); draw(calm ? Math.round(q) : q); }
    addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(read); }, { passive: true });
    addEventListener("resize", size);
    var to = function (q) { scrollTo({ top: topOf() + q / N * span(), behavior: "instant" }); };
    var anim = 0, playing = false;
    function label() { playB.textContent = playing ? L("Durdur", "Pause") : L("Sunumu oynat", "Play presentation"); }
    function stop() { cancelAnimationFrame(anim); anim = 0; if (playing) { playing = false; label(); } }
    function glide(target, ms, done) {
      cancelAnimationFrame(anim); if (calm) { to(target); if (done) done(); return; }
      var from = Math.max(0, p), t0 = performance.now();
      (function run(t) { var f = Math.min(1, Math.max(0, (t - t0) / ms)); to(from + (target - from) * (f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2)); if (f < 1) anim = requestAnimationFrame(run); else { anim = 0; if (done) done(); } })(t0);
    }
    function next() { if (!playing) return; if (p >= N - .01) { stop(); return; } glide(Math.floor(p + 1.02), 1900, function () { setTimeout(next, 1500); }); }
    playB.onclick = function () { if (playing) { stop(); return; } playing = true; label(); if (p >= N - .05) to(0); requestAnimationFrame(function () { setTimeout(next, 500); }); };
    ["wheel", "touchstart"].forEach(function (e) { addEventListener(e, stop, { passive: true }); });
    var step = function (d) { stop(); glide(Math.max(0, Math.min(N, Math.round(p) + d)), 1100); };
    addEventListener("keydown", function (ev) {
      var r = box.getBoundingClientRect(); if (r.top > 40 || r.bottom < H - 40 || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      if (ev.key === "ArrowRight" || ev.key === "PageDown") { ev.preventDefault(); if (p < N - .05) step(1); }
      if (ev.key === "ArrowLeft" || ev.key === "PageUp") { ev.preventDefault(); step(-1); }
    });
    dots.innerHTML = caps.map(function (c, i) { return '<button type="button" aria-label="' + (i + 1) + '"><i></i></button>'; }).join("");
    dots.onclick = function (ev) { var b = ev.target.closest("button"); if (b) { stop(); glide($$("button", dots).indexOf(b), 1100); } };
    if (document.documentElement.requestFullscreen) fullB.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); }; else fullB.hidden = true;
    deck.say = function () { label(); if (p >= 0) draw(p, true); }; label(); size(); read();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
    /* Rehberin geri kalanı görünürken açılır */
    if (looker && !calm) $$(".swatches,.widths,.tiles", $("#main")).forEach(function (e) { e.classList.add("rise"); looker.observe(e); });
  }

  /* ---------------- Başlat ---------------- */
  function render() { phCount = 0; root.classList.remove("menu"); document.body.style.overflow = ""; translate(); buildShell(); $$(".orig-logo").forEach(function (e) { e.innerHTML = ORIG; }); light_up(); if (pages[page]) pages[page](); previews(); $$("[data-wide]").forEach(wide); if (deck.say) deck.say(); watchFrames(document); onScroll(); }
  var sh = document.createElement("div"); sh.className = "shutter"; sh.setAttribute("aria-hidden", "true"); sh.innerHTML = "<i></i><i></i><b></b>"; document.body.appendChild(sh);
  store.set("nd-lang", lang);
  render(); startReel(); lamp($(".hero"), $("#reel")); origWall(); if (page === "brand") brand();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { $$("[data-wide]").forEach(function (h) { h.textContent = h.getAttribute("aria-label") || h.textContent; wide(h); }); });
  addEventListener("resize", function () { clearTimeout(wide.t); wide.t = setTimeout(function () { $$("[data-wide]").forEach(function (h) { h.textContent = h.getAttribute("aria-label"); wide(h); }); }, 200); });
  if (location.hash.length > 1 && page !== "work" && page !== "project") { var target = $(location.hash); if (target) setTimeout(function () { target.scrollIntoView({ behavior: "auto" }); }, 0); }
  if (calm) root.classList.remove("closed", "boot");
  else {
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([ready, new Promise(function (r) { setTimeout(r, 1200); })]).then(function () { setTimeout(openShutter, 260); });
  }
})();
