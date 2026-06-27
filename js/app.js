// 主程式：載入資料、導航路由、總覽 / 生長 / 設定 view
import { loadData, saveData, exportJSON, importJSON, resetData, uid } from './storage.js';
import { ageText, ageMonths, percentile, renderGrowthChart } from './growth.js';
import { WHO_BOYS } from './data/who-boys.js';
import { MILESTONES } from './data/milestones.js';
import { renderMilestones } from './milestones.js';
import { renderDailyLog } from './dailylog.js';
import { renderNotes } from './notes.js';

const NAV = [
  { key: 'overview',   label: '總覽',   emoji: '🏠' },
  { key: 'growth',     label: '生長',   emoji: '📈' },
  { key: 'milestones', label: '里程碑', emoji: '🌱' },
  { key: 'daily',      label: '每日記錄', emoji: '📅' },
  { key: 'notes',      label: '觀察筆記', emoji: '📝' },
  { key: 'settings',   label: '設定',   emoji: '⚙️' },
];

const today = () => new Date().toISOString().slice(0, 10);
let DATA = null;
let current = 'overview';

const app = document.getElementById('view');
const navBar = document.getElementById('nav');

const actions = {
  save() { saveData(DATA); render(); },
  uid,
};

function render() {
  // 導航高亮
  navBar.innerHTML = NAV.map(n =>
    `<button class="nav-btn ${n.key === current ? 'active' : ''}" data-nav="${n.key}">
       <span class="nav-emoji">${n.emoji}</span><span class="nav-label">${n.label}</span>
     </button>`).join('');
  navBar.querySelectorAll('button[data-nav]').forEach(b =>
    b.addEventListener('click', () => { current = b.dataset.nav; render(); }));

  // header 名 + 年齡
  document.getElementById('hdr-name').textContent = `👶 ${DATA.profile.name}`;
  document.getElementById('hdr-age').textContent = ageText(DATA.profile.dob);

  app.removeAttribute('data-view-date');
  app.removeAttribute('data-filter-tag');

  ({
    overview: renderOverview,
    growth: renderGrowth,
    milestones: renderMilestones,
    daily: renderDailyLog,
    notes: renderNotes,
    settings: renderSettings,
  })[current](app, DATA, actions);
}

// ── 總覽 ─────────────────────────────────────────────
function latestMeasure(metric) {
  const items = DATA.measurements.filter(m => m.metric === metric)
    .sort((a, b) => b.date.localeCompare(a.date));
  return items[0] || null;
}

function renderOverview(container) {
  const dob = DATA.profile.dob;
  const cards = Object.keys(WHO_BOYS).map(key => {
    const t = WHO_BOYS[key];
    const m = latestMeasure(key);
    if (!m) return `<div class="stat"><div class="stat-label">${t.label}</div><div class="stat-val muted">未記錄</div></div>`;
    const p = percentile(key, ageMonths(dob, m.date), Number(m.value));
    return `<div class="stat">
        <div class="stat-label">${t.label}</div>
        <div class="stat-val">${m.value}<span class="stat-unit">${t.unit}</span></div>
        <div class="stat-sub">P${p}　·　${m.date}</div>
      </div>`;
  }).join('');

  const doneMs = MILESTONES.filter(x => DATA.milestones[x.id]?.achieved).length;

  // 近 7 日每日記錄
  const cut = new Date(); cut.setDate(cut.getDate() - 7);
  const cutStr = cut.toISOString().slice(0, 10);
  const recentLogs = DATA.dailyLogs.filter(l => l.date >= cutStr).length;

  const recentNotes = [...DATA.notes].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const notesHtml = recentNotes.length
    ? recentNotes.map(n => `<div class="mini-note"><span class="note-date">${n.date}</span> ${escapeHtml(n.text).slice(0, 80)}</div>`).join('')
    : `<p class="muted">未有筆記</p>`;

  container.innerHTML = `
    <div class="profile-card card">
      <div class="avatar">👶</div>
      <div>
        <h2>${DATA.profile.name}</h2>
        <div class="muted">出生：${dob}　·　男</div>
        <div class="age-big">${ageText(dob)}</div>
      </div>
    </div>
    <div class="stat-grid">${cards}</div>
    <div class="grid-2">
      <div class="card">
        <h3>🌱 里程碑進度</h3>
        <div class="big-num">${doneMs} <span class="muted">/ ${MILESTONES.length}</span></div>
        <div class="progress"><div class="progress-bar" style="width:${(doneMs / MILESTONES.length * 100).toFixed(0)}%"></div></div>
      </div>
      <div class="card">
        <h3>📅 近 7 日記錄</h3>
        <div class="big-num">${recentLogs} <span class="muted">條</span></div>
      </div>
    </div>
    <div class="card">
      <h3>📝 最近觀察</h3>
      ${notesHtml}
    </div>
  `;
}

