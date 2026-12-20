"""Opens every page of a built package in Chromium, the engine WebView2 uses, with the outside network blocked.

Usage: python tests/test_pages.py out/littlejs out/puzzles
A page fails on a script error, a missing file, a request to another host or a blank screen.
"""
import functools
import io
import json
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(folder):
    server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=folder))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_address[1]}/"


def check(context, base, path):
    page = context.new_page()
    problems = []

    def outside(route):
        if route.request.url.startswith((base, "data:", "blob:")):
            route.continue_()
        else:
            problems.append(f"outside request: {route.request.url}")
            route.abort()

    page.route("**/*", outside)
    page.on("pageerror", lambda error: problems.append(f"script error: {error}"))
    page.on("response", lambda r: r.status >= 400 and not r.url.endswith("favicon.ico")
            and problems.append(f"{r.status}: {r.url}"))
    page.goto(base + path, wait_until="load")
    page.wait_for_timeout(2500)
    shot = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
    if len(shot.getcolors(maxcolors=1 << 24)) < 3:
        problems.append("blank screen")
    page.close()
    return problems


failed = 0
with sync_playwright() as playwright:
    # Software WebGL: a CI runner has no graphics card.
    browser = playwright.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for folder in sys.argv[1:]:
        base = serve(folder)
        pages = ["index.html"] + [g["page"] for g in json.loads(Path(folder, "games.json").read_text("utf-8"))]
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        for path in pages:
            problems = check(context, base, path)
            failed += bool(problems)
            if problems:
                print(f"FAIL {folder}/{path}: " + "; ".join(dict.fromkeys(problems)), flush=True)
        print(f"{folder}: {len(pages)} pages opened", flush=True)
    browser.close()
sys.exit(f"{failed} pages failed" if failed else 0)
