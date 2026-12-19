import asyncio
import hashlib
import json
import os
from pathlib import Path

import edge_tts

DATA_DIR = Path(__file__).resolve().parent.parent / "public" / "data"
OUT_DIR = Path(__file__).resolve().parent.parent.parent / "belajarseru-audio"

VOICES = {
    "id": "id-ID-GadisNeural",
    "en": "en-US-AnaNeural",
    "zh": "zh-CN-XiaoxiaoNeural",
}

CONCURRENCY = 8


def text_hash(lang_prefix: str, text: str) -> str:
    key = f"{lang_prefix}|{text.strip()}"
    return hashlib.sha256(key.encode("utf-8")).hexdigest()[:16]


def collect_texts():
    """Collect unique (lang_prefix, text) pairs from all module JSON files."""
    pairs = set()

    # Common UI phrases
    for phrase in [
        "Hebat!", "Pintar!", "Luar biasa!", "Coba lagi ya!", "Belum tepat!",
        "Ayo belajar!", "Pilih gambar yang tepat!",
    ]:
        pairs.add(("id", phrase))

    for json_file in DATA_DIR.glob("modul-*.json"):
        try:
            data = json.loads(json_file.read_text(encoding="utf-8"))
        except Exception:
            continue

        if isinstance(data.get("introId"), str) and data["introId"].strip():
            pairs.add(("id", data["introId"].strip()))

        mod_lang = str(data.get("lang", "en-US")).lower()
        for item in data.get("items", []):
            if isinstance(item.get("idWord"), str) and item["idWord"].strip():
                pairs.add(("id", item["idWord"].strip()))
            if isinstance(item.get("en"), str) and item["en"].strip():
                if mod_lang.startswith("zh"):
                    pairs.add(("zh", item["en"].strip().split(" ")[0]))
                else:
                    pairs.add(("en", item["en"].strip()))
            if isinstance(item.get("sentence"), str) and item["sentence"].strip():
                pairs.add(("en", item["sentence"].strip()))
            if isinstance(item.get("zh"), str) and item["zh"].strip():
                pairs.add(("zh", item["zh"].strip()))
            if isinstance(item.get("hanzi"), str) and item["hanzi"].strip():
                pairs.add(("zh", item["hanzi"].strip()))

    return sorted(pairs)


async def generate_one(sem: asyncio.Semaphore, lang_prefix: str, text: str, stats: dict):
    h = text_hash(lang_prefix, text)
    out_path = OUT_DIR / lang_prefix / f"{h}.mp3"
    if out_path.exists() and out_path.stat().st_size > 0:
        stats["skipped"] += 1
        return

    out_path.parent.mkdir(parents=True, exist_ok=True)
    voice = VOICES[lang_prefix]

    async with sem:
        try:
            communicate = edge_tts.Communicate(text, voice)
            await communicate.save(str(out_path))
            stats["ok"] += 1
            if stats["ok"] % 50 == 0:
                print(f"Generated {stats['ok']} files (skipped {stats['skipped']}, err {stats['err']})...")
        except Exception as e:
            stats["err"] += 1
            if out_path.exists():
                out_path.unlink(missing_ok=True)
            print(f"[ERR] {lang_prefix} '{text[:30]}': {e}")


async def main():
    pairs = collect_texts()
    print(f"Found {len(pairs)} unique (lang, text) pairs.")
    print(f"Output directory: {OUT_DIR}")

    sem = asyncio.Semaphore(CONCURRENCY)
    stats = {"ok": 0, "skipped": 0, "err": 0}
    tasks = [generate_one(sem, lang, text, stats) for lang, text in pairs]
    await asyncio.gather(*tasks)
    print(f"Done! Generated: {stats['ok']}, Skipped: {stats['skipped']}, Errors: {stats['err']}")


if __name__ == "__main__":
    asyncio.run(main())
