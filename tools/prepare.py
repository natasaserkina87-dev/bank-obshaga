"""Build the trainer from the screened CSV and its original image folders."""
import argparse
import csv
import hashlib
import io
import json
import re
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image
from refine import refine, FURNITURE

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "static"
FIELDS = "task_id year classes stage task_number theme type_group task_type difficulty text context_text tasks_url pdf_task_pages".split()
ANSWER = "answer_text answers_url pdf_answer_pages ans_kind".split()
FIRST = "0c7ccc3a91cb15df"


def emit(name, obj):
    (OUT / "data" / name).write_text(
        json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )


def encode(path):
    # Limit only delivery dimensions. Keep original files intact for reprocessing.
    with Image.open(path) as im:
        im.thumbnail((1490, 2048), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.convert("RGB").save(buf, "WEBP", quality=83, method=4)
    content = buf.getvalue()
    digest = hashlib.sha256(content).hexdigest()[:20]
    target = OUT / "img" / digest[:2] / (digest + ".webp")
    target.parent.mkdir(exist_ok=True)
    if not target.is_file():
        target.write_bytes(content)
    return digest


def build(source):
    for sub in ("data", "img"):
        (OUT / sub).mkdir(exist_ok=True, parents=True)
    with source.open(encoding="utf-8-sig", newline="") as stream:
        rows = list(csv.DictReader(stream))
    assert len({r["task_id"] for r in rows}) == len(rows) and rows
    paths = {}
    for r in rows:
        if r["trainer_status"] != "Для тренажёра" or r["review"]:
            raise ValueError(f"Unscreened row {r['task_id']}")
        for key in ("tasks_url", "answers_url"):
            if urlsplit(r[key]).scheme not in {"https", "http"}:
                raise ValueError(key)
        for key in ("image_path", "answer_image_path"):
            r[key] = json.loads(r[key] or "[]")
            for rel in r[key]:
                if Path(rel).is_absolute() or ".." in Path(rel).parts:
                    raise ValueError(rel)
                paths[rel] = source.parent / rel
        if not (r["answer_text"] or r["answer_image_path"]):
            raise ValueError("Missing answer")
    # Identical illustrations across years and keys are stored once.
    digests = {k:hashlib.sha256(p.read_bytes()).hexdigest() for k,p in paths.items()}
    distinct = {digests[k]:p for k,p in paths.items()}
    print(f"{len(rows)} tasks, {len(paths)} images, {len(distinct)} unique sources", flush=True)
    media = {}
    with ThreadPoolExecutor(max_workers=5) as pool:
        for i, (k, web_id) in enumerate(zip(distinct, pool.map(encode, distinct.values())), 1):
            media[k] = web_id
            if i % 500 == 0:
                print(i, flush=True)
    def ids(values):
        return [media[digests[k]] for k in values if digests[k] not in FURNITURE]

    tasks, answers = [], defaultdict(dict)
    for r in rows:
        tid = r["task_id"]
        question = {k:r[k] for k in FIELDS}
        question["images"] = ids(r["image_path"])
        question["scan"] = "OCR" in r["fix"]
        answer = {k:r[k] for k in ANSWER}
        answer["images"] = ids(r["answer_image_path"])
        refine(question, answer)
        if question["task_type"] in ("визуал", "кроссворд") or question["scan"]:
            assert question["images"], tid
        assert answer["answer_text"] or answer["images"], tid
        tasks.append(question)
        answers[tid[:2]][tid] = answer
    # Open a representative economics problem first. Other rows retain source order.
    tasks.sort(key=lambda t: t["task_id"] != FIRST)
    emit("tasks.json", tasks)
    for prefix, records in answers.items():
        emit("key-" + prefix + ".json", records)
    # Prune only generated files that disappeared in the next CSV.
    keep = {image for t in tasks for image in t["images"] + answers[t["task_id"][:2]][t["task_id"]]["images"]}
    for name in keep:
        assert (OUT / "img" / name[:2] / (name + ".webp")).is_file(), name
    for path in (OUT / "img").glob("*/*.webp"):
        if re.fullmatch(r"[a-f0-9]{20}", path.stem) and path.stem not in keep:
            path.unlink()
    for path in (OUT / "data").glob("key-*.json"):
        if re.fullmatch(r"key-[a-f0-9]{2}", path.stem) and path.stem[4:] not in answers:
            path.unlink()
    print(f"{len(keep)} web illustrations, {len(answers)} key files")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path, help="Path to TRAINER_BANK.csv")
    build(parser.parse_args().source.resolve())
