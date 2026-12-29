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
    var sabit = g.maliyet + g.kargo + g.hizmet + g.paket + g.diger;
    var net = g.fiyat * (1 - oran) - sabit;
    // Fiyat tam liraya yukarı yuvarlanır ki hedefin altında kalmasın (kuruş hatası için küçük pay).
    var fiyatla = function (kar) { return oran < 1 ? Math.ceil((sabit + kar) / (1 - oran) - 1e-6) : null; };
    return { net: net, masraf: g.fiyat * oran + sabit, ay: net * g.adet, yuzde: g.fiyat ? net / g.fiyat * 100 : 0, basabas: fiyatla(0), hedefe: fiyatla(g.hedef) };
  }
  function para(n) {
    var y = Math.round(n * 100) / 100, tam = y === Math.round(y);
    return (y < 0 ? '−₺' : '₺') + Math.abs(y).toLocaleString('tr-TR', { minimumFractionDigits: tam ? 0 : 2, maximumFractionDigits: 2 });
  }
  var form = document.getElementById('kform'), kutu = document.getElementById('ksonuc');
  var el = function (id) { return document.getElementById('k-' + id); };
  // Telefonda alanların üstünde duran küçük sonuç şeridi, büyük kutuyla aynı şeyi gösterir.
  var mini = document.getElementById('kmini');
  function yaz() {
    hesabiYaz();
    mini.firstElementChild.textContent = el('baslik').textContent;
    mini.lastElementChild.textContent = el('net').textContent;
    mini.classList.toggle('zarar', kutu.classList.contains('zarar'));
  }
  function hesabiYaz() {
    var g = {}, hata = false;
    Array.prototype.forEach.call(form.elements, function (i) {
      var n = sayi(i.value), kotu = n === null || (i.name === 'komisyon' && n >= 100);
      i.setAttribute('aria-invalid', kotu ? 'true' : 'false');
      if (kotu) hata = true; else g[i.name] = n;
    });
    var bos = !hata && !g.fiyat;
    if (hata || bos) {
      ['net', 'masraf', 'ay', 'basabas', 'hedefe'].forEach(function (k) { el(k).textContent = '–'; });
      el('baslik').textContent = 'Satış başına kalan';
      el('oran').textContent = '';
      el('uyari').textContent = bos ? 'Satış fiyatını yaz.' : 'Kırmızı çerçeveli kutuya yalnızca sayı yaz. Komisyon 100\'den küçük olmalı.';
      kutu.classList.remove('zarar');
      return;
    }
    var s = hesapla(g), zarar = s.net < -0.004;
    kutu.classList.toggle('zarar', zarar);
    el('baslik').textContent = zarar ? 'Satış başına zarar' : 'Satış başına kalan';
    el('net').textContent = para(s.net);
    el('oran').textContent = zarar ? 'Vergiden önce bile zarardasın' : 'Satış fiyatının %' + s.yuzde.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' kadarı, vergiden önce';
    el('masraf').textContent = para(s.masraf);
    el('ay').textContent = para(s.ay);
    el('basabas').textContent = para(s.basabas);
    el('hedefe').textContent = para(s.hedefe);
    el('uyari').textContent = zarar ? 'Fiyatı en az ' + para(s.basabas) + ' yap ya da masrafı düşür.' : '';
  }
  form.addEventListener('input', yaz);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  yaz();
})();
