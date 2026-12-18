(function () {
  const { sections, practices } = window.PUJAS;
  const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
  const IMG = '../../assets/images/';
  const pad = (n) => String(n).padStart(3, '0');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Ignora diacríticos al buscar: "tara" encuentra "Tārā".
  const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const sectionTitle = (s) => s.title.replace(/^[IVX]+\.\s*/, '');
  const tabTitle = (s) => sectionTitle(s).replace(/^The /, '');

  // ── Índice ──────────────────────────────────────────────
  const main = document.getElementById('index');
  const tabs = document.getElementById('tabs');

  sections.forEach((s, i) => {
    const items = practices.filter((p) => p.section === s.id);
    const range = s.from === s.to ? `${s.from}` : `${s.from}–${s.to}`;
    tabs.insertAdjacentHTML('beforeend',
      `<li><a href="#s-${s.id}" data-sec="${s.id}">${ROMAN[i]} · ${esc(tabTitle(s))}<span>${range}</span></a></li>`);
    main.insertAdjacentHTML('beforeend', `
      <section class="section" id="s-${s.id}">
        <header class="section-head">
          <span class="roman">${ROMAN[i]}</span>
          <h2>${esc(sectionTitle(s))}</h2>
          <p>${esc(s.intro || '')}</p>
        </header>
        <div class="grid">
          ${items.map((p) => `
            <a class="card" href="#/${p.n}" data-n="${p.n}" data-q="${esc(fold(`${p.n} ${p.name} ${p.english || ''}`))}">
              <div class="img"><img src="${IMG}thumbs/${p.n}.jpg" alt="${esc(p.name)}" loading="lazy" width="400" height="600"></div>
              <div class="meta">
                <div class="num">Nº ${pad(p.n)}</div>
                <h3>${esc(p.name)}</h3>
                ${p.english ? `<p class="en">${esc(p.english)}</p>` : ''}
              </div>
            </a>`).join('')}
        </div>
      </section>`);
  });

  // Sección activa en la barra al hacer scroll
  const tabLinks = [...tabs.querySelectorAll('a')];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      tabLinks.forEach((a) => a.classList.toggle('active', a.dataset.sec === e.target.id.slice(2)));
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  document.querySelectorAll('.section').forEach((s) => spy.observe(s));

  // ── Búsqueda ────────────────────────────────────────────
  const q = document.getElementById('q');
  const empty = document.getElementById('empty');
  q.addEventListener('input', () => {
    const term = fold(q.value.trim());
    const isNum = /^\d+$/.test(term);
    let shown = 0;
    document.querySelectorAll('.section').forEach((sec) => {
      let n = 0;
      sec.querySelectorAll('.card').forEach((c) => {
        const ok = !term || (isNum ? c.dataset.n === String(+term) : c.dataset.q.includes(term));
        c.hidden = !ok; if (ok) n++;
      });
      sec.hidden = n === 0; shown += n;
    });
    empty.hidden = shown > 0;
  });
  q.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const first = document.querySelector('.card:not([hidden])');
    if (first) location.hash = first.getAttribute('href');
  });

  // ── Lector de una práctica ──────────────────────────────
  const reader = document.getElementById('reader');
  const $ = (id) => document.getElementById(id);
  let current = null;
  let lastScroll = 0;

  function open(n) {
    const p = practices.find((x) => x.n === n);
    if (!p) return close();
    if (reader.hidden) lastScroll = window.scrollY;
    current = n;
    const si = sections.findIndex((s) => s.id === p.section);
    $('r-section').textContent = `${ROMAN[si]} · ${sectionTitle(sections[si])}`;
    $('r-folio').textContent = `Nº ${pad(p.n)} / 108`;
    $('r-name').textContent = p.name;
    $('r-gloss').textContent = p.english || '';
    $('r-gloss').hidden = !p.english;
    $('r-img').src = `${IMG}web/${p.n}.jpg`;
    $('r-img').alt = p.name;
    $('r-blocks').innerHTML = p.text.map((b) =>
      b.type === 'verse' ? `<p class="verse">${esc(b.text)}</p>`
        : b.type === 'mantra' ? `<p class="mantra">${esc(b.text)}</p>`
          : `<p>${esc(b.text)}</p>`).join('');
    $('r-prev').disabled = n === 1;
    $('r-next').disabled = n === 108;
    document.title = `${p.name} · The 108 Practices of Oddiyana`;
    reader.hidden = false;
    reader.scrollTop = 0;
    document.body.classList.add('locked');
    $('r-close').focus({ preventScroll: true });
  }

  function close() {
    if (reader.hidden) return;
    reader.hidden = true;
    document.body.classList.remove('locked');
    document.title = 'The 108 Practices of Oddiyana · Vajrakula';
    const card = document.querySelector(`.card[data-n="${current}"]`);
    window.scrollTo(0, lastScroll);
    if (card) card.focus({ preventScroll: true });
    current = null;
  }

  function route() {
    const m = location.hash.match(/^#\/(\d{1,3})$/);
    if (m) open(+m[1]); else close();
  }
  window.addEventListener('hashchange', route);
  route();

  $('r-close').addEventListener('click', () => history.pushState('', '', location.pathname + location.search) || close());
  $('r-prev').addEventListener('click', () => { location.hash = `#/${current - 1}`; });
  $('r-next').addEventListener('click', () => { location.hash = `#/${current + 1}`; });
  document.addEventListener('keydown', (e) => {
    if (reader.hidden) {
      if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
      return;
    }
    if (e.key === 'Escape') $('r-close').click();
    if (e.key === 'ArrowLeft' && current > 1) location.hash = `#/${current - 1}`;
    if (e.key === 'ArrowRight' && current < 108) location.hash = `#/${current + 1}`;
  });
})();
