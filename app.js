/* 背作文 · 考研英语一
 * 纯静态，无框架无构建。数据在 data/*.js，个人记录写 logs/<user>.json。
 */
const OWNER = "EVAER522";
const REPO = "kaoyan-writing";
const BRANCH = "main";
const VER = "20261206a";

const BLOCKS = [].concat(window.TPL_DRAWING || [], window.TPL_CHART || [], window.TPL_LETTER || []);
const GROUP = [
  { key: "drawing", name: "图画作文", hint: "开头段 3 种 + 二三段 3 类" },
  { key: "chart", name: "图表作文", hint: "开头段 7 种 + 成因 + 结尾 2 种" },
  { key: "letter", name: "小作文", hint: "首段 3 种 + 尾段 2 种" }
];

let cfg = readJSON("kw.cfg", { user: "", token: "", daily: 8, users: [] });
let rec = emptyRec();
let cardState = null;   // { id, i, queue }
let tab = "back";

/* ---------- 基础 ---------- */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function readJSON(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add("hidden"), 1800);
}
function emptyRec() {
  return { u: "", updated: 0, card: {}, paper: {}, vocab: {}, fav: {}, favDel: {}, sess: [], brk: null, set: { daily: 8, ts: 0 } };
}
function recKey() { return "kw.rec." + (cfg.user || "anon"); }
function loadRec() {
  rec = readJSON(recKey(), emptyRec());
  rec.u = cfg.user;
  ["card", "paper", "vocab", "fav", "favDel"].forEach(k => { if (!rec[k]) rec[k] = {}; });
  if (!rec.sess) rec.sess = [];
  if (!rec.set) rec.set = { daily: cfg.daily || 8, ts: 0 };
}
function saveRec(touch) {
  if (touch !== false) rec.updated = Date.now();
  writeJSON(recKey(), rec);
  if (touch !== false) schedulePush();
}
function today() { return new Date().toISOString().slice(0, 10); }

