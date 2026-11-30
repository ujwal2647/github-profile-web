const $ = id => document.getElementById(id);
const form = $('searchForm'), input = $('username'), statusEl = $('status');
const profileEl = $('profile'), reposEl = $('repos'), recentEl = $('recent');
const toolbar = $('toolbar'), filterEl = $('filter'), toastEl = $('toast');
const API = 'https://api.github.com/users/';

let allRepos = [];
let sortBy = 'updated';

const LANG_COLORS = {
  JavaScript:'#eaa51d', TypeScript:'#3f8fd6', Python:'#1f9d8f', Java:'#e8604c', HTML:'#e8604c',
  CSS:'#7c4fa3', C:'#6b7a8f', 'C++':'#d6498a', 'C#':'#5fa84a', Go:'#2aa6c9', Rust:'#b5643c',
  PHP:'#8a73c4', Ruby:'#c9403f', Shell:'#5fa84a', Kotlin:'#9a5fd0', Swift:'#f07a3c'
};
const FALLBACK = ['#1f9d8f', '#e8604c', '#7c4fa3', '#3f8fd6', '#5fa84a', '#eaa51d'];
const colorFor = (lang, i) => LANG_COLORS[lang] || FALLBACK[i % FALLBACK.length];

/* ---------- theme ---------- */
const saved = localStorage.getItem('theme');
if (saved) document.documentElement.setAttribute('data-theme', saved);
$('themeToggle').addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

/* ---------- small helpers ---------- */
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  setTimeout(() => toastEl.classList.remove('show'), 2000);
}
function setStatus(html, isError = false) {
  statusEl.className = 'status' + (isError ? ' error' : '');
  statusEl.innerHTML = html;
}
function esc(s) { const d = document.createElement('div'); d.textContent = s ?? ''; return d.innerHTML; }
const fmtDate = iso => new Date(iso).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' });

