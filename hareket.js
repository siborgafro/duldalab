/* Kaydırmaya bağlı hareketler. "Hareketi azalt" açıksa ya da bu dosya yüklenmezse sayfa durağan hâliyle tam görünür. */
(() => {
  /* iOS Safari :active stilini ancak bir touchstart dinleyicisi varken uygular */
  addEventListener('touchstart', () => {}, { passive: true });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const kok = document.documentElement;
  kok.classList.add('hareketli');

  const sec = s => document.querySelector(s);
  const hepsi = s => [...document.querySelectorAll(s)];
  const ara = v => Math.min(1, Math.max(0, v));
  const yumusak = v => v * v * (3 - 2 * v);
  const cik = v => 1 - (1 - v) ** 3;
  const genis = matchMedia('(min-width: 901px) and (min-height: 680px)');
  const UST = 65;

  /* Yazılar ekrana girince sırayla belirir */
  const gelenler = hepsi('.metelik .yazi > *, .bas-satir p, .is, .siteler .not, .yaz, .anlam p, .biz > *, .metelik-ek h3, .metelik-ek dl > div');
  const goz = new IntersectionObserver(l => l.forEach(g => {
    if (g.isIntersecting) { g.target.classList.add('geldi'); goz.unobserve(g.target); }
  }), { threshold: 0 });
  gelenler.forEach(e => {
    e.style.setProperty('--sira', Math.min(5, [...e.parentNode.children].indexOf(e)));
    e.classList.add('gel');
    goz.observe(e);
  });

  /* Logo çizimi: görünür olunca bir kez */
  const anlam = sec('.anlam');
  new IntersectionObserver((l, g) => l.forEach(x => {
    if (x.isIntersecting) { anlam.classList.add('ciz'); g.disconnect(); }
  }), { threshold: 0 }).observe(sec('.anlam svg'));

  const dizi = hepsi('.dizi a');
  const metelik = sec('.metelik'), figur = sec('.metelik figure'), cerceve = sec('.cerceve'), ekran = sec('.cerceve img');
  const maddeler = hepsi('.metelik li');

  /* Yakınlaşma durakları: [kaydırma payı, büyütme, odak x, odak y] */
  const DURAK = [
    [0, 1, .5, .5], [.08, 1, .5, .5],
    [.2, 2.2, .435, .53], [.34, 2.2, .435, .53],
    [.45, 2.5, .436, .28], [.58, 2.5, .436, .28],
    [.69, 2.15, .795, .66], [.83, 2.15, .795, .66],
    [.95, 1, .5, .5], [1, 1, .5, .5]
  ];
  const durum = p => {
    let i = 1;
    while (i < DURAK.length - 1 && p > DURAK[i][0]) i++;
    const a = DURAK[i - 1], b = DURAK[i], t = yumusak(ara((p - a[0]) / (b[0] - a[0])));
    return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t);
  };

  let vh, yer = new Map();
  const ust = e => { let t = 0; while (e) { t += e.offsetTop; e = e.offsetParent; } return t; };
  const olc = () => {
    vh = innerHeight;
    for (const e of [metelik, figur]) yer.set(e, [ust(e), e.offsetHeight]);
    baslat();
  };
  /* Öğenin üstü ekranın altından girdikten sonra, "yol" kadar kaydırınca 1 olur */
  const giris = (y, e, yol, pay = 0) => ara((y + vh - yer.get(e)[0] - pay) / yol);

  function ciz(y) {
    const p0 = ara(y / (vh * .7)), kay = genis.matches ? 56 : 28;
    dizi.forEach((a, i) => { a.style.translate = `0 ${(i % 2 ? -1 : 1) * p0 * kay}px`; });

    if (genis.matches) {
      const [t, h] = yer.get(metelik), e = cik(giris(y, metelik, vh * .95)), p = ara((y + UST - t) / (h - vh + UST));
      figur.style.transform = `perspective(1400px) rotateX(${(1 - e) * 38}deg) scale(${.8 + .2 * e})`;
      const [s, x, o] = durum(p), sin = v => Math.min(0, Math.max(1 - s, v));
      ekran.style.transform = `translate(${sin(.5 - s * x) * 100}%, ${sin(.5 - s * o) * 100}%) scale(${s})`;
      const adim = p < .12 || p > .9 ? -1 : p < .39 ? 0 : p < .63 ? 1 : 2;
      metelik.classList.toggle('adimli', adim >= 0);
      maddeler.forEach((m, i) => m.classList.toggle('acik', i === adim));
    } else {
      const e = cik(giris(y, figur, vh * .7));
      figur.style.transform = `perspective(1200px) rotateX(${(1 - e) * 30}deg) scale(${.84 + .16 * e})`;
      ekran.style.transform = '';
      metelik.classList.remove('adimli');
    }

  }

  /* Tekerlek adımlarını yumuşatır; hareket bitince döngü durur */
  let simdi = scrollY, once = 0, calisiyor = false;
  function kare(z) {
    const dt = Math.min(50, z - once || 16); once = z;
    simdi += (scrollY - simdi) * (1 - Math.exp(-dt / 85));
    const bitti = Math.abs(scrollY - simdi) < .4;
    if (bitti) simdi = scrollY;
    ciz(simdi);
    if (bitti) calisiyor = false; else requestAnimationFrame(kare);
  }
  function baslat() { if (!calisiyor) { calisiyor = true; once = 0; requestAnimationFrame(kare); } }

  addEventListener('scroll', baslat, { passive: true });
  addEventListener('resize', olc);
  new ResizeObserver(olc).observe(document.body);
  olc();

  /* Kartlar gelirken yer değiştirdiği için hedefi durağan yerinden hesaplar */
  hepsi('.dizi a').forEach(a => a.addEventListener('click', o => {
    const h = sec(a.getAttribute('href'));
    if (!h.matches('.is') || o.ctrlKey || o.metaKey || o.shiftKey) return;
    o.preventDefault();
    scrollTo({ top: ust(h) - UST - 20 });
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }));
})();
