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
    s.src = "data/dict.js?v=20261206a" + (dictTries > 1 ? "&r=" + dictTries : "");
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
  function dictHit(text) {
    if (!DICT) return null;
    var ws = wordsOf(text);
    if (ws.length !== 1) return null;
    var w = cleanWord(ws[0]);
    return DICT[w] || DICT[w.replace(/'s$/, "")] || null;
  }
  function dictWords(text) {
    if (!DICT) return [];
    var ws = wordsOf(text), out = [], seen = {};
    for (var i = 0; i < ws.length && out.length < 8; i++) {
      var w = cleanWord(ws[i]), hit = DICT[w];
      if (!hit || seen[w]) continue;
      seen[w] = 1; out.push(hit);
    }
    return out;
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
    var note = hits.length ? hits[0].zh : (cur.dict ? cur.dict.zh : "（未收录，待补释义）");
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
      h += '<div class="hit"><div class="hzh" style="color:#94a3b8">查词典…</div></div>';
    } else if (stage === "dict") {
      cur.dict = dictHit(text);
      if (cur.dict) {
        h += hitHtml(cur.dict.w, "词典", cur.dict.zh);
      } else {
        var ws = dictWords(text);
        if (ws.length) {
          h += '<div class="hit"><div class="hzh" style="color:#94a3b8;font-size:12px">逐词释义</div></div>';
          ws.forEach(function (d) { h += hitHtml(d.w, "", d.zh); });
        } else {
          h += '<div class="hit"><div class="hzh">本地词典里也没有这个词。收进生词本，等释义补上。</div></div>';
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
    cur = { text: text, hits: hits, dict: null };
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