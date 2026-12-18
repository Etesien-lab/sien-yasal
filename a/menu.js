{
  const hdr = document.getElementById('hdr');
  const burger = document.getElementById('burger');
  const dd = document.getElementById('dd');
  const ddb = dd && dd.querySelector('.ddb');
  const setMenu = (open) => {
    hdr.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
  };
  const setDd = (open) => { dd.classList.toggle('open', open); ddb.setAttribute('aria-expanded', String(open)); };
  burger.addEventListener('click', () => setMenu(!hdr.classList.contains('open')));
  ddb.addEventListener('click', (e) => { e.stopPropagation(); setDd(!dd.classList.contains('open')); });
  document.getElementById('nav').addEventListener('click', (e) => { if (e.target.closest('a')) { setMenu(false); setDd(false); } });
  document.addEventListener('click', (e) => { if (!dd.contains(e.target)) setDd(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setMenu(false); setDd(false); } });
  matchMedia('(min-width: 981px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });
  // Üst menü şeffaf başlar; sayfa kayınca beyaz zemin alır (yazılar içeriğe karışmasın)
  const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}
