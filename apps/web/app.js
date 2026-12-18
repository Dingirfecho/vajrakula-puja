(function () {
  const { langs, sections, practices } = window.PUJAS;
  const I18N = (window.PUJAS_I18N = window.PUJAS_I18N || {});
  const IMG = '../../assets/images/';
  const CODES = langs.map((l) => l.code);
  // Letras extra para alfabetos que las tipografías del Design System no cubren.
  const EXTRA_FONTS = {
    el: 'Noto+Serif:ital,wght@0,300;0,400;1,300;1,400',
    hi: 'Noto+Serif+Devanagari:wght@300;400;500',
    zh: 'Noto+Serif+SC:wght@300;400;500',
  };

  const pad = (n) => String(n).padStart(3, '0');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Ignora diacríticos al buscar: "tara" encuentra "Tārā".
  const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const $ = (id) => document.getElementById(id);

  let lang = 'en';
  let current = null;
  let lastScroll = 0;

  // Texto en el idioma actual, con el inglés como respaldo.
  const tr = (path) => {
    const get = (obj) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
    const v = get(I18N[lang]);
    return v == null || v === '' ? get(I18N.en) : v;
  };

  // ── Carga de idiomas ────────────────────────────────────
  function loadScript(code) {
    return new Promise((ok, fail) => {
      if (I18N[code]) return ok();
      const s = document.createElement('script');
      s.src = `data/${code}.js`;
      s.onload = ok; s.onerror = fail;
      document.head.appendChild(s);
    });
  }
  function loadFont(code) {
    if (!EXTRA_FONTS[code] || document.getElementById(`font-${code}`)) return;
    const l = document.createElement('link');
    l.id = `font-${code}`; l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${EXTRA_FONTS[code]}&display=swap`;
    document.head.appendChild(l);
  }
  function pickLang() {
    const fromUrl = new URLSearchParams(location.search).get('lang');
    const saved = (() => { try { return localStorage.getItem('pujas-lang'); } catch (e) { return null; } })();
    const browser = (navigator.languages || [navigator.language]).map((l) => l.slice(0, 2));
    return [fromUrl, saved, ...browser].find((c) => CODES.includes(c)) || 'en';
  }
  async function setLang(code) {
    await loadScript('en');
    await loadScript(code).catch(() => { code = 'en'; });
    lang = code;
    try { localStorage.setItem('pujas-lang', code); } catch (e) { /* modo privado */ }
    loadFont(code);
    document.documentElement.lang = code;
    $('lang').value = code;
    document.querySelectorAll('[data-ui]').forEach((el) => { el.textContent = tr(`ui.${el.dataset.ui}`); });
    $('q').placeholder = tr('ui.search');
    $('q').setAttribute('aria-label', tr('ui.search'));
    renderIndex();
    if (current) renderReader(current);
    else document.title = `${tr('ui.title')} ${tr('ui.titleEm')} · Vajrakula`;
  }

  // ── Índice ──────────────────────────────────────────────
  const main = $('index');
  const tabs = $('tabs');
  let spy;

  function renderIndex() {
    tabs.innerHTML = ''; main.innerHTML = '';
    sections.forEach((s) => {
      const items = practices.filter((p) => p.section === s.id);
      const range = s.from === s.to ? `${s.from}` : `${s.from}–${s.to}`;
      tabs.insertAdjacentHTML('beforeend',
        `<li><a href="#s-${s.id}" data-sec="${s.id}">${s.roman} · ${esc(s.title.replace(/^The /, ''))}<span>${range}</span></a></li>`);
      main.insertAdjacentHTML('beforeend', `
        <section class="section" id="s-${s.id}">
          <header class="section-head">
            <span class="roman">${s.roman}</span>
            <h2>${esc(s.title)}</h2>
            <p>${esc(tr(`sections.${s.id}`) || '')}</p>
          </header>
          <div class="grid">
            ${items.map((p) => {
              const gloss = tr(`glosses.${p.n}`);
              const enGloss = I18N.en.glosses[p.n] || '';
              return `
              <a class="card" href="#/${p.n}" data-n="${p.n}" data-q="${esc(fold(`${p.n} ${p.name} ${gloss || ''} ${enGloss}`))}">
                <div class="img"><img src="${IMG}thumbs/${p.n}.jpg" alt="${esc(p.name)}" loading="lazy" width="400" height="600"></div>
                <div class="meta">
                  <div class="num">Nº ${pad(p.n)}</div>
                  <h3>${esc(p.name)}</h3>
                  ${gloss ? `<p class="en">${esc(gloss)}</p>` : ''}
                </div>
              </a>`;
            }).join('')}
          </div>
        </section>`);
    });

    const tabLinks = [...tabs.querySelectorAll('a')];
    if (spy) spy.disconnect();
    spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        tabLinks.forEach((a) => {
          const on = a.dataset.sec === e.target.id.slice(2);
          a.classList.toggle('active', on);
          // En celulares la barra se desliza para mostrar la sección activa.
          if (on) tabs.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
        });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.section').forEach((s) => spy.observe(s));
    filter();
  }

  // ── Búsqueda ────────────────────────────────────────────
  const q = $('q');
  function filter() {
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
    $('empty').hidden = shown > 0;
  }
  q.addEventListener('input', filter);
  q.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const first = document.querySelector('.card:not([hidden])');
    if (first) { q.blur(); location.hash = first.getAttribute('href'); }
  });

  // ── Lector de una práctica ──────────────────────────────
  const reader = $('reader');

  function blockText(p, b) {
    if (b.type === 'mantra') return b.text;
    if (b.common) {
      // Algunos idiomas escriben el nombre de la oración de bendición en su alfabeto.
      const names = (I18N[lang] && I18N[lang].names) || {};
      return tr(`common.${b.common}`).replace('{name}', names[p.n] || b.name || '');
    }
    const t = I18N[lang] && I18N[lang].practices && I18N[lang].practices[p.n];
    return (t && t[b.key]) || I18N.en.practices[p.n][b.key];
  }

  function renderReader(n) {
    const p = practices.find((x) => x.n === n);
    const s = sections.find((x) => x.id === p.section);
    $('r-section').textContent = `${s.roman} · ${s.title}`;
    $('r-folio').textContent = `Nº ${pad(p.n)} / 108`;
    $('r-name').textContent = p.name;
    const gloss = tr(`glosses.${p.n}`);
    $('r-gloss').textContent = gloss || '';
    $('r-gloss').hidden = !gloss;
    $('r-img').src = `${IMG}web/${p.n}.jpg`;
    $('r-img').alt = p.name;
    $('r-blocks').innerHTML = p.blocks.map((b) => {
      const t = esc(blockText(p, b));
      if (b.type === 'verse') return `<p class="verse">${t}</p>`;
      if (b.type === 'mantra') return `<p class="mantra" lang="sa">${t}</p>`;
      return `<p>${t}</p>`;
    }).join('');
    $('r-prev').disabled = n === 1;
    $('r-next').disabled = n === 108;
    document.title = `${p.name} · ${tr('ui.title')} ${tr('ui.titleEm')}`;
  }

  function open(n) {
    if (!practices.some((x) => x.n === n)) return close();
    if (reader.hidden) lastScroll = window.scrollY;
    current = n;
    renderReader(n);
    reader.hidden = false;
    reader.scrollTop = 0;
    document.body.classList.add('locked');
    $('r-close').focus({ preventScroll: true });
  }

  function close() {
    if (reader.hidden) return;
    reader.hidden = true;
    document.body.classList.remove('locked');
    document.title = `${tr('ui.title')} ${tr('ui.titleEm')} · Vajrakula`;
    const card = document.querySelector(`.card[data-n="${current}"]`);
    window.scrollTo(0, lastScroll);
    if (card) card.focus({ preventScroll: true });
    current = null;
  }

  function route() {
    const m = location.hash.match(/^#\/(\d{1,3})$/);
    if (m) open(+m[1]); else close();
  }
  const go = (n) => { if (n >= 1 && n <= 108) location.replace(`#/${n}`); };

  $('r-close').addEventListener('click', () => {
    history.pushState('', '', location.pathname + location.search);
    close();
  });
  $('r-prev').addEventListener('click', () => go(current - 1));
  $('r-next').addEventListener('click', () => go(current + 1));
  document.addEventListener('keydown', (e) => {
    if (reader.hidden) {
      if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
      return;
    }
    if (e.key === 'Escape') $('r-close').click();
    if (e.key === 'ArrowLeft') go(current - 1);
    if (e.key === 'ArrowRight') go(current + 1);
  });

  // Deslizar con el dedo para pasar de práctica.
  let touch = null;
  reader.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    touch = { x: t.clientX, y: t.clientY, time: Date.now() };
  }, { passive: true });
  reader.addEventListener('touchend', (e) => {
    if (!touch) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.x, dy = t.clientY - touch.y;
    if (Date.now() - touch.time < 600 && Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) {
      go(dx < 0 ? current + 1 : current - 1);
    }
    touch = null;
  }, { passive: true });

  // ── Inicio ──────────────────────────────────────────────
  const select = $('lang');
  select.innerHTML = langs.map((l) => `<option value="${l.code}">${esc(l.label)}</option>`).join('');
  select.addEventListener('change', () => setLang(select.value));
  window.addEventListener('hashchange', route);
  setLang(pickLang()).then(route);
})();
