// 發展里程碑定義（參考 WHO / CDC 兒童發展里程碑）
// domain: gross(大動作) / fine(精細動作) / language(語言) / social(社交認知)
// month: 一般建議達到嘅月齡（中位參考，唔係硬指標）
// 臻仔發展快，dashboard 會自動標示「比建議月齡早達成」。

export const DOMAINS = {
  gross:    { label: '大動作',   emoji: '🤸', color: '#42a5f5' },
  fine:     { label: '精細動作', emoji: '✋', color: '#ab47bc' },
  language: { label: '語言',     emoji: '🗣️', color: '#ef5350' },
  social:   { label: '社交認知', emoji: '🧠', color: '#66bb6a' },
};

export const MILESTONES = [
  // ── 0–6 個月 ──
  { id: 'g_headup',     domain: 'gross',    month: 2,  text: '俯臥時抬起頭' },
  { id: 's_smile',      domain: 'social',   month: 2,  text: '會對人笑（社交性微笑）' },
  { id: 'l_coo',        domain: 'language', month: 3,  text: '發出咕咕聲 / 笑出聲' },
  { id: 'f_grasp',      domain: 'fine',     month: 3,  text: '會張開手掌、抓住放入手嘅嘢' },
  { id: 'g_rollover',   domain: 'gross',    month: 4,  text: '由俯臥反身去仰臥' },
  { id: 'f_reach',      domain: 'fine',     month: 4,  text: '主動伸手抓玩具' },
  { id: 's_mirror',     domain: 'social',   month: 5,  text: '對鏡中自己有反應' },
  { id: 'g_sit_support',domain: 'gross',    month: 6,  text: '有支撐下坐穩' },
  { id: 'l_babble',     domain: 'language', month: 6,  text: '牙牙學語（ba-ba、da-da）' },

  // ── 6–12 個月 ──
  { id: 'g_sit_alone',  domain: 'gross',    month: 8,  text: '唔使扶都坐得穩' },
  { id: 'f_transfer',   domain: 'fine',     month: 8,  text: '把玩具由一隻手交去另一隻手' },
  { id: 's_strangerfear',domain: 'social',  month: 8,  text: '認生（怕陌生人）' },
  { id: 'g_crawl',      domain: 'gross',    month: 9,  text: '識爬行' },
  { id: 'f_pincer',     domain: 'fine',     month: 9,  text: '用拇指食指夾細嘢（鉗形抓握）' },
  { id: 'l_mama',       domain: 'language', month: 10, text: '叫「媽媽 / 爸爸」（未必有所指）' },
  { id: 'g_pullstand',  domain: 'gross',    month: 10, text: '扶住嘢企起身' },
  { id: 's_wave',       domain: 'social',   month: 10, text: '識揮手 bye-bye / 拍手' },
  { id: 'g_cruise',     domain: 'gross',    month: 11, text: '扶住傢俬橫行' },
  { id: 'l_word1',      domain: 'language', month: 12, text: '講到第一個有意思嘅字' },
  { id: 'f_release',    domain: 'fine',     month: 12, text: '識主動放低 / 掉嘢' },

  // ── 12–18 個月 ──
  { id: 'g_standalone', domain: 'gross',    month: 12, text: '唔扶都企到一陣' },
  { id: 'g_walk',       domain: 'gross',    month: 13, text: '自己行到幾步' },
  { id: 's_point',      domain: 'social',   month: 14, text: '用手指嘢表達需要 / 興趣' },
  { id: 'l_words3',     domain: 'language', month: 15, text: '識講 3 個或以上單字' },
  { id: 'f_cup',        domain: 'fine',     month: 15, text: '識自己揸杯飲水' },
  { id: 'g_stoop',      domain: 'gross',    month: 16, text: '蹲低再企返起身' },
  { id: 's_imitate',    domain: 'social',   month: 16, text: '模仿大人做家務 / 動作' },
  { id: 'f_scribble',   domain: 'fine',     month: 16, text: '識揸筆亂畫' },
  { id: 'l_followcmd',  domain: 'language', month: 17, text: '聽得明簡單指令（例：俾我）' },
  { id: 'g_walkwell',   domain: 'gross',    month: 18, text: '行得穩、好少跌' },
  { id: 'f_spoon',      domain: 'fine',     month: 18, text: '識用匙羮自己食' },
  { id: 'l_words10',    domain: 'language', month: 18, text: '識講 10 個或以上單字' },
  { id: 's_pretend',    domain: 'social',   month: 18, text: '開始扮嘢玩（餵公仔食嘢）' },

  // ── 18–24 個月 ──
  { id: 'g_run',        domain: 'gross',    month: 20, text: '識走（跑）' },
  { id: 'f_tower',      domain: 'fine',     month: 20, text: '疊到 3–4 嚿積木' },
  { id: 'l_twoword',    domain: 'language', month: 22, text: '識講兩個字組合（例：要奶奶）' },
  { id: 'g_stairs',     domain: 'gross',    month: 22, text: '扶住扶手上落樓梯' },
  { id: 's_namebody',   domain: 'social',   month: 22, text: '識指出身體部位（眼、鼻）' },
  { id: 'l_words50',    domain: 'language', month: 24, text: '詞彙約 50 個或以上' },
  { id: 'g_kick',       domain: 'gross',    month: 24, text: '識踢波' },
  { id: 'f_turnpage',   domain: 'fine',     month: 24, text: '一頁頁揭書' },
  { id: 's_parallel',   domain: 'social',   month: 24, text: '同其他小朋友並排玩' },

  // ── 24–30 個月 ──
  { id: 'g_jump',       domain: 'gross',    month: 27, text: '雙腳跳離地' },
  { id: 'l_sentence',   domain: 'language', month: 28, text: '講到簡短句子' },
  { id: 'f_tower6',     domain: 'fine',     month: 28, text: '疊到 6 嚿或以上積木' },
  { id: 's_name',       domain: 'social',   month: 30, text: '識講自己個名' },
];