/* ---------- 内容工具 ---------- */
function blockById(id) { return BLOCKS.filter(b => b.id === id)[0]; }
function enHTML(s, mask) {
  let out = esc(s).replace(/\{\{([^}]+)\}\}/g, (m, p) => "<em>{" + p + "}</em>");
  if (mask) out = maskEn(out);
  return out;
}
function maskEn(html) {
  return html.split(/(<[^>]+>)/).map(seg => {
    if (seg.charAt(0) === "<") return seg;
    return seg.replace(/[A-Za-z][A-Za-z'’-]*/g, w => (w.length <= 2 ? w : w.charAt(0) + "·".repeat(w.length - 1)));
  }).join("");
}
function blockDone(b) {
  return b.sentences.filter(s => rec.card[b.id + "#" + b.sentences.indexOf(s)] && rec.card[b.id + "#" + b.sentences.indexOf(s)].n > 0).length;
}

/* ---------- 渲染：背诵 ---------- */
let fold = readJSON("kw.fold", null);
function groupStat(key) {
  const bs = BLOCKS.filter(b => b.type === key);
  return {
    all: bs.reduce((a, b) => a + b.sentences.length, 0),
    done: bs.reduce((a, b) => a + blockDone(b), 0)
  };
}
function foldMap() {
  if (fold && typeof fold === "object") return fold;
  // 第一次进来：只展开「背过一点但没背完」的那一类，都没有就展开第一类
  fold = {};
  const g = GROUP.filter(x => { const st = groupStat(x.key); return st.done > 0 && st.done < st.all; })[0] || GROUP[0];
  if (g) fold[g.key] = true;
  writeJSON("kw.fold", fold);
  return fold;
}
function setFold(key, open) {
  const m = foldMap();
  if (open) m[key] = true; else delete m[key];
  writeJSON("kw.fold", m);
}
function renderBack() {
  const v = $("#view");
  if (!cfg.user) return renderWelcome();
  const total = BLOCKS.reduce((a, b) => a + b.sentences.length, 0);
  const done = BLOCKS.reduce((a, b) => a + blockDone(b), 0);
  const fm = foldMap();
  let html = '<div class="progress"><span>共 ' + total + ' 句，已背 ' + done + ' 句</span><span>' + pct(done, total) + '%</span></div>';
  GROUP.forEach(g => {
    const st = groupStat(g.key), op = !!fm[g.key], fin = st.all && st.done >= st.all;
    html += '<section class="grp' + (op ? " on" : "") + '">' +
      '<div class="gh" data-act="fold" data-g="' + g.key + '" role="button" aria-expanded="' + op + '">' +
        '<span class="gn">' + g.name + "</span>" +
        '<span class="gs">' + g.hint + "</span>" +
        '<span class="gt' + (fin ? " fin" : "") + '">' + st.done + "/" + st.all + "</span>" +
        '<i class="gv"></i></div>' +
      '<div class="gbody"><div class="list">';
    BLOCKS.filter(b => b.type === g.key).forEach(b => {
      const dd = blockDone(b), t = b.sentences.length;
      html += '<div class="item" data-act="open" data-id="' + b.id + '">' +
        '<div class="t"><span>' + esc(b.title) + '</span><span class="tag' + (dd >= t ? " ok" : "") + '">' + dd + "/" + t + "</span></div>" +
        '<div class="d">' + esc(b.when || "") + "</div>" +
        (dd ? '<div class="bar"><i style="width:' + pct(dd, t) + '%"></i></div>' : "") + "</div>";
    });
    html += "</div></div></section>";
  });
  v.innerHTML = html;
}
function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }

function renderWelcome() {
  $("#view").innerHTML =
    '<h2>先起个名字</h2>' +
    '<div class="item"><div class="d">名字只用来区分进度，随便填，比如「小李」。换设备时输入同一个名字和同步码就能接着背。</div>' +
    '<label class="f">昵称</label><input id="nameIn" placeholder="小李">' +
    '<div class="row"><button class="btn primary" data-act="setname">开始</button></div></div>' +
    '<div class="hint">数据默认存在本机。想跨设备同步，再到「我的」里填一次 GitHub 令牌。</div>';
}

function openCard(id) {
  cardState = { id: id, i: 0, queue: null };
  drawCard();
}
function drawCard() {
  const b = blockById(cardState.id);
  const s = b.sentences[cardState.i];
  const eg = egFor(b.id, s.en, cardState.i);
  const key = b.id + "#" + cardState.i;
  const r = rec.card[key] || { n: 0, w: 0 };
  const masked = localStorage.getItem("kw.mask") === "1";
  const zhOn = prefOn("kw.zh"), egOn = prefOn("kw.eg");
  const first = cardState.i === 0, last = cardState.i === b.sentences.length - 1;
  const ni = blockIdx(b.id) + 1;
  $("#view").innerHTML =
    '<div class="mini"><span data-act="back">‹ 返回</span>' +
      '<span class="mid">' + esc(b.title) + "　" + (cardState.i + 1) + "/" + b.sentences.length + "</span>" +
      (ni < BLOCKS.length ? '<span data-act="blk" data-d="1">下一组 ›</span>' : "<span></span>") + "</div>" +
    '<div class="dots">' + b.sentences.map(function (x, ix) {
      const on = ix === cardState.i, dn = rec.card[b.id + "#" + ix];
      return '<i data-act="jump" data-i="' + ix + '" class="' + (on ? "on " : "") + (dn ? "done" : "") + '"></i>';
    }).join("") + "</div>" +
    '<div class="card"><div class="en">' + enHTML(s.en, masked) + "</div>" +
    '<div class="zh' + (zhOn ? "" : " hidden") + '">' + esc(s.zh) + "</div>" +
    (s.tips ? '<div class="tips">' + esc(s.tips) + "</div>" : "") +
    (eg ? '<div class="eg' + (egOn ? "" : " hidden") + '">' +
      (eg.tag ? '<div class="egt">真题例句 · ' + esc(eg.tag) + "</div>" : '<div class="egt">真题例句</div>') +
      '<div class="egen">' + eg.html + "</div>" +
      (eg.note ? '<div class="egn">' + esc(eg.note) + "</div>" : "") + "</div>" : "") + "</div>" +
    '<div class="row small"><button class="btn" data-act="zh">' + (zhOn ? "收起中文" : "看中文") + '</button>' + (eg ? '<button class="btn" data-act="eg">' + (egOn ? "收起例句" : "真题例句") + '</button>' : "") + '<button class="btn" data-act="mask">' + (masked ? "恢复原文" : "首字母渐隐") + '</button><button class="btn" data-act="speak">朗读</button><button class="btn" data-act="fav">' + (rec.fav[key] ? "★" : "☆") + "</button></div>" +
    '<div class="row small nav"><button class="btn" data-act="nav" data-d="-1"' + (first ? " disabled" : "") + ">‹ 上一句</button>" +
    '<button class="btn" data-act="all">这一组 ' + b.sentences.length + " 句</button>" +
    '<button class="btn" data-act="nav" data-d="1"' + (last ? " disabled" : "") + ">下一句 ›</button></div>" +
    '<div class="row"><button class="btn bad" data-act="grade" data-g="0">不会</button><button class="btn warn" data-act="grade" data-g="1">模糊</button><button class="btn primary" data-act="grade" data-g="2">会了</button></div>' +
    '<div class="hint">左右滑动 / ←→ 翻句，不计成绩　·　背过 ' + r.n + " 次，错 " + r.w + " 次。没把握选「不会」，本组末尾会再出现一次。</div>";
}
function prefOn(k) { const v = localStorage.getItem(k); return v === null ? true : v === "1"; }
function setPref(k, on) { try { localStorage.setItem(k, on ? "1" : "0"); } catch (e) {} }

function egFor(id, en, i) {
  const e = (window.EG || {})[id];
  if (!e) return null;
  const base = (e.fillAt && e.fillAt[i]) || e.fill || null;
  if (!base) return null;
  let hit = false;
  const html = esc(en).replace(/\{\{([^}]+)\}\}/g, (m, k) => {
    const v = base[k];
    if (v == null) return m;
    hit = true;
    return '<em class="fl">' + esc(v) + "</em>";
  });
  if (!hit || html.indexOf("{{") >= 0) return null;
  return { html: html, tag: e.tag || "", note: e.note || "" };
}
function stepCard(d) {
  if (!cardState) return;
  const b = blockById(cardState.id);
  const i = cardState.i + d;
  if (i < 0) return toast("已经是这一组的第一句");
  if (i >= b.sentences.length) return toast("已经是这一组的最后一句");
  cardState.i = i;
  drawCard();
}
function blockIdx(id) { return BLOCKS.map(b => b.id).indexOf(id); }
function goBlock(d) {
  if (!cardState) return;
  const j = blockIdx(cardState.id) + d;
  if (j < 0) return toast("已经是第一组了");
  if (j >= BLOCKS.length) return toast("已经是最后一组了");
  openCard(BLOCKS[j].id);
}
function showDone() {
  const b = blockById(cardState.id);
  cardState.done = true;
  const j = blockIdx(b.id) + 1;
  const next = j < BLOCKS.length ? BLOCKS[j] : null;
  $("#view").innerHTML =
    '<div class="mini"><span data-act="back">‹ 返回</span><span class="mid">' + esc(b.title) + "　" + b.sentences.length + "/" + b.sentences.length + '</span><span></span></div>' +
    '<div class="card"><div class="en" style="font-size:19px;line-height:1.7">这一组 ' + b.sentences.length + ' 句都过了一轮</div>' +
    '<div class="tips">想再看一遍点「再来一轮」；想接着往后翻，直接进下一组。</div></div>' +
    '<div class="row"><button class="btn" data-act="restart">再来一轮</button>' +
    (next ? '<button class="btn primary" data-act="blk" data-d="1">下一组：' + esc(next.title) + "</button>" : '<button class="btn primary" data-act="back">回到列表</button>') + "</div>"; 
}
function listBlock() {
  const b = blockById(cardState.id);
  const items = b.sentences.map(function (s, i) {
    const r = rec.card[b.id + "#" + i];
    return '<div class="item" data-act="jump" data-i="' + i + '">' +
      '<div class="t"><span>' + (i + 1) + ". " + esc(s.en.replace(/\{[^}]+\}/g, "…").slice(0, 46)) + (s.en.length > 46 ? "…" : "") + "</span>" +
      (r ? '<span class="tag ok">背过</span>' : "") + "</div></div>";
  }).join("");
  showSheet("<h3>" + esc(b.title) + " · " + b.sentences.length + " 句</h3>" +
    '<div class="list">' + items + "</div>" +
    '<div class="hint">点任意一句直接跳过去；跳过去只是看，不计成绩。</div>');
}
function gradeCard(g) {
  const b = blockById(cardState.id), key = b.id + "#" + cardState.i;
  const r = rec.card[key] || { n: 0, w: 0, ts: 0 };
  r.n += 1; if (g === 0) r.w += 1; r.ts = Date.now();
  rec.card[key] = r;
  logSession(1);
  if (g === 0) { cardState.queue = cardState.queue || []; cardState.queue.push(cardState.i); }
  nextCard();
}
function nextCard() {
  const b = blockById(cardState.id);
  if (cardState.queue && cardState.queue.length) { cardState.i = cardState.queue.shift(); return drawCard(); }
  if (cardState.i < b.sentences.length - 1) { cardState.i += 1; return drawCard(); }
  saveRec();
  showDone();
}
function logSession(n) {
  const d = today(), last = rec.sess[rec.sess.length - 1];
  if (last && last.d === d) { last.n += n; last.ts = Date.now(); }
  else rec.sess.push({ d: d, n: n, ts: Date.now() });
  if (rec.sess.length > 300) rec.sess = rec.sess.slice(-300);
  saveRec();
}
function speak(text) {
  if (!window.speechSynthesis) return toast("这台设备不支持朗读");
  const u = new SpeechSynthesisUtterance(text.replace(/\{\{[^}]+\}\}/g, "").replace(/\s+/g, " "));
  u.lang = "en-US"; u.rate = 0.9;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}

