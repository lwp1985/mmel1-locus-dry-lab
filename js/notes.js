// 特別觀察筆記 view：自由文字 + 標籤 + 日期
import { uid } from './storage.js';

const today = () => new Date().toISOString().slice(0, 10);

function escapeHtml(s) {
  return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// 由所有筆記抽出標籤
function allTags(notes) {
  const set = new Set();
  notes.forEach(n => (n.tags || []).forEach(t => set.add(t)));
  return [...set].sort();
}

export function renderNotes(container, data, actions) {
  const filter = container.dataset.filterTag || '';
  const tags = allTags(data.notes);

  const filtered = data.notes
    .filter(n => !filter || (n.tags || []).includes(filter))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const tagChips = tags.map(t =>
    `<button class="tag-chip ${filter === t ? 'active' : ''}" data-tag="${t}">#${t}</button>`).join('');

  const list = filtered.length
    ? filtered.map(n => `
        <div class="note-card">
          <div class="note-top">
            <span class="note-date">${n.date}</span>
            <button class="del-btn" data-del="${n.id}">✕</button>
          </div>
          <div class="note-body">${escapeHtml(n.text).replace(/\n/g, '<br>')}</div>
          <div class="note-tags">${(n.tags || []).map(t => `<span class="tag-sm">#${t}</span>`).join('')}</div>
        </div>`).join('')
    : `<p class="muted">未有筆記。記低臻仔啲特別 / 得意嘅發展啦！</p>`;

  container.innerHTML = `
    <div class="section-head"><h2>📝 特別觀察筆記</h2><span class="muted">${data.notes.length} 條</span></div>
    <form id="note-form" class="card">
      <div class="form-inline">
        <input type="date" id="nt-date" value="${today()}">
        <input type="text" id="nt-tags" placeholder="標籤（用空格分隔，例：語言 得意）" class="grow">
      </div>
      <textarea id="nt-text" rows="3" placeholder="今日觀察到啲咩？" class="full"></textarea>
      <button type="submit" class="btn">儲存筆記</button>
    </form>
    ${tags.length ? `<div class="tag-filter"><button class="tag-chip ${!filter ? 'active' : ''}" data-tag="">全部</button>${tagChips}</div>` : ''}
    <div class="note-list">${list}</div>
  `;

  container.querySelector('#note-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = container.querySelector('#nt-text').value.trim();
    if (!text) return;
    const tagStr = container.querySelector('#nt-tags').value.trim();
    data.notes.push({
      id: uid(),
      date: container.querySelector('#nt-date').value,
      text,
      tags: tagStr ? tagStr.split(/[\s,，]+/).filter(Boolean) : [],
    });
    actions.save();
  });

  container.querySelectorAll('button[data-del]').forEach(b => {
    b.addEventListener('click', () => {
      data.notes = data.notes.filter(n => n.id !== b.dataset.del);
      actions.save();
    });
  });

  container.querySelectorAll('button[data-tag]').forEach(b => {
    b.addEventListener('click', () => {
      container.dataset.filterTag = b.dataset.tag;
      renderNotes(container, data, actions);
    });
  });
}
