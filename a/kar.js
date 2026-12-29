// Ücretsiz kâr hesaplama (kar-hesaplama/). Hesap tarayıcıda yapılır; yazılan rakamlar hiçbir yere gönderilmez.
(function () {
  // "1.250,50", "1250.5" ve "1.250" yazımlarını anlar. Anlaşılmazsa null, boşsa 0.
  function sayi(t) {
    t = t.replace(/[\s₺%]/g, '');
    if (!t) return 0;
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    return /^\d*\.?\d+$|^\d+\.$/.test(t) ? Number(t) : null;
  }
  function hesapla(g) {
    var oran = g.komisyon / 100;
    var sabit = g.maliyet + g.kargo + g.hizmet + g.diger;
    var net = g.fiyat * (1 - oran) - sabit;
    // Fiyat tam liraya yukarı yuvarlanır ki hedefin altında kalmasın (kuruş hatası için küçük pay).
    var fiyatla = function (kar) { return Math.ceil((sabit + kar) / (1 - oran) - 1e-6); };
    return { net: net, kesinti: g.fiyat * oran, ay: net * g.adet, yuzde: net / g.fiyat * 100, basabas: fiyatla(0), hedefe: fiyatla(g.hedef) };
  }
  function para(n) {
    var y = Math.round(n * 100) / 100, tam = y === Math.round(y);
    return (y < 0 ? '−₺' : '₺') + Math.abs(y).toLocaleString('tr-TR', { minimumFractionDigits: tam ? 0 : 2, maximumFractionDigits: 2 });
  }
  var form = document.getElementById('kform'), toplam = document.getElementById('ktop');
  var yazi = function (id, t) { document.getElementById('k-' + id).textContent = t; };
  function yaz() {
    var g = {}, hata = '';
    Array.prototype.forEach.call(form.querySelectorAll('input'), function (i) {
      var n = sayi(i.value), buyuk = i.name === 'komisyon' && n >= 100;
      i.setAttribute('aria-invalid', n === null || buyuk ? 'true' : 'false');
      if (n === null) hata = 'Kırmızı yere yalnızca sayı yaz';
      else if (buyuk) hata = hata || 'Komisyon 100\'den küçük olmalı';
      g[i.name] = n;
    });
    if (!hata && !g.fiyat) hata = 'Satış fiyatını yaz';
    var s = hata ? null : hesapla(g), zarar = !!s && s.net < -0.004;
    toplam.classList.toggle('zarar', zarar);
    yazi('baslik', zarar ? 'Zarar' : 'Cebine kalan');
    yazi('oran', hata || (zarar ? 'vergiden önce' : '%' + s.yuzde.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' · vergiden önce'));
    yazi('net', s ? para(s.net) : '–');
    yazi('kesinti', s ? para(s.kesinti) : '');
    yazi('basabas', s ? para(s.basabas) : '–');
    yazi('hedefe', s ? para(s.hedefe) : '–');
    yazi('ay', s ? para(Math.abs(s.ay)) : '–');
    yazi('aysoz', zarar ? 'zarar edersin' : 'kalır');
  }
  form.addEventListener('input', yaz);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  yaz();
})();
