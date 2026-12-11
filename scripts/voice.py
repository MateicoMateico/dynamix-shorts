#!/usr/bin/env python3
"""Generate the voiceover for content/*.json scripts with Kokoro (local, Apache-2.0 weights).

    python scripts/voice.py content/tip-001-slow-wordpress.json [more.json ...]

For each script it reads the "say" text of every scene, in order:
  - Short videos (Tip / DevFact / ProjectCase): hook, each slide, outro
  - BrandPromo: props.scenes[]
and writes, under public/voice/<script-name>/:
  - one WAV per scene that has "say" (24 kHz mono), named <index>-<hash>.wav
  - manifest.json with each scene's text, file, duration and word timings (for the captions)

Scenes whose text, voice and speed didn't change are not generated again.
Voice and speed come from the script's "voice" field ({"name": "am_michael", "speed": 0.95}).
"""
import hashlib
import json
import re
import sys
from pathlib import Path

SAMPLE_RATE = 24000
DEFAULT_VOICE = "am_michael"  # brand voice, picked December 2026
DEFAULT_SPEED = 0.95
ROOT = Path(__file__).resolve().parent.parent


def scene_texts(props: dict) -> list:
    if "hook" in props:
        texts = [props["hook"].get("say")]
        texts += [s.get("say") for s in props.get("slides", [])]
        texts.append((props.get("outro") or {}).get("say"))
        return texts
    return [s.get("say") for s in props.get("scenes", [])]


def scene_id(text: str, voice: str, speed: float) -> str:
    return hashlib.sha1(f"{voice}|{speed}|{text}".encode()).hexdigest()[:10]


def words_from_tokens(tokens, offset: float) -> list:
    """Kokoro tokens -> [{text, start, end}], punctuation glued to the previous word."""
    words = []
    for tk in tokens or []:
        text = (tk.text or "").strip()
        if not text:
            continue
        start = None if tk.start_ts is None else tk.start_ts + offset
        end = None if tk.end_ts is None else tk.end_ts + offset
        if not re.search(r"[A-Za-z0-9]", text) and words:
            words[-1]["text"] += text
            if end is not None:
                words[-1]["end"] = end
            continue
        words.append({"text": text, "start": start, "end": end})
    return words


def fill_gaps(words: list, total: float) -> list:
    """Some tokens come back without timings: spread them between their neighbours."""
    for i, w in enumerate(words):
        if w["start"] is None:
            w["start"] = words[i - 1]["end"] if i > 0 and words[i - 1]["end"] is not None else 0.0
        if w["end"] is None:
            nxt = next((x["start"] for x in words[i + 1 :] if x["start"] is not None), total)
            w["end"] = max(w["start"], nxt)
    for w in words:
        w["start"] = round(w["start"], 3)
        w["end"] = round(w["end"], 3)
    return words


def main(files: list) -> int:
    pipeline = None
    for f in files:
        path = Path(f)
        if not path.is_absolute():
            path = (Path.cwd() / path) if (Path.cwd() / path).exists() else ROOT / path
        script = json.loads(path.read_text(encoding="utf-8"))
        props = script.get("props") or {}
        texts = scene_texts(props)
        if not any(texts):
            print(f"  {path.name}: no 'say' text, skipping voice")
            continue

        voice_cfg = script.get("voice") or {}
        voice = voice_cfg.get("name", DEFAULT_VOICE)
        speed = float(voice_cfg.get("speed", DEFAULT_SPEED))
        name = path.stem
        out_dir = ROOT / "public" / "voice" / name
        out_dir.mkdir(parents=True, exist_ok=True)
        manifest_path = out_dir / "manifest.json"
        old = {}
        if manifest_path.exists():
            for s in json.loads(manifest_path.read_text(encoding="utf-8")).get("scenes", []):
                if s:
                    old[s["id"]] = s

        scenes, keep = [], {"manifest.json"}
        for i, text in enumerate(texts):
            if not text:
                scenes.append(None)
                continue
            sid = scene_id(text, voice, speed)
            fname = f"{i:02d}-{sid}.wav"
            keep.add(fname)
            if sid in old and (out_dir / fname).exists():
                scenes.append(old[sid])
                continue

            if pipeline is None:
                import warnings

                warnings.filterwarnings("ignore")
                from kokoro import KPipeline

                pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
            import numpy as np
            import soundfile as sf

            chunks, words, offset = [], [], 0.0
            for r in pipeline(text, voice=voice, speed=speed):
                audio = r.audio.numpy()
                words += words_from_tokens(r.tokens, offset)
                chunks.append(audio)
                offset += len(audio) / SAMPLE_RATE
            audio = np.concatenate(chunks)
            sf.write(out_dir / fname, audio, SAMPLE_RATE)
            duration = round(len(audio) / SAMPLE_RATE, 3)
            scenes.append(
                {
                    "id": sid,
                    "text": text,
                    "file": f"voice/{name}/{fname}",
                    "duration": duration,
                    "words": fill_gaps(words, duration),
                }
            )
            print(f"  {name} scene {i}: {duration:.2f}s  \"{text[:60]}{'…' if len(text) > 60 else ''}\"")

        # drop audio from older versions of this script's text (generated files only)
        for p in out_dir.glob("*.wav"):
            if p.name not in keep:
                p.unlink()
        manifest = {"voice": voice, "speed": speed, "scenes": scenes}
        manifest_path.write_text(json.dumps(manifest, indent=1), encoding="utf-8")
        total = sum(s["duration"] for s in scenes if s)
        print(f"✓ voice {name}: {sum(1 for s in scenes if s)} scenes, {total:.1f}s of speech ({voice}, speed {speed})")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    sys.exit(main(sys.argv[1:]))
