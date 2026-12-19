(function () {
  const { langs, sections, practices, calendar } = window.PUJAS;
  const I18N = (window.PUJAS_I18N = window.PUJAS_I18N || {});
  // En las apps de iPhone y Android las imágenes van dentro del paquete (window.PUJAS_IMG).
  const IMG = window.PUJAS_IMG || '../../assets/images/';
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

  // Textos del quiz (content/quiz.json), con el inglés como respaldo.
  const QUIZ = window.PUJAS_QUIZ;
  const qs = (path) => {
    const get = (obj) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
    const v = get(QUIZ.strings[lang]);
    return v == null || v === '' ? get(QUIZ.strings.en) : v;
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
    document.querySelectorAll('[data-q]').forEach((el) => { el.textContent = qs(el.dataset.q); });
    document.querySelectorAll('[data-i]').forEach((el) => { el.textContent = tr(`intro.${el.dataset.i}`); });
    $('q').placeholder = tr('ui.search');
    $('q').setAttribute('aria-label', tr('ui.search'));
    renderIndex();
    if (!quiz.hidden) renderQuiz();
    if (!page.hidden) renderPage(pageDoc);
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
    const doc = PAGES[location.hash];
    if (doc) { close(); closeQuiz(); return openPage(doc); }
    closePage();
    if (location.hash === '#/quiz') { close(); return openQuiz(); }
    closeQuiz();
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
    if (!quiz.hidden) { if (e.key === 'Escape') $('z-close').click(); return; }
    if (!page.hidden) { if (e.key === 'Escape') $('p-close').click(); return; }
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


  // ── Quiz: ¿qué práctica necesito? ───────────────────────
  // Tres preguntas: la necesidad (elige la lista de prácticas), el tono
  // (pacífico o colérico) y para quién es. Cada respuesta suma puntos.
  const quiz = $('quiz');
  const zBody = $('z-body');
  let qState = { step: 0, area: null, tone: null, who: null };
  let quizScroll = 0;

  function purpose(n) {
    const t = I18N[lang] && I18N[lang].practices && I18N[lang].practices[n];
    return ((t && t[0]) || I18N.en.practices[n][0]).replace(/[:：]\s*$/, '.');
  }

  function recommend() {
    const area = QUIZ.areas.find((a) => a.id === qState.area);
    const W = new Set(QUIZ.wrathful), S = new Set(QUIZ.semiWrathful);
    return area.practices.map((n, i) => {
      let s = Math.max(10 - i, 3);
      if (qState.tone === 'wrathful') s += W.has(n) ? 6 : S.has(n) ? 3 : 0;
      if (qState.tone === 'peaceful') s += W.has(n) ? -5 : S.has(n) ? -1 : 2;
      if (qState.who === 'other' && QUIZ.forOther.includes(n)) s += 2;
      if (qState.who === 'place' && QUIZ.forPlace.includes(n)) s += 2.5;
      return { n, s };
    }).sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.n);
  }

  function options(name, list) {
    return `<div class="quiz-options${list.length > 4 ? ' many' : ''}">${list.map(([id, label]) =>
      `<button class="quiz-opt" type="button" data-${name}="${id}">${esc(label)}</button>`).join('')}</div>`;
  }

  function renderQuiz() {
    const st = qState.step;
    $('z-step').textContent = st >= 1 && st <= 3 ? qs('step').replace('{n}', st) : '';
    const backBtn = st >= 1 ? `<button class="link quiz-back" type="button" id="z-back">← ${esc(qs('back'))}</button>` : '';
    let html = '';
    if (st === 0) {
      html = `<p class="eyebrow">Vajrakula</p><h2 id="z-title">${esc(qs('title'))}</h2>
        <div class="rule"></div><p class="quiz-intro">${esc(qs('intro'))}</p>
        <button class="quiz-primary" type="button" id="z-start">${esc(qs('start'))} →</button>
        <p class="quiz-note">${esc(qs('note'))}</p>`;
    } else if (st === 1) {
      html = `<h2 id="z-title">${esc(qs('q1'))}</h2><div class="rule"></div>
        ${options('area', QUIZ.areas.map((a) => [a.id, qs(`a.${a.id}`)]))}${backBtn}`;
    } else if (st === 2) {
      html = `<h2 id="z-title">${esc(qs('q2'))}</h2><div class="rule"></div>
        ${options('tone', ['peaceful', 'wrathful', 'any'].map((k) => [k, qs(`t.${k}`)]))}${backBtn}`;
    } else if (st === 3) {
      html = `<h2 id="z-title">${esc(qs('q3'))}</h2><div class="rule"></div>
        ${options('who', ['self', 'other', 'place'].map((k) => [k, qs(`f.${k}`)]))}${backBtn}`;
    } else {
      const [first, ...rest] = recommend();
      const p = practices.find((x) => x.n === first);
      const gloss = tr(`glosses.${first}`);
      html = `<p class="eyebrow" id="z-title">${esc(qs('result'))} · ${esc(qs(`a.${qState.area}`))}</p>
        <a class="quiz-result" href="#/${first}">
          <img src="${IMG}web/${first}.jpg" alt="${esc(p.name)}">
          <div>
            <p class="folio">Nº ${pad(first)}</p>
            <h2>${esc(p.name)}</h2>
            ${gloss ? `<p class="gloss">${esc(gloss)}</p>` : ''}
            <div class="rule"></div>
            <p>${esc(purpose(first))}</p>
            <span class="quiz-primary">${esc(qs('open'))} →</span>
          </div>
        </a>
        ${rest.length ? `<p class="eyebrow quiz-also">${esc(qs('also'))}</p>
        <div class="grid quiz-alts">${rest.map((n) => {
          const x = practices.find((y) => y.n === n);
          const g = tr(`glosses.${n}`);
          return `<a class="card" href="#/${n}"><div class="img"><img src="${IMG}thumbs/${n}.jpg" alt="${esc(x.name)}" loading="lazy" width="400" height="600"></div>
            <div class="meta"><div class="num">Nº ${pad(n)}</div><h3>${esc(x.name)}</h3>${g ? `<p class="en">${esc(g)}</p>` : ''}</div></a>`;
        }).join('')}</div>` : ''}
        <p class="quiz-note">${esc(qs('note'))}</p>
        <button class="link" type="button" id="z-restart">↺ ${esc(qs('restart'))}</button>`;
    }
    zBody.innerHTML = `<div class="quiz-step">${html}</div>`;
    quiz.scrollTop = 0;
  }

  zBody.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'z-start') qState.step = 1;
    else if (b.id === 'z-back') qState.step -= 1;
    else if (b.id === 'z-restart') qState = { step: 1, area: null, tone: null, who: null };
    else if (b.dataset.area) { qState.area = b.dataset.area; qState.step = 2; }
    else if (b.dataset.tone) { qState.tone = b.dataset.tone; qState.step = 3; }
    else if (b.dataset.who) { qState.who = b.dataset.who; qState.step = 4; }
    else return;
    renderQuiz();
    const first = zBody.querySelector('button, a');
    if (first) first.focus({ preventScroll: true });
  });

  function openQuiz() {
    if (quiz.hidden && reader.hidden) quizScroll = window.scrollY;
    renderQuiz();
    quiz.hidden = false;
    document.body.classList.add('locked');
    document.title = `${qs('title')} · Vajrakula`;
    $('z-close').focus({ preventScroll: true });
  }
  function closeQuiz() {
    if (quiz.hidden) return;
    quiz.hidden = true;
    if (reader.hidden) { document.body.classList.remove('locked'); window.scrollTo(0, quizScroll); }
    document.title = `${tr('ui.title')} ${tr('ui.titleEm')} · Vajrakula`;
  }
  $('z-close').addEventListener('click', () => {
    history.pushState('', '', location.pathname + location.search);
    closeQuiz();
  });


  // ── Páginas: prólogo, prefacio y cómo hacer la puja ─────
  const PAGES = { '#/prologo': 'foreword', '#/prefacio': 'preface', '#/puja': 'puja', '#/calendario': 'calendar' };
  let calMonth = 0;
  const page = $('page');
  let pageDoc = null;
  let pageScroll = 0;

  // Posición de cada ofrenda en el plato (norte arriba), sobre un círculo de radio 118.
  const POS = { c: [0, 0], n: [0, -1], ne: [0.707, -0.707], e: [1, 0], se: [0.707, 0.707],
    s: [0, 1], sw: [-0.707, 0.707], w: [-1, 0], nw: [-0.707, -0.707] };

  function plate() {
    const items = tr('intro.plate');
    const d = tr('intro.ui.dirs');
    const R = 118;
    const spokes = [...Array(8)].map((_, i) => {
      const a = (i * Math.PI) / 4;
      return `<line x1="${(Math.cos(a) * 12).toFixed(1)}" y1="${(Math.sin(a) * 12).toFixed(1)}" x2="${(Math.cos(a) * 44).toFixed(1)}" y2="${(Math.sin(a) * 44).toFixed(1)}"/>`;
    }).join('');
    const marks = items.map((it, i) => {
      if (it.pos === 'c') return '';
      const [x, y] = POS[it.pos].map((v) => v * R);
      return `<g class="pl-item" data-i="${i}" tabindex="0" role="button" aria-label="${esc(it.label)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
        <circle r="27"/><text y="6">${i}</text></g>`;
    }).join('');
    const svg = `<svg class="plate-svg" viewBox="-215 -215 430 430" role="img" aria-labelledby="pl-cap">
      <circle class="pl-rim" r="168"/><circle class="pl-rim inner" r="160"/>
      <g class="pl-item center" data-i="0" tabindex="0" role="button" aria-label="${esc(items[0].label)}">
        <circle class="pl-hub" r="50"/>
        <g class="pl-wheel"><circle r="44"/><circle r="12"/>${spokes}</g>
        <circle class="pl-sindhur" r="7"/>
      </g>
      ${marks}
      <text class="pl-dir" y="-186">${esc(d.n)}</text><text class="pl-dir" y="200">${esc(d.s)}</text>
      <text class="pl-dir east" x="196" y="5">${esc(d.e)}</text><path class="pl-east" d="M178 -16 L190 -28 L202 -16"/><text class="pl-dir" x="-196" y="5">${esc(d.w)}</text>
    </svg>`;
    const legend = items.map((it, i) => `<li data-i="${i}"><span class="pl-num">${i === 0 ? '✦' : i}</span>
      <div><strong>${esc(it.label)}</strong><span>${esc(it.desc)}</span></div></li>`).join('');
    return `<figure class="plate">
      <figcaption id="pl-cap"><span class="eyebrow">${esc(tr('intro.ui.plate'))}</span><span class="pl-hint">${esc(tr('intro.ui.plateHint'))}</span><span class="pl-east-note">${esc(tr('intro.calendar.east'))}</span></figcaption>
      <div class="plate-grid">${svg}<ol class="pl-legend">${legend}</ol></div>
    </figure>`;
  }

  function renderCalendar() {
    const c = tr('intro.calendar');
    const cat = (s) => s.split('/').map((x) => c.cats[x] || x).join(' · ');
    const tabsHtml = calendar.map((_, i) => `<button type="button" class="cal-tab${i === calMonth ? ' on' : ''}" data-m="${i}" aria-pressed="${i === calMonth}">${i + 1}</button>`).join('');
    const rows = calendar[calMonth].map(([day, n, k]) => {
      const p = practices.find((x) => x.n === n);
      return `<li><a href="#/${n}"><span class="cal-day">${day}</span>
        <img src="${IMG}thumbs/${n}.jpg" alt="" loading="lazy" width="400" height="600">
        <span class="cal-name"><strong>${esc(p.name)}</strong><small>Nº ${pad(n)} · ${esc(cat(k))}</small></span></a></li>`;
    }).join('');
    $('p-body').innerHTML = `<header><p class="eyebrow">${esc(c.by)}</p><h2 id="p-title">${esc(c.title)}</h2><div class="rule"></div></header>
      <div class="page-text"><p>${esc(c.intro)}</p></div>
      <div class="cal-months" role="group" aria-label="${esc(c.month)}"><span class="eyebrow">${esc(c.month)}</span>${tabsHtml}</div>
      <ol class="cal-list">${rows}</ol>`;
    document.title = `${c.title} · ${tr('ui.title')} ${tr('ui.titleEm')}`;
  }

  function renderPage(key) {
    pageDoc = key;
    if (key === 'calendar') return renderCalendar();
    const doc = tr(`intro.${key}`);
    const body = doc.blocks.map((b) => {
      const t = esc(b.x || '');
      switch (b.t) {
        case 'h': return `<h3>${t}</h3>`;
        case 'h3': return `<h4>${t}</h4>`;
        case 'verse': return `<p class="verse">${t}</p>`;
        case 'mantra': return `<p class="mantra" lang="sa">${t}</p>`;
        case 'sign': return `<p class="sign">${t}</p>`;
        case 'plate': return plate();
        default: return `<p>${t}</p>`;
      }
    }).join('');
    $('p-body').innerHTML = `<header><p class="eyebrow">${esc(doc.by)}</p><h2 id="p-title">${esc(doc.title)}</h2><div class="rule"></div></header>
      <div class="page-text">${body}</div>`;
    document.title = `${doc.title} · ${tr('ui.title')} ${tr('ui.titleEm')}`;
  }

  function selectPlate(i) {
    page.querySelectorAll('.pl-item, .pl-legend li').forEach((el) => el.classList.toggle('on', el.dataset.i === String(i)));
  }
  page.addEventListener('click', (e) => {
    const m = e.target.closest('.cal-tab');
    if (m) { calMonth = +m.dataset.m; renderCalendar(); page.querySelector(`.cal-tab[data-m="${calMonth}"]`).focus(); return; }
    const el = e.target.closest('.pl-item, .pl-legend li');
    if (el) selectPlate(el.dataset.i);
  });
  page.addEventListener('keydown', (e) => {
    const el = e.target.closest('.pl-item');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectPlate(el.dataset.i); }
  });

  function openPage(key) {
    if (page.hidden && reader.hidden && quiz.hidden) pageScroll = window.scrollY;
    renderPage(key);
    page.hidden = false;
    page.scrollTop = 0;
    document.body.classList.add('locked');
    $('p-close').focus({ preventScroll: true });
  }
  function closePage() {
    if (page.hidden) return;
    page.hidden = true;
    pageDoc = null;
    document.body.classList.remove('locked');
    window.scrollTo(0, pageScroll);
    document.title = `${tr('ui.title')} ${tr('ui.titleEm')} · Vajrakula`;
  }
  $('p-close').addEventListener('click', () => {
    history.pushState('', '', location.pathname + location.search);
    closePage();
  });

  // ── Inicio ──────────────────────────────────────────────
  const select = $('lang');
  select.innerHTML = langs.map((l) => `<option value="${l.code}">${esc(l.label)}</option>`).join('');
  select.addEventListener('change', () => setLang(select.value));
  window.addEventListener('hashchange', route);
  setLang(pickLang()).then(route);

  // Sin conexión (no hace falta dentro de las apps, que ya traen todo).
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
