/* 词库 + 划词 · 依赖 data/phrases.js 与 app.js 暴露的全局函数（rec/saveRec/esc/speak/toast 等） */
(function () {
  var P = (window.PHRASES || []).slice();
  var phrQ = "";
  var cur = { text: "", hits: [] };
  var shownAt = 0, curTok = 0;

  function norm(s) {
    return String(s).toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[^a-z' ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  var IDX = P.map(function (p) {
    return { p: p, k: norm(p.en) };
  }).sort(function (a, b) { return b.k.length - a.k.length; });

  /* ---------- 离线词典（按需加载 data/dict.js，约 610KB / gzip 270KB） ---------- */
  var DICT = null, dictWaiters = [], dictTries = 0;
  function parseDict(raw) {
    var map = {}, lines = String(raw).split("\n");
    for (var i = 0; i < lines.length; i++) {
      var k = lines[i].indexOf("\t");
      if (k < 1) continue;
      map[lines[i].slice(0, k)] = { w: lines[i].slice(0, k), zh: lines[i].slice(k + 1) };
    }
    return map;
  }
  function flushDict(ok) {
    var w = dictWaiters; dictWaiters = [];
    for (var i = 0; i < w.length; i++) w[i](ok);
  }
  function ensureDict(cb) {
    if (DICT) return cb(true);
    if (dictTries >= 3) return cb(false);
    dictWaiters.push(cb);
    if (dictWaiters.length > 1) return;
    dictTries++;
    var s = document.createElement("script");
    s.src = "data/dict.js?v=20261206d" + (dictTries > 1 ? "&r=" + dictTries : "");
    s.onload = function () {
      DICT = window.DICT_RAW ? parseDict(window.DICT_RAW) : null;
      flushDict(!!DICT);
    };
    s.onerror = function () { DICT = null; flushDict(false); };
    document.head.appendChild(s);
  }
  function wordsOf(text) {
    var t = String(text).toLowerCase().replace(/[^a-z'-]+/g, " ").trim();
    return t ? t.split(/\s+/) : [];
  }
  function cleanWord(w) { return String(w).replace(/^['-]+|['-]+$/g, ""); }
  function lemmas(w) {
    var out = [w], sfx = [["ies", "y"], ["s", ""], ["es", ""], ["es", "e"], ["ed", ""],
      ["ed", "e"], ["ing", ""], ["ing", "e"], ["ly", ""], ["er", ""], ["est", ""]];
    for (var i = 0; i < sfx.length; i++) {
      var a = sfx[i][0];
      if (w.length - a.length >= 3 && w.slice(-a.length) === a) out.push(w.slice(0, -a.length) + sfx[i][1]);
    }
    return out;
  }
  var INFLECT = /的(复数|过去式|过去分词|现在分词|第三人称单数)/;
  function dictOne(w) {
    var exact = DICT[w];
    if (exact && !INFLECT.test(exact.zh)) return exact;
    var cand = lemmas(w);
    for (var i = 1; i < cand.length; i++) {
      var hit = DICT[cand[i]];
      if (hit && !INFLECT.test(hit.zh)) return hit;
    }
    return exact || null;
  }
  function dictHit(text) {
    if (!DICT) return null;
    var ws = wordsOf(text);
    if (ws.length !== 1) return null;
    var w = cleanWord(ws[0]);
    return DICT[w] || DICT[w.replace(/'s$/, "")] || dictOne(w) || null;
  }
  function dictWords(text) {
    if (!DICT) return [];
    var ws = wordsOf(text), out = [], seen = {};
    for (var i = 0; i < ws.length && out.length < 8; i++) {
      var w = cleanWord(ws[i]), hit = dictOne(w);
      if (!hit || seen[w]) continue;
      seen[w] = 1; out.push(hit);
    }
    return out;
  }

  function injectStyle() {
    if (document.getElementById("wpStyle")) return;
    var css = [
      "#wp{position:fixed;left:0;right:0;bottom:0;z-index:60;background:var(--card);color:var(--txt);",
      "border-top:1px solid var(--line);",
      "border-radius:18px 18px 0 0;padding:14px 16px calc(14px + env(safe-area-inset-bottom));",
      "box-shadow:var(--shadow-lg);transform:translateY(115%);transition:transform .18s ease}",
      "#wp.on{transform:translateY(0)}",
      "#wp .wph{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--dim);margin-bottom:6px}",
      "#wp .wph b{color:var(--txt);font-weight:500}",
      "#wp .hit{padding:8px 0;border-bottom:1px solid var(--line)}",
      "#wp .hit:last-of-type{border-bottom:0}",
      "#wp .hen{font-size:16px;font-weight:600;line-height:1.4}",
      "#wp .hzh{font-size:13px;color:var(--txt-2);margin-top:2px}",
      "#wp .htag{font-size:11px;color:var(--accent-2);margin-left:6px;font-weight:400}",
      "#wp .wrow{display:flex;gap:8px;margin-top:12px}",
      "#wp .wrow button{flex:1;padding:9px 6px;border-radius:12px;border:1px solid var(--line);",
      "background:var(--card-2);color:var(--txt);font-size:13px;font-family:inherit}",
      "#wp .wrow button.pri{background:var(--accent-grad);border-color:transparent;color:#fff;font-weight:600}",
      ".phr-q{width:100%;padding:10px 12px;border-radius:12px;border:1px solid var(--line);",
      "background:var(--input);color:var(--txt);font-size:15px;font-family:inherit}",
      ".phr-g{margin:18px 0 6px;font-size:13px;color:var(--dim);letter-spacing:.02em}",
      ".phr-i{display:flex;align-items:flex-start;gap:10px;padding:11px 0;border-bottom:1px solid var(--line)}",
      ".phr-i .b{flex:1;min-width:0}",
      ".phr-i .pe{font-size:15px;line-height:1.45;word-break:break-word}",
      ".phr-i .pz{font-size:13px;color:var(--dim);margin-top:3px}",
      ".phr-i .pm{font-size:11px;color:var(--dim-2);margin-top:3px}",
      ".phr-i .st{background:none;border:0;font-size:19px;line-height:1;padding:2px 4px;color:var(--warn)}",
      ".phr-k{display:inline-block;font-size:11px;padding:1px 6px;border-radius:6px;margin-right:6px;vertical-align:1px}",
      ".phr-k.k1{background:var(--accent-weak);color:var(--accent-2)}",
      ".phr-k.k2{background:var(--ok-bg);color:var(--ok)}",
      ".phr-k.k3{background:var(--panel);color:var(--txt-2)}"
    ].join("");
    var s = document.createElement("style");
    s.id = "wpStyle";
    s.textContent = css;
    document.head.appendChild(s);
  }

  /* ---------- 查词：完全命中在前，其次包含关系 ---------- */
  function lookup(text) {
    var t = norm(text);
    if (!t || t.length < 2) return [];
    var exact = [], part = [], seen = {};
    for (var i = 0; i < IDX.length; i++) {
      var it = IDX[i], k = it.k;
      if (k.length < 3) continue;
      var bucket = null;
      if (k === t) bucket = exact;
      else if ((" " + t + " ").indexOf(" " + k + " ") > -1) bucket = part;
      else if (t.length >= 4 && (" " + k + " ").indexOf(" " + t + " ") > -1) bucket = part;
      if (!bucket) continue;
      var key = it.p.en.toLowerCase();
      if (seen[key]) continue;
      seen[key] = 1;
      bucket.push(it.p);
    }
    return exact.concat(part).slice(0, 5);
  }

  /* ---------- 划词面板 ---------- */
  function panel() {
    var el = document.getElementById("wp");
    if (el) return el;
    el = document.createElement("div");
    el.id = "wp";
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      e.stopPropagation();
      var b = e.target.closest("button");
      if (!b) return;
      var a = b.getAttribute("data-w");
      if (a === "close") return hide();
      if (a === "say") return speak(cur.text);
      if (a === "save") return saveWord(cur.text, cur.hits);
    });
    return el;
  }
  function hide() { curTok++; var e = document.getElementById("wp"); if (e) e.classList.remove("on"); }
  function saveWord(text, hits) {
    var key = hits.length ? hits[0].en : String(text).trim();
    var note = hits.length ? hits[0].zh
      : (cur.dict ? cur.dict.zh : (cur.multi ? cur.multi : "（未收录，待补释义）"));
    rec.vocab[key] = { note: note, ts: Date.now(), src: "划词" };
    saveRec();
    toast("已收进生词本");
    hide();
  }
  function hitHtml(en, tag, zh) {
    return '<div class="hit"><div class="hen">' + esc(en) +
      (tag ? '<span class="htag">' + esc(tag) + "</span>" : "") +
      '</div><div class="hzh">' + esc(zh) + "</div></div>";
  }

  function paint(text, hits, stage) {
    var el = panel();
    var h = '<div class="wph"><span>选中：<b>' + esc(String(text).slice(0, 40)) +
      "</b></span><span>点空白处关闭</span></div>";
    hits.forEach(function (p) {
      h += hitHtml(p.en, p.k + "·" + p.y, p.zh);
    });
    if (stage === "loading") {
      h += '<div class="hit"><div class="hzh">查词典…</div></div>';
    } else if (stage === "dict") {
      cur.dict = dictHit(text);
      if (cur.dict) {
        h += hitHtml(cur.dict.w, "词典", cur.dict.zh);
      } else {
        var ws = dictWords(text);
        if (ws.length) {
          h += '<div class="hit"><div class="hzh" style="font-size:12px">逐词释义</div></div>';
          cur.multi = ws.map(function (d) { return d.w + " " + d.zh.slice(0, 22); }).join("；");
          ws.forEach(function (d) { h += hitHtml(d.w, "", d.zh); });
        } else {
          h += '<div class="hit"><div class="hzh">词典里没有这个词（只收了站内文本的词）。可以收进生词本，释义以后补。</div></div>';
        }
      }
    } else if (stage === "fail") {
      h += '<div class="hit"><div class="hzh">词典文件没加载成功（网络抖了一下），再划一次试试。</div></div>';
    } else if (!hits.length) {
      h += '<div class="hit"><div class="hzh">这不是词库里的搭配，查词典…</div></div>';
    }
    h += '<div class="wrow"><button data-w="say">朗读</button>' +
      '<button class="pri" data-w="save">加入生词本</button>' +
      '<button data-w="close">关闭</button></div>';
    el.innerHTML = h;
    el.classList.add("on");
    shownAt = Date.now();
  }

  function show(text) {
    injectStyle();
    var hits = lookup(text);
    var tk = ++curTok;
    cur = { text: text, hits: hits, dict: null, multi: "" };
    paint(text, hits, hits.length ? "" : "loading");
    if (!hits.length) ensureDict(function (ok) { if (tk === curTok) paint(text, hits, ok ? "dict" : "fail"); });
  }

  function textFromSelection() {
    var sel = window.getSelection && window.getSelection();
    if (!sel || sel.rangeCount === 0) return "";
    return String(sel).replace(/\s+/g, " ").trim();
  }
  function inCard(node) {
    var el = node && (node.nodeType === 3 ? node.parentNode : node);
    return !!(el && el.closest && el.closest(".card"));
  }
  function onUp(e) {
    if (e.target && e.target.closest && e.target.closest("#wp")) return;
    var sel = window.getSelection && window.getSelection();
    if (!sel || !sel.anchorNode) return;
    var text = textFromSelection();
    if (text.length < 2 || text.length > 80) return;
    if (!inCard(sel.anchorNode)) return;
    setTimeout(function () { show(text); }, 60);
  }
  document.addEventListener("mouseup", onUp);
  document.addEventListener("touchend", onUp);
  // 点面板以外的地方收起（刚弹出 300ms 内不响应，避免同一次点选立刻关掉）
  document.addEventListener("click", function (e) {
    var p = document.getElementById("wp");
    if (!p || !p.classList.contains("on")) return;
    if (Date.now() - shownAt < 300) return;
    if (e.target.closest && e.target.closest("#wp")) return;
    hide();
  }, true);

  /* ---------- 词库页 ---------- */
  function kcls(k) { return k === "核心" ? "k1" : (k === "扩展" ? "k3" : "k2"); }

  function matchList() {
    var q = phrQ.trim().toLowerCase();
    if (!q) return P;
    return P.filter(function (p) {
      return p.en.toLowerCase().indexOf(q) > -1 || p.zh.indexOf(q) > -1;
    });
  }

  function listHTML() {
    var list = matchList();
    if (!list.length) {
      return '<div class="hint" style="margin-top:16px">没找到。换个词试试，或到背诵页划词收录。</div>';
    }
    var groups = {}, order = [], html = "";
    list.forEach(function (p) {
      if (!groups[p.top]) { groups[p.top] = []; order.push(p.top); }
      groups[p.top].push(p);
    });
    order.forEach(function (t) {
      html += '<div class="phr-g">' + esc(t) + " · " + groups[t].length + "</div>";
      groups[t].forEach(function (p) {
        var star = rec.vocab[p.en] ? "★" : "☆";
        html += '<div class="phr-i" data-say="' + esc(p.en) + '"><div class="b">' +
          '<div class="pe"><span class="phr-k ' + kcls(p.k) + '">' + esc(p.k) + "</span>" + esc(p.en) + "</div>" +
          '<div class="pz">' + esc(p.zh) + "</div>" +
          '<div class="pm">' + p.y + " 年 · " + esc(p.ex) + "</div></div>" +
          '<button class="st" data-star="' + esc(p.en) + '">' + star + "</button></div>";
      });
    });
    return html;
  }

  function renderPhr() {
    var view = document.getElementById("view");
    view.innerHTML = '<h2>词库<span id="phrN" style="float:right;font-weight:400;font-size:13px">' + matchList().length + " 条</span></h2>" +
      '<input class="phr-q" id="phrQ" placeholder="搜中文或英文，如 满意度 / benefit" value="' + esc(phrQ) + '">' +
      '<div id="phrList">' + listHTML() + "</div>";
  }

  function addTab() {
    var nav = document.getElementById("tabs");
    if (!nav || nav.querySelector('[data-tab="phr"]')) return;
    var b = document.createElement("button");
    b.setAttribute("data-tab", "phr");
    b.textContent = "词库";
    var words = nav.querySelector('[data-tab="words"]');
    nav.insertBefore(b, words);
  }

  /* ---------- 接管 ---------- */
  function boot() {
    injectStyle();
    addTab();
    // 首屏稳定后预载词典，第一次划词就不用等
    setTimeout(function () { ensureDict(function () {}); }, 2500);

    var _refresh = window.refresh;
    window.refresh = function () {
      if (typeof tab !== "undefined" && tab === "phr") return renderPhr();
      return _refresh();
    };

    // 只更新列表，不重建输入框，避免打字时元素被替换导致输入中断
    document.getElementById("view").addEventListener("input", function (e) {
      if (e.target.id !== "phrQ") return;
      phrQ = e.target.value;
      var box = document.getElementById("phrList");
      if (box) box.innerHTML = listHTML();
      var n = document.getElementById("phrN");
      if (n) n.textContent = matchList().length + " 条";
    });

    document.getElementById("view").addEventListener("click", function (e) {
      var st = e.target.closest("[data-star]");
      if (st) {
        e.stopPropagation();
        var en = st.getAttribute("data-star");
        if (rec.vocab[en]) delete rec.vocab[en];
        else {
          var p = P.filter(function (x) { return x.en === en; })[0];
          rec.vocab[en] = { note: p ? p.zh : "", ts: Date.now(), src: "词库" };
        }
        saveRec();
        st.textContent = rec.vocab[en] ? "★" : "☆";
        return;
      }
      var row = e.target.closest("[data-say]");
      if (row) return speak(row.getAttribute("data-say"));
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();