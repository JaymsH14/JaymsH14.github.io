#!/usr/bin/env python3
"""Local preview for the DigitalStone AI site — no Ruby, no dependencies.

GitHub Pages builds the real site with Jekyll. This is a lightweight stand-in
so you can preview locally on Windows without installing Ruby/Jekyll. It mirrors
only the small Liquid subset this site actually uses (layout, includes, front
matter, {{ page.* }} / {{ site.* }}, and simple {% if x != "" %} conditionals).

GitHub Pages is the source of truth — if anything ever looks different there,
trust GitHub Pages.

Usage:
    python tools/preview.py            # build then serve at http://localhost:8000
    python tools/preview.py --build    # build only (into _preview/), don't serve
    python tools/preview.py --port 8080

Stop the server with Ctrl-C.
"""
import argparse
import http.server
import re
import shutil
import socketserver
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "_preview"
BUILD_ID = int(time.time())

INCLUDE_RE = re.compile(r"\{%\s*include\s+([\w.\-/]+)\s*%\}")
IF_RE = re.compile(
    r"\{%\s*if\s+(.+?)\s*%\}(.*?)(?:\{%\s*else\s*%\}(.*?))?\{%\s*endif\s*%\}", re.S
)
VAR_RE = re.compile(r"\{\{\s*([\w.]+)\s*\}\}")
KEY_RE = re.compile(r"^(\w[\w\-]*):\s?(.*)$")


def parse_scalars(text):
    """Parse the top-level scalar keys we use from YAML-ish text.

    Handles `key: value`, quoted values, and folded blocks (`>-`). Lists and
    nested maps are ignored (their indented lines simply don't match)."""
    data, lines, i = {}, text.split("\n"), 0
    while i < len(lines):
        line = lines[i]
        if not line.strip() or line.lstrip().startswith("#"):
            i += 1
            continue
        m = KEY_RE.match(line)
        if not m:
            i += 1
            continue
        key, rest = m.group(1), m.group(2).strip()
        if rest in (">-", ">", "|", "|-"):
            block = []
            i += 1
            while i < len(lines):
                l = lines[i]
                if l.strip() == "":
                    i += 1
                    continue
                if l.startswith((" ", "\t")):
                    block.append(l.strip())
                    i += 1
                else:
                    break
            data[key] = " ".join(block)
        else:
            data[key] = rest.strip("\"'")
            i += 1
    return data


def split_front_matter(text):
    m = re.match(r"^---\n(.*?)\n---\n?(.*)$", text, re.S)
    if not m:
        return None, text
    return parse_scalars(m.group(1)), m.group(2)


def read_include(name):
    return (ROOT / "_includes" / name).read_text(encoding="utf-8")


def expand_includes(text):
    return INCLUDE_RE.sub(lambda m: expand_includes(read_include(m.group(1))), text)


def resolve(path, ctx):
    cur = ctx
    for part in path.split("."):
        if isinstance(cur, dict) and part in cur:
            cur = cur[part]
        else:
            return ""
    return "" if cur is None else str(cur)


def eval_cond(cond, ctx):
    m = re.match(r'(.+?)\s*(==|!=)\s*"(.*)"\s*$', cond)
    if m:
        left, op, right = resolve(m.group(1).strip(), ctx), m.group(2), m.group(3)
        return left == right if op == "==" else left != right
    return bool(resolve(cond.strip(), ctx))


def process_ifs(text, ctx):
    prev = None
    while prev != text:
        prev = text
        text = IF_RE.sub(
            lambda m: process_ifs(m.group(2) if eval_cond(m.group(1), ctx) else (m.group(3) or ""), ctx),
            text,
        )
    return text


def out_path(permalink):
    if permalink in ("/", ""):
        return OUT / "index.html"
    if permalink.endswith(".html"):
        return OUT / permalink.lstrip("/")
    return OUT / permalink.strip("/") / "index.html"


def build():
    if OUT.exists():
        shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir(parents=True, exist_ok=True)

    site = parse_scalars((ROOT / "_config.yml").read_text(encoding="utf-8"))
    layout = (ROOT / "_layouts" / "default.html").read_text(encoding="utf-8")

    print("Building preview:")
    for page_file in sorted(ROOT.glob("*.html")):
        fm, body = split_front_matter(page_file.read_text(encoding="utf-8"))
        if fm is None:
            continue
        ctx = {"site": site, "page": fm}
        full = expand_includes(layout).replace("{{ content }}", body)
        full = process_ifs(full, ctx)
        full = VAR_RE.sub(lambda m: resolve(m.group(1), ctx), full)
        full = re.sub(r"\?v=\d+", f"?v={BUILD_ID}", full)  # preview-only cache bust
        dest = out_path(fm.get("permalink", "/"))
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(full, encoding="utf-8")
        print(f"  {fm.get('permalink', '/'):18} -> {dest.relative_to(OUT)}")

    for item in ("assets", "favicon.ico", "robots.txt"):
        src = ROOT / item
        if not src.exists():
            continue
        dst = OUT / item
        shutil.copytree(src, dst) if src.is_dir() else shutil.copy2(src, dst)
    print(f"\nBuilt to {OUT}")


def serve(port):
    handler = lambda *a, **k: http.server.SimpleHTTPRequestHandler(*a, directory=str(OUT), **k)
    with socketserver.TCPServer(("", port), handler) as httpd:
        print(f"\nServing at http://localhost:{port}  (Ctrl-C to stop)")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nStopped.")


def main():
    ap = argparse.ArgumentParser(description="Local preview for the DigitalStone AI site.")
    ap.add_argument("--build", action="store_true", help="Build only; do not serve.")
    ap.add_argument("--port", type=int, default=8000, help="Port to serve on (default 8000).")
    args = ap.parse_args()
    build()
    if not args.build:
        serve(args.port)


if __name__ == "__main__":
    main()