function countUp(el, target) {
  const start = performance.now(), dur = 900;
  (function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString();
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}

/* ---------- recent searches ---------- */
const getRecent = () => JSON.parse(localStorage.getItem('recent') || '[]');
function saveRecent(name) {
  const list = getRecent().filter(n => n.toLowerCase() !== name.toLowerCase());
  list.unshift(name);
  localStorage.setItem('recent', JSON.stringify(list.slice(0, 5)));
  renderRecent();
}
function renderRecent() {
  recentEl.innerHTML = '';
  const list = getRecent();
  if (!list.length) return;
  recentEl.append('Recent:');
  list.forEach(name => {
    const b = document.createElement('button');
    b.textContent = name;
    b.onclick = () => { input.value = name; findUser(name); };
    recentEl.appendChild(b);
  });
}

/* ---------- fetch (with 10 min cache to save API calls) ---------- */
const CACHE_MS = 10 * 60 * 1000;
function readCache(name) {
  try {
    const c = JSON.parse(localStorage.getItem('cache:' + name.toLowerCase()));
    return c && Date.now() - c.t < CACHE_MS ? c : null;
  } catch { return null; }
}
function writeCache(name, user, repos) {
  try { localStorage.setItem('cache:' + name.toLowerCase(), JSON.stringify({ t: Date.now(), user, repos })); } catch {}
}
function limitMessage(res) {
  const reset = +res.headers.get('x-ratelimit-reset');
  if (!reset) return 'GitHub rate limit reached. Try again in a few minutes.';
  const mins = Math.max(1, Math.ceil((reset * 1000 - Date.now()) / 60000));
  return `GitHub rate limit reached. It resets in about ${mins} minute${mins > 1 ? 's' : ''}. Switching network (e.g. mobile data) also works.`;
}

async function findUser(name) {
  name = name.trim();
  if (!name) return;
  profileEl.classList.add('hidden');
  toolbar.classList.add('hidden');
  reposEl.innerHTML = '';
  setStatus('<span class="spinner"></span>Searching GitHub...');
  try {
    let user, repos;
    const cached = readCache(name);
    if (cached) {
      ({ user, repos } = cached);
    } else {
      const res = await fetch(API + encodeURIComponent(name));
      if (res.status === 404) throw new Error(`No user named "${name}" was found.`);
      if (res.status === 403 || res.status === 429) throw new Error(limitMessage(res));
      if (!res.ok) throw new Error('Something went wrong. Please try again.');
      user = await res.json();
      const rr = await fetch(`${API}${encodeURIComponent(name)}/repos?per_page=30&sort=updated`);
      repos = rr.ok ? await rr.json() : [];
      writeCache(name, user, repos);
    }
    allRepos = repos;
    renderProfile(user);
    filterEl.value = '';
    renderRepos();
    saveRecent(user.login);
    setStatus('');
  } catch (err) {
    setStatus(err instanceof TypeError ? 'Network problem. Check your connection.' : err.message, true);
  }
}

/* ---------- render ---------- */
function renderProfile(u) {
  profileEl.innerHTML = `
    <img class="avatar" src="${u.avatar_url}" alt="${esc(u.login)} avatar">
    <div class="info">
      <h3>${esc(u.name || u.login)}</h3>
      <a class="login" href="${u.html_url}" target="_blank" rel="noopener">@${esc(u.login)}</a>
      <p class="bio">${esc(u.bio) || 'No bio added.'}</p>
      <div class="meta">
        ${u.location ? `<span>📍 ${esc(u.location)}</span>` : ''}
        ${u.company ? `<span>🏢 ${esc(u.company)}</span>` : ''}
        <span>🗓 Joined ${fmtDate(u.created_at)}</span>
      </div>
      <div class="stats">
        <div class="stat"><b data-n="${u.public_repos}">0</b><span>Repos</span></div>
        <div class="stat"><b data-n="${u.followers}">0</b><span>Followers</span></div>
        <div class="stat"><b data-n="${u.following}">0</b><span>Following</span></div>
      </div>
      <div class="actions">
        <a class="btn" href="${u.html_url}" target="_blank" rel="noopener">Open on GitHub</a>
        <button class="btn" id="copyBtn">Copy profile link</button>
      </div>
    </div>`;
  profileEl.classList.remove('hidden');
  toolbar.classList.remove('hidden');
  profileEl.querySelectorAll('[data-n]').forEach(el => countUp(el, +el.dataset.n));
  $('copyBtn').onclick = async () => {
    try { await navigator.clipboard.writeText(u.html_url); toast('Link copied!'); }
    catch { toast('Could not copy link'); }
  };
}

function renderRepos() {
  const q = filterEl.value.trim().toLowerCase();
  let list = allRepos.filter(r => r.name.toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q));
  if (sortBy === 'stars') list.sort((a, b) => b.stargazers_count - a.stargazers_count);
  else if (sortBy === 'forks') list.sort((a, b) => b.forks_count - a.forks_count);
  else list.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

  reposEl.innerHTML = '';
  if (!list.length) {
    reposEl.innerHTML = `<p class="empty">${allRepos.length ? 'No repositories match your filter.' : 'No public repositories yet.'}</p>`;
    return;
  }
  list.forEach((r, i) => {
    const a = document.createElement('a');
    a.className = 'repo';
    a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener';
    a.style.setProperty('--c', colorFor(r.language, i));
    a.style.animationDelay = `${Math.min(i, 10) * 0.06}s`;
    a.innerHTML = `
      <h4>${esc(r.name)}</h4>
      <p>${esc(r.description) || 'No description provided.'}</p>
      <div class="foot">
        ${r.language ? `<span class="lang"><i></i>${esc(r.language)}</span>` : ''}
        <span>★ ${r.stargazers_count}</span><span>⑂ ${r.forks_count}</span>
      </div>`;
    reposEl.appendChild(a);
  });
}

/* ---------- events ---------- */
form.addEventListener('submit', e => { e.preventDefault(); findUser(input.value); });
filterEl.addEventListener('input', renderRepos);
document.querySelectorAll('.sort').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.sort').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  sortBy = btn.dataset.sort;
  renderRepos();
}));
document.querySelectorAll('.suggest button').forEach(b =>
  b.addEventListener('click', () => { input.value = b.dataset.u; findUser(b.dataset.u); }));
document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); input.focus(); }
});

renderRecent();
