/* ===== DATA LOADING ===== */
let _cache = null;

async function loadData() {
  if (_cache) return _cache;
  try {
    const [questions, chapters, formulas] = await Promise.all([
      fetch('data/questions.json').then(r => r.json()),
      fetch('data/chapters.json').then(r => r.json()),
      fetch('data/formulas.json').then(r => r.json()),
    ]);
    _cache = { questions, chapters, formulas };
    return _cache;
  } catch (e) {
    console.error('Failed to load data', e);
    throw e;
  }
}

/* ===== PROGRESS (localStorage) ===== */
const Progress = {
  _key: 'fizika_progress',
  _sessKey: 'fizika_sessions',

  getAll() {
    return JSON.parse(localStorage.getItem(this._key) || '[]');
  },
  add(entry) {
    const all = this.getAll();
    all.push({ ...entry, ts: Date.now() });
    localStorage.setItem(this._key, JSON.stringify(all));
  },
  getSessions() {
    return JSON.parse(localStorage.getItem(this._sessKey) || '[]');
  },
  addSession(sess) {
    const all = this.getSessions();
    all.unshift({ ...sess, ts: Date.now() });
    localStorage.setItem(this._sessKey, JSON.stringify(all.slice(0, 50)));
  },
  reset() {
    localStorage.removeItem(this._key);
    localStorage.removeItem(this._sessKey);
  },
  getStats() {
    const all = this.getAll();
    const total = all.length;
    const correct = all.filter(e => e.correct).length;
    return { total, correct, pct: total > 0 ? Math.round(correct / total * 100) : 0 };
  },
  getByChapter() {
    const all = this.getAll();
    const map = {};
    for (const e of all) {
      if (!map[e.chapter_id]) map[e.chapter_id] = { total: 0, correct: 0 };
      map[e.chapter_id].total++;
      if (e.correct) map[e.chapter_id].correct++;
    }
    return map;
  }
};

/* ===== QUIZ STATE (sessionStorage) ===== */
const QuizState = {
  get() { return JSON.parse(sessionStorage.getItem('fizika_quiz') || 'null'); },
  set(s) { sessionStorage.setItem('fizika_quiz', JSON.stringify(s)); },
  clear() { sessionStorage.removeItem('fizika_quiz'); }
};

/* ===== NAVBAR ACTIVE STATE ===== */
function setNavActive() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link[data-page]').forEach(a => {
    a.classList.toggle('active', a.dataset.page === page);
  });
}

/* ===== NAVBAR TOGGLE ===== */
function initNavbar() {
  setNavActive();
  const toggler = document.getElementById('navToggler');
  const collapse = document.getElementById('navCollapse');
  if (toggler && collapse) {
    toggler.addEventListener('click', () => {
      const open = collapse.classList.toggle('open');
      toggler.setAttribute('aria-expanded', open);
    });
    // Close on outside click
    document.addEventListener('click', e => {
      if (!toggler.contains(e.target) && !collapse.contains(e.target)) {
        collapse.classList.remove('open');
        toggler.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

/* ===== CHAPTER COLORS / ICONS ===== */
const CHAPTER_COLORS = {
  mehanika: { bg: '#dbeafe', color: '#1d4ed8', icon: '⚙️' },
  hidromehanika: { bg: '#cffafe', color: '#0e7490', icon: '💧' },
  termodinamika: { bg: '#fee2e2', color: '#b91c1c', icon: '🌡️' },
  elektricitet_magnetizam: { bg: '#fef3c7', color: '#b45309', icon: '⚡' },
  titranje_valovi: { bg: '#d1fae5', color: '#047857', icon: '〰️' },
  optika: { bg: '#e9d5ff', color: '#6d28d9', icon: '🔭' },
  moderna_fizika: { bg: '#f3f4f6', color: '#1f2937', icon: '⚛️' },
};

function chapterStyle(id) {
  return CHAPTER_COLORS[id] || { bg: '#f1f5f9', color: '#334155', icon: '📖' };
}

/* ===== DIFFICULTY LABEL ===== */
function diffLabel(d) {
  return d === 'lako' ? 'Lako' : d === 'srednje' ? 'Srednje' : 'Teško';
}
function diffClass(d) {
  return d === 'lako' ? 'diff-lako' : d === 'srednje' ? 'diff-srednje' : 'diff-tesko';
}

/* ===== PERCENTAGE COLOR ===== */
function pctClass(pct) {
  if (pct >= 70) return 'text-success';
  if (pct >= 50) return 'text-warning';
  return 'text-danger';
}
function pctBarClass(pct) {
  if (pct >= 70) return 'progress-bar-success';
  if (pct >= 50) return 'progress-bar-warning';
  return 'progress-bar-danger';
}

/* ===== SHARED NAV HTML ===== */
function navHTML(base = '') {
  return `
  <a href="#main" class="skip-link">Preskoči na sadržaj</a>
  <nav class="navbar" role="navigation" aria-label="Glavna navigacija">
    <div class="container">
      <div class="navbar-inner">
        <a href="${base}index.html" class="navbar-brand" aria-label="Fizika Matura – Početna">
          ⚛️ FizUči
        </a>
        <button class="navbar-toggler" id="navToggler" aria-expanded="false" aria-controls="navCollapse" aria-label="Otvori izbornik">
          ☰
        </button>
        <div class="navbar-collapse" id="navCollapse">
          <ul class="navbar-nav" role="list">
            <li><a class="nav-link" href="${base}index.html" data-page="index.html">🏠 Početna</a></li>
            <li><a class="nav-link" href="${base}poglavlja.html" data-page="poglavlja.html">📚 Poglavlja</a></li>
            <li><a class="nav-link" href="${base}formule.html" data-page="formule.html">🧮 Formule</a></li>
            <li><a class="nav-link" href="${base}kviz.html" data-page="kviz.html">❓ Kviz</a></li>
            <li><a class="nav-link" href="${base}minimum.html" data-page="minimum.html">✅ Min. za 3</a></li>
            <li><a class="nav-link" href="${base}matura.html" data-page="matura.html">🗂️ Matura PDF</a></li>
            <li><a class="nav-link" href="${base}napredak.html" data-page="napredak.html">📊 Napredak</a></li>
          </ul>
        </div>
      </div>
    </div>
  </nav>`;
}

/* ===== FOOTER HTML ===== */
function footerHTML(base = '') {
  return `
  <footer role="contentinfo">
    <div class="container">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:1rem;">
        <div>
          <div class="footer-brand">⚛️ FizUči</div>
          <div style="font-size:.85rem;">Priprema za državnu maturu iz fizike</div>
          <div class="footer-links">
            <a href="${base}minimum.html">Minimum za 3</a>
            <a href="${base}napredak.html">Moj napredak</a>
            <a href="${base}kviz.html">Pokreni kviz</a>
          </div>
        </div>
        <div style="font-size:.83rem;text-align:right;">
          <div>🇭🇷 Hrvatska &bull; Fizika &bull; Matura 2025</div>
        </div>
      </div>
    </div>
  </footer>`;
}

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', initNavbar);