// ── 生長 ─────────────────────────────────────────────
function renderGrowth(container) {
  const metric = container.dataset.metric || 'weight';
  const dob = DATA.profile.dob;
  const t = WHO_BOYS[metric];

  const tabs = Object.keys(WHO_BOYS).map(k =>
    `<button class="subtab ${k === metric ? 'active' : ''}" data-metric="${k}">${WHO_BOYS[k].label}</button>`).join('');

  const rows = DATA.measurements.filter(m => m.metric === metric)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(m => {
      const p = percentile(metric, ageMonths(dob, m.date), Number(m.value));
      return `<tr><td>${m.date}</td><td>${m.value} ${t.unit}</td><td>P${p}</td>
        <td><button class="del-btn" data-del="${m.id}">✕</button></td></tr>`;
    }).join('');

  container.innerHTML = `
    <div class="section-head"><h2>📈 生長曲線</h2></div>
    <div class="subtabs">${tabs}</div>
    <form id="m-form" class="card form-inline">
      <input type="date" id="m-date" value="${today()}">
      <input type="number" step="0.01" id="m-val" placeholder="${t.label}（${t.unit}）" class="grow" required>
      <button type="submit" class="btn">記錄</button>
    </form>
    <div class="card chart-wrap"><canvas id="growth-canvas"></canvas></div>
    <div class="card">
      <table class="data-table">
        <thead><tr><th>日期</th><th>${t.label}</th><th>百分位</th><th></th></tr></thead>
        <tbody>${rows || '<tr><td colspan="4" class="muted">未有記錄</td></tr>'}</tbody>
      </table>
    </div>
  `;

  renderGrowthChart(container.querySelector('#growth-canvas'), metric, DATA.measurements, dob);

  container.querySelectorAll('button[data-metric]').forEach(b =>
    b.addEventListener('click', () => { container.dataset.metric = b.dataset.metric; renderGrowth(container); }));

  container.querySelector('#m-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = parseFloat(container.querySelector('#m-val').value);
    if (isNaN(val)) return;
    DATA.measurements.push({ id: uid(), date: container.querySelector('#m-date').value, metric, value: val });
    saveData(DATA);
    renderGrowth(container);
  });

  container.querySelectorAll('button[data-del]').forEach(b =>
    b.addEventListener('click', () => {
      DATA.measurements = DATA.measurements.filter(m => m.id !== b.dataset.del);
      saveData(DATA);
      renderGrowth(container);
    }));
}

// ── 設定 ─────────────────────────────────────────────
function renderSettings(container) {
  const p = DATA.profile;
  container.innerHTML = `
    <div class="section-head"><h2>⚙️ 設定</h2></div>
    <form id="profile-form" class="card">
      <h3>個人資料</h3>
      <label>名稱<input type="text" id="p-name" value="${escapeAttr(p.name)}"></label>
      <label>出生日期<input type="date" id="p-dob" value="${p.dob}"></label>
      <label>性別
        <select id="p-sex">
          <option value="male" ${p.sex === 'male' ? 'selected' : ''}>男</option>
          <option value="female" ${p.sex === 'female' ? 'selected' : ''}>女</option>
        </select>
      </label>
      <p class="hint">註：生長曲線參考線目前用 WHO 男童標準。</p>
      <button type="submit" class="btn">儲存</button>
    </form>
    <div class="card">
      <h3>資料備份</h3>
      <p class="hint">匯出 JSON 可存返入 repo 做備份 / 跨裝置同步；匯入會覆蓋目前資料。</p>
      <div class="btn-row">
        <button class="btn" id="exp-btn">⬇️ 匯出 JSON</button>
        <label class="btn btn-ghost">⬆️ 匯入 JSON<input type="file" id="imp-file" accept="application/json" hidden></label>
      </div>
    </div>
    <div class="card danger">
      <h3>危險操作</h3>
      <button class="btn btn-danger" id="reset-btn">🗑️ 清空所有資料</button>
    </div>
  `;

  container.querySelector('#profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    DATA.profile = {
      name: container.querySelector('#p-name').value.trim() || '寶寶',
      dob: container.querySelector('#p-dob').value,
      sex: container.querySelector('#p-sex').value,
    };
    actions.save();
  });

  container.querySelector('#exp-btn').addEventListener('click', () => exportJSON(DATA));

  container.querySelector('#imp-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { DATA = await importJSON(file); saveData(DATA); render(); alert('匯入成功！'); }
    catch (_) { alert('匯入失敗：檔案格式唔啱。'); }
  });

  container.querySelector('#reset-btn').addEventListener('click', () => {
    if (confirm('確定清空所有資料？此動作無法復原。建議先匯出備份。')) {
      DATA = resetData(); render();
    }
  });
}

// ── 共用小工具 ────────────────────────────────────────
function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function escapeAttr(s) { return escapeHtml(s); }

// ── 啟動 ─────────────────────────────────────────────
(async function init() {
  DATA = await loadData();
  render();
})();