/* ---------- 渲染：真题 ---------- */
function renderPapers() {
  const mode = localStorage.getItem("kw.papermode") || "big";
  const P = window.PAPERS || { big: [], small: [] };
  let html = '<div class="row small" style="margin:0 0 14px">' +
    '<button class="btn ' + (mode === "big" ? "primary" : "") + '" data-act="pmode" data-m="big">大作文</button>' +
    '<button class="btn ' + (mode === "small" ? "primary" : "") + '" data-act="pmode" data-m="small">小作文</button></div>';
  if (mode === "big") {
    html += '<div class="list">';
    P.big.slice().reverse().forEach(p => {
      const hasEssay = !!essayOf("big", p.y, "英一");
      html += '<div class="item" data-act="paper" data-y="' + p.y + '">' +
        '<div class="t"><span>' + p.y + "　" + esc(p.theme || "待补") + "</span>" +
        (hasEssay ? '<span class="tag">范文</span>' : "") +
        (p.todo ? '<span class="tag todo">待补</span>' : '<span class="tag ok">' + esc(p.form) + "</span>") + "</div>" +
        '<div class="d">' + (p.stars ? '<i class="star">★' + p.stars + "</i> " : "") + esc(p.point || "题面待补") + "</div></div>";
    });
    html += "</div>";
  } else {
    html += '<div class="list">';
    P.small.slice().reverse().forEach(p => {
      html += '<div class="item" data-act="small" data-y="' + p.y + '">' +
        '<div class="t"><span>' + p.y + "　" + esc(p.type) + "</span>" +
        (essayOf("small", p.y, "英一") ? '<span class="tag">范文</span>' : "") + "</div>" +
        '<div class="d">' + esc(p.theme || "题面待补") + "</div></div>";
    });
    html += "</div>";
  }
  html += '<div class="hint">主题为空的年份是旧题，等从汇总 PDF 逐条录入后再补，不凭印象填。</div>';
  $("#view").innerHTML = html;
}
function essayOf(kind, y, ex) {
  const E = (window.ESSAYS || {})[kind] || [];
  return E.filter(e => String(e.y) === String(y) && (!ex || e.ex === ex))[0] || null;
}
function essayHtml(e, open) {
  if (!e) return '<div class="sec"><h4>讲义范文</h4><p class="hint">这一年的讲义没有给范文，只在题目汇总里有题面。</p></div>';
  const body = e.en.map(p => "<p>" + esc(p) + "</p>").join("") +
    (e.zh ? '<details class="trans"><summary>看译文</summary><p>' + esc(e.zh) + "</p></details>" : "");
  if (open) return '<div class="sec"><h4>讲义范文 · 约 ' + e.words + " 词</h4>" + body + "</div>";
  return '<details class="sec fold"><summary>讲义范文 · 约 ' + e.words + ' 词<i>展开看全文</i></summary>' + body + "</details>";
}
function branchParts(b) {
  const ids = String(b).split(/→|\+/).map(x => x.trim()).filter(Boolean);
  const out = [];
  ids.forEach(id => {
    const last = out[out.length - 1];
    if (last && last.id === id) last.n += 1;
    else out.push({ id: id, n: 1 });
  });
  return out;
}
function branchChips(b) {
  const parts = branchParts(b);
  return parts.map((x, i) => {
    const blk = blockById(x.id);
    const chip = blk
      ? '<span class="chip link" data-act="goslot" data-id="' + x.id + '">' + esc(blk.title) + (x.n > 1 ? " ×" + x.n : "") + "</span>"
      : '<span class="chip">' + esc(x.id) + "</span>";
    return '<span class="step">' + chip + (i < parts.length - 1 ? '<i class="arrow">→</i>' : "") + "</span>";
  }).join("");
}
function sheetNav(title, prev, next, act) {
  return '<div class="snav">' +
    '<button class="btn"' + (prev ? ' data-act="' + act + '" data-y="' + prev.y + '"' : " disabled") + ">" + (prev ? "‹ " + prev.y : "最早") + "</button>" +
    "<b>" + esc(title) + "</b>" +
    '<button class="btn"' + (next ? ' data-act="' + act + '" data-y="' + next.y + '"' : " disabled") + ">" + (next ? next.y + " ›" : "最新") + "</button></div>";
}
function smallSheet(y) {
  const list = (window.PAPERS.small || []).slice().sort((a, b) => a.y - b.y);
  const i = list.map(x => String(x.y)).indexOf(String(y));
  const p = list[i] || { y: y };
  const chips = [p.type].filter(Boolean).map(t => '<span class="chip">' + esc(t) + "</span>").join("");
  showSheet(sheetNav(p.y + " 年 · 小作文", list[i - 1], list[i + 1], "small") +
    '<div class="chips">' + chips + "</div>" +
    '<div class="pt"><b>题目</b>' + esc(p.theme || "题面待补") + "</div>" +
    essayHtml(essayOf("small", y, "英一"), true));
  const b = $("#sheet .sheet-body"); if (b) b.scrollTop = 0;
}
function paperSheet(y) {
  const list = (window.PAPERS.big || []).slice().sort((a, b) => a.y - b.y);
  const i = list.map(x => String(x.y)).indexOf(String(y));
  const p = list[i] || { y: y, form: "待补" };
  const prev = list[i - 1], next = list[i + 1];
  const ex = p.ex || "英一";
  const chips = [p.theme, p.form, ex].filter(Boolean)
    .map(t => '<span class="chip">' + esc(t) + "</span>").join("") +
    (p.branch ? '<span class="chip plain">该用这套模板</span>' + branchChips(p.branch) : "");
  const nav = sheetNav(p.y + " 年 · 大作文", prev, next, "paper");
  showSheet(nav + '<div class="chips">' + chips + "</div>" +
    (p.point ? '<div class="pt"><b>题面</b>' + esc(p.point) + "</div>" : "") +
    '<img class="fig" src="assets/fig/' + p.y + '.jpg" alt="' + esc(p.theme || p.y) + ' 真题图" loading="lazy" data-act="zoom" onerror="this.style.display=\'none\'">' +
    '<div class="hint" style="margin:8px 0 0">点图全屏看细节</div>' +
    essayHtml(essayOf("big", y, ex)));
  const b = $("#sheet .sheet-body"); if (b) b.scrollTop = 0;
}
function zoomImg(src) {
  let o = document.getElementById("zoom");
  if (!o) {
    o = document.createElement("div");
    o.id = "zoom";
    o.addEventListener("click", () => o.classList.add("hidden"));
    document.body.appendChild(o);
  }
  o.innerHTML = '<img src="' + src + '" alt="">';
  o.classList.remove("hidden");
}

