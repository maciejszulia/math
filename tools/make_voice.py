"""Record the sentences that the site reads aloud, so that a child hears them in every browser.

    python tools/make_voice.py OUT --kokoro DIR [--piper FILE]

OUT is a site that tools/build_site.py has built. DIR holds kokoro-v1.0.onnx and voices-v1.0.bin (English, Apache-2.0),
FILE is a Polish voice of Piper. The recordings go to site/voice/<language>/. A sentence that has a recording is left
alone, and a recording whose sentence is gone is deleted, so run the tool again after each change of a text and then
build the site once more. Without a recording the browser of the reader speaks.

Needs: pip install kokoro-onnx piper-tts, and ffmpeg.
"""
import argparse
import html
import json
import re
import subprocess
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"


def name(text):
    """FNV-1a, 32 bits, of the sentence in UTF-8. clip() in site/page.js counts the same number."""
    h = 0x811C9DC5
    for byte in text.encode("utf-8"):
        h = (h ^ byte) * 0x01000193 & 0xFFFFFFFF
    return f"{h:08x}"


def sentences(out, lang):
    """Everything that the pages and the games of one language say."""
    start, said = out / ("en" if lang == "en" else ""), []
    for page in sorted([start / "index.html", *start.glob("how/*/index.html"), *start.glob("posters/*/index.html")]):
        text = page.read_text("utf-8")
        said += re.findall(r'data-say="([^"]*)"', text)
        for story in re.findall(r'<ol class="story">(.*?)</ol>', text, re.S):
            said += re.findall(r"<li>(.*?)</li>", story)
        said += [s for key, s in json.loads(re.search(r'id="words">(.*?)</script>', text)[1]).items() if key != "count"]
    games = [p.as_uri() for p in sorted((SITE / "games").glob("*.js"))]
    words = subprocess.run(["node", "-e", "Promise.all(process.argv.slice(1).map(f => import(f)))"
                            ".then(all => console.log(JSON.stringify(all.map(m => m.words))))", *games], capture_output=True, text=True, check=True)
    said += [s for w in json.loads(words.stdout) for s in w[lang].values() if s[-1] in ".!?" and "{" not in s]
    return sorted({html.unescape(s) for s in said})


def kokoro(folder):
    from kokoro_onnx import Kokoro
    voice = Kokoro(str(folder / "kokoro-v1.0.onnx"), str(folder / "voices-v1.0.bin"))
    return lambda text: voice.create(text, voice="bf_emma", speed=0.9, lang="en-gb")


def piper(file):
    import numpy as np
    from piper import PiperVoice, SynthesisConfig
    voice, calm = PiperVoice.load(str(file)), SynthesisConfig(length_scale=1.15)

    def speak(text):
        parts = list(voice.synthesize(text, calm))
        pause = np.zeros(parts[0].sample_rate // 4, np.float32)
        return np.concatenate([x for p in parts for x in (p.audio_float_array, pause)]), parts[0].sample_rate
    return speak


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("out", type=Path)
    parser.add_argument("--kokoro", type=Path)
    parser.add_argument("--piper", type=Path)
    args = parser.parse_args()
    for lang, source, load in (("en", args.kokoro, kokoro), ("pl", args.piper, piper)):
        if not source:
            continue
        folder, wanted, speak = SITE / "voice" / lang, {name(s): s for s in sentences(args.out, lang)}, None
        folder.mkdir(parents=True, exist_ok=True)
        for old in folder.glob("*.mp3"):
            if old.stem not in wanted:
                old.unlink()
        for clip, text in wanted.items():
            target = folder / f"{clip}.mp3"
            if target.exists():
                continue
            speak = speak or load(source)
            samples, rate = speak(text)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-",
                            "-af", "loudnorm=I=-18:TP=-2", "-ar", "24000", "-b:a", "40k", str(target)], input=samples.astype("float32").tobytes(), check=True)
            print(target.name, text)
        (SITE / "voice" / f"{lang}.json").write_text(json.dumps(sorted(wanted)) + "\n", "utf-8")


if __name__ == "__main__":
    main()
