/* ============================================================
   ОГЭ Физика — хранилище (LocalStorage) + аккаунты + прогресс
   ============================================================ */

/* Безопасная обёртка над localStorage (с запасным вариантом в памяти) */
const store = (() => {
  const mem = {};
  let ok = false;
  try { localStorage.setItem('__ogf_test', '1'); localStorage.removeItem('__ogf_test'); ok = true; } catch (e) { ok = false; }
  return {
    ok,
    get(key, def) {
      try {
        const raw = ok ? localStorage.getItem(key) : mem[key];
        return raw == null ? def : JSON.parse(raw);
      } catch (e) { return def; }
    },
    set(key, val) {
      const s = JSON.stringify(val);
      if (ok) { try { localStorage.setItem(key, s); } catch (e) {} } else { mem[key] = s; }
    },
    del(key) { if (ok) { try { localStorage.removeItem(key); } catch (e) {} } delete mem[key]; }
  };
})();

const K = {
  users: 'ogf_users',
  session: 'ogf_session',
  progress: uid => 'ogf_progress_' + uid,
};

/* ---------- Аккаунты ---------- */
const Auth = {
  users() { return store.get(K.users, {}); },
  user() {
    const id = store.get(K.session, null);
    return id ? (this.users()[id] || null) : null;
  },
  register(name, email, pass) {
    const users = this.users();
    const mail = String(email).trim().toLowerCase();
    if (!name.trim()) return { ok: false, error: 'Введите имя.' };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return { ok: false, error: 'Похоже, в e-mail опечатка.' };
    if (String(pass).length < 4) return { ok: false, error: 'Пароль должен быть не короче 4 символов.' };
    if (Object.values(users).some(u => u.email === mail)) return { ok: false, error: 'Пользователь с таким e-mail уже зарегистрирован.' };
    const id = 'u' + Date.now().toString(36);
    users[id] = { id, name: name.trim(), email: mail, pass: btoa(unescape(encodeURIComponent(pass))), created: Date.now() };
    store.set(K.users, users);
    store.set(K.session, id);
    return { ok: true, user: users[id] };
  },
  login(email, pass) {
    const users = this.users();
    const mail = String(email).trim().toLowerCase();
    const u = Object.values(users).find(x => x.email === mail);
    if (!u) return { ok: false, error: 'Пользователь не найден. Зарегистрируйтесь!' };
    if (u.pass !== btoa(unescape(encodeURIComponent(pass)))) return { ok: false, error: 'Неверный пароль.' };
    store.set(K.session, u.id);
    return { ok: true, user: u };
  },
  logout() { store.del(K.session); },
  /* гостевой режим: прогресс копится на гостя, при регистрации переносится */
  adoptGuestProgress(uid) {
    const g = store.get(K.progress('guest'), null);
    if (g && !store.get(K.progress(uid), null)) store.set(K.progress(uid), g);
  },
};

/* ---------- Прогресс ---------- */
const EMPTY_PROGRESS = () => ({
  cards: {},            // id карточки -> {status:'known'|'review', t}
  answers: { c: 0, w: 0 }, // все ответы (пиши/блиц/тесты/задания)
  write: { c: 0, w: 0 },
  tests: {},            // id теста -> {best, tries, last}
  tasksOk: 0,
  points: 0,
  streak: 0, lastDay: null,
  history: [],          // последние сессии {date,label,c,t}
});

const Progress = {
  key() { const u = Auth.user(); return K.progress(u ? u.id : 'guest'); },
  get() { return store.get(this.key(), EMPTY_PROGRESS()); },
  set(p) { store.set(this.key(), p); },
  update(fn) { const p = this.get(); fn(p); touchStreak(p); this.set(p); return p; },
  reset() { this.set(EMPTY_PROGRESS()); },

  markCard(id, status) {
    return this.update(p => {
      const prev = p.cards[id];
      p.cards[id] = { status, t: Date.now() };
      if (status === 'known' && (!prev || prev.status !== 'known')) p.points += 2;
    });
  },
  answer(correct, area) {
    return this.update(p => {
      if (correct) { p.answers.c++; p.points += 3; } else { p.answers.w++; }
      if (area === 'write') { if (correct) p.write.c++; else p.write.w++; }
    });
  },
  taskResult(correct) {
    return this.update(p => { if (correct) { p.tasksOk++; p.answers.c++; p.points += 3; } else p.answers.w++; });
  },
  testResult(testId, c, t, label) {
    return this.update(p => {
      const rec = p.tests[testId] || { best: 0, tries: 0, last: null };
      const pct = Math.round(c / t * 100);
      rec.best = Math.max(rec.best, pct);
      rec.tries++;
      rec.last = Date.now();
      p.tests[testId] = rec;
      if (pct >= 80) p.points += 10;
      p.history.push({ date: Date.now(), label, c, t });
      p.history = p.history.slice(-12);
    });
  },
};

function touchStreak(p) {
  const today = new Date().toDateString();
  if (p.lastDay === today) return;
  const yest = new Date(Date.now() - 864e5).toDateString();
  p.streak = (p.lastDay === yest) ? (p.streak || 0) + 1 : 1;
  p.lastDay = today;
}

/* ---------- Статистика для личного кабинета ---------- */
function computeStats() {
  const p = Progress.get();
  const formulas = CARDS.filter(c => c.type === 'formula');
  const known = formulas.filter(f => (p.cards[f.id] || {}).status === 'known');
  const totalAns = p.answers.c + p.answers.w;
  const acc = totalAns ? Math.round(p.answers.c / totalAns * 100) : 0;
  const testsDone = Object.values(p.tests).reduce((s, r) => s + r.tries, 0);
  return {
    p, formulas, known, acc, totalAns, testsDone,
    topics: TOPICS.map(t => {
      const tf = formulas.filter(f => f.topic === t.id);
      const kn = tf.filter(f => (p.cards[f.id] || {}).status === 'known');
      return { ...t, total: tf.length, known: kn.length, pct: tf.length ? Math.round(kn.length / tf.length * 100) : 0 };
    }),
  };
}
