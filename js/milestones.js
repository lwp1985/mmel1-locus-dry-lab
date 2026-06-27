// 發展里程碑 view
import { MILESTONES, DOMAINS } from './data/milestones.js';
import { ageMonths } from './growth.js';

const today = () => new Date().toISOString().slice(0, 10);

// 計算某里程碑狀態
function statusOf(ms, rec, nowM) {
  if (rec && rec.achieved) {
    return { key: 'done', label: '已達成', cls: 'st-done' };
  }
  if (nowM >= ms.month) return { key: 'due', label: '適齡待達', cls: 'st-due' };
  if (nowM >= ms.month - 3) return { key: 'soon', label: '即將到', cls: 'st-soon' };
  return { key: 'later', label: `約 ${ms.month} 個月`, cls: 'st-later' };
}

export function renderMilestones(container, data, actions) {
  const dob = data.profile.dob;
  const nowM = ageMonths(dob);
  const done = MILESTONES.filter(m => data.milestones[m.id]?.achieved).length;

  let html = `
    <div class="section-head">
      <h2>🌱 發展里程碑</h2>
      <span class="muted">已達成 ${done} / ${MILESTONES.length}</span>
    </div>
    <div class="progress"><div class="progress-bar" style="width:${(done / MILESTONES.length * 100).toFixed(0)}%"></div></div>
    <p class="hint">剔咗即記錄達成，預設今日，可改日期。比建議月齡早達成會有 ⚡ 標記。</p>
  `;

  for (const [dkey, d] of Object.entries(DOMAINS)) {
    const items = MILESTONES.filter(m => m.domain === dkey).sort((a, b) => a.month - b.month);
    html += `<div class="ms-domain"><h3 style="color:${d.color}">${d.emoji} ${d.label}</h3>`;
    for (const ms of items) {
      const rec = data.milestones[ms.id];
      const st = statusOf(ms, rec, nowM);
      const achieved = !!rec?.achieved;
      const aDate = rec?.date || '';
      // 早達成 badge
      let early = '';
      if (achieved && aDate) {
        const achM = ageMonths(dob, aDate);
        if (achM < ms.month - 0.5) early = `<span class="badge-early">⚡ 早 ${(ms.month - achM).toFixed(1)} 月</span>`;
      }
      html += `
        <div class="ms-item ${achieved ? 'is-done' : ''}">
          <label class="ms-check">
            <input type="checkbox" data-ms="${ms.id}" ${achieved ? 'checked' : ''}>
            <span class="ms-text">${ms.text}</span>
          </label>
          <div class="ms-meta">
            <span class="st-chip ${st.cls}">${st.label}</span>
            ${early}
            ${achieved ? `<input type="date" class="ms-date" data-ms="${ms.id}" value="${aDate}">` : ''}
          </div>
        </div>`;
    }
    html += `</div>`;
  }
  container.innerHTML = html;

  // 事件：剔 checkbox
  container.querySelectorAll('input[type=checkbox][data-ms]').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.ms;
      if (cb.checked) data.milestones[id] = { achieved: true, date: today() };
      else delete data.milestones[id];
      actions.save();
    });
  });
  // 事件：改達成日期
  container.querySelectorAll('input.ms-date').forEach(inp => {
    inp.addEventListener('change', () => {
      const id = inp.dataset.ms;
      if (data.milestones[id]) { data.milestones[id].date = inp.value; actions.save(); }
    });
  });
}
