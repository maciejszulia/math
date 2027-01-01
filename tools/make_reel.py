#!/usr/bin/env python3
"""Add a voice and subtitles to a card: reels/<plate>/<card>.pl.txt + the card -> a vertical film.
With --kid the text is reels/<plate>/<card>.kid.pl.txt and the picture is the one for a child.

Usage: make_reel.py ai/bayes out/bayes.mp4 --voice pl-PL-ZofiaNeural-Female --mpt <MoneyPrinterTurbo> --mpt-python <its python>

The voice, the subtitles and the cut come from MoneyPrinterTurbo (https://github.com/harry0703/MoneyPrinterTurbo, MIT)
with the free Edge voices. The text of the reel is sent to that voice service. No music is added.
"""
import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from engine import SECONDS, film, load, prepare  # noqa: E402


def produce(args, *options):
    """Run MoneyPrinterTurbo and return what it reports."""
    script = (ROOT / "reels" / f"{args.card}{'.kid' * args.kid}.{args.lang}.txt").read_text("utf-8")
    command = [args.mpt_python, "cli.py", "--video-subject", args.card, "--video-script", script, "--voice-name", args.voice,
               "--video-source", "local", "--bgm-type", "none", *options]
    done = subprocess.run(command, cwd=args.mpt, capture_output=True, text=True)
    if done.returncode:
        raise RuntimeError(done.stderr[-2000:])
    return json.loads(done.stdout)["result"]


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("card")
    parser.add_argument("out")
    parser.add_argument("--lang", default="pl")
    parser.add_argument("--kid", action="store_true")
    parser.add_argument("--voice", default="pl-PL-MarekNeural-Male")
    parser.add_argument("--mpt", required=True)
    parser.add_argument("--mpt-python", default=sys.executable)
    args = parser.parse_args()

    voice = produce(args, "--stop-at", "audio")["audio_file"]
    length = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", voice]))
    loops = max(1, round(length / SECONDS)) if load(*args.card.split("/")).PERIODIC else 1
    with tempfile.TemporaryDirectory() as folder:
        silent = Path(folder) / "silent.mp4"
        prepare(args.card, "reel", args.lang, child=args.kid)
        film(silent, seconds=length + 1, loops=loops, quality=14)
        result = produce(args, "--video-materials", str(silent), "--video-aspect", "9:16", "--video-concat-mode", "sequential",
                         "--video-clip-duration", "600", "--font-name", "BeVietnamPro-Bold.ttf", "--font-size", "54",
                         "--subtitle-position", "custom", "--custom-position", "76", "--text-fore-color", "#14213d",
                         "--stroke-width", "0", "--n-threads", "4")
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(result["videos"][0], args.out)
    print(args.out, f"{length:.1f} s, {loops} loop(s)")


if __name__ == "__main__":
    main()
