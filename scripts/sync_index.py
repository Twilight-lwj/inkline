#!/usr/bin/env python3
"""幂等同步 index.html 内联的 tokens / css / js 副本。

仅使用 Python 标准库。内联正文与外部文件比较时统一忽略首尾空白（strip），
写入时以单个换行连接标记注释，重复运行结果字节级稳定。
"""
from pathlib import Path
import argparse
import sys

ROOT = Path(__file__).resolve().parents[1]
M_TOK = "/* ===== tokens/inkline.tokens.css（内联，确保单文件离线/静态托管可直接打开） ===== */"
M_CSS = "/* ===== css/inkline.css ===== */"
M_JS = "/* ===== js/inkline.js（内联） ===== */"


def extract_inline(html: str):
    for marker in (M_TOK, M_CSS, M_JS):
        if html.count(marker) != 1:
            raise ValueError(f"标记必须且只能出现一次: {marker}")
    first_style_body = html.split(M_TOK, 1)[1].split("</style>", 1)[0]
    tok_part, css_part = first_style_body.split(M_CSS, 1)
    js_part = html.split(M_JS, 1)[1].split("</script>", 1)[0]
    return tok_part.strip(), css_part.strip(), js_part.strip()


def build_expected(html: str, tok: str, css: str, js: str) -> str:
    # 首个 </style> 结束 tokens+css；M_JS 后的首个 </script> 结束运行时内联块。
    before_tok = html.split(M_TOK, 1)[0]
    after_style = html.split(M_TOK, 1)[1].split("</style>", 1)[1]
    middle, after_js_marker = after_style.split(M_JS, 1)
    _, rest_after_js = after_js_marker.split("</script>", 1)
    inline_style = f"{M_TOK}\n{tok.strip()}\n\n{M_CSS}\n{css.strip()}\n</style>"
    inline_script = f"{M_JS}\n{js.strip()}\n</script>"
    return before_tok + inline_style + middle + inline_script + rest_after_js


def read_sources():
    return (
        (ROOT / "tokens/inkline.tokens.css").read_text(encoding="utf-8").strip(),
        (ROOT / "css/inkline.css").read_text(encoding="utf-8").strip(),
        (ROOT / "js/inkline.js").read_text(encoding="utf-8").strip(),
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只校验不写入；不一致退出码 1")
    args = parser.parse_args()
    index_path = ROOT / "index.html"
    html = index_path.read_text(encoding="utf-8")
    tok, css, js = read_sources()
    try:
        inline = extract_inline(html)
    except ValueError as exc:
        print(f"sync_index: {exc}", file=sys.stderr)
        return 2

    expected = build_expected(html, tok, css, js)
    if args.check:
        ok = inline == (tok, css, js) and html == expected and '<meta name="theme-color" content="#F5F6F7">' in html
        print("inline sync check:", "PASS" if ok else "FAIL")
        return 0 if ok else 1

    if html != expected:
        index_path.write_text(expected, encoding="utf-8")
    # 二次提取确认幂等且逐段一致
    after = index_path.read_text(encoding="utf-8")
    inline_after = extract_inline(after)
    assert inline_after == (tok, css, js), "同步后内联正文与外部文件不一致"
    assert build_expected(after, tok, css, js) == after, "同步结果非幂等"
    print("sync_index: PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
