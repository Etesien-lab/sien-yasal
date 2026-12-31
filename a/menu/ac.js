/* Müşterinin QR'dan ya da linkten açtığı sayfa: sieno.com.tr/m/?link */
(function () {
  const { ciz, oku, depo, cagir, RENK } = window.SienMenu, $ = (s) => document.querySelector(s), kok = $('#menu'), bildir = $('#bildir');
  // Instagram ve WhatsApp linkin sonuna "&fbclid=…" ekler, bazı uygulamalar "?link=" yapar.
  const link = location.search.slice(1).split('&')[0].split('=')[0].toLowerCase();

  function soyle(yazi, dugme) {
    kok.className = 'mbos'; kok.innerHTML = '<h1></h1>'; kok.firstChild.textContent = yazi; document.title = yazi;
    kok.append(dugme);
  }
  const yap = () => { const a = document.createElement('a'); a.href = '../qr-menu/'; a.textContent = 'Kendi menünü yap, ücretsiz'; return a; };

  async function ac() {
    kok.className = 'mbek'; kok.textContent = 'Menü geliyor';
    let y; try { y = link ? await cagir('menu_get', { p_link: link }) : null; } catch {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Tekrar dene'; b.onclick = ac; soyle('Menü açılmadı', b); return;
    }
    if (!y) { soyle('Böyle bir menü yok', yap()); return; }
    const m = y.menu && oku(y.menu); if (!m) { soyle('Bu menü şu an kapalı', yap()); return; }
    depo(y.klasor); document.title = m.ad;
    const { z, y: yazi } = RENK[m.renk]; document.body.style.background = z; document.body.style.color = yazi; $('meta[name=theme-color]').content = z;
    ciz(kok, m); kok.classList.add('giris'); $('#q-bildir').hidden = false;
    // Kaç kez açıldığı sayılır, kimin açtığı bilinmez. Yenileme, bot ve Sien'e girmiş olan sayılmaz.
    let sahibi = false; try { sahibi = Object.keys(localStorage).some((k) => /^sb-[a-z0-9]+-auth-token$/.test(k)); } catch { /* depolama kapalı */ }
    if (!sahibi && !navigator.webdriver && performance.getEntriesByType('navigation')[0]?.type === 'navigate') cagir('menu_hit', { p_link: link }, { keepalive: true }).catch(() => { /* sayılamadıysa müşteriyi etkilemez */ });
  }

  $('#q-bildir').onclick = () => bildir.showModal();
  bildir.addEventListener('click', async (o) => {
    if (o.target === bildir) { bildir.close(); return; }
    const n = o.target.dataset.neden; if (!n) return;
    for (const b of bildir.querySelectorAll('button')) b.disabled = true;
    let tamam = true; try { await cagir('menu_report', { p_link: link, p_reason: n }); } catch { tamam = false; }
    for (const b of bildir.querySelectorAll('button')) b.disabled = false;
    $('#b-son').textContent = tamam ? 'Teşekkürler, bakacağız.' : 'Gönderilemedi, tekrar dene.'; $('#b-son').hidden = false; $('#b-nedenler').hidden = tamam;
  });
  ac();
})();
