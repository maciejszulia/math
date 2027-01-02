"""Look at the games without a browser window: pictures of a film, and the small pictures of the site.

    python tools/look.py mouse [sneak ...] [--lang en]   out/look/mouse.pl.png: nine moments of the film, with the sentence
    python tools/look.py --thumbs [mouse ...]            site/thumbs/{pl,en}/mouse.webp, for every entry or for the named ones

It needs Chromium. The formula of every entry is drawn as well, so a mistake in "tex" shows at once.
"""
import argparse
import fcntl
import functools
import http.server
import json
import os
import subprocess
import sys
import tempfile
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE, OUT = ROOT / "site", ROOT / "out" / "look"
PAGE = """<!DOCTYPE html><meta charset="utf-8"><style>
body{margin:0;background:#fff;font:600 21px/1.25 "Noto Sans",sans-serif;color:#14213d}
main{display:grid;grid-template-columns:repeat(3,500px);gap:10px;padding:10px}
canvas{display:block;width:500px;height:433px;outline:1px solid #c3c9d2}p{margin:4px 0;height:54px}</style>
<main></main><script type="module">
import { Session, W, H } from "./kit.js";
const jobs = JOBS, thumbs = THUMBS;
const paint = (scale, width, height) => { const c = document.createElement("canvas"); c.width = width; c.height = height; const x = c.getContext("2d"); x.scale(scale, scale); return [c, x]; };
const blind = document.createElement("canvas").getContext("2d");
for (const { id, lang, entry } of jobs) {
  const module = await import(`./games/${entry.game}.js`), story = entry[lang].story;
  const film = ctx => { const s = new Session(module, { lang, args: entry.args, story, seed: 1, ctx, calm: thumbs }); s.demo(); return s; };
  const first = film(blind);
  let frames = 0;
  while (first.actor && frames < 4500) { first.step(1 / 30); frames++; }
  for (const part of thumbs ? [entry.still ?? 0.6] : [0.04, 0.16, 0.28, 0.4, 0.52, 0.64, 0.76, 0.88, 1.03]) {
    const [canvas, ctx] = thumbs ? paint(0.5, 300, 260) : paint(500 / W, 500, 500 * H / W), s = film(blind);
    const stop = Math.round(frames * part);
    for (let i = 1; i < stop; i++) s.step(1 / 30);
    s.pen.c = ctx;
    if (thumbs) s.actor = null;
    s.step(1 / 30);
    if (thumbs) {
      const answer = new XMLHttpRequest();
      answer.open("POST", `/save/${lang}/${id}`, false);
      answer.send(canvas.toDataURL("image/webp", 0.86));
    } else {
      const box = document.createElement("div"), p = document.createElement("p");
      p.textContent = `${s.t.toFixed(0)} s: ${s.told.length && s.actor ? story[s.told.at(-1)] : s.said}`;
      box.append(canvas, p);
      document.querySelector("main").append(box);
    }
  }
}
</script>"""


class Handler(http.server.SimpleHTTPRequestHandler):
    page = ""

    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path != "/look.html":
            return super().do_GET()
        body = self.page.encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        import base64
        _, _, lang, name = self.path.split("/")
        data = base64.b64decode(self.rfile.read(int(self.headers["Content-Length"])).split(b",", 1)[1])
        target = SITE / "thumbs" / lang / f"{name}.webp"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        print(target.relative_to(ROOT), len(data))
        self.send_response(204)
        self.end_headers()


def chromium(address, width, height, picture):
    with tempfile.TemporaryDirectory() as profile, open(OUT / "lock", "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)  # one browser at a time, also when several people draw
        subprocess.run(["chromium", "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={profile}", f"--window-size={width},{height}",
                        "--virtual-time-budget=20000", f"--screenshot={picture}", address], check=True, timeout=300, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("names", nargs="*")
    parser.add_argument("--lang", default="pl")
    parser.add_argument("--thumbs", action="store_true")
    args = parser.parse_args()
    read = lambda name: json.loads((SITE / "entries" / f"{name}.json").read_text("utf-8"))
    names = args.names or (sorted(p.stem for p in (SITE / "entries").glob("*.json")) if args.thumbs else parser.error("name an entry"))
    os.chdir(ROOT)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(SITE)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    address = f"http://127.0.0.1:{server.server_address[1]}/look.html"
    OUT.mkdir(parents=True, exist_ok=True)
    if args.thumbs:
        jobs = [{"id": n, "lang": lang, "entry": read(n)} for n in names for lang in ("pl", "en")]
        Handler.page = PAGE.replace("JOBS", json.dumps(jobs)).replace("THUMBS", "true")
        chromium(address, 400, 400, OUT / "thumbs.png")
        return
    sys.path.insert(0, str(ROOT / "tools"))
    from build_site import formula
    for name in names:
        formula(read(name)["tex"], OUT / f"{name}.formula.svg")
        Handler.page = PAGE.replace("JOBS", json.dumps([{"id": name, "lang": args.lang, "entry": read(name)}])).replace("THUMBS", "false")
        chromium(address, 1540, 1530, OUT / f"{name}.{args.lang}.png")
        print(OUT / f"{name}.{args.lang}.png")


if __name__ == "__main__":
    main()
