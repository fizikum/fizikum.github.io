/* ============================================================
   ОГЭ Физика — приложение: роутер, страницы, тренажёры
   ============================================================ */
(function () {
  'use strict';

  const main = $('#main');
  const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ================= Шапка ================= */
  let headerBound = false;
  function bindHeader() {
    if (headerBound) return;
    headerBound = true;
    $('#burger').addEventListener('click', () => {
      const nav = $('#nav'), b = $('#burger');
      const open = nav.classList.toggle('is-open');
      b.setAttribute('aria-expanded', open);
    });
    $('#accountBtn').addEventListener('click', () => navigate('#/account'));
    document.addEventListener('click', e => {
      const g = e.target.closest('[data-go]');
      if (g) navigate(g.getAttribute('data-go'));
    });
  }
  function renderAccountBtn() {
    const u = Auth.user();
    $('#accountBtn').innerHTML = u ? '👤 ' + esc(u.name) : 'Личный кабинет';
  }

  /* ================= Роутер ================= */
  function parseHash() {
    const h = (location.hash || '#/').replace(/^#/, '');
    const [path, qs] = h.split('?');
    return { path: path || '/', params: new URLSearchParams(qs || '') };
  }
  function navigate(hash) { location.hash = hash; }

  function render() {
    const { path, params } = parseHash();
    closeModal();
    $('#nav').classList.remove('is-open');
    $('#burger').setAttribute('aria-expanded', 'false');
    $$('.nav__link').forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + path));
    renderAccountBtn();

    if (path === '/' || path === '') pageHome();
    else if (path === '/theory') pageTheory();
    else if (path === '/formulas') pageFormulas();
    else if (path === '/practice') pagePractice(params);
    else if (path === '/tests') pageTests();
    else if (path.indexOf('/tests/') === 0) pageTestRun(path.split('/')[2]);
    else if (path === '/tasks') pageTasks();
    else if (path === '/account') pageAccount();
    else pageHome();
    window.scrollTo({ top: 0 });
  }

  /* ================= ГЛАВНАЯ ================= */
  function pageHome() {
    const formulas = CARDS.filter(c => c.type === 'formula');
    const defs = CARDS.filter(c => c.type === 'def');
    main.innerHTML = `
    <section class="hero">
      <span class="sketch sketch--1">E = mc²</span>
      <span class="sketch sketch--2">v = s / t</span>
      <span class="sketch sketch--3">F = ma</span>
      <span class="sketch sketch--4">p = m / V</span>
      <span class="sketch sketch--5">Q = cmΔt</span>
      <span class="sketch sketch--6">I = U / R</span>
      <div class="container hero__grid">
        <div class="hero__art">
          <img class="hero__bear" src="assets/bear.png" alt="Милый медвежонок в академической шапочке с учебником физики" onerror="this.outerHTML=bearSVG()">
          <div class="float-badge float-badge--1">⚛️ E = mc²</div>
          <div class="float-badge float-badge--2"> ОГЭ на 5!</div>
          <div class="float-badge float-badge--3">📐 v = s/t</div>
        </div>
        <div>
          <h1 class="hero__title">Подготовка к <span class="mark">ОГЭ по физике</span></h1>
          <p class="hero__sub">Учи. Решай. Сдавай на отлично!</p>
          <div class="hero__cta">
            <button class="btn btn--yellow btn--big" data-go="#/practice">Начать подготовку</button>
            <button class="btn btn--ghost btn--big" data-go="#/formulas">Смотреть формулы</button>
          </div>
          <div class="hero__stats">
            <div class="hero__stat"><b>${formulas.length}</b><span>${plural(formulas.length, ['формула', 'формулы', 'формул'])} в базе</span></div>
            <div class="hero__stat"><b>${defs.length}</b><span>${plural(defs.length, ['определение', 'определения', 'определений'])}</span></div>
            <div class="hero__stat"><b>${TESTS.length}</b><span>${plural(TESTS.length, ['тест', 'теста', 'тестов'])} ОГЭ</span></div>
          </div>
        </div>
      </div>
      <div class="hero__wave"><svg viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 46 C 240 84 480 6 720 34 C 960 62 1200 14 1440 44 L1440 70 L0 70 Z" fill="#E9F4FD"/></svg></div>
    </section>

    <section class="container cols">
      <div class="card fade-up">
        <div class="col-head"><h2 class="sec"><span class="sec__icon">📐</span>Основные формулы</h2><a class="link-more" href="#/formulas">Все →</a></div>
        <div id="homeFormulas"></div>
      </div>
      <div class="card fade-up">
        <div class="col-head"><h2 class="sec"><span class="sec__icon">📚</span>Темы ОГЭ</h2><a class="link-more" href="#/theory">Теория →</a></div>
        <div id="homeTopics"></div>
      </div>
      <div class="card fade-up">
        <div class="col-head"><h2 class="sec"><span class="sec__icon">✏️</span>Пример задания</h2><a class="link-more" href="#/tests">Тесты →</a></div>
        <div id="homeExample"></div>
      </div>
    </section>

    <section class="container">
      <h2 class="sec" style="justify-content:center;margin-bottom:22px"><span class="sec__icon">🐻</span>Как заниматься на платформе</h2>
      <div class="steps">
        <div class="card step"><div class="step__num">1</div><h3>Учи карточки</h3><p>Переворачивай карточки: с одной стороны величина, с другой — формула или определение.</p></div>
        <div class="card step"><div class="step__num">2</div><h3>Тренируйся и пиши</h3><p>Режим «Пиши» проверяет, помнишь ли ты формулу наизусть, а «Блиц» — быстрый тест.</p></div>
        <div class="card step"><div class="step__num">3</div><h3>Сдавай на отлично</h3><p>Проходи тесты в формате ОГЭ и следи за прогрессом в личном кабинете.</p></div>
      </div>
      <div class="cta">
        <div>
          <h2>Готов начать прямо сейчас?</h2>
          <p>Прогресс сохраняется в этом браузере — зарегистрируйся, чтобы не потерять выученное.</p>
        </div>
        <div class="cta__emoji">🚀</div>
        <button class="btn btn--blue btn--big" data-go="#/practice">Начать подготовку</button>
      </div>
    </section>`;

    // Колонка 1: мини-карточки формул
    $('#homeFormulas').innerHTML = ['f_newton2', 'f_speed', 'f_ohm', 'f_heat', 'f_kin'].map(id => {
      const c = CARDS.find(x => x.id === id);
      return `<button class="fmini" data-go="#/practice?card=${c.id}&mode=cards">
        <div class="fmini__f">${esc(c.formula)}</div>
        <div class="fmini__n">${esc(c.name)} · ${GRADES[c.grade]}</div>
      </button>`;
    }).join('');

    // Колонка 2: темы
    $('#homeTopics').innerHTML = TOPICS.map(t => {
      const n = CARDS.filter(c => c.topic === t.id).length;
      return `<button class="topic-row" data-go="#/practice?topic=${t.id}">
        <span class="topic-row__ic" style="background:${t.color}">${t.icon}</span>
        <span><span class="topic-row__t">${esc(t.name)}</span><br><span class="topic-row__c">${n} ${plural(n, ['карточка', 'карточки', 'карточек'])}</span></span>
        <span class="topic-row__ar">›</span>
      </button>`;
    }).join('');

    // Колонка 3: пример задания
    renderExample($('#homeExample'));
  }

  function renderExample(box) {
    const q = pick(EXAMPLE_POOL);
    box.innerHTML = `
      <span class="tag tag--topic">${esc(q.from)}</span>
      <p class="example-q">${esc(q.q)}</p>
      <div class="opts">${q.o.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt__mark">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div>
      <div class="fb-slot"></div>
      <div style="margin-top:14px"><button class="btn btn--ghost btn--sm" id="exNext">🎲 Другой пример</button></div>`;
    const opts = $$('.opt', box);
    opts.forEach(btn => btn.addEventListener('click', () => {
      const i = +btn.dataset.i;
      const ok = i === q.a;
      opts.forEach(b => { b.disabled = true; if (+b.dataset.i === q.a) b.classList.add('is-correct'); });
      if (!ok) btn.classList.add('is-wrong');
      $('.fb-slot', box).innerHTML = `<div class="fb ${ok ? 'fb--ok' : 'fb--bad'}">${ok ? 'Верно! ' : 'Неверно. '} ${esc(q.e)}</div>`;
    }));
    $('#exNext', box).addEventListener('click', () => renderExample(box));
  }

  /* ================= ТЕОРИЯ ================= */
  function pageTheory() {
    const S = { grade: 'all', topic: 'all', q: '' };
    main.innerHTML = `
    <div class="container page">
      <div class="page-head"><h1>📖 Теория и определения</h1><p>Все определения курса физики 7–9 классов — коротко и по делу.</p></div>
      <div class="toolbar">
        <input class="inp" id="thSearch" type="search" placeholder="Поиск определения…">
        <div class="chips" id="thGrade"></div>
        <div class="chips" id="thTopic"></div>
        <button class="btn btn--yellow btn--sm" data-go="#/practice?mode=cards&type=def">🃏 Тренировать определения</button>
      </div>
      <div id="thList"></div>
    </div>`;
    const draw = () => {
      $('#thGrade').innerHTML = chipsHTML(['all', 7, 8, 9], S.grade, v => v === 'all' ? 'Все классы' : GRADES[v]);
      $('#thTopic').innerHTML = chipsHTML(['all', ...TOPICS.map(t => t.id)], S.topic, v => v === 'all' ? 'Все темы' : topicName(v));
      bindChips($('#thGrade'), v => { S.grade = v; draw(); });
      bindChips($('#thTopic'), v => { S.topic = v; draw(); });
      const defs = CARDS.filter(c => c.type === 'def')
        .filter(c => S.grade === 'all' || c.grade === +S.grade)
        .filter(c => S.topic === 'all' || c.topic === S.topic)
        .filter(c => !S.q || (c.name + ' ' + c.text).toLowerCase().includes(S.q));
      const byTopic = TOPICS.map(t => ({ t, items: defs.filter(d => d.topic === t.id) })).filter(g => g.items.length);
      $('#thList').innerHTML = byTopic.length ? byTopic.map(g => `
        <div class="acc is-open">
          <button class="acc__head"><span>${g.t.icon} ${esc(g.t.name)} <span class="tag">${g.items.length}</span></span><span class="arr">▾</span></button>
          <div class="acc__body">${g.items.map(d => `
            <div class="def"><b>${esc(d.name)}</b><span class="tag tag--${d.grade}">${GRADES[d.grade]}</span><p>${esc(d.text)}${d.note ? ' <i>' + esc(d.note) + '</i>' : ''}</p></div>`).join('')}
          </div>
        </div>`).join('') : '<div class="empty"><div class="big">🔍</div>Ничего не нашлось. Попробуй другой запрос.</div>';
      $$('#thList .acc__head').forEach(h => h.addEventListener('click', () => h.parentElement.classList.toggle('is-open')));
    };
    $('#thSearch').addEventListener('input', e => { S.q = e.target.value.trim().toLowerCase(); draw(); });
    draw();
  }

  function bindChips(box, onPick) {
    $$('.chip', box).forEach(ch => ch.addEventListener('click', () => onPick(ch.dataset.v === 'all' ? 'all' : (isNaN(+ch.dataset.v) ? ch.dataset.v : +ch.dataset.v))));
  }

  /* ================= ФОРМУЛЫ ================= */
  function pageFormulas() {
    const S = { grade: 'all', topic: 'all', type: 'formula', q: '' };
    main.innerHTML = `
    <div class="container page">
      <div class="page-head"><h1>📐 База формул и величин</h1><p>Весь справочник школьника: отмечай выученное и тренируй в карточках.</p></div>
      <div class="toolbar">
        <input class="inp" id="fSearch" type="search" placeholder="Поиск: сила, энергия, Ом…">
        <div class="chips" id="fGrade"></div>
        <div class="chips" id="fTopic"></div>
        <div class="chips" id="fType"></div>
      </div>
      <div class="grid-f" id="fGrid"></div>
    </div>`;
    const draw = () => {
      $('#fGrade').innerHTML = chipsHTML(['all', 7, 8, 9], S.grade, v => v === 'all' ? 'Все классы' : GRADES[v]);
      $('#fTopic').innerHTML = chipsHTML(['all', ...TOPICS.map(t => t.id)], S.topic, v => v === 'all' ? 'Все темы' : topicName(v));
      $('#fType').innerHTML = chipsHTML(['formula', 'def', 'all'], S.type, v => v === 'formula' ? 'Формулы' : v === 'def' ? 'Определения' : 'Всё');
      bindChips($('#fGrade'), v => { S.grade = v; draw(); });
      bindChips($('#fTopic'), v => { S.topic = v; draw(); });
      bindChips($('#fType'), v => { S.type = v; draw(); });
      const p = Progress.get();
      const list = CARDS
        .filter(c => S.type === 'all' || c.type === S.type)
        .filter(c => S.grade === 'all' || c.grade === +S.grade)
        .filter(c => S.topic === 'all' || c.topic === S.topic)
        .filter(c => !S.q || (c.name + ' ' + (c.formula || '') + ' ' + (c.text || '') + ' ' + (c.desc || '')).toLowerCase().includes(S.q));
      $('#fGrid').innerHTML = list.length ? list.map(c => {
        const known = (p.cards[c.id] || {}).status === 'known';
        return `<div class="card card--flat fcard ${known ? 'is-known' : ''}">
          <div class="fcard__row"><span class="tag tag--${c.grade}">${GRADES[c.grade]}</span><span class="tag tag--topic">${topicName(c.topic)}</span>${known ? '<span class="tag" style="background:#EAF9F1;color:#1E6B45">✓ выучено</span>' : ''}</div>
          ${c.type === 'formula'
            ? `<div class="fcard__f">${esc(c.formula)}</div><div class="fcard__n">${esc(c.name)}</div><div class="fcard__d">${esc(c.desc || '')} ${c.units ? '· [' + esc(c.units) + ']' : ''}</div>`
            : `<div class="fcard__n" style="font-size:1.05rem">${esc(c.name)}</div><div class="fcard__d">${esc(c.text)}</div>`}
          <div class="fcard__acts">
            <button class="btn btn--blue btn--sm" data-learn="${c.id}">🃏 Учить</button>
            <button class="btn btn--sm ${known ? 'btn--green' : 'btn--ghost'}" data-known="${c.id}">${known ? '✓ Выучено' : 'Отметить выученным'}</button>
          </div>
        </div>`;
      }).join('') : '<div class="empty" style="grid-column:1/-1"><div class="big"></div>Ничего не нашлось.</div>';
      $$('[data-learn]', $('#fGrid')).forEach(b => b.addEventListener('click', () => navigate('#/practice?card=' + b.dataset.learn + '&mode=cards')));
      $$('[data-known]', $('#fGrid')).forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.known;
        const known = (Progress.get().cards[id] || {}).status === 'known';
        Progress.markCard(id, known ? 'review' : 'known');
        toast(known ? 'Отметка «выучено» снята.' : 'Отлично! Формула отмечена как выученная.', known ? '' : 'ok');
        draw();
      }));
    };
    $('#fSearch').addEventListener('input', e => { S.q = e.target.value.trim().toLowerCase(); draw(); });
    draw();
  }
  const chipsHTML = (values, current, label) => values.map(v => `<button class="chip ${String(v) === String(current) ? 'is-on' : ''}" data-v="${v}">${esc(label(v))}</button>`).join('');

  /* ================= ТРЕНИРОВКА (Quizlet-режим) ================= */
  let P = null; // состояние тренажёра

  function buildDeck(params) {
    let list = CARDS.filter(c =>
      (P.grade === 'all' || c.grade === +P.grade) &&
      (P.topic === 'all' || c.topic === P.topic) &&
      (P.type === 'all' || c.type === P.type));
    if (P.mode === 'write') list = list.filter(c => c.type === 'formula');
    list = shuffle(list);
    const cardId = params.get('card');
    if (cardId) {
      const i = list.findIndex(c => c.id === cardId);
      if (i > 0) { const [c] = list.splice(i, 1); list.unshift(c); }
    }
    return list;
  }

  function pagePractice(params) {
    P = {
      mode: params.get('mode') || 'cards',
      grade: params.get('grade') || 'all',
      topic: params.get('topic') || 'all',
      type: params.get('type') || 'all',
      deck: [], idx: 0, flipped: false, marks: {},
      blitz: null,
    };
    main.innerHTML = `
    <div class="container page">
      <div class="page-head"><h1>🃏 Тренировка</h1><p>Карточки переворачиваются по клику. Отмечай «Знаю» — прогресс растёт!</p></div>
      <div class="modes" id="pModes">
        <button data-m="cards">🃏 Карточки</button>
        <button data-m="write">✍️ Пиши</button>
        <button data-m="blitz">⚡ Блиц</button>
      </div>
      <div class="toolbar" id="pFilters"></div>
      <div id="pArea"></div>
    </div>`;
    $('#pModes').innerHTML = ['cards|🃏 Карточки', 'write|✍️ Пиши', 'blitz|⚡ Блиц'].map(s => {
      const [m, l] = s.split('|');
      return `<button data-m="${m}" class="${P.mode === m ? 'is-on' : ''}">${l}</button>`;
    }).join('');
    $$('#pModes button').forEach(b => b.addEventListener('click', () => {
      P.mode = b.dataset.m; P.idx = 0; P.flipped = false; P.marks = {}; P.blitz = null;
      P.deck = buildDeck(params);
      pagePracticeRender(params);
    }));
    P.deck = buildDeck(params);
    pagePracticeRender(params);
  }

  function pagePracticeRender(params) {
    $$('#pModes button').forEach(b => b.classList.toggle('is-on', b.dataset.m === P.mode));
    const fBox = $('#pFilters');
    fBox.innerHTML = `
      <div class="chips" id="pGrade"></div>
      <div class="chips" id="pTopic"></div>
      ${P.mode !== 'write' ? '<div class="chips" id="pType"></div>' : ''}
      <button class="btn btn--ghost btn--sm" id="pShuffle">🔀 Перемешать</button>`;
    $('#pGrade').innerHTML = chipsHTML(['all', 7, 8, 9], P.grade, v => v === 'all' ? '7–9 классы' : GRADES[v]);
    $('#pTopic').innerHTML = chipsHTML(['all', ...TOPICS.map(t => t.id)], P.topic, v => v === 'all' ? 'Все темы' : topicName(v));
    if (P.mode !== 'write') $('#pType').innerHTML = chipsHTML(['all', 'formula', 'def'], P.type, v => v === 'all' ? 'Всё' : v === 'formula' ? 'Формулы' : 'Определения');
    bindChips($('#pGrade'), v => { P.grade = v; resetDeck(params); });
    bindChips($('#pTopic'), v => { P.topic = v; resetDeck(params); });
    if (P.mode !== 'write') bindChips($('#pType'), v => { P.type = v; resetDeck(params); });
    $('#pShuffle').addEventListener('click', () => resetDeck(params));

    if (P.mode === 'cards') renderCards();
    else if (P.mode === 'write') renderWrite();
    else renderBlitz();
  }
  function resetDeck(params) {
    P.deck = buildDeck(params); P.idx = 0; P.flipped = false; P.marks = {}; P.blitz = null;
    pagePracticeRender(params);
  }

  /* ---------- Режим карточек ---------- */
  function renderCards() {
    const area = $('#pArea');
    if (!P.deck.length) { area.innerHTML = '<div class="empty"><div class="big">🗂️</div>Под выбранные фильтры карточек нет.</div>'; return; }
    if (P.idx >= P.deck.length) { renderDeckDone(area); return; }
    const c = P.deck[P.idx];
    const knownN = Object.values(P.marks).filter(s => s === 'known').length;
    const revN = Object.values(P.marks).filter(s => s === 'review').length;
    area.innerHTML = `
    <div class="deck">
      <div class="deck__top">
        <span>Карточка <b>${P.idx + 1}</b> из ${P.deck.length}</span>
        <span>✅ ${knownN} · 🔁 ${revN}</span>
      </div>
      ${barHTML(P.idx / P.deck.length * 100)}
      <div class="fc-wrap">
        <div class="fc ${P.flipped ? 'is-flipped' : ''}" id="fc" tabindex="0" role="button" aria-label="Карточка, нажмите чтобы перевернуть">
          <div class="fc__face fc__front">
            <span class="fc__type">${c.type === 'formula' ? 'Формула · величина' : 'Определение · понятие'}</span>
            <div class="fc__name">${esc(c.name)}</div>
            <div class="fc__hint">${c.type === 'formula' ? 'Вспомни формулу и единицы измерения' : 'Вспомни определение'}</div>
            <span class="fc__flip-note">клик или пробел — перевернуть</span>
          </div>
          <div class="fc__face fc__back">
            <span class="fc__type">${c.type === 'formula' ? 'Формула' : 'Определение'}</span>
            ${c.type === 'formula' ? `<div class="fc__formula">${esc(c.formula)}</div><div class="fc__hint">${c.units ? '[' + esc(c.units) + '] · ' : ''}${esc(c.desc || '')}</div>` : `<div class="fc__name" style="font-size:1.05rem;line-height:1.5">${esc(c.text)}</div><div class="fc__hint">${esc(c.note || '')}</div>`}
          </div>
        </div>
      </div>
      <div class="deck__acts">
        <button class="btn btn--red" id="mRev">🔁 Повторить</button>
        <button class="btn btn--ghost" id="mFlip">↻ Перевернуть</button>
        <button class="btn btn--green" id="mKnow">✅ Знаю</button>
      </div>
      <div class="deck__kbd"><kbd>←</kbd> <kbd>→</kbd> листать · <kbd>пробел</kbd> перевернуть · <kbd>1</kbd> повторить · <kbd>2</kbd> знаю</div>
    </div>`;
    const fc = $('#fc');
    const flip = () => { P.flipped = !P.flipped; fc.classList.toggle('is-flipped', P.flipped); };
    fc.addEventListener('click', flip);
    fc.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    $('#mFlip').addEventListener('click', flip);
    const mark = status => {
      P.marks[c.id] = status;
      Progress.markCard(c.id, status);
      P.idx++; P.flipped = false;
      renderCards();
    };
    $('#mKnow').addEventListener('click', () => mark('known'));
    $('#mRev').addEventListener('click', () => mark('review'));
    P._nav = { prev: () => { if (P.idx > 0) { P.idx--; P.flipped = false; renderCards(); } }, next: () => { P.idx++; P.flipped = false; renderCards(); } };
  }

  function renderDeckDone(area) {
    const knownN = Object.values(P.marks).filter(s => s === 'known').length;
    const revN = Object.values(P.marks).filter(s => s === 'review').length;
    const pct = Math.round(knownN / P.deck.length * 100);
    area.innerHTML = `
    <div class="deck"><div class="card done-card">
      <div class="big">🎉</div>
      <h2>Колода пройдена!</h2>
      <p>Знаю: <b>${knownN}</b> · Повторить: <b>${revN}</b> · Результат: <b>${pct}%</b></p>
      ${ringSVG(pct, 130, 12, pct >= 60 ? '#5FBF8F' : '#F5B93C')}
      <div class="done-card__acts">
        <button class="btn btn--yellow" id="dAgain">🔀 Пройти ещё раз</button>
        ${revN ? '<button class="btn btn--red" id="dHard">🔁 Сложные ещё раз</button>' : ''}
        <button class="btn btn--ghost" data-go="#/account">📊 В личный кабинет</button>
      </div>
    </div></div>`;
    $('#dAgain').addEventListener('click', () => resetDeck(new URLSearchParams('')));
    const hard = $('#dHard');
    if (hard) hard.addEventListener('click', () => {
      P.deck = P.deck.filter(c => P.marks[c.id] === 'review');
      P.idx = 0; P.marks = {}; P.flipped = false; renderCards();
    });
  }

  /* ---------- Режим «Пиши» ---------- */
  function renderWrite() {
    const area = $('#pArea');
    if (!P.deck.length) { area.innerHTML = '<div class="empty"><div class="big">✍️</div>Для режима «Пиши» выбери формулы (фильтр «Формулы»).</div>'; return; }
    if (P.idx >= P.deck.length) { renderDeckDone(area); return; }
    const c = P.deck[P.idx];
    area.innerHTML = `
    <div class="deck write card">
      <div class="deck__top" style="justify-content:space-between">
        <span>Формула <b>${P.idx + 1}</b> из ${P.deck.length}</span><span class="tag tag--${c.grade}">${GRADES[c.grade]}</span>
      </div>
      ${barHTML(P.idx / P.deck.length * 100)}
      <span class="fc__type">Запиши формулу по названию</span>
      <div class="write__q">${esc(c.name)}</div>
      <div class="write__sub">${esc(c.desc || '')} ${c.units ? '· единицы: <b>' + esc(c.units) + '</b>' : ''}</div>
      <div class="write__row">
        <input class="inp" id="wInp" placeholder="Например: v = s/t" autocomplete="off" spellcheck="false">
        <button class="btn btn--blue" id="wCheck">Проверить</button>
      </div>
      <div style="margin-top:12px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        <button class="btn btn--ghost btn--sm" id="wHint">💡 Подсказка</button>
        <button class="btn btn--ghost btn--sm" id="wShow">🙈 Показать ответ</button>
      </div>
      <div class="fb-slot"></div>
    </div>`;
    const inp = $('#wInp');
    const goNext = () => { P.idx++; renderWrite(); };
    const finish = ok => {
      Progress.answer(ok, 'write');
      const slot = $('.fb-slot');
      if (ok) {
        slot.innerHTML = `<div class="fb fb--ok">Верно! ${esc(c.formula)} ${c.units ? '[' + esc(c.units) + ']' : ''}</div>
          <div style="margin-top:12px"><button class="btn btn--green" id="wNext">Дальше →</button></div>`;
      } else {
        slot.innerHTML = `<div class="fb fb--bad">Правильный ответ: <span class="write__answer">${esc(c.formula)}</span></div>
          <div style="margin-top:12px"><button class="btn btn--ghost" id="wNext">Дальше →</button></div>`;
      }
      inp.disabled = true; $('#wCheck').disabled = true; $('#wHint').disabled = true; $('#wShow').disabled = true;
      $('#wNext').addEventListener('click', goNext);
    };
    $('#wCheck').addEventListener('click', () => {
      if (!inp.value.trim()) { toast('Сначала запиши формулу.', ''); return; }
      const ok = checkWritten(c, inp.value);
      finish(ok);
      if (ok) toast('Отлично! +3 очка', 'ok');
    });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') $('#wCheck').click(); });
    $('#wHint').addEventListener('click', () => {
      const masked = c.formula.replace(/[a-zA-Zа-яА-ЯёνλρμηΦΓΔΔ]/g, '•');
      toast('Подсказка-каркас: ' + masked, '');
    });
    $('#wShow').addEventListener('click', () => finish(false));
    inp.focus();
  }

  /* ---------- Режим «Блиц» ---------- */
  function makeBlitzQuestions() {
    const qs = [];
    P.deck.forEach(c => {
      if (c.type === 'formula') {
        if (Math.random() < 0.5) {
          const others = shuffle(CARDS.filter(x => x.type === 'formula' && x.id !== c.id)).slice(0, 3).map(x => x.formula);
          qs.push({ q: 'Какая формула у величины «' + c.name + '»?', o: shuffle([c.formula, ...others]), a: null, ans: c.formula, e: c.formula + (c.units ? ' [' + c.units + ']' : '') });
        } else {
          const others = shuffle(CARDS.filter(x => x.type === 'formula' && x.id !== c.id)).slice(0, 3).map(x => x.name);
          qs.push({ q: 'Что вычисляется по формуле ' + c.formula + '?', o: shuffle([c.name, ...others]), a: null, ans: c.name, e: c.name + ': ' + (c.desc || '') });
        }
      } else {
        const others = shuffle(CARDS.filter(x => x.type === 'def' && x.id !== c.id)).slice(0, 3).map(x => x.name);
        qs.push({ q: 'Как называется понятие? «' + c.text + '»', o: shuffle([c.name, ...others]), a: null, ans: c.name, e: c.name });
      }
    });
    return shuffle(qs).slice(0, Math.min(10, qs.length));
  }

  function renderBlitz() {
    const area = $('#pArea');
    if (!P.blitz) {
      const qs = makeBlitzQuestions();
      if (!qs.length) { area.innerHTML = '<div class="empty"><div class="big">⚡</div>Нет карточек для блица под этими фильтрами.</div>'; return; }
      P.blitz = { qs, idx: 0, c: 0, mistakes: [] };
    }
    const B = P.blitz;
    if (B.idx >= B.qs.length) {
      const pct = Math.round(B.c / B.qs.length * 100);
      Progress.testResult('blitz', B.c, B.qs.length, 'Блиц');
      area.innerHTML = `<div class="deck"><div class="card done-card">
        ${ringSVG(pct, 140, 13, pct >= 66 ? '#5FBF8F' : '#F5B93C')}
        <h2>Блиц завершён!</h2>
        <p>Правильных ответов: <b>${B.c}</b> из <b>${B.qs.length}</b> (${pct}%)</p>
        <div class="done-card__acts">
          <button class="btn btn--yellow" id="bAgain">⚡ Ещё раунд</button>
          <button class="btn btn--ghost" data-go="#/account">📊 Статистика</button>
        </div></div></div>`;
      $('#bAgain').addEventListener('click', () => { P.blitz = null; renderBlitz(); });
      return;
    }
    const q = B.qs[B.idx];
    if (q.a === null) q.a = q.o.indexOf(q.ans);
    area.innerHTML = `
    <div class="deck quiz card">
      <div class="deck__top"><span>Вопрос <b>${B.idx + 1}</b> из ${B.qs.length}</span><span>✅ ${B.c}</span></div>
      ${barHTML(B.idx / B.qs.length * 100, true)}
      <p class="quiz__q">${esc(q.q)}</p>
      <div class="opts">${q.o.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt__mark">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div>
      <div class="fb-slot"></div>
    </div>`;
    const opts = $$('.opt', area);
    opts.forEach(btn => btn.addEventListener('click', () => {
      const i = +btn.dataset.i, ok = i === q.a;
      if (ok) B.c++; else B.mistakes.push(q);
      Progress.answer(ok, 'blitz');
      opts.forEach(b => { b.disabled = true; if (+b.dataset.i === q.a) b.classList.add('is-correct'); });
      if (!ok) btn.classList.add('is-wrong');
      $('.fb-slot', area).innerHTML = `<div class="fb ${ok ? 'fb--ok' : 'fb--bad'}">${ok ? 'Верно! ' : 'Мимо. '} ${esc(q.e)}</div>
        <div class="quiz__nav"><button class="btn btn--blue" id="bNext">${B.idx + 1 === B.qs.length ? 'Завершить →' : 'Далее →'}</button></div>`;
      $('#bNext').addEventListener('click', () => { B.idx++; renderBlitz(); });
    }));
  }

  /* ================= ТЕСТЫ ================= */
  function pageTests() {
    const p = Progress.get();
    main.innerHTML = `
    <div class="container page">
      <div class="page-head"><h1>📝 Тесты в формате ОГЭ</h1><p>Выбирай ответ — сразу получишь объяснение. Итог оценивается по 5-балльной шкале.</p></div>
      <div class="tests">
        ${TESTS.map(t => {
          const rec = p.tests[t.id];
          return `<div class="card card--flat test-card">
            <div class="test-card__meta"><span class="tag tag--${t.grade}">${GRADES[t.grade]}</span>${t.topic ? `<span class="tag tag--topic">${topicName(t.topic)}</span>` : '<span class="tag tag--topic">все темы</span>'}<span class="tag">${t.questions.length} ${plural(t.questions.length, ['вопрос', 'вопроса', 'вопросов'])}</span></div>
            <h3>${esc(t.title)}</h3>
            <div class="fcard__d">${esc(t.desc)}</div>
            ${rec ? `<div class="test-card__best">🏅 Лучший результат: ${rec.best}% · попыток: ${rec.tries}</div>` : ''}
            <button class="btn btn--yellow btn--sm" data-go="#/tests/${t.id}">Пройти тест →</button>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }

  let T = null;
  function pageTestRun(id) {
    const test = TESTS.find(t => t.id === id);
    if (!test) { navigate('#/tests'); return; }
    T = { test, idx: 0, c: 0, mistakes: [] };
    renderTestQ();
  }
  function renderTestQ() {
    const { test } = T;
    if (T.idx >= test.questions.length) return renderTestResult();
    const q = test.questions[T.idx];
    main.innerHTML = `
    <div class="container page">
      <div class="quiz card">
        <div class="deck__top"><span><b>${esc(test.title)}</b> · вопрос ${T.idx + 1} из ${test.questions.length}</span>
        <button class="btn btn--ghost btn--sm" data-go="#/tests">✕ Выйти</button></div>
        ${barHTML(T.idx / test.questions.length * 100, true)}
        <p class="quiz__q">${esc(q.q)}</p>
        <div class="opts">${q.o.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt__mark">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div>
        <div class="fb-slot"></div>
      </div>
    </div>`;
    const opts = $$('.opt', main);
    opts.forEach(btn => btn.addEventListener('click', () => {
      const i = +btn.dataset.i, ok = i === q.a;
      if (ok) T.c++; else T.mistakes.push({ q: q.q, yours: q.o[i], right: q.o[q.a] });
      Progress.answer(ok, 'test');
      opts.forEach(b => { b.disabled = true; if (+b.dataset.i === q.a) b.classList.add('is-correct'); });
      if (!ok) btn.classList.add('is-wrong');
      $('.fb-slot', main).innerHTML = `<div class="fb ${ok ? 'fb--ok' : 'fb--bad'}">${ok ? '✅ Верно! ' : '❌ Неверно. '}${esc(q.e)}</div>
        <div class="quiz__nav"><button class="btn btn--blue" id="tNext">${T.idx + 1 === test.questions.length ? 'Завершить тест →' : 'Следующий вопрос →'}</button></div>`;
      $('#tNext').addEventListener('click', () => { T.idx++; renderTestQ(); });
    }));
  }
  function renderTestResult() {
    const { test } = T;
    const pct = Math.round(T.c / test.questions.length * 100);
    const gr = gradeOf(pct);
    Progress.testResult(test.id, T.c, test.questions.length, test.title);
    main.innerHTML = `
    <div class="container page">
      <div class="result card">
        ${ringSVG(pct, 160, 14, pct >= 66 ? '#5FBF8F' : pct >= 46 ? '#F5B93C' : '#E58A8A')}
        <div class="result__grade ${gr.cls}">${gr.text}</div>
        <h2 style="margin:6px 0 2px">${esc(test.title)}</h2>
        <p style="color:var(--muted);font-weight:700">Правильных ответов: ${T.c} из ${test.questions.length}</p>
        <div class="result__stats">
          <span class="tag">💎 Очки начислены в кабинет</span>
          <span class="tag tag--topic">📈 прогресс сохранён</span>
        </div>
        ${T.mistakes.length ? `<div class="mistakes"><h3>Работа над ошибками</h3>${T.mistakes.map(m => `<div class="mistake"><b>${m.q}</b>Твой ответ: ${esc(m.yours)} · <span class="ok">Правильно: ${esc(m.right)}</span></div>`).join('')}</div>` : '<p style="font-weight:800;color:var(--green-ink)">Без единой ошибки — так держать! 🎉</p>'}
        <div class="done-card__acts" style="margin-top:20px">
          <button class="btn btn--yellow" data-go="#/tests/${test.id}"> Пройти ещё раз</button>
          <button class="btn btn--ghost" data-go="#/tests">Все тесты</button>
          <button class="btn btn--blue" data-go="#/account">📊 Личный кабинет</button>
        </div>
      </div>
    </div>`;
  }

  /* ================= ЗАДАНИЯ ================= */
  function pageTasks() {
    const S = { grade: 'all', topic: 'all' };
    main.innerHTML = `
    <div class="container page">
      <div class="page-head"><h1>🧮 Задания с решением</h1><p>Реши задачу и впиши ответ — проверка мгновенная, с подробным решением.</p></div>
      <div class="toolbar"><div class="chips" id="zGrade"></div><div class="chips" id="zTopic"></div></div>
      <div class="tasks" id="zGrid"></div>
    </div>`;
    const draw = () => {
      $('#zGrade').innerHTML = chipsHTML(['all', 7, 8, 9], S.grade, v => v === 'all' ? '7–9 классы' : GRADES[v]);
      $('#zTopic').innerHTML = chipsHTML(['all', ...TOPICS.map(t => t.id)], S.topic, v => v === 'all' ? 'Все темы' : topicName(v));
      bindChips($('#zGrade'), v => { S.grade = v; draw(); });
      bindChips($('#zTopic'), v => { S.topic = v; draw(); });
      const list = TASKS.filter(z => (S.grade === 'all' || z.grade === +S.grade) && (S.topic === 'all' || z.topic === S.topic));
      $('#zGrid').innerHTML = list.length ? list.map(z => `
        <div class="card card--flat task" data-z="${z.id}">
          <div class="fcard__row"><span class="tag tag--${z.grade}">${GRADES[z.grade]}</span><span class="tag tag--topic">${topicName(z.topic)}</span></div>
          <h3>${esc(z.text)}</h3>
          <div class="task__given">Дано: ${esc(z.given)}<br>${esc(z.ask)} Ответ — в ${esc(z.unit)}.</div>
          <div class="task__row">
            <input class="inp" placeholder="Ответ" inputmode="decimal" autocomplete="off">
            <span class="task__unit">${esc(z.unit)}</span>
            <button class="btn btn--blue btn--sm">Проверить</button>
          </div>
          <div class="fb-slot"></div>
          <details><summary>💡 Подсказка и решение</summary><p>${esc(z.hint)}<br><b>Решение:</b> ${esc(z.solution)}</p></details>
        </div>`).join('') : '<div class="empty" style="grid-column:1/-1"><div class="big">🧮</div>Заданий под фильтры нет.</div>';
      $$('#zGrid .task').forEach(box => {
        const z = TASKS.find(x => x.id === box.dataset.z);
        const inp = $('.inp', box), btn = $('.btn', box), slot = $('.fb-slot', box);
        const check = () => {
          const val = parseFloat(inp.value.replace(',', '.'));
          if (isNaN(val)) { toast('Впиши числовой ответ.', ''); return; }
          const ok = Math.abs(val - z.answer) <= z.tol;
          Progress.taskResult(ok);
          if (ok) {
            slot.innerHTML = `<div class="fb fb--ok">Верно! ${esc(z.solution)}</div>`;
            inp.disabled = true; btn.disabled = true;
            toast('Задача решена! +3 очка', 'ok');
          } else {
            slot.innerHTML = `<div class="fb fb--bad">Пока неверно. Подсказка: ${esc(z.hint)}</div>`;
          }
        };
        btn.addEventListener('click', check);
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
      });
    };
    draw();
  }

  /* ================= ЛИЧНЫЙ КАБИНЕТ ================= */
  function pageAccount() {
    const u = Auth.user();
    if (!u) return renderAuth();
    renderDashboard(u);
  }

  function renderAuth() {
    main.innerHTML = `
    <div class="container page">
      <div class="page-head" style="text-align:center"><h1>👤 Личный кабинет</h1><p>Регистрация хранится локально в браузере — без сервера и e-mail подтверждений.</p></div>
      <div class="auth">
        <div class="auth__perks">
          <div class="perk"><div class="perk__ic">📊</div><div><b>Статистика обучения</b><span>Сколько формул выучено, процент правильных ответов, серия дней.</span></div></div>
          <div class="perk"><div class="perk__ic">💾</div><div><b>Прогресс не теряется</b><span>Все ответы запоминаются: закрыл вкладку — продолжил с того же места.</span></div></div>
          <div class="perk"><div class="perk__ic">🏅</div><div><b>Очки и результаты тестов</b><span>Лучшие результаты по каждому тесту и прогресс по темам ОГЭ.</span></div></div>
          <div class="perk"><div class="perk__ic">🐻</div><div><b>Медвежонок-куратор</b><span>Он уже открыл учебник физики. Присоединяйся!</span></div></div>
        </div>
        <div class="card auth__form">
          <div class="tabs">
            <button data-t="login" class="is-on">Вход</button>
            <button data-t="reg">Регистрация</button>
          </div>
          <div class="form-err" id="authErr" hidden></div>
          <form id="authForm">
            <div class="form-row" id="rowName" hidden><label>Имя или ник</label><input class="inp" name="name" placeholder="Например, Миша"></div>
            <div class="form-row"><label>E-mail</label><input class="inp" name="email" type="email" placeholder="school@phys.ru" required></div>
            <div class="form-row"><label>Пароль</label><input class="inp" name="pass" type="password" placeholder="Минимум 4 символа" required></div>
            <button class="btn btn--yellow btn--block" id="authSubmit" type="submit">Войти</button>
          </form>
          <div style="text-align:center;margin-top:14px">
            <button class="btn btn--ghost btn--sm" data-go="#/practice">Продолжить без регистрации →</button>
          </div>
        </div>
      </div>
    </div>`;
    let mode = 'login';
    const tabs = $$('.tabs button');
    tabs.forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.t;
      tabs.forEach(x => x.classList.toggle('is-on', x === b));
      $('#rowName').hidden = mode !== 'reg';
      $('#authSubmit').textContent = mode === 'reg' ? 'Создать аккаунт' : 'Войти';
      $('#authErr').hidden = true;
    }));
    $('#authForm').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      const res = mode === 'reg'
        ? Auth.register(f.name.value, f.email.value, f.pass.value)
        : Auth.login(f.email.value, f.pass.value);
      if (!res.ok) { const er = $('#authErr'); er.textContent = res.error; er.hidden = false; return; }
      if (mode === 'reg') { Auth.adoptGuestProgress(res.user.id); toast('Добро пожаловать, ' + res.user.name + '! Прогресс гостя перенесён.', 'gold'); }
      else toast('С возвращением, ' + res.user.name + '!', 'ok');
      render();
    });
  }

  function renderDashboard(u) {
    const st = computeStats();
    const p = st.p;
    const hist = p.history.slice(-8);
    main.innerHTML = `
    <div class="container page">
      <div class="dash-head">
        <div class="avatar">🐻</div>
        <div>
          <h1>Привет, ${esc(u.name)}!</h1>
          <p>${esc(u.email)} · 🔥 серия: ${p.streak || 0} ${plural(p.streak || 0, ['день', 'дня', 'дней'])} занятий</p>
        </div>
        <div class="spacer">
          <button class="btn btn--ghost btn--sm" id="outBtn">Выйти</button>
          <button class="btn btn--red btn--sm" id="resetBtn">Сбросить прогресс</button>
        </div>
      </div>

      <div class="stats">
        <div class="card stat"><div class="stat__num">${st.known.length}<small>/${st.formulas.length}</small></div><div class="stat__label">формул выучено</div></div>
        <div class="card stat"><div class="stat__num">${st.acc}<small>%</small></div><div class="stat__label">правильных ответов</div></div>
        <div class="card stat"><div class="stat__num">${st.testsDone}</div><div class="stat__label">${plural(st.testsDone, ['тест пройден', 'теста пройдено', 'тестов пройдено'])}</div></div>
        <div class="card stat"><div class="stat__num">${p.points}</div><div class="stat__label">💎 очков накоплено</div></div>
      </div>

      <div class="dash-grid">
        <div class="card">
          <h2 class="sec"><span class="sec__icon">📚</span>Прогресс по темам</h2>
          <p class="sec-sub">Доля выученных формул в каждой теме ОГЭ.</p>
          ${st.topics.map(t => `
            <div class="topic-prog">
              <div class="topic-prog__top"><span>${t.icon} ${esc(t.name)}</span><span>${t.known}/${t.total} · ${t.pct}%</span></div>
              ${barHTML(t.pct)}
            </div>`).join('')}
          <h2 class="sec" style="margin-top:20px"><span class="sec__icon">✅</span>Выученные формулы</h2>
          <p class="sec-sub">${st.known.length ? 'Нажми на карточку в разделе «Формулы», чтобы снять отметку.' : 'Пока пусто — начни с тренировки!'}</p>
          <div class="known-list">${st.known.length ? st.known.map(f => `<span class="known-chip">✓ ${esc(f.formula)}</span>`).join('') : '<span class="tag">ещё ни одной 🙈</span>'}</div>
        </div>
        <div class="card">
          <h2 class="sec"><span class="sec__icon">📈</span>Точность по сессиям</h2>
          <p class="sec-sub">Последние тесты и блиц-раунды: процент правильных.</p>
          ${hist.length ? `<div class="chart-bars">${hist.map(h => {
            const pct = Math.round(h.c / h.t * 100);
            const d = new Date(h.date);
            return `<div class="col"><div class="bar ${pct ? '' : 'bar--zero'}" style="height:${Math.max(4, pct)}%" title="${esc(h.label)}: ${pct}%"></div><div class="lbl">${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}</div></div>`;
          }).join('')}</div>` : '<div class="empty"><div class="big">📈</div>Пройди первый тест — здесь появится график.</div>'}
          <h2 class="sec" style="margin-top:22px"><span class="sec__icon">✍️</span>Детали</h2>
          <div class="topic-prog"><div class="topic-prog__top"><span>Режим «Пиши»</span><span>${p.write.c} верно / ${p.write.c + p.write.w} попыток</span></div>${barHTML(p.write.c + p.write.w ? Math.round(p.write.c / (p.write.c + p.write.w) * 100) : 0, true)}</div>
          <div class="topic-prog"><div class="topic-prog__top"><span>Задачи с числовым ответом</span><span>${p.tasksOk} решено</span></div>${barHTML(Math.min(100, p.tasksOk / TASKS.length * 100), true)}</div>
          <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn btn--yellow btn--sm" data-go="#/practice">🃏 Тренироваться</button>
            <button class="btn btn--ghost btn--sm" data-go="#/tests">📝 Пройти тест</button>
          </div>
        </div>
      </div>
    </div>`;
    $('#outBtn').addEventListener('click', () => { Auth.logout(); toast('Вы вышли из аккаунта. Прогресс сохранён.'); render(); });
    $('#resetBtn').addEventListener('click', () => {
      openModal(`<div class="modal__head"><h3>Сбросить прогресс?</h3><button class="modal__x" data-close>✕</button></div>
        <p style="color:var(--muted);font-weight:600">Все отметки «выучено», ответы, очки и статистика этого аккаунта будут удалены. Действие необратимо.</p>
        <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px">
          <button class="btn btn--ghost btn--sm" data-close>Отмена</button>
          <button class="btn btn--red btn--sm" id="doReset">Да, сбросить</button>
        </div>`);
      $('#doReset').addEventListener('click', () => { Progress.reset(); closeModal(); toast('Прогресс сброшен. Начнём заново!', 'ok'); render(); });
    });
  }

  /* ================= Глобальные клавиши тренажёра ================= */
  document.addEventListener('keydown', e => {
    if (!P || P.mode !== 'cards' || !$('#fc')) return;
    if (/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight' && P._nav) { P._nav.next(); }
    else if (e.key === 'ArrowLeft' && P._nav) { P._nav.prev(); }
    else if (e.key === ' ' && document.activeElement !== $('#fc')) { e.preventDefault(); $('#fc').click(); }
    else if (e.key === '1') { $('#mRev').click(); }
    else if (e.key === '2') { $('#mKnow').click(); }
  });

  /* ================= Старт ================= */
  window.addEventListener('hashchange', render);
  document.addEventListener('DOMContentLoaded', () => { bindHeader(); render(); });
  if (document.readyState !== 'loading') { bindHeader(); render(); }
})();