/* ---------- 渲染：生词 / 我的 ---------- */
function renderWords() {
  const ws = Object.keys(rec.vocab);
  if (!ws.length) {
    $("#view").innerHTML = '<h2>生词本</h2><div class="item"><div class="d">还空着。背句子时选中一个词或搭配，这里会自动收进来（划词功能在 M3 做）。</div></div>';
    return;
  }
  $("#view").innerHTML = '<h2>生词本 · ' + ws.length + '</h2><div class="list">' +
    ws.map(w => '<div class="item"><div class="t"><span>' + esc(w) + '</span></div>' +
      '<div class="d">' + esc((rec.vocab[w].note || "")) + '</div></div>').join("") + "</div>";
}
function renderMe() {
  $("#view").innerHTML =
    '<h2>我的</h2>' +
    '<div class="item"><div class="t"><span>昵称</span><span class="tag">' + esc(cfg.user || "未设置") + "</span></div>" +
    '<div class="row"><button class="btn" data-act="setname">改昵称</button><button class="btn" data-act="switch">切换用户</button></div></div>' +
    '<div class="item"><div class="t"><span>每天背几句</span></div><input id="dailyIn" type="number" min="1" value="' + (cfg.daily || 8) + '">' +
    '<div class="row"><button class="btn primary" data-act="savedaily">保存</button></div></div>' +
    '<div class="item"><div class="t"><span>同步</span><span class="tag" id="syncState">' + (cfg.token ? "已配置" : "未配置") + "</span></div>" +
    '<label class="f">GitHub 令牌（只存本机）</label><input id="tokIn" type="password" placeholder="github_pat_..." value="' + (cfg.token ? cfg.token : "") + '">' +
    '<div class="hint">fine-grained token，只勾 Contents: Read and write，只选 ' + OWNER + "/" + REPO + "。粘裸字符串，不要带 Bearer 和引号。</div>" +
    '<div class="row"><button class="btn" data-act="savetoken">保存令牌</button><button class="btn primary" data-act="sync">立即同步</button></div></div>' +
    '<div class="item"><div class="t"><span>数据</span></div>' +
    '<div class="row"><button class="btn" data-act="export">导出 JSON</button><button class="btn" data-act="import">导入 JSON</button></div>' +
    '<div class="hint">已记录 ' + Object.keys(rec.card).length + " 张卡、" + Object.keys(rec.vocab).length + " 个生词。版本 " + VER + "</div></div>";
}

