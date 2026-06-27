// 生長曲線核心：LMS → z-score / percentile，再用 Chart.js 畫圖
// Chart.js 由 CDN 全域引入 (window.Chart)
import { WHO_BOYS, PERCENTILE_LINES } from './data/who-boys.js';

const MS_PER_DAY = 86400000;
const DAYS_PER_MONTH = 30.4375;

// ── 年齡計算 ─────────────────────────────────────────────
export function ageDays(dob, at = new Date()) {
  const d0 = new Date(dob + 'T00:00:00');
  const d1 = (at instanceof Date) ? at : new Date(at + 'T00:00:00');
  return Math.round((d1 - d0) / MS_PER_DAY);
}
export function ageMonths(dob, at = new Date()) {
  return ageDays(dob, at) / DAYS_PER_MONTH;
}

// 友善年齡字串：X 歲 Y 個月 (Z 日)
export function ageText(dob, at = new Date()) {
  const days = ageDays(dob, at);
  const totalMonths = Math.floor(days / DAYS_PER_MONTH);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const weeks = Math.floor(days / 7);
  let head = '';
  if (years > 0) head += `${years} 歲 `;
  head += `${months} 個月`;
  return `${head}（共 ${days} 日 / ${weeks} 週）`;
}

// ── LMS 取值（整數月之間做線性內插）────────────────────────
function getLMS(table, m) {
  const lo = Math.max(0, Math.min(36, Math.floor(m)));
  const hi = Math.max(0, Math.min(36, Math.ceil(m)));
  const a = table.byMonth[lo];
  const b = table.byMonth[hi];
  const t = hi === lo ? 0 : (m - lo) / (hi - lo);
  const lerp = (x, y) => x + (y - x) * t;
  const L = table.L !== undefined
    ? table.L
    : lerp(a.L, b.L);
  return { L, M: lerp(a.M, b.M), S: lerp(a.S, b.S) };
}

// value -> z
export function zScore(metricKey, m, value) {
  const table = WHO_BOYS[metricKey];
  const { L, M, S } = getLMS(table, m);
  if (Math.abs(L) < 1e-7) return Math.log(value / M) / S;
  return (Math.pow(value / M, L) - 1) / (L * S);
}

// z -> value（畫參考線用）
function valueAtZ(metricKey, m, z) {
  const table = WHO_BOYS[metricKey];
  const { L, M, S } = getLMS(table, m);
  if (Math.abs(L) < 1e-7) return M * Math.exp(S * z);
  return M * Math.pow(1 + L * S * z, 1 / L);
}

// 標準常態 CDF（Abramowitz–Stegun 近似）
function normalCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  let p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

// value -> percentile (0-100, 一位小數)
export function percentile(metricKey, m, value) {
  const z = zScore(metricKey, m, value);
  return Math.round(normalCdf(z) * 1000) / 10;
}

// 友善 percentile 標籤
export function percentileLabel(metricKey, m, value) {
  const p = percentile(metricKey, m, value);
  return `P${p}`;
}

// ── Chart.js 繪圖 ────────────────────────────────────────
// charts 快取，re-render 前先 destroy 避免疊圖
const chartRegistry = {};

export function renderGrowthChart(canvas, metricKey, measurements, dob) {
  if (!window.Chart) return;
  const table = WHO_BOYS[metricKey];

  // 該 metric 嘅資料點（轉成 月齡 vs 數值）
  const points = measurements
    .filter(x => x.metric === metricKey)
    .map(x => ({ x: ageMonths(dob, x.date), y: Number(x.value), date: x.date }))
    .sort((a, b) => a.x - b.x);

  // x 軸範圍：由 0 到（現齡 +2，最多 36）
  const nowM = ageMonths(dob);
  const maxX = Math.min(36, Math.ceil(Math.max(nowM, points.length ? points[points.length - 1].x : 0)) + 2);

  // 參考線：每整數月一點
  const refDatasets = PERCENTILE_LINES.map(line => {
    const data = [];
    for (let m = 0; m <= maxX; m++) data.push({ x: m, y: valueAtZ(metricKey, m, line.z) });
    return {
      label: `P${line.p}`,
      data,
      borderColor: line.color,
      borderDash: line.dash,
      borderWidth: line.p === 50 ? 2 : 1,
      pointRadius: 0,
      fill: false,
      tension: 0.3,
      order: 2,
    };
  });

  const childDataset = {
    label: table.label,
    data: points,
    borderColor: '#1565c0',
    backgroundColor: '#1565c0',
    borderWidth: 2.5,
    pointRadius: 4,
    pointHoverRadius: 6,
    fill: false,
    tension: 0.2,
    order: 1,
  };

  if (chartRegistry[metricKey]) chartRegistry[metricKey].destroy();

  chartRegistry[metricKey] = new window.Chart(canvas.getContext('2d'), {
    type: 'line',
    data: { datasets: [childDataset, ...refDatasets] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'nearest', intersect: false },
      scales: {
        x: {
          type: 'linear',
          title: { display: true, text: '月齡（月）' },
          min: 0, max: maxX,
          ticks: { stepSize: maxX > 18 ? 3 : 2 },
        },
        y: { title: { display: true, text: `${table.label}（${table.unit}）` } },
      },
      plugins: {
        legend: { labels: { boxWidth: 18, font: { size: 11 } } },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              if (ctx.dataset.label === table.label) {
                const p = percentile(metricKey, ctx.parsed.x, ctx.parsed.y);
                return `${table.label}: ${ctx.parsed.y}${table.unit}　(P${p})`;
              }
              return `${ctx.dataset.label}: ${ctx.parsed.y.toFixed(1)}${table.unit}`;
            },
          },
        },
      },
    },
  });
}
