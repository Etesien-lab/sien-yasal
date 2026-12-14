(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const hdr = $('#hdr');
  const onScroll = () => hdr && hdr.classList.toggle('sc', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Özellikler menüsü
  const dd = $('#dd'), ddb = dd && $('.ddb', dd);
  const setDD = (o) => { if (!dd) return; dd.classList.toggle('open', o); ddb.setAttribute('aria-expanded', o); };
  if (dd) {
    ddb.addEventListener('click', (e) => { e.stopPropagation(); setDD(!dd.classList.contains('open')); });
    const fine = matchMedia('(hover:hover) and (min-width:901px)');
    let t;
    dd.addEventListener('mouseenter', () => { if (fine.matches) { clearTimeout(t); setDD(true); } });
    dd.addEventListener('mouseleave', () => { if (fine.matches) t = setTimeout(() => setDD(false), 160); });
    document.addEventListener('click', (e) => { if (!dd.contains(e.target)) setDD(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setDD(false); ddb.focus(); } });
  }

  // Telefon menüsü
  const bg = $('#burger');
  if (bg) bg.addEventListener('click', () => {
    const o = !document.body.classList.contains('mob-open');
    document.body.classList.toggle('mob-open', o);
    bg.setAttribute('aria-expanded', o);
    bg.setAttribute('aria-label', o ? 'Menüyü kapat' : 'Menüyü aç');
  });
  document.querySelectorAll('.nav a, .hact a').forEach((a) => a.addEventListener('click', () => document.body.classList.remove('mob-open')));

  // Görünürken belirme
  const rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach((el) => io.observe(el));
  } else rv.forEach((el) => el.classList.add('in'));

  // Girişteki bildirimler
  const ts = document.querySelectorAll('#toasts .tst');
  if (ts.length) {
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (still) ts.forEach((t, i) => i < 3 && t.classList.add('on'));
    else {
      let i = 0;
      const step = () => {
        if (i < ts.length) { ts[i].classList.add('on'); i++; setTimeout(step, 1400); }
        else setTimeout(() => { ts.forEach((t) => t.classList.remove('on')); i = 0; setTimeout(step, 900); }, 4200);
      };
      setTimeout(step, 700);
    }
  }

  // Bize yaz
  document.querySelectorAll('[data-mail]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    location.href = 'mailto:' + ['ylmazbozkir', 'gmail.com'].join('@') + '?subject=' + encodeURIComponent('Sien hakkında');
  }));
})();