/* ---------- 同步 ---------- */
let pushTimer = null;
function schedulePush() {
  if (!cfg.token || !cfg.user) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, 1500);
}
function b64enc(str) { return btoa(unescape(encodeURIComponent(str))); }
function b64dec(b64) { return decodeURIComponent(escape(atob(b64.replace(/\n/g, "")))); }

async function apiGet(path) {
  const r = await fetch("https://api.github.com/repos/" + OWNER + "/" + REPO + "/contents/" + encodeURI(path) + "?ref=" + BRANCH,
    { headers: { Authorization: "token " + cfg.token, Accept: "application/vnd.github+json" }, cache: "no-store" });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("read " + r.status);
  const j = await r.json();
  return { text: b64dec(j.content), sha: j.sha };
}
async function apiPut(path, text, sha, msg) {
  const body = { message: msg, content: b64enc(text), branch: BRANCH };
  if (sha) body.sha = sha;
  const r = await fetch("https://api.github.com/repos/" + OWNER + "/" + REPO + "/contents/" + encodeURI(path),
    { method: "PUT", headers: { Authorization: "token " + cfg.token, Accept: "application/vnd.github+json", "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return r;
}

function mergeRec(a, b) {
  const out = a;
  ["card", "paper", "vocab"].forEach(k => {
    const m = b[k] || {};
    Object.keys(m).forEach(id => {
      const x = out[k][id], y = m[id];
      if (!x || (y.ts || 0) > (x.ts || 0) || ((y.ts || 0) === (x.ts || 0) && (y.n || 0) > (x.n || 0))) out[k][id] = y;
    });
  });
  Object.keys(b.fav || {}).forEach(id => { if (!out.favDel[id] || out.favDel[id] < b.fav[id]) out.fav[id] = Math.max(out.fav[id] || 0, b.fav[id]); });
  Object.keys(b.favDel || {}).forEach(id => { out.favDel[id] = Math.max(out.favDel[id] || 0, b.favDel[id]); });
  Object.keys(out.fav).forEach(id => { if (out.favDel[id] && out.favDel[id] >= out.fav[id]) delete out.fav[id]; });
  const seen = {};
  out.sess = (out.sess || []).concat(b.sess || []).filter(s => (seen[s.ts] ? false : (seen[s.ts] = 1))).sort((x, y) => x.ts - y.ts).slice(-300);
  if (b.brk && (!out.brk || (b.brk.t || 0) > (out.brk.t || 0))) out.brk = b.brk;
  if (b.set && (b.set.ts || 0) > ((out.set && out.set.ts) || 0)) out.set = b.set;
  out.updated = Math.max(out.updated || 0, b.updated || 0);
  return out;
}

async function pull(silent) {
  if (!cfg.token || !cfg.user) { if (!silent) toast("先去「我的」填令牌"); return; }
  const path = "logs/" + cfg.user + ".json";
  try {
    const remote = await apiGet(path);
    if (remote && remote.text) {
      const rj = JSON.parse(remote.text);
      mergeRec(rec, rj);
      writeJSON(recKey(), rec);
      refresh();
    }
    if (!silent) toast("已同步");
  } catch (e) {
    if (!silent) toast("读取失败：" + e.message);
  }
}
async function push(force) {
  if (!cfg.token || !cfg.user) return;
  const path = "logs/" + cfg.user + ".json";
  try {
    let cur = await apiGet(path);
    if (cur && cur.text) { try { mergeRec(rec, JSON.parse(cur.text)); } catch (e) {} }
    saveRecLocalOnly();
    let r = await apiPut(path, JSON.stringify(rec), cur ? cur.sha : null, "sync " + cfg.user + " " + new Date().toISOString());
    if (r.status === 409) {
      cur = await apiGet(path);
      if (cur && cur.text) { try { mergeRec(rec, JSON.parse(cur.text)); } catch (e) {} }
      saveRecLocalOnly();
      r = await apiPut(path, JSON.stringify(rec), cur ? cur.sha : null, "sync(retry) " + cfg.user);
    }
    if (!r.ok && r.status === 401) toast("令牌失效，已转本地模式");
    else if (!r.ok) toast("写入失败 " + r.status);
    else if (force) toast("已上传");
  } catch (e) { if (force) toast("写入失败：" + e.message); }
}
function saveRecLocalOnly() { writeJSON(recKey(), rec); }

/* ---------- 通用 ---------- */
function showSheet(html) { const s = $("#sheet"); $(".sheet-body", s).innerHTML = html; s.classList.remove("hidden"); }
function closeSheet() { $("#sheet").classList.add("hidden"); }
function refresh() {
  if (tab === "back") (cardState ? (cardState.done ? showDone() : drawCard()) : renderBack());
  else if (tab === "papers") renderPapers();
  else if (tab === "words") renderWords();
  else renderMe();
}
function setTab(t) {
  tab = t; cardState = null;
  $$("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === t));
  refresh();
}

/* ---------- 主题 ---------- */
function curTheme() { return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark"; }
var ICON_SUN = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4.1"/><path d="M12 3.4v2.1M12 18.5v2.1M3.4 12h2.1M18.5 12h2.1M5.9 5.9l1.5 1.5M16.6 16.6l1.5 1.5M18.1 5.9l-1.5 1.5M7.4 16.6l-1.5 1.5"/></svg>';
var ICON_MOON = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.4 8.4 0 1 0 10.2 10.2Z"/></svg>';
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  const b = document.getElementById("themeBtn");
  if (b) { b.innerHTML = t === "light" ? ICON_MOON : ICON_SUN; b.title = t === "light" ? "切到深色" : "切到明亮"; }
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute("content", t === "light" ? "#f5f7fb" : "#0e1014");
}

/* ---------- 事件 ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-act],[data-tab]");
  if (!t) { if (e.target.id === "sheet") closeSheet(); return; }
  if (t.dataset.tab) return setTab(t.dataset.tab);
  const a = t.dataset.act;
  if (a === "theme") {
    const n = curTheme() === "light" ? "dark" : "light";
    localStorage.setItem("kw.theme", n);
    applyTheme(n);
    toast(n === "light" ? "明亮模式" : "深色模式");
    return;
  }
  if (a === "fold") {
    const k = t.dataset.g;
    setFold(k, !foldMap()[k]);
    return renderBack();
  }
  if (a === "open") return openCard(t.dataset.id);
  if (a === "back") {
    const b = cardState && blockById(cardState.id);
    if (b) setFold(b.type, true);
    cardState = null; return renderBack();
  }
  if (a === "nav") { return stepCard(+t.dataset.d); }
  if (a === "blk") { return goBlock(+t.dataset.d); }
  if (a === "restart") { cardState.done = false; cardState.i = 0; cardState.queue = null; return drawCard(); }
  if (a === "all") { return listBlock(); }
  if (a === "jump") { cardState.i = +t.dataset.i; closeSheet(); return drawCard(); }
  if (a === "zh") {
    const z = $(".zh");
    if (!z) return;
    const off = z.classList.toggle("hidden");
    setPref("kw.zh", !off);
    t.textContent = off ? "看中文" : "收起中文";
    return;
  }
  if (a === "eg") {
    const e = $(".eg");
    if (!e) return;
    const off = e.classList.toggle("hidden");
    setPref("kw.eg", !off);
    t.textContent = off ? "真题例句" : "收起例句";
    return;
  }
  if (a === "mask") {
    const now = localStorage.getItem("kw.mask") === "1";
    localStorage.setItem("kw.mask", now ? "0" : "1");
    return drawCard();
  }
  if (a === "speak") {
    const b = blockById(cardState.id), s = b.sentences[cardState.i];
    return speak(s.en);
  }
  if (a === "fav") {
    const b = blockById(cardState.id), key = b.id + "#" + cardState.i;
    if (rec.fav[key]) { delete rec.fav[key]; rec.favDel[key] = Date.now(); }
    else { rec.fav[key] = Date.now(); delete rec.favDel[key]; }
    saveRec(); return drawCard();
  }
  if (a === "grade") return gradeCard(+t.dataset.g);
  if (a === "setname") {
    const v = $("#nameIn") ? $("#nameIn").value.trim() : prompt("昵称", cfg.user || "");
    if (!v) return;
    cfg.user = v;
    if (cfg.users.indexOf(v) < 0) cfg.users.push(v);
    writeJSON("kw.cfg", cfg);
    loadRec(); return renderBack();
  }
  if (a === "switch") {
    const list = cfg.users.filter(x => x !== cfg.user);
    const v = prompt("切换到哪个昵称？（已有：" + (list.join("、") || "无") + "）", list[0] || "");
    if (!v) return;
    cfg.user = v; if (cfg.users.indexOf(v) < 0) cfg.users.push(v);
    writeJSON("kw.cfg", cfg); loadRec(); refresh();
    return;
  }
  if (a === "savedaily") {
    cfg.daily = Math.max(1, +($("#dailyIn").value || 8));
    rec.set = { daily: cfg.daily, ts: Date.now() };
    writeJSON("kw.cfg", cfg); saveRec(); return toast("已保存");
  }
  if (a === "savetoken") {
    cfg.token = ($("#tokIn").value || "").trim();
    writeJSON("kw.cfg", cfg);
    renderMe();
    return toast(cfg.token ? "令牌已存本机" : "已清空令牌");
  }
  if (a === "sync") return push(true);
  if (a === "pmode") { localStorage.setItem("kw.papermode", t.dataset.m); return renderPapers(); }
  if (a === "paper") return paperSheet(t.dataset.y);
  if (a === "zoom") return zoomImg(t.getAttribute("src"));
  if (a === "goslot") {
    const id = t.dataset.id;
    closeSheet();
    setTab("back");
    if (blockById(id)) openCard(id);
    return;
  }
  if (a === "small") return smallSheet(t.dataset.y);
  if (a === "export") {
    const blob = new Blob([JSON.stringify(rec, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob); link.download = "kaoyan-" + cfg.user + ".json"; link.click();
    return;
  }
  if (a === "import") {
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json";
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => { try { mergeRec(rec, JSON.parse(rd.result)); saveRec(); refresh(); toast("已导入"); } catch (e) { toast("文件不对"); } };
      rd.readAsText(f);
    };
    inp.click(); return;
  }
});

let swipe = null;
document.getElementById("view").addEventListener("touchstart", e => {
  if (!cardState || e.touches.length !== 1) return;
  swipe = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
document.getElementById("view").addEventListener("touchend", e => {
  if (!cardState || !swipe) return;
  const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y;
  swipe = null;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) stepCard(dx < 0 ? 1 : -1);
}, { passive: true });
document.addEventListener("keydown", e => {
  if (!cardState) return;
  if (e.key === "ArrowRight") stepCard(1);
  if (e.key === "ArrowLeft") stepCard(-1);
});

window.addEventListener("pagehide", () => { if (cfg.token && cfg.user) { saveRecLocalOnly(); push(); } });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && cfg.token) pull(true); });

loadRec();
applyTheme(curTheme());
renderBack();
if (cfg.token) pull(true);