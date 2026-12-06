#!/usr/bin/env python3
"""重建 data/dict.js：只收站内文本出现过的词，保证词典小、加载快。

用法：
    python3 tools/build_dict.py            # 自动下载 ECDICT（约 63MB，缓存在 /tmp）

为什么只收站内词：划词只发生在站内文本上，站内没有的词根本选不到；
全量考试词表（1.5 万词）gzip 后仍有 270KB，弱网首查要等 8 秒以上。
站内词表约 950 词 / 43KB，预载后查词零等待。新增范文后重跑本脚本即可。
"""
import csv
import json
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ECDICT = "/tmp/ecdict.csv"
URL = "https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv"
SOURCES = [
    "data/tpl-drawing.js", "data/tpl-chart.js", "data/tpl-letter.js",
    "data/phrases.js", "data/papers.js", "data/review.js",
    "app.js", "review.js", "wordbook.js", "index.html", "README.md",
]
SUFFIX = [("ies", "y"), ("es", ""), ("s", ""), ("ed", ""), ("ed", "e"),
          ("ing", ""), ("ing", "e"), ("ly", ""), ("er", ""), ("est", "")]


def ensure_ecdict():
    if os.path.exists(ECDICT) and os.path.getsize(ECDICT) > 10_000_000:
        return
    subprocess.check_call(["curl", "-sL", "--max-time", "600", "-o", ECDICT, URL])


def main():
    ensure_ecdict()
    text = ""
    for f in SOURCES:
        p = os.path.join(ROOT, f)
        if os.path.exists(p):
            text += open(p, encoding="utf-8").read() + "\n"
    words = {w.lower().strip("'-") for w in re.findall(r"[A-Za-z][A-Za-z'-]{1,24}", text)}
    need = set(words)
    for w in words:                                  # 加上词形还原候选，便于查复数/分词
        for a, b in SUFFIX:
            if len(w) - len(a) >= 3 and w.endswith(a):
                need.add(w[: -len(a)] + b)

    found = {}
    with open(ECDICT, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            w = (row.get("word") or "").strip().lower()
            if w not in need:
                continue
            tr = (row.get("translation") or "").strip()
            if not tr:
                continue
            segs = [s.strip() for s in tr.split("\\n") if s.strip() and not s.strip().startswith("[")]
            if not segs:
                continue
            zh = re.sub(r"\s+", " ", segs[0])
            if len(zh) > 64:
                zh = zh[:64].rstrip("，,;； ")
            found[w] = zh

    raw = "\n".join("%s\t%s" % (k, v) for k, v in sorted(found.items()))
    out = os.path.join(ROOT, "data/dict.js")
    with open(out, "w", encoding="utf-8") as f:
        f.write("/* 离线词典：本应用内容出现的 %d 个词（含词形还原），每行 词<TAB>释义，"
                "由 tools/build_dict.py 生成 */\nwindow.DICT_RAW=%s;\n"
                % (len(found), json.dumps(raw, ensure_ascii=False)))
    print("words=%d size=%dKB -> %s" % (len(found), os.path.getsize(out) // 1024, out))


if __name__ == "__main__":
    main()