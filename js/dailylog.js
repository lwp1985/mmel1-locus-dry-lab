// 每日記錄 view：飲食 / 睡眠 / 大小便 / 其他
import { uid } from './storage.js';

const TYPES = {
  feed:   { label: '飲食', emoji: '🍼' },
  sleep:  { label: '睡眠', emoji: '😴' },
  diaper: { label: '大小便', emoji: '🚼' },
  other:  { label: '其他', emoji: '📝' },
};

const today = () => new Date().toISOString().slice(0, 10);
const nowTime = () => new Date().toTimeString().slice(0, 5);

export function renderDailyLog(container, data, actions) {
  // 當前檢視日期（記喺 container dataset，預設今日）
  const viewDate = container.dataset.viewDate || today();

  const typeOpts = Object.entries(TYPES)
    .map(([k, v]) => `<option value="${k}">${v.emoji} ${v.label}</option>`).join('');

  const dayLogs = data.dailyLogs
    .filter(l => l.date === viewDate)
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

  let list = dayLogs.length
    ? dayLogs.map(l => `
        <div class="log-row">
          <span class="log-time">${l.time || '--:--'}</span>
          <span class="log-type">${TYPES[l.type]?.emoji || ''} ${TYPES[l.type]?.label || l.type}</span>
          <span class="log-note">${escapeHtml(l.note || '')}</span>
          <button class="del-btn" data-del="${l.id}">✕</button>
        </div>`).join('')
    : `<p class="muted">呢日暫時冇記錄。</p>`;

  container.innerHTML = `
    <div class="section-head"><h2>📅 每日記錄</h2></div>
    <form id="log-form" class="card form-inline">
      <input type="date" id="lg-date" value="${viewDate}">
      <input type="time" id="lg-time" value="${nowTime()}">
      <select id="lg-type">${typeOpts}</select>
      <input type="text" id="lg-note" placeholder="備註（例：飲咗 180ml）" class="grow">
      <button type="submit" class="btn">加入</button>
    </form>
    <div class="day-nav">
      <button class="btn-ghost" id="prev-day">‹ 前一日</button>
      <strong>${viewDate}</strong>
      <button class="btn-ghost" id="next-day">後一日 ›</button>
    </div>
    <div class="log-list">${list}</div>
  `;

  const form = container.querySelector('#log-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const entry = {
      id: uid(),
      date: container.querySelector('#lg-date').value,
      time: container.querySelector('#lg-time').value,
      type: container.querySelector('#lg-type').value,
      note: container.querySelector('#lg-note').value.trim(),
    };
    data.dailyLogs.push(entry);
    container.dataset.viewDate = entry.date;
    actions.save();
  });

  container.querySelectorAll('button[data-del]').forEach(b => {
    b.addEventListener('click', () => {
      data.dailyLogs = data.dailyLogs.filter(l => l.id !== b.dataset.del);
      actions.save();
    });
  });

  container.querySelector('#prev-day').addEventListener('click', () => {
    container.dataset.viewDate = shiftDate(viewDate, -1);
    renderDailyLog(container, data, actions);
  });
  container.querySelector('#next-day').addEventListener('click', () => {
    container.dataset.viewDate = shiftDate(viewDate, 1);
    renderDailyLog(container, data, actions);
  });
}

function shiftDate(dateStr, delta) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
}

function escapeHtml(s) {
  return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
