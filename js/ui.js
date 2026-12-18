/* ============================================================
   ОГЭ Физика — UI-хелперы: тосты, модалки, нормализация ответов,
   кольцевая диаграмма, плюрализация и пр.
   ============================================================ */

const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

function plural(n, forms) { // plural(5,['карточка','карточки','карточек'])
  const n10 = n % 10, n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return forms[0];
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
  return forms[2];
}

/* ---------- Тосты ---------- */
function toast(msg, type) {
  const root = $('#toastRoot');
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' toast--' + type : '');
  el.innerHTML = (type === 'ok' ? '✅ ' : type === 'bad' ? '❌ ' : type === 'gold' ? '🏅 ' : '💡 ') + esc(msg);
  root.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; el.style.transition = '.3s'; }, 2600);
  setTimeout(() => el.remove(), 3000);
}

/* ---------- Модалки ---------- */
function openModal(html) {
  const root = $('#modalRoot');
  root.innerHTML = '<div class="modal-backdrop" data-close><div class="modal card">' + html + '</div></div>';
  const bd = $('.modal-backdrop', root);
  bd.addEventListener('click', e => { if (e.target === bd || e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', modalEsc);
  return bd;
}
function closeModal() {
  $('#modalRoot').innerHTML = '';
  document.removeEventListener('keydown', modalEsc);
}
function modalEsc(e) { if (e.key === 'Escape') closeModal(); }

/* ---------- Нормализация ответа в режиме «Пиши» ---------- */
const SUBS = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', 'ₙ': 'n' };
function normalizeAnswer(s) {
  let t = String(s).toLowerCase().replace(/\s+/g, '');
  t = t.replace(/[₀₁₂₃ₙ]/g, ch => SUBS[ch] || '');
  t = t.replace(/[×∙⋅*]/g, '*').replace(/[÷]/g, '/').replace(/−/g, '-').replace(/²/g, '2').replace(/³/g, '3').replace(/⁻/g, '-').replace(/⁸/g, '8');
  t = t.replace(/,/g, '.');
  // явное умножение между буквами/цифрами: mv -> m*v (не трогая "10", "2π" и т.п. внутри цифр)
  t = t.replace(/([a-zа-яё)])(?=[a-zа-яё(])/gi, '$1*');
  // схлопываем: убираем звёздочки для сравнения «в лоб» и вариант со звёздочками
  return t;
}
function answerVariants(card) {
  const set = new Set();
  (card.aliases || [card.formula]).forEach(a => {
    const n = normalizeAnswer(a);
    set.add(n);
    set.add(n.replace(/\*/g, ''));
  });
  set.add(normalizeAnswer(card.formula).replace(/\*/g, ''));
  return Array.from(set);
}
function checkWritten(card, userText) {
  const n = normalizeAnswer(userText);
  const plain = n.replace(/\*/g, '');
  return answerVariants(card).some(v => v === n || v === plain);
}

/* ---------- Кольцевая диаграмма результата ---------- */
function ringSVG(pct, size, stroke, color, label) {
  size = size || 150; stroke = stroke || 13;
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(100, Math.max(0, pct)) / 100);
  return '<svg class="result__ring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-label="Результат: ' + pct + '%">' +
    '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#DDEBF7" stroke-width="' + stroke + '"/>' +
    '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')" style="transition:stroke-dashoffset .8s ease"/>' +
    '<text x="50%" y="47%" text-anchor="middle" dominant-baseline="middle" font-size="' + size / 4.6 + '" font-weight="900" fill="#1F3350">' + (label != null ? label : pct + '%') + '</text>' +
    '</svg>';
}

function gradeOf(pct) {
  if (pct >= 86) return { g: 5, text: 'Отлично! Оценка «5»', cls: 'result__grade--5' };
  if (pct >= 66) return { g: 4, text: 'Хорошо! Оценка «4»', cls: 'result__grade--4' };
  if (pct >= 46) return { g: 3, text: 'Неплохо, но повторите темы. Оценка «3»', cls: 'result__grade--3' };
  return { g: 2, text: 'Стоит вернуться к теории. Оценка «2»', cls: 'result__grade--2' };
}

function barHTML(pct, blue) {
  return '<div class="pbar' + (blue ? ' pbar--blue' : '') + '"><div class="pbar__fill" style="width:' + Math.min(100, Math.max(0, pct)) + '%"></div></div>';
}

/* ---------- Иллюстрация медвежонка (SVG-фолбэк, если нет картинки) ---------- */
function bearSVG() {
  return '<svg viewBox="0 0 420 420" class="hero__bear" role="img" aria-label="Медвежонок в академической шапочке с учебником физики">' +
    '<ellipse cx="210" cy="392" rx="130" ry="16" fill="#D7EAF9"/>' +
    '<circle cx="120" cy="120" r="46" fill="#C89B6B"/><circle cx="120" cy="120" r="24" fill="#EBD3AE"/>' +
    '<circle cx="300" cy="120" r="46" fill="#C89B6B"/><circle cx="300" cy="120" r="24" fill="#EBD3AE"/>' +
    '<circle cx="210" cy="185" r="105" fill="#C89B6B"/>' +
    '<ellipse cx="210" cy="222" rx="52" ry="40" fill="#F2E3C4"/>' +
    '<circle cx="172" cy="168" r="9" fill="#22344E"/><circle cx="248" cy="168" r="9" fill="#22344E"/>' +
    '<circle cx="175" cy="165" r="3" fill="#fff"/><circle cx="251" cy="165" r="3" fill="#fff"/>' +
    '<ellipse cx="210" cy="204" rx="14" ry="10" fill="#22344E"/>' +
    '<path d="M196 226 q14 14 28 0" stroke="#22344E" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="146" cy="206" r="12" fill="#F6B8B8" opacity=".7"/><circle cx="274" cy="206" r="12" fill="#F6B8B8" opacity=".7"/>' +
    '<ellipse cx="210" cy="320" rx="95" ry="78" fill="#C89B6B"/>' +
    '<ellipse cx="210" cy="330" rx="58" ry="50" fill="#EBD3AE"/>' +
    '<path d="M120 78 L210 40 L300 78 L210 112 Z" fill="#2E4A75"/>' +
    '<path d="M168 96 q42 26 84 0 l0 -26 q-42 20 -84 0 Z" fill="#223B5E"/>' +
    '<path d="M296 80 q16 30 8 56" stroke="#F5B93C" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<circle cx="303" cy="142" r="9" fill="#FFD166"/>' +
    '<rect x="128" y="286" width="164" height="86" rx="14" fill="#4C7FB5"/>' +
    '<rect x="204" y="286" width="12" height="86" fill="#39618C"/>' +
    '<path d="M128 300 q-14 -34 24 -40 l52 26 Z" fill="#5E90C4"/>' +
    '<path d="M292 300 q14 -34 -24 -40 l-52 26 Z" fill="#5E90C4"/>' +
    '<g stroke="#fff" stroke-width="4" fill="none" opacity=".9"><ellipse cx="252" cy="330" rx="26" ry="10"/><ellipse cx="252" cy="330" rx="26" ry="10" transform="rotate(60 252 330)"/><ellipse cx="252" cy="330" rx="26" ry="10" transform="rotate(120 252 330)"/></g>' +
    '<circle cx="252" cy="330" r="5" fill="#fff"/>' +
    '<ellipse cx="150" cy="382" rx="34" ry="20" fill="#C89B6B"/><ellipse cx="150" cy="384" rx="18" ry="11" fill="#EBD3AE"/>' +
    '<ellipse cx="270" cy="382" rx="34" ry="20" fill="#C89B6B"/><ellipse cx="270" cy="384" rx="18" ry="11" fill="#EBD3AE"/>' +
    '</svg>';
}
