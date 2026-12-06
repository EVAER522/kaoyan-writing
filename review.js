/* 审题训练：选方案 / 选措施 → 对照讲义版本判分并给理由
   依赖 data/review.js（window.REVIEW）、data/phrases.js（主题词）、app.js 的全局函数 */
(function () {
  var R = (window.REVIEW || []).slice();
  var st = null;

  function esc0(s) { return window.esc ? esc(s) : String(s); }

  function topOf(y, ex) {
    var P = window.PHRASES || [];
    for (var i = 0; i < P.length; i++) if (String(P[i].y) === String(y) && P[i].ex === ex) return P[i].top;
    return "";
  }

  function injectStyle() {
    if (document.getElementById("rvStyle")) return;
    var css = [
      "#sheet .sheet-body{max-height:84vh;overflow:auto;-webkit-overflow-scrolling:touch}",
      ".rv-sub{font-size:13px;color:var(--dim);margin:-4px 0 14px}",
      ".rv-sec{font-size:13px;font-weight:600;color:var(--txt);margin:18px 0 8px}",
      ".rv-opts{display:flex;flex-wrap:wrap;gap:8px}",
      ".rv-opt{display:flex;flex-direction:column;gap:2px;padding:9px 11px;border:1px solid var(--line);",
      "border-radius:12px;background:var(--card-2);color:var(--txt);font-size:14px;line-height:1.3;",
      "text-align:left;font-family:inherit;min-width:104px;transition:border-color .16s,background .16s}",
      ".rv-opt small{font-size:11px;color:var(--dim)}",
      ".rv-opt.on{border-color:var(--accent-line);background:var(--accent-weak)}",
      ".rv-opt.ok{border-color:var(--ok-line);background:var(--ok-bg)}",
      ".rv-opt.no{border-color:var(--bad-line);background:var(--bad-bg)}",
      ".rv-opt.miss{border-color:var(--warn-line);background:var(--warn-bg)}",
      ".rv-opt .mk{font-size:11px}",
      ".rv-why{margin:10px 0 0;padding:0;list-style:none}",
      ".rv-why li{font-size:12px;color:var(--txt-2);padding:6px 0;border-bottom:1px dashed var(--line);line-height:1.5}",
      ".rv-why b{color:var(--txt)}",
      ".rv-act{display:flex;gap:8px;margin:20px 0 6px}",
      ".rv-act button{flex:1;padding:11px;border-radius:12px;border:1px solid var(--line);background:var(--card);",
      "color:var(--txt);font-size:14px;font-family:inherit}",
      ".rv-act button.pri{background:var(--accent-grad);border-color:transparent;color:#fff;font-weight:600}",
      ".rv-score{margin-top:14px;padding:10px 12px;border-radius:12px;background:var(--panel);font-size:14px;color:var(--txt)}",
      ".rv-score i{font-style:normal;color:var(--dim);font-size:12px;display:block;margin-top:4px}",
      ".rv-item{display:flex;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid var(--line)}",
      ".rv-item .b{flex:1;min-width:0}",
      ".rv-item .t1{font-size:15px}",
      ".rv-item .t2{font-size:12px;color:var(--dim);margin-top:3px}"
    ].join("");
    var s = document.createElement("style");
    s.id = "rvStyle";
    s.textContent = css;
    document.head.appendChild(s);
  }

  /* ---------- 真题页加一个「审题」入口 ---------- */
  function segHtml(mode) {
    return '<div class="row small" style="margin:0 0 14px">' +
      '<button class="btn ' + (mode === "big" ? "primary" : "") + '" data-act="pmode" data-m="big">大作文</button>' +
      '<button class="btn ' + (mode === "small" ? "primary" : "") + '" data-act="pmode" data-m="small">小作文</button>' +
      '<button class="btn ' + (mode === "rv" ? "primary" : "") + '" data-act="pmode" data-m="rv">审题</button></div>';
  }

  function renderReviewList() {
    var list = R.slice().sort(function (a, b) { return b.y - a.y; });
    var html = segHtml("rv") +
      '<div class="hint" style="margin:0 0 12px">选完三个方案和两个措施再提交，对照的是讲义原版的取舍。</div><div class="list">';
    list.forEach(function (r) {
      var done = rec.paper["rv" + r.y + r.ex];
      html += '<div class="item" data-act="rvopen" data-y="' + r.y + '" data-ex="' + r.ex + '">' +
        '<div class="t"><span>' + r.y + " 年 · " + r.ex + "　" + esc0(topOf(r.y, r.ex)) + "</span>" +
        (done ? '<span class="tag ok">' + done.ok + "/" + (done.total || 5) + "</span>" : '<span class="tag">未做</span>') + "</div>" +
        '<div class="d">七选三 + 五选' + (r.mn === 1 ? "一（讲义只标了一条）" : "二") + "</div></div>";
    });
    return html + "</div>";
  }

  var _renderPapers = window.renderPapers;
  window.renderPapers = function () {
    var mode = localStorage.getItem("kw.papermode") || "big";
    var view = document.getElementById("view");
    if (mode === "rv") { view.innerHTML = renderReviewList(); return; }
    _renderPapers();
    var row = view.querySelector(".row.small");
    if (row && !row.querySelector('[data-m="rv"]')) {
      var b = document.createElement("button");
      b.className = "btn";
      b.setAttribute("data-act", "pmode");
      b.setAttribute("data-m", "rv");
      b.textContent = "审题";
      row.appendChild(b);
    }
  };

  /* ---------- 训练面板 ---------- */
  function optBtn(kind, idx, o, sel, done) {
    var cls = "rv-opt";
    var mk = "";
    if (done) {
      var isSel = !!sel[idx];
      if (isSel && o.pick) { cls += " ok"; mk = "对"; }
      else if (isSel && !o.pick) { cls += " no"; mk = "多选"; }
      else if (!isSel && o.pick) { cls += " miss"; mk = "漏选"; }
    } else if (sel[idx]) cls += " on";
    return '<button class="' + cls + '" data-rv="' + kind + '" data-i="' + idx + '">' +
      "<span>" + esc0(o.name) + "</span><small>" + o.k + (mk ? " · " + mk : "") + "</small></button>";
  }

  function whyList(items, sel, done) {
    if (!done) return "";
    var li = "";
    items.forEach(function (o, i) {
      if (!o.reason) return;
      li += "<li><b>" + o.k + " " + esc0(o.name) + "</b>　" + esc0(o.reason) + "</li>";
    });
    return li ? '<ul class="rv-why">' + li + "</ul>" : "";
  }

  function draw() {
    var r = st.r, kind = st.kind;
    var plans = r.plans, meas = r.meas;
    var hitP = plans.filter(function (o, i) { return o.pick && st.sel.p[i]; }).length;
    var hitM = meas.filter(function (o, i) { return o.pick && st.sel.m[i]; }).length;
    var allP = plans.filter(function (o) { return o.pick; }).length;
    var allM = meas.filter(function (o) { return o.pick; }).length;
    var h = '<h3 style="margin:0 0 4px">' + r.y + " 年 · " + r.ex + " · 审题训练</h3>" +
      '<div class="rv-sub">' + esc0(topOf(r.y, r.ex)) + "　先自己判断，再对讲义</div>" +
      '<div class="rv-sec">① 七选三：这三个论证方案你会用</div><div class="rv-opts">';
    plans.forEach(function (o, i) { h += optBtn("p", i, o, st.sel.p, st.done); });
    h += "</div>" + whyList(plans, st.sel.p, st.done) +
      '<div class="rv-sec">② 五选' + (r.mn === 1 ? "一" : "二") + "："+ (r.mn === 1 ? "这一个" : "这两个") +"措施你会写</div><div class=\"rv-opts\">";
    meas.forEach(function (o, i) { h += optBtn("m", i, o, st.sel.m, st.done); });
    h += "</div>" + whyList(meas, st.sel.m, st.done);
    if (st.done) {
      var extra = 0;
      plans.forEach(function (o, i) { if (st.sel.p[i] && !o.pick) extra++; });
      meas.forEach(function (o, i) { if (st.sel.m[i] && !o.pick) extra++; });
      h += '<div class="rv-score">方案 ' + hitP + "/" + allP + "　措施 " + hitM + "/" + allM +
        "<i>" + (extra ? "多选了 " + extra + " 项，多选也是失分点" : "没有多选，判断干净") + "</i></div>";
      h += '<div class="rv-act"><button data-rv="again">再做一遍</button><button class="pri" data-rv="close">收起</button></div>';
    } else {
      h += '<div class="rv-act"><button data-rv="submit">提交对照</button><button data-rv="close">取消</button></div>';
    }
    var body = document.querySelector("#sheet .sheet-body");
    body.innerHTML = h;
    document.getElementById("sheet").classList.remove("hidden");
  }

  function openBy(y, ex) {
    var r = null;
    for (var i = 0; i < R.length; i++) {
      if (String(R[i].y) === String(y) && R[i].ex === ex) { r = R[i]; break; }
    }
    if (!r) return;
    st = { r: r, sel: { p: {}, m: {} }, done: false };
    draw();
  }

  var _paperSheet = window.paperSheet;

  function hitOf(y) {
    for (var i = 0; i < R.length; i++) if (String(R[i].y) === String(y)) return R[i];
    return null;
  }

  window.paperSheet = function (y) {
    var mode = localStorage.getItem("kw.papermode") || "big";
    var hit = hitOf(y);
    if (mode === "rv" && hit) return openBy(hit.y, hit.ex);
    if (_paperSheet) _paperSheet(y);
    if (!hit) return;
    // 普通详情页顶部加一个入口，交代这年有讲义版审题
    var body = document.querySelector("#sheet .sheet-body");
    if (!body || body.querySelector("[data-act='rvopen']")) return;
    var b = document.createElement("span");
    b.className = "chip cta";
    b.setAttribute("data-act", "rvopen");
    b.setAttribute("data-y", hit.y);
    b.setAttribute("data-ex", hit.ex);
    b.textContent = "审题：七选三 + 五选二";
    var chips = body.querySelector(".chips");
    if (chips) chips.appendChild(b);
    else body.insertBefore(b, body.firstChild);
  };

  injectStyle();

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-rv],[data-act='rvopen']");
    if (!t) return;
    if (t.getAttribute("data-act") === "rvopen") {
      e.stopPropagation();
      return openBy(t.getAttribute("data-y"), t.getAttribute("data-ex"));
    }
    var a = t.getAttribute("data-rv");
    e.stopPropagation();
    if (a === "close") return document.getElementById("sheet").classList.add("hidden");
    if (a === "again") { st.sel = { p: {}, m: {} }; st.done = false; return draw(); }
    if (a === "submit") {
      st.done = true;
      var r = st.r;
      var ok = r.plans.filter(function (o, i) { return o.pick && st.sel.p[i]; }).length +
        r.meas.filter(function (o, i) { return o.pick && st.sel.m[i]; }).length;
      rec.paper["rv" + r.y + r.ex] = { n: 1, ok: ok, total: 3 + r.meas.filter(function (o) { return o.pick; }).length, ts: Date.now() };
      saveRec();
      if ((localStorage.getItem("kw.papermode") || "") === "rv" && window.renderPapers) window.renderPapers();
      return draw();
    }
    if (a === "p" || a === "m") {
      if (st.done) return;
      var i = +t.getAttribute("data-i");
      var box = a === "p" ? st.sel.p : st.sel.m;
      box[i] = !box[i];
      return draw();
    }
  }, true);
})();