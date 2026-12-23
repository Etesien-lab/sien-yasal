// Adres özetle eşleşirse iç sayfa yüklenir; ayrıntı uygulama deposundaki kararlar belgesinde.
(async function () {
  var surum = document.currentScript.src.split('?')[1] || ''; // yayından sonra tarayıcı eski dosyayı açmasın
  var OZET = 'fa0cef06656d22fabc5340a59294417f3026aca0f0e24871523100664b0dbb6f';
  var ad = location.pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
  if (!/^[a-z0-9]{4}(-[a-z0-9]{4}){3}$/.test(ad) || !window.crypto || !crypto.subtle) return;
  var h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ad));
  var hex = Array.from(new Uint8Array(h), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  if (hex !== OZET) return;
  ['/a/supabase.js', '/a/ic.js'].forEach(function (src) {
    var s = document.createElement('script'); s.src = src + '?' + surum; s.async = false; document.body.appendChild(s);
  });
})();
