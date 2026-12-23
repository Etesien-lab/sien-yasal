// Ziyaret sayacı: yalnızca hangi sayfa, nereden gelindi, telefon mu. Çerez yok, tarayıcıya kayıt yok, IP ya da kimlik gönderilmez.
// Giriş yapmış kişiler (Sien'i zaten kullananlar), botlar ve sayfa yenilemeleri sayılmaz.
(function () {
  if (location.hostname !== 'sieno.com.tr' || navigator.webdriver || /bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(navigator.userAgent)) return;
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav && nav.type !== 'navigate') return;
  try { if (Object.keys(localStorage).some(function (k) { return /^sb-[a-z0-9]+-auth-token$/.test(k); })) return; } catch (e) { /* depolama kapalı */ }
  var from = '';
  try { from = new URL(document.referrer).hostname; } catch (e) { /* doğrudan gelmiş */ }
  var source = from === location.hostname ? '' : (new URLSearchParams(location.search).get('utm_source') || from || 'dogrudan').slice(0, 60);
  fetch('https://wcaacqodhsfquhnuhcri.supabase.co/rest/v1/rpc/site_hit', {
    method: 'POST', keepalive: true,
    headers: { apikey: 'sb_publishable_81piX4cJAU9vbNQrsbDdQw_PU5TF683', 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_page: location.pathname, p_source: source, p_mobile: matchMedia('(pointer: coarse)').matches })
  }).catch(function () { /* sayılamadıysa ziyaretçiyi etkilemesin */ });
})();
