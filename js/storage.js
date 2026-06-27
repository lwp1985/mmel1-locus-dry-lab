// 資料儲存層：localStorage 為主，首次載入用 data/sample-data.json 做種子。
// 提供匯出/匯入 JSON，方便存返入 repo 做備份 / 跨裝置同步。

const STORAGE_KEY = 'zenzai_growth_v1';

// 空白資料結構（萬一連種子都載入唔到時 fallback）
function emptyData() {
  return {
    profile: { name: '臻仔', dob: '2025-01-29', sex: 'male' },
    measurements: [], // { id, date, metric: 'weight'|'height'|'head', value }
    milestones: {},   // { [milestoneId]: { achieved: true, date: 'YYYY-MM-DD' } }
    dailyLogs: [],    // { id, date, time, type, note }
    notes: [],        // { id, date, text, tags: [] }
  };
}

// 補齊缺漏欄位，避免舊資料缺 key
function normalize(data) {
  const base = emptyData();
  return {
    profile: { ...base.profile, ...(data.profile || {}) },
    measurements: data.measurements || [],
    milestones: data.milestones || {},
    dailyLogs: data.dailyLogs || [],
    notes: data.notes || [],
  };
}

// 首次（無 localStorage）時讀取種子檔
async function loadSeed() {
  try {
    const res = await fetch('data/sample-data.json', { cache: 'no-store' });
    if (res.ok) return normalize(await res.json());
  } catch (_) { /* 離線 / file:// 會失敗，當無種子處理 */ }
  return emptyData();
}

// 對外：載入資料（async）
export async function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try { return normalize(JSON.parse(raw)); } catch (_) { /* 壞資料，當無 */ }
  }
  const seed = await loadSeed();
  saveData(seed);
  return seed;
}

// 對外：儲存
export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// 對外：匯出成 JSON 檔下載
export function exportJSON(data) {
  const stamp = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `zenzai-growth-${stamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// 對外：由 File 匯入（回傳 normalize 後資料）
export function importJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try { resolve(normalize(JSON.parse(reader.result))); }
      catch (e) { reject(e); }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

// 對外：清空（回 fallback 空資料）
export function resetData() {
  localStorage.removeItem(STORAGE_KEY);
  const d = emptyData();
  saveData(d);
  return d;
}

// 細 helper：產生 id
export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
